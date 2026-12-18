<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        $isLocal = app()->environment('local', 'testing');

        $demoEnabled = filter_var(
            env('DEMO_SEED_ENABLED', false),
            FILTER_VALIDATE_BOOLEAN
        );

        if (! $isLocal && ! $demoEnabled) {
            return;
        }

        $password = $isLocal
            ? 'SmartGate2026!'
            : env('DEMO_OPERATOR_PASSWORD');

        if (! is_string($password) || strlen($password) < 12) {
            throw new \RuntimeException(
                'Demo operator password must contain at least 12 characters.'
            );
        }

        User::firstOrCreate(
            [
                'email' => 'operator@smartgate.test',
            ],
            [
                'name' => 'Gate Operator',
                'password' => Hash::make($password),
                'email_verified_at' => now(),
            ]
        );
    }
}