<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;

class ScanTicketRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        if (is_string($this->input('ticket_code'))) {
            $this->merge([
                'ticket_code' => strtoupper(
                    trim($this->input('ticket_code'))
                ),
            ]);
        }
    }

    public function rules(): array
    {
        return [
            'ticket_code' => [
                'required',
                'string',
                'max:40',
                'regex:/^[A-Z0-9-]+$/',
            ],
        ];
    }

    public function messages(): array
    {
        return [
            'ticket_code.required' => 'Please scan or enter a ticket code.',

            'ticket_code.regex' => 'Invalid ticket code format.',
        ];
    }
}
