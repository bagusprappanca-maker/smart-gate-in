<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class IntegrationLog extends Model
{
    public const TYPE_COARRI = 'COARRI';

    public const TYPE_BARRIER_GATE = 'BARRIER_GATE';

    public const STATUS_PENDING = 'PENDING';

    public const STATUS_PROCESSING = 'PROCESSING';

    public const STATUS_SUCCESS = 'SUCCESS';

    public const STATUS_FAILED = 'FAILED';

    protected $attributes = [
        'status' => self::STATUS_PENDING,
        'retry_count' => 0,
    ];

    protected $fillable = [
        'ticket_id',
        'integration_type',
        'idempotency_key',
        'request_payload',
        'response_payload',
        'response_status',
        'status',
        'retry_count',
        'error_message',
    ];

    protected function casts(): array
    {
        return [
            'request_payload' => 'array',
            'response_payload' => 'array',
            'response_status' => 'integer',
            'retry_count' => 'integer',
        ];
    }

    public function ticket(): BelongsTo
    {
        return $this->belongsTo(Ticket::class);
    }

    public function attempts(): HasMany
    {
        return $this->hasMany(IntegrationAttempt::class);
    }

    public function isSuccessful(): bool
    {
        return $this->status === self::STATUS_SUCCESS;
    }
}
