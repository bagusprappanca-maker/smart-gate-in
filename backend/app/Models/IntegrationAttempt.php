<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class IntegrationAttempt extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'integration_log_id',
        'attempt_number',
        'request_payload',
        'response_payload',
        'response_status',
        'duration_ms',
        'error_message',
        'attempted_at',
    ];

    protected function casts(): array
    {
        return [
            'attempt_number' => 'integer',
            'request_payload' => 'array',
            'response_payload' => 'array',
            'response_status' => 'integer',
            'duration_ms' => 'integer',
            'attempted_at' => 'datetime',
        ];
    }

    public function integrationLog(): BelongsTo
    {
        return $this->belongsTo(IntegrationLog::class);
    }
}
