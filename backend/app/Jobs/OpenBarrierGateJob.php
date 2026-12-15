<?php

namespace App\Jobs;

use App\Models\IntegrationLog;
use App\Services\IntegrationService;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class OpenBarrierGateJob implements ShouldBeUnique, ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public int $timeout = 30;

    public int $uniqueFor = 300;

    public function __construct(
        public int $integrationLogId
    ) {}

    public function uniqueId(): string
    {
        return (string) $this->integrationLogId;
    }

    public function backoff(): array
    {
        return [5, 10];
    }

    public function handle(
        IntegrationService $service
    ): void {
        $service->process(
            $this->integrationLogId,
            IntegrationLog::TYPE_BARRIER_GATE
        );
    }
}
