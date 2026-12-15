<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <title>Gate Pass - {{ $ticket->ticket_code }}</title>

    <style>
        @page {
            margin: 28px;
        }

        body {
            font-family: DejaVu Sans, sans-serif;
            font-size: 11px;
            color: #243447;
            margin: 0;
        }

        table {
            width: 100%;
            border-collapse: collapse;
        }

        .brand {
            font-size: 23px;
            font-weight: bold;
            color: #173552;
        }

        .subtitle {
            font-size: 9px;
            color: #64748b;
        }

        .header {
            border-bottom: 3px solid #173552;
            padding-bottom: 15px;
        }

        .document-title {
            text-align: center;
            font-size: 15px;
            font-weight: bold;
            margin: 24px 0 8px;
        }

        .document-subtitle {
            text-align: center;
            font-size: 10px;
            color: #64748b;
            margin-bottom: 20px;
        }

        .ticket-box {
            background-color: #f1f5f9;
            padding: 16px;
            text-align: center;
            border: 1px solid #dbe2ea;
        }

        .ticket-code {
            font-size: 14px;
            font-weight: bold;
            color: #173552;
            margin: 8px 0;
        }

        .status {
            font-size: 10px;
            font-weight: bold;
        }

        .pending {
            color: #a16207;
        }

        .scanned {
            color: #15803d;
        }

        .details {
            margin-top: 22px;
        }

        .details td {
            vertical-align: top;
        }

        .field {
            margin-bottom: 14px;
        }

        .label {
            font-size: 9px;
            color: #64748b;
            margin-bottom: 4px;
        }

        .value {
            font-size: 12px;
            font-weight: bold;
        }

        .qr-container {
            text-align: center;
            border: 1px solid #dbe2ea;
            padding: 8px;
        }

        .qr-image {
            width: 140px;
            height: 140px;
        }

        .instructions {
            margin-top: 25px;
            border-top: 1px solid #dbe2ea;
            padding-top: 15px;
            line-height: 1.7;
        }

        .footer {
            margin-top: 30px;
            border-top: 1px solid #dbe2ea;
            padding-top: 12px;
            font-size: 8px;
            color: #64748b;
        }
        /* Compact A5 layout */

        @page {
            margin: 22px;
        }

        .header {
            padding-bottom: 10px;
        }

        .document-title {
            margin: 16px 0 5px;
        }

        .document-subtitle {
            margin-bottom: 12px;
        }

        .ticket-box {
            padding: 10px;
        }

        .ticket-code {
            margin: 5px 0;
            font-size: 12px;
        }

        .details {
            margin-top: 14px;
        }

        .field {
            margin-bottom: 8px;
        }

        .label {
            margin-bottom: 2px;
        }

        .qr-container {
            padding: 5px;
        }

        .qr-image {
            width: 130px;
            height: 130px;
        }

        .instructions {
            margin-top: 14px;
            padding-top: 10px;
            line-height: 1.4;
            font-size: 10px;
        }

        .footer {
            margin-top: 14px;
            padding-top: 8px;
            page-break-inside: avoid;
        }
    </style>
</head>

<body>

    <div class="header">
        <table>
            <tr>
                <td>
                    <div class="brand">SMART GATE-IN</div>
                    <div class="subtitle">
                        TEMPORARY STORAGE FACILITY
                    </div>
                </td>
                <td style="text-align: right;">
                    <div class="subtitle">DOCUMENT</div>
                    <strong>GATE PASS</strong>
                </td>
            </tr>
        </table>
    </div>

    <div class="document-title">
        SURAT IZIN MASUK KENDARAAN
    </div>

    <div class="document-subtitle">
        Vehicle and Container Entry Permit
    </div>

    <div class="ticket-box">

        <div class="label">TICKET CODE</div>

        <div class="ticket-code">
            {{ $ticket->ticket_code }}
        </div>

        <div class="status {{ $ticket->isScannedIn() ? 'scanned' : 'pending' }}">
            {{ $ticket->status }}
        </div>

    </div>

    <table class="details">
        <tr>
            <td style="width: 58%;">

                <div class="field">
                    <div class="label">CONTAINER NUMBER</div>
                    <div class="value">
                        {{ $ticket->container_number }}
                    </div>
                </div>

                <div class="field">
                    <div class="label">TRUCK PLATE</div>
                    <div class="value">
                        {{ $ticket->truck_plate }}
                    </div>
                </div>

                <div class="field">
                    <div class="label">DRIVER NAME</div>
                    <div class="value">
                        {{ $ticket->driver_name }}
                    </div>
                </div>

                <div class="field">
                    <div class="label">CREATED AT</div>
                    <div class="value">
                        {{ $ticket->created_at->copy()->timezone('Asia/Jakarta')->format('d M Y H:i') }}
                        WIB
                    </div>
                </div>

                <div class="field">
                    <div class="label">GATE-IN TIME</div>
                    <div class="value">
                        @if ($ticket->scanned_at)
                            {{ $ticket->scanned_at->copy()->timezone('Asia/Jakarta')->format('d M Y H:i') }}
                            WIB
                        @else
                            Not scanned yet
                        @endif
                    </div>
                </div>

            </td>

            <td style="width: 42%;">

                <div class="qr-container">

                    <img
                        src="{{ $qrCode }}"
                        class="qr-image"
                        alt="Gate-In QR Code"
                    >

                    <div style="font-size: 10px; font-weight: bold;">
                        SCAN AT GATE-IN
                    </div>

                    <div class="subtitle" style="margin-top: 5px;">
                        Single-use ticket
                    </div>

                </div>

            </td>
        </tr>
    </table>

    <div class="instructions">
        <strong>INSTRUCTIONS</strong>

        <div>
            1. Present this Gate Pass to the gate operator.
        </div>

        <div>
            2. Scan the QR Code for ticket validation.
        </div>

        <div>
            3. Each ticket is valid for one Gate-In transaction.
        </div>

        <div>
            4. Follow the gate operator's instructions.
        </div>
    </div>

    <div class="footer">

        <table>
            <tr>
                <td>
                    Smart Gate-In System<br>
                    System Generated Document
                </td>

                <td style="text-align: right;">
                    Generated at<br>
                    {{ $generatedAt->copy()->timezone('Asia/Jakarta')->format('d M Y H:i:s') }}
                    WIB
                </td>
            </tr>
        </table>

    </div>

</body>
</html>