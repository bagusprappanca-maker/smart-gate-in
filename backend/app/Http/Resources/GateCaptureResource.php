<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class GateCaptureResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'ticket_id' => $this->ticket_id,
            'camera_name' => $this->camera_name,
            'capture_type' => $this->capture_type,
            'source' => $this->source,
            'mime_type' => $this->mime_type,
            'file_size' => $this->file_size,

            'image_url' => '/api/gate-captures/'.$this->id.'/image',

            'captured_at' => $this->captured_at?->toIso8601String(),

            'ticket' => $this->whenLoaded('ticket', fn () => [
                'id' => $this->ticket->id,
                'ticket_code' => $this->ticket->ticket_code,
                'container_number' => $this->ticket->container_number,
                'truck_plate' => $this->ticket->truck_plate,
                'driver_name' => $this->ticket->driver_name,
            ]),
        ];
    }
}
