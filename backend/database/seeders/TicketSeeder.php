<?php

namespace Database\Seeders;

use App\Models\Ticket;
use Illuminate\Database\Seeder;

class TicketSeeder extends Seeder
{
    public function run(): void
    {
        $tickets = [
            [
                'ticket_code' => 'SGI-DEMO-0001',
                'container_number' => 'MSCU1234566',
                'truck_plate' => 'B 9123 UEA',
                'driver_name' => 'Andi Pratama',
            ],
            [
                'ticket_code' => 'SGI-DEMO-0002',
                'container_number' => 'TGHU2345678',
                'truck_plate' => 'B 8234 KJA',
                'driver_name' => 'Budi Santoso',
            ],
            [
                'ticket_code' => 'SGI-DEMO-0003',
                'container_number' => 'CMAU3456788',
                'truck_plate' => 'D 9345 AB',
                'driver_name' => 'Dedi Kurniawan',
            ],
            [
                'ticket_code' => 'SGI-DEMO-0004',
                'container_number' => 'OOLU4567890',
                'truck_plate' => 'B 7456 XYZ',
                'driver_name' => 'Agus Setiawan',
            ],
            [
                'ticket_code' => 'SGI-DEMO-0005',
                'container_number' => 'TRHU5678909',
                'truck_plate' => 'F 8567 CD',
                'driver_name' => 'Rudi Hartono',
            ],
        ];

        foreach ($tickets as $ticket) {
            Ticket::firstOrCreate(
                [
                    'container_number' =>
                        $ticket['container_number'],
                ],
                array_merge($ticket, [
                    'status' => Ticket::STATUS_PENDING,
                    'scanned_at' => null,
                ])
            );
        }
    }
}