<?php

namespace App\Jobs;

use App\Services\GateCaptureService;
use Illuminate\Contracts\Queue\ShouldBeUnique;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Queue\Queueable;

class CaptureGateImageJob implements ShouldBeUnique, ShouldQueue
{
    use Queueable;

    public int $tries = 3;

    public int $timeout = 30;

    public int $uniqueFor = 300;

    public function __construct(
        public int $ticketId
    ) {}

    public function uniqueId(): string
    {
        return (string) $this->ticketId;
    }

    public function backoff(): array
    {
        return [5, 10];
    }

    public function handle(
        GateCaptureService $service
    ): void {
        $service->capture($this->ticketId);
    }
}
