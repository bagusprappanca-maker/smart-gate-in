<?php

namespace App\Services;

use App\Jobs\CaptureGateImageJob;
use App\Jobs\OpenBarrierGateJob;
use App\Jobs\SendCoarriWebhookJob;
use App\Models\IntegrationLog;
use App\Models\Ticket;

class GateDispatchService
{
    public function dispatch(Ticket $ticket): void
    {
        if (! $ticket->isScannedIn()) {
            return;
        }

        $logs = $ticket->integrationLogs()
            ->where('status', IntegrationLog::STATUS_PENDING)
            ->get();

        foreach ($logs as $log) {

            match ($log->integration_type) {

                IntegrationLog::TYPE_COARRI => SendCoarriWebhookJob::dispatch($log->id)
                    ->onConnection('redis'),

                IntegrationLog::TYPE_BARRIER_GATE => OpenBarrierGateJob::dispatch($log->id)
                    ->onConnection('redis'),

                default => null,
            };
        }

        if (! $ticket->gateCaptures()->exists()) {
            CaptureGateImageJob::dispatch($ticket->id)
                ->onConnection('redis');
        }
    }
}
