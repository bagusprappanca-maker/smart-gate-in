<?php

namespace App\Services;

use App\Models\GateCapture;
use App\Models\Ticket;
use Illuminate\Support\Facades\Cache;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class GateCaptureService
{
    public function capture(int $ticketId): GateCapture
    {
        return Cache::lock(
            'gate:capture:'.$ticketId,
            60
        )->block(5, function () use ($ticketId) {

            $ticket = Ticket::findOrFail($ticketId);

            if (! $ticket->isScannedIn()) {
                throw new RuntimeException(
                    'Ticket has not been scanned.'
                );
            }

            $cameraName = config('smartgate.camera.name');

            $disk = Storage::disk('gate_captures');

            $existing = GateCapture::query()
                ->where('ticket_id', $ticket->id)
                ->where('camera_name', $cameraName)
                ->where('capture_type', GateCapture::TYPE_FRONT)
                ->first();

            if (
                $existing &&
                $disk->exists($existing->image_path)
            ) {
                return $existing;
            }

            $capturedAt = now();

            $image = imagecreatetruecolor(960, 540);

            if ($image === false) {
                throw new RuntimeException(
                    'Cannot create mock CCTV image.'
                );
            }

            $sky = imagecolorallocate($image, 91, 113, 133);
            $road = imagecolorallocate($image, 48, 52, 58);
            $white = imagecolorallocate($image, 245, 245, 245);
            $black = imagecolorallocate($image, 15, 20, 25);
            $yellow = imagecolorallocate($image, 245, 200, 40);
            $blue = imagecolorallocate($image, 40, 85, 130);
            $green = imagecolorallocate($image, 70, 200, 120);
            $gray = imagecolorallocate($image, 180, 190, 200);

            imagefilledrectangle(
                $image, 0, 0, 960, 540, $sky
            );

            imagefilledrectangle(
                $image, 0, 270, 960, 540, $road
            );

            // Road markings
            imageline($image, 80, 540, 380, 270, $white);
            imageline($image, 880, 540, 580, 270, $white);

            // Gate structure
            imagefilledrectangle(
                $image, 115, 110, 145, 390, $gray
            );

            imagefilledrectangle(
                $image, 815, 110, 845, 390, $gray
            );

            imagefilledrectangle(
                $image, 115, 100, 845, 125, $gray
            );

            // Simulated cargo container
            imagefilledrectangle(
                $image, 285, 155, 675, 365, $blue
            );

            for ($x = 300; $x < 675; $x += 25) {
                imageline(
                    $image, $x, 155, $x, 365, $gray
                );
            }

            // Truck cabin
            imagefilledrectangle(
                $image, 350, 300, 610, 440, $white
            );

            // Windshield
            imagefilledrectangle(
                $image, 375, 320, 585, 370, $black
            );

            // Wheels
            imagefilledellipse(
                $image, 370, 445, 65, 65, $black
            );

            imagefilledellipse(
                $image, 590, 445, 65, 65, $black
            );

            // Vehicle plate
            imagefilledrectangle(
                $image, 410, 402, 550, 425, $yellow
            );

            imagestring(
                $image, 4, 420, 407,
                substr($ticket->truck_plate, 0, 20),
                $black
            );

            // CCTV overlay
            imagefilledrectangle(
                $image, 0, 0, 960, 70, $black
            );

            imagefilledrectangle(
                $image, 0, 475, 960, 540, $black
            );

            imagestring(
                $image, 5, 20, 12,
                $cameraName.' | MOCK CCTV',
                $white
            );

            imagestring(
                $image, 5, 20, 38,
                $capturedAt->format('Y-m-d H:i:s').' UTC',
                $white
            );

            imagestring(
                $image, 5, 750, 12,
                'SIMULATION',
                $yellow
            );

            imagestring(
                $image, 5, 20, 485,
                'CONTAINER: '.$ticket->container_number,
                $white
            );

            imagestring(
                $image, 5, 20, 510,
                'TICKET: '.$ticket->ticket_code,
                $white
            );

            imagestring(
                $image, 5, 760, 510,
                'GATE-IN OK',
                $green
            );

            ob_start();

            try {
                if (! imagejpeg($image, null, 90)) {
                    throw new RuntimeException(
                        'Cannot encode CCTV JPEG.'
                    );
                }

                $jpeg = ob_get_contents();

            } finally {
                ob_end_clean();
            }

            if (! is_string($jpeg) || $jpeg === '') {
                throw new RuntimeException(
                    'Empty CCTV snapshot.'
                );
            }

            $path = 'ticket-'.$ticket->id.'/front.jpg';

            $disk->put($path, $jpeg);

            return GateCapture::updateOrCreate(
                [
                    'ticket_id' => $ticket->id,
                    'camera_name' => $cameraName,
                    'capture_type' => GateCapture::TYPE_FRONT,
                ],
                [
                    'source' => GateCapture::SOURCE_MOCK,
                    'disk' => 'gate_captures',
                    'image_path' => $path,
                    'mime_type' => 'image/jpeg',
                    'file_size' => strlen($jpeg),
                    'captured_at' => $capturedAt,
                ]
            );

        });
    }
}
