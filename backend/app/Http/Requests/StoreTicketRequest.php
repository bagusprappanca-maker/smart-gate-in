<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class StoreTicketRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $normalized = [];

        foreach (['container_number', 'truck_plate'] as $field) {
            if (is_string($this->input($field))) {
                $normalized[$field] = strtoupper(
                    trim($this->input($field))
                );
            }
        }

        if (isset($normalized['truck_plate'])) {
            $normalized['truck_plate'] = preg_replace(
                '/\s+/',
                ' ',
                $normalized['truck_plate']
            );
        }

        if (is_string($this->input('driver_name'))) {
            $normalized['driver_name'] = trim(
                $this->input('driver_name')
            );
        }

        $this->merge($normalized);
    }

    public function rules(): array
    {
        return [
            'container_number' => [
                'required',
                'string',
                'max:30',
                'regex:/^[A-Z0-9-]+$/',
                'unique:tickets,container_number',
            ],
            'truck_plate' => [
                'required',
                'string',
                'max:20',
                'regex:/^[A-Z0-9 -]+$/',
            ],
            'driver_name' => [
                'required',
                'string',
                'min:2',
                'max:100',
            ],
            'ticket_code' => ['prohibited'],
            'status' => ['prohibited'],
            'scanned_at' => ['prohibited'],
        ];
    }

    public function messages(): array
    {
        return [
            'container_number.unique' => 'This container already has a registered ticket.',

            'container_number.regex' => 'Container number contains invalid characters.',

            'truck_plate.regex' => 'Truck plate contains invalid characters.',
        ];
    }
}
