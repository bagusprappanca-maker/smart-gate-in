
<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // 1. Master data tiket Gate-In
        Schema::create('tickets', function (Blueprint $table) {
            $table->id();
            $table->string('ticket_code', 40)->unique();
            $table->string('container_number', 30)->unique();
            $table->string('truck_plate', 20);
            $table->string('driver_name', 100);

            $table->string('status', 20)
                ->default('PENDING')
                ->index();

            $table->timestampTz('scanned_at')->nullable();
            $table->timestampsTz();

            $table->index('created_at');
        });

        DB::statement("
            ALTER TABLE tickets
            ADD CONSTRAINT tickets_status_check
            CHECK (status IN ('PENDING', 'SCANNED_IN'))
        ");

        DB::statement("
            ALTER TABLE tickets
            ADD CONSTRAINT tickets_scanned_at_check
            CHECK (
                (status = 'PENDING' AND scanned_at IS NULL)
                OR
                (status = 'SCANNED_IN' AND scanned_at IS NOT NULL)
            )
        ");

        // 2. Dokumentasi snapshot CCTV
        Schema::create('gate_captures', function (Blueprint $table) {
            $table->id();

            $table->foreignId('ticket_id')
                ->constrained('tickets')
                ->restrictOnDelete();

            $table->string('camera_name', 100);
            $table->string('capture_type', 20);
            $table->string('source', 20)->default('MOCK');

            $table->string('disk', 30)->default('gate_captures');
            $table->string('image_path', 255);
            $table->string('mime_type', 50);
            $table->unsignedBigInteger('file_size');

            $table->timestampTz('captured_at');
            $table->timestampsTz();

            $table->unique(['disk', 'image_path']);
            $table->unique([
                'ticket_id',
                'camera_name',
                'capture_type',
            ]);

            $table->index('captured_at');
        });

        DB::statement("
            ALTER TABLE gate_captures
            ADD CONSTRAINT gate_captures_source_check
            CHECK (source IN ('MOCK', 'WEBCAM', 'CCTV'))
        ");

        DB::statement("
            ALTER TABLE gate_captures
            ADD CONSTRAINT gate_captures_type_check
            CHECK (
                capture_type IN (
                    'FRONT', 'REAR', 'PLATE', 'CONTAINER'
                )
            )
        ");

        DB::statement('
            ALTER TABLE gate_captures
            ADD CONSTRAINT gate_captures_size_check
            CHECK (file_size > 0)
        ');

        // 3. Ringkasan integrasi eksternal
        Schema::create('integration_logs', function (Blueprint $table) {
            $table->id();

            $table->foreignId('ticket_id')
                ->constrained('tickets')
                ->restrictOnDelete();

            $table->string('integration_type', 30);
            $table->string('idempotency_key', 100)->unique();

            $table->jsonb('request_payload');
            $table->jsonb('response_payload')->nullable();
            $table->unsignedSmallInteger('response_status')->nullable();

            $table->string('status', 20)
                ->default('PENDING')
                ->index();

            $table->unsignedInteger('retry_count')->default(0);
            $table->text('error_message')->nullable();

            $table->timestampsTz();

            $table->unique([
                'ticket_id',
                'integration_type',
            ]);
        });

        DB::statement("
            ALTER TABLE integration_logs
            ADD CONSTRAINT integration_type_check
            CHECK (
                integration_type IN ('COARRI', 'BARRIER_GATE')
            )
        ");

        DB::statement("
            ALTER TABLE integration_logs
            ADD CONSTRAINT integration_status_check
            CHECK (
                status IN (
                    'PENDING',
                    'PROCESSING',
                    'SUCCESS',
                    'FAILED'
                )
            )
        ");

        DB::statement('
            ALTER TABLE integration_logs
            ADD CONSTRAINT integration_retry_count_check
            CHECK (retry_count >= 0)
        ');

        DB::statement('
            ALTER TABLE integration_logs
            ADD CONSTRAINT integration_response_status_check
            CHECK (
                response_status IS NULL
                OR response_status BETWEEN 100 AND 599
            )
        ');

        // 4. Riwayat setiap percobaan integrasi
        Schema::create('integration_attempts', function (Blueprint $table) {
            $table->id();

            $table->foreignId('integration_log_id')
                ->constrained('integration_logs')
                ->restrictOnDelete();

            $table->unsignedInteger('attempt_number');

            $table->jsonb('request_payload');
            $table->jsonb('response_payload')->nullable();
            $table->unsignedSmallInteger('response_status')->nullable();

            $table->unsignedInteger('duration_ms')->default(0);
            $table->text('error_message')->nullable();

            $table->timestampTz('attempted_at');

            $table->unique([
                'integration_log_id',
                'attempt_number',
            ]);

            $table->index('attempted_at');
        });

        DB::statement('
            ALTER TABLE integration_attempts
            ADD CONSTRAINT integration_attempt_number_check
            CHECK (attempt_number > 0 AND duration_ms >= 0)
        ');

        DB::statement('
            ALTER TABLE integration_attempts
            ADD CONSTRAINT attempt_response_status_check
            CHECK (
                response_status IS NULL
                OR response_status BETWEEN 100 AND 599
            )
        ');
    }

    public function down(): void
    {
        Schema::dropIfExists('integration_attempts');
        Schema::dropIfExists('integration_logs');
        Schema::dropIfExists('gate_captures');
        Schema::dropIfExists('tickets');
    }
};
