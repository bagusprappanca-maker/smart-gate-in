<?php

namespace App\Services;

use App\Exceptions\ApiException;
use App\Models\IntegrationLog;
use App\Models\Ticket;
use Illuminate\Support\Facades\DB;
use Throwable;

class GateScanService
{
    public function __construct(
        private readonly GateDispatchService $dispatcher
    ) {}

    public function scan(string $ticketCode): Ticket
    {
        $ticket = DB::transaction(function () use ($ticketCode) {

            $ticket = Ticket::query()
                ->where('ticket_code', $ticketCode)
                ->lockForUpdate()
                ->first();

            if (! $ticket) {
                throw new ApiException(
                    'Ticket not found.',
                    404,
                    'TICKET_NOT_FOUND'
                );
            }

            if ($ticket->isScannedIn()) {
                throw new ApiException(
                    'This ticket has already been scanned.',
                    409,
                    'ALREADY_SCANNED'
                );
            }

            $ticket->update([
                'status' => Ticket::STATUS_SCANNED_IN,
                'scanned_at' => now(),
            ]);

            $this->createIntegrationLogs($ticket);

            return $ticket->refresh();

        }, 3);

        // Dispatch only after the database transaction commits.
        try {
            $this->dispatcher->dispatch($ticket);

        } catch (Throwable $e) {

            // The scan has committed. Preserve its accepted state.
            // Pending integration logs can be recovered separately.
            report($e);
        }

        return $ticket;
    }

    private function createIntegrationLogs(
        Ticket $ticket
    ): void {
        $payload = [
            'event' => 'GATE_IN',
            'ticket_id' => $ticket->id,
            'ticket_code' => $ticket->ticket_code,
            'container_number' => $ticket->container_number,
            'truck_plate' => $ticket->truck_plate,
            'driver_name' => $ticket->driver_name,
            'scanned_at' => $ticket->scanned_at->toIso8601String(),
        ];

        foreach ([
            IntegrationLog::TYPE_COARRI,
            IntegrationLog::TYPE_BARRIER_GATE,
        ] as $type) {

            $idempotencyKey =
                'GATE-IN-'.$ticket->id.'-'.$type;

            $ticket->integrationLogs()->create([
                'integration_type' => $type,
                'idempotency_key' => $idempotencyKey,

                'request_payload' => array_merge(
                    $payload,
                    ['idempotency_key' => $idempotencyKey]
                ),

                'status' => IntegrationLog::STATUS_PENDING,
                'retry_count' => 0,
            ]);
        }
    }
}
