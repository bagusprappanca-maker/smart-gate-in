<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Resources\IntegrationLogResource;
use App\Models\IntegrationLog;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class IntegrationLogController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],

            'ticket_id' => ['nullable', 'integer', 'min:1'],

            'status' => [
                'nullable',
                'in:PENDING,PROCESSING,SUCCESS,FAILED',
            ],

            'integration_type' => [
                'nullable',
                'in:COARRI,BARRIER_GATE',
            ],

            'page' => ['nullable', 'integer', 'min:1'],

            'per_page' => [
                'nullable',
                'integer',
                'min:1',
                'max:100',
            ],
        ]);

        $logs = IntegrationLog::query()
            ->with([
                'ticket',
                'attempts' => fn ($query) => $query->orderBy('attempt_number'),
            ])
            ->when(
                $filters['search'] ?? null,
                function ($query, $value) {
                    $query->whereHas('ticket', function ($ticket) use ($value) {
                        $ticket->where(function ($search) use ($value) {
                            $search
                                ->where('ticket_code', 'ilike', "%{$value}%")
                                ->orWhere('container_number', 'ilike', "%{$value}%")
                                ->orWhere('truck_plate', 'ilike', "%{$value}%");
                        });
                    });
                }
            )
            ->when(
                $filters['ticket_id'] ?? null,
                fn ($query, $value) => $query->where('ticket_id', $value)
            )
            ->when(
                $filters['status'] ?? null,
                fn ($query, $value) => $query->where('status', $value)
            )
            ->when(
                $filters['integration_type'] ?? null,
                fn ($query, $value) => $query->where('integration_type', $value)
            )
            ->latest('id')
            ->paginate($filters['per_page'] ?? 10);

        return ApiResponse::success(
            data: IntegrationLogResource::collection(
                $logs->getCollection()
            )->resolve($request),

            message: 'Integration logs retrieved successfully.',

            meta: [
                'current_page' => $logs->currentPage(),
                'last_page' => $logs->lastPage(),
                'per_page' => $logs->perPage(),
                'total' => $logs->total(),
            ]
        );
    }
}
