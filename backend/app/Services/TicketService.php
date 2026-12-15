<?php

namespace App\Services;

use App\Exceptions\ApiException;
use App\Models\Ticket;
use Illuminate\Contracts\Pagination\LengthAwarePaginator;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Support\Str;

class TicketService
{
    public function paginate(
        array $filters
    ): LengthAwarePaginator {
        $query = Ticket::query();

        if (isset($filters['search']) && $filters['search'] !== '') {
            $search = '%'.$filters['search'].'%';

            $query->where(function ($query) use ($search) {
                $query
                    ->where('ticket_code', 'ilike', $search)
                    ->orWhere('container_number', 'ilike', $search)
                    ->orWhere('truck_plate', 'ilike', $search)
                    ->orWhere('driver_name', 'ilike', $search);
            });
        }

        if (! empty($filters['status'])) {
            $query->where(
                'status',
                $filters['status']
            );
        }

        $sort = $filters['sort'] ?? 'created_at';
        $direction = $filters['direction'] ?? 'desc';

        return $query
            ->orderBy($sort, $direction)
            ->orderBy('id', 'desc')
            ->paginate($filters['per_page'] ?? 10)
            ->withQueryString();
    }

    public function create(array $data): Ticket
    {
        try {
            return Ticket::create([
                'ticket_code' => $this->generateTicketCode(),
                'container_number' => $data['container_number'],
                'truck_plate' => $data['truck_plate'],
                'driver_name' => $data['driver_name'],
                'status' => Ticket::STATUS_PENDING,
                'scanned_at' => null,
            ]);
        } catch (UniqueConstraintViolationException $e) {
            throw new ApiException(
                'A ticket with this identifier already exists.',
                409,
                'DUPLICATE_TICKET'
            );
        }
    }

    public function find(int $id): Ticket
    {
        $ticket = Ticket::find($id);

        if (! $ticket) {
            throw new ApiException(
                'Ticket not found.',
                404,
                'TICKET_NOT_FOUND'
            );
        }

        return $ticket;
    }

    private function generateTicketCode(): string
    {
        return 'SGI-'.now()->format('Ymd').'-'
            .strtoupper((string) Str::ulid());
    }
}
