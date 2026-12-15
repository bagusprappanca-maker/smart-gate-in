<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

class TicketResource extends JsonResource
{
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'ticket_code' => $this->ticket_code,
            'container_number' => $this->container_number,
            'truck_plate' => $this->truck_plate,
            'driver_name' => $this->driver_name,
            'status' => $this->status,
            'pdf_url' => '/api/tickets/'.$this->id.'/pdf',
            'scanned_at' => $this->scanned_at?->toIso8601String(),
            'created_at' => $this->created_at?->toIso8601String(),
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
