<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class MockIntegrationController extends Controller
{
    public function coarri(Request $request): JsonResponse
    {
        return $this->process($request, 'COARRI');
    }

    public function barrier(Request $request): JsonResponse
    {
        return $this->process($request, 'BARRIER_GATE');
    }

    private function process(
        Request $request,
        string $type
    ): JsonResponse {
        $secret = (string) config('smartgate.mock.secret');

        if (
            $secret === '' ||
            ! hash_equals(
                $secret,
                (string) $request->header('X-Integration-Key')
            )
        ) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid integration credentials.',
            ], 401);
        }

        $data = $request->validate([
            'ticket_code' => ['required', 'string', 'max:40'],
            'container_number' => ['required', 'string', 'max:30'],
            'idempotency_key' => ['required', 'string', 'max:100'],
        ]);

        $key = 'mock:result:'.$type.':'.hash(
            'sha256',
            $data['idempotency_key']
        );

        $attempt = (int) $request->header(
            'X-Attempt-Number',
            1
        );

        return Cache::lock($key.':lock', 15)->block(
            5,
            function () use ($key, $type, $data, $attempt) {

                // Return the previous result for duplicate requests.
                $existing = Cache::get($key);

                if ($existing !== null) {
                    return response()->json(
                        array_merge($existing, [
                            'duplicate' => true,
                        ])
                    );
                }

                // Simulate temporary Coarri service failures.
                if (
                    $type === 'COARRI' &&
                    $attempt <= config(
                        'smartgate.mock.coarri_fail_first'
                    )
                ) {
                    return response()->json([
                        'success' => false,
                        'message' => 'Temporary Coarri service unavailable.',
                        'attempt' => $attempt,
                        'mock' => true,
                    ], 503);
                }

                $result = [
                    'success' => true,
                    'mock' => true,
                    'duplicate' => false,
                    'integration_type' => $type,
                    'ticket_code' => $data['ticket_code'],
                    'idempotency_key' => $data['idempotency_key'],

                    'message' => $type === 'COARRI'
                        ? 'Gate-In event received.'
                        : 'Barrier opening simulated.',

                    'state' => $type === 'COARRI'
                        ? 'RECEIVED'
                        : 'OPEN',

                    'processed_at' => now()->toIso8601String(),
                ];

                Cache::forever($key, $result);

                return response()->json($result);
            }
        );
    }
}
