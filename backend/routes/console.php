<?php

use App\Models\IntegrationLog;
use App\Models\Ticket;
use App\Services\GateDispatchService;
use Illuminate\Foundation\Inspiring;
use Illuminate\Support\Facades\Artisan;

Artisan::command('inspire', function () {
    $this->comment(Inspiring::quote());
})->purpose('Display an inspiring quote');

Artisan::command(
    'smartgate:dispatch-pending',
    function () {

        $dispatcher = app(
            GateDispatchService::class
        );

        $count = 0;

        Ticket::query()
            ->where(
                'status',
                Ticket::STATUS_SCANNED_IN
            )
            ->where(function ($query) {

                $query->whereHas(
                    'integrationLogs',
                    function ($logs) {
                        $logs->where(
                            'status',
                            IntegrationLog::STATUS_PENDING
                        );
                    }
                )->orWhereDoesntHave('gateCaptures');

            })
            ->chunkById(100, function ($tickets) use (
                $dispatcher,
                &$count
            ) {

                foreach ($tickets as $ticket) {
                    $dispatcher->dispatch($ticket);
                    $count++;
                }

            });

        $this->info(
            "Checked {$count} scanned tickets for pending jobs."
        );

    }
)->purpose(
    'Dispatch pending Smart Gate-In integrations and captures'
);
