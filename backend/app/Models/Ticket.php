<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Ticket extends Model
{
    public const STATUS_PENDING = 'PENDING';

    public const STATUS_SCANNED_IN = 'SCANNED_IN';

    protected $attributes = [
        'status' => self::STATUS_PENDING,
    ];

    protected $fillable = [
        'ticket_code',
        'container_number',
        'truck_plate',
        'driver_name',
        'status',
        'scanned_at',
    ];

    protected function casts(): array
    {
        return [
            'scanned_at' => 'datetime',
        ];
    }

    public function gateCaptures(): HasMany
    {
        return $this->hasMany(GateCapture::class);
    }

    public function integrationLogs(): HasMany
    {
        return $this->hasMany(IntegrationLog::class);
    }

    public function isScannedIn(): bool
    {
        return $this->status === self::STATUS_SCANNED_IN;
    }
}
