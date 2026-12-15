<?php

namespace App\Services;

use App\Models\Ticket;
use Barryvdh\DomPDF\Facade\Pdf;
use Endroid\QrCode\Builder\Builder;
use Endroid\QrCode\Encoding\Encoding;
use Endroid\QrCode\ErrorCorrectionLevel;
use Endroid\QrCode\Writer\PngWriter;
use Illuminate\Http\Response;

class GatePassService
{
    public function download(Ticket $ticket): Response
    {
        $builder = new Builder(
            writer: new PngWriter,
            data: $ticket->ticket_code,
            encoding: new Encoding('UTF-8'),
            errorCorrectionLevel: ErrorCorrectionLevel::Medium,
            size: 300,
            margin: 20
        );

        $qrCode = $builder->build();

        $pdf = Pdf::loadView(
            'pdf.gate-pass',
            [
                'ticket' => $ticket,
                'qrCode' => $qrCode->getDataUri(),
                'generatedAt' => now(),
            ]
        )->setPaper('a5', 'portrait');

        return $pdf->download(
            'gate-pass-'.$ticket->ticket_code.'.pdf'
        )->withHeaders([
            'Cache-Control' => 'private, no-store',
        ]);
    }
}
