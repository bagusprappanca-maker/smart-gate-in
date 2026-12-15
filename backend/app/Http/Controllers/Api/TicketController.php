<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ListTicketRequest;
use App\Http\Requests\StoreTicketRequest;
use App\Http\Resources\TicketResource;
use App\Services\TicketService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class TicketController extends Controller
{
    public function __construct(
        private readonly TicketService $ticketService
    ) {}

    public function index(
        ListTicketRequest $request
    ): JsonResponse {
        $tickets = $this->ticketService->paginate(
            $request->validated()
        );

        return ApiResponse::success(
            data: TicketResource::collection(
                $tickets->getCollection()
            )->resolve($request),

            message: 'Tickets retrieved successfully.',

            meta: [
                'current_page' => $tickets->currentPage(),
                'last_page' => $tickets->lastPage(),
                'per_page' => $tickets->perPage(),
                'total' => $tickets->total(),
                'from' => $tickets->firstItem(),
                'to' => $tickets->lastItem(),
            ]
        );
    }

    public function store(
        StoreTicketRequest $request
    ): JsonResponse {
        $ticket = $this->ticketService->create(
            $request->validated()
        );

        return ApiResponse::success(
            data: new TicketResource($ticket),
            message: 'Ticket created successfully.',
            status: 201
        );
    }

    public function show(int $id): JsonResponse
    {
        $ticket = $this->ticketService->find($id);

        return ApiResponse::success(
            data: new TicketResource($ticket),
            message: 'Ticket retrieved successfully.'
        );
    }
}
