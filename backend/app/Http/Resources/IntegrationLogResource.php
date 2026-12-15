<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class IntegrationLogResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'ticket_id' => $this->ticket_id,
            'integration_type' => $this->integration_type,
            'idempotency_key' => $this->idempotency_key,
            'status' => $this->status,
            'retry_count' => $this->retry_count,
            'request_payload' => $this->request_payload,
            'response_payload' => $this->response_payload,
            'response_status' => $this->response_status,
            'error_message' => $this->error_message,

            'ticket' => new TicketResource(
                $this->whenLoaded('ticket')
            ),

            'attempts' => $this->whenLoaded(
                'attempts',
                fn () => $this->attempts->map(
                    fn ($attempt) => [
                        'id' => $attempt->id,
                        'attempt_number' => $attempt->attempt_number,
                        'request_payload' => $attempt->request_payload,
                        'response_payload' => $attempt->response_payload,
                        'response_status' => $attempt->response_status,
                        'duration_ms' => $attempt->duration_ms,
                        'error_message' => $attempt->error_message,

                        'attempted_at' => $attempt->attempted_at?->toIso8601String(),
                    ]
                )->values()
            ),

            'created_at' => $this->created_at?->toIso8601String(),

            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
