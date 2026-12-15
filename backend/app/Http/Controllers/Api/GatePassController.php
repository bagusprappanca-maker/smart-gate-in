<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\GatePassService;
use App\Services\TicketService;
use Illuminate\Http\Response;

class GatePassController extends Controller
{
    public function __construct(
        private readonly TicketService $ticketService,
        private readonly GatePassService $gatePassService
    ) {}

    public function download(int $id): Response
    {
        $ticket = $this->ticketService->find($id);

        return $this->gatePassService->download($ticket);
    }
}
