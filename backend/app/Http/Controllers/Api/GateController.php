<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\ScanTicketRequest;
use App\Http\Resources\TicketResource;
use App\Services\GateScanService;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;

class GateController extends Controller
{
    public function __construct(
        private readonly GateScanService $gateScanService
    ) {}

    public function scan(
        ScanTicketRequest $request
    ): JsonResponse {
        $ticket = $this->gateScanService->scan(
            $request->validated('ticket_code')
        );

        return ApiResponse::success(
            data: new TicketResource($ticket),
            message: 'Gate-In accepted. Integrations pending.'
        );
    }
}
