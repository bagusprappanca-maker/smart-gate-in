<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class GateCapture extends Model
{
    public const SOURCE_MOCK = 'MOCK';

    public const SOURCE_WEBCAM = 'WEBCAM';

    public const SOURCE_CCTV = 'CCTV';

    public const TYPE_FRONT = 'FRONT';

    public const TYPE_REAR = 'REAR';

    public const TYPE_PLATE = 'PLATE';

    public const TYPE_CONTAINER = 'CONTAINER';

    protected $fillable = [
        'ticket_id',
        'camera_name',
        'capture_type',
        'source',
        'disk',
        'image_path',
        'mime_type',
        'file_size',
        'captured_at',
    ];

    protected function casts(): array
    {
        return [
            'file_size' => 'integer',
            'captured_at' => 'datetime',
        ];
    }

    public function ticket(): BelongsTo
    {
        return $this->belongsTo(Ticket::class);
    }
}
