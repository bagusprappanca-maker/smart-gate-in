<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class UserSeeder extends Seeder
{
    public function run(): void
    {
        if (! app()->environment('local', 'testing')) {
            return;
        }

        User::firstOrCreate(
            [
                'email' => 'operator@smartgate.test',
            ],
            [
                'name' => 'Gate Operator',
                'password' => Hash::make('SmartGate2026!'),
                'email_verified_at' => now(),
            ]
        );
    }
}
