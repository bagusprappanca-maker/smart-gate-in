<?php

namespace App\Http\Controllers\Api;

use App\Exceptions\ApiException;
use App\Http\Controllers\Controller;
use App\Http\Resources\GateCaptureResource;
use App\Models\GateCapture;
use App\Support\ApiResponse;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class GateCaptureController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'ticket_id' => ['nullable', 'integer', 'min:1'],
            'camera_name' => ['nullable', 'string', 'max:100'],
            'capture_type' => ['nullable', 'in:FRONT,REAR,PLATE,CONTAINER'],
            'source' => ['nullable', 'in:MOCK,WEBCAM,CCTV'],
            'page' => ['nullable', 'integer', 'min:1'],
            'per_page' => ['nullable', 'integer', 'min:1', 'max:100'],
        ]);

        $captures = GateCapture::query()
            ->with('ticket:id,ticket_code,container_number,truck_plate,driver_name')
            ->when(
                $filters['ticket_id'] ?? null,
                fn ($query, $value) => $query->where('ticket_id', $value)
            )
            ->when(
                $filters['camera_name'] ?? null,
                fn ($query, $value) => $query->where('camera_name', $value)
            )
            ->when(
                $filters['capture_type'] ?? null,
                fn ($query, $value) => $query->where('capture_type', $value)
            )
            ->when(
                $filters['source'] ?? null,
                fn ($query, $value) => $query->where('source', $value)
            )
            ->when(
                $filters['search'] ?? null,
                function ($query, $value) {
                    $search = '%'.trim($value).'%';

                    $query->whereHas('ticket', function ($ticket) use ($search) {
                        $ticket->where(function ($fields) use ($search) {
                            $fields
                                ->where('ticket_code', 'ilike', $search)
                                ->orWhere('container_number', 'ilike', $search)
                                ->orWhere('truck_plate', 'ilike', $search)
                                ->orWhere('driver_name', 'ilike', $search);
                        });
                    });
                }
            )
            ->latest('id')
            ->paginate($filters['per_page'] ?? 10)
            ->withQueryString();

        return ApiResponse::success(
            data: GateCaptureResource::collection(
                $captures->getCollection()
            )->resolve($request),

            message: 'Gate captures retrieved successfully.',

            meta: [
                'current_page' => $captures->currentPage(),
                'last_page' => $captures->lastPage(),
                'per_page' => $captures->perPage(),
                'total' => $captures->total(),
                'from' => $captures->firstItem(),
                'to' => $captures->lastItem(),
            ]
        );
    }

    public function image(int $id): StreamedResponse
    {
        $capture = GateCapture::find($id);

        if (! $capture) {
            throw new ApiException(
                'Gate capture not found.',
                404,
                'CAPTURE_NOT_FOUND'
            );
        }

        $storage = Storage::disk($capture->disk);

        if (! $storage->exists($capture->image_path)) {
            throw new ApiException(
                'Capture image not found.',
                404,
                'CAPTURE_IMAGE_NOT_FOUND'
            );
        }

        return $storage->response(
            $capture->image_path,
            'gate-capture-'.$capture->id.'.jpg',
            [
                'Content-Type' => $capture->mime_type,
                'Cache-Control' => 'private, no-store',
            ]
        );
    }
}
