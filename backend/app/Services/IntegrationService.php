<?php

namespace App\Services;

use App\Models\IntegrationLog;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Http;
use RuntimeException;
use Throwable;

class IntegrationService
{
    public function process(
        int $logId,
        string $expectedType
    ): void {
        Cache::lock(
            'integration:process:'.$logId,
            75
        )->block(5, function () use ($logId, $expectedType) {

            $log = IntegrationLog::findOrFail($logId);

            if ($log->integration_type !== $expectedType) {
                throw new RuntimeException(
                    'Integration type mismatch.'
                );
            }

            if ($log->isSuccessful()) {
                return;
            }

            if ($log->status === IntegrationLog::STATUS_FAILED) {
                return;
            }

            $attempt = (int) $log->attempts()
                ->max('attempt_number') + 1;

            if ($attempt > 3) {
                $log->update([
                    'status' => IntegrationLog::STATUS_FAILED,
                    'error_message' => 'Maximum attempts exceeded.',
                ]);

                throw new RuntimeException(
                    'Maximum integration attempts exceeded.'
                );
            }

            $log->update([
                'status' => IntegrationLog::STATUS_PROCESSING,
                'retry_count' => $attempt - 1,
            ]);

            $endpoint = match ($log->integration_type) {
                IntegrationLog::TYPE_COARRI => '/coarri',
                IntegrationLog::TYPE_BARRIER_GATE => '/barrier',
                default => throw new RuntimeException(
                    'Unsupported integration type.'
                ),
            };

            $url = rtrim(
                config('smartgate.mock.url'),
                '/'
            ).$endpoint;

            $start = microtime(true);

            $responseStatus = null;
            $responsePayload = null;
            $errorMessage = null;
            $successful = false;

            try {
                $response = Http::acceptJson()
                    ->withHeaders([
                        'X-Integration-Key' => config('smartgate.mock.secret'),

                        'X-Attempt-Number' => (string) $attempt,

                        'Idempotency-Key' => $log->idempotency_key,
                    ])
                    ->connectTimeout(3)
                    ->timeout(10)
                    ->post(
                        $url,
                        $log->request_payload
                    );

                $responseStatus = $response->status();

                $decoded = $response->json();

                $responsePayload = is_array($decoded)
                    ? $decoded
                    : ['raw' => $response->body()];

                $successful = $response->successful()
                    && ($responsePayload['success'] ?? false) === true;

                if (! $successful) {
                    $errorMessage = (string) (
                        $responsePayload['message']
                        ?? 'Integration HTTP request failed.'
                    );
                }

            } catch (Throwable $e) {
                $errorMessage = $e->getMessage();
            }

            $duration = (int) round(
                (microtime(true) - $start) * 1000
            );

            DB::transaction(function () use (
                $log,
                $attempt,
                $responseStatus,
                $responsePayload,
                $errorMessage,
                $successful,
                $duration
            ) {

                $log->attempts()->create([
                    'attempt_number' => $attempt,
                    'request_payload' => $log->request_payload,
                    'response_payload' => $responsePayload,
                    'response_status' => $responseStatus,
                    'duration_ms' => $duration,
                    'error_message' => $errorMessage,
                    'attempted_at' => now(),
                ]);

                $status = $successful
                    ? IntegrationLog::STATUS_SUCCESS
                    : (
                        $attempt >= 3
                            ? IntegrationLog::STATUS_FAILED
                            : IntegrationLog::STATUS_PENDING
                    );

                $log->update([
                    'status' => $status,
                    'response_status' => $responseStatus,
                    'response_payload' => $responsePayload,
                    'retry_count' => $attempt - 1,
                    'error_message' => $errorMessage,
                ]);
            });

            if (! $successful) {
                throw new RuntimeException(
                    $errorMessage ?? 'Integration failed.'
                );
            }

        });
    }
}
