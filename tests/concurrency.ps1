param(
    [Parameter(Mandatory = $true)]
    [string]$Token,

    [int]$Requests = 10,

    [string]$BaseUrl = "http://localhost:8000"
)

$ErrorActionPreference = "Stop"

if ($Requests -lt 2) {
    throw "Requests must be at least 2."
}

$headers = @{
    Accept = "application/json"
    Authorization = "Bearer $Token"
}

# Create a fresh ticket
$container = "TEST-" + [Guid]::NewGuid().ToString("N").Substring(0,16).ToUpper()

$ticketBody = @{
    container_number = $container
    truck_plate = "B 9999 TEST"
    driver_name = "Concurrency Test Driver"
} | ConvertTo-Json -Compress

$ticket = Invoke-RestMethod `
    -Uri "$BaseUrl/api/tickets" `
    -Method Post `
    -ContentType "application/json" `
    -Headers $headers `
    -Body $ticketBody

if (-not $ticket.success) {
    throw "Failed to create test ticket."
}

$ticketCode = $ticket.data.ticket_code
$ticketId = $ticket.data.id

if (-not $ticketCode -or -not $ticketId) {
    throw "Invalid ticket response."
}

$endpoint = "$BaseUrl/api/gate/scan"

$startAt = [DateTime]::UtcNow.AddSeconds(30)

Write-Host ""
Write-Host "SMART GATE-IN CONCURRENCY TEST" -ForegroundColor Cyan
Write-Host "Ticket ID: $ticketId"
Write-Host "Ticket Code: $ticketCode"
Write-Host "Container: $container"
Write-Host "Parallel Requests: $Requests"
Write-Host ""

$jobs = foreach ($i in 1..$Requests) {

    Start-Job -ArgumentList `
        $i, $endpoint, $ticketCode, $Token, $startAt `
        -ScriptBlock {

        param($Id, $Endpoint, $Code, $AccessToken, $StartAt)

        $requestFile = [System.IO.Path]::GetTempFileName()
        $responseFile = [System.IO.Path]::GetTempFileName()

        $status = 0
        $success = $false
        $errorCode = ""
        $errorMessage = ""
        $duration = 0

        try {

            $body = @{
                ticket_code = $Code
            } | ConvertTo-Json -Compress

            [System.IO.File]::WriteAllText(
                $requestFile,
                $body,
                [System.Text.UTF8Encoding]::new($false)
            )

            while ([DateTime]::UtcNow -lt $StartAt) {
                Start-Sleep -Milliseconds 10
            }

            $actualStart = [DateTime]::UtcNow
            $timer = [System.Diagnostics.Stopwatch]::StartNew()

            $curlStatus = & curl.exe `
                --silent `
                --show-error `
                --max-time 60 `
                --request POST `
                --header "Accept: application/json" `
                --header "Authorization: Bearer $AccessToken" `
                --header "Content-Type: application/json" `
                --data-binary "@$requestFile" `
                --output $responseFile `
                --write-out "%{http_code}" `
                $Endpoint

            $curlExitCode = $LASTEXITCODE

            $timer.Stop()
            $duration = $timer.ElapsedMilliseconds

            if ($curlStatus -match '^\d{3}$') {
                $status = [int]$curlStatus
            }

            if ($curlExitCode -ne 0) {
                $errorMessage = "Curl exit code: $curlExitCode"
            }

            $content = [System.IO.File]::ReadAllText(
                $responseFile
            )

            if (-not [string]::IsNullOrWhiteSpace($content)) {

                try {
                    $json = ConvertFrom-Json `
                        -InputObject $content `
                        -ErrorAction Stop

                    $success = $json.success -eq $true
                    $errorCode = [string]$json.code

                } catch {
                    $errorMessage = "Invalid JSON response"
                }

            } else {
                $errorMessage = "Empty response body"
            }

        } catch {

            $errorMessage = $_.Exception.Message

        } finally {

            Remove-Item $requestFile `
                -Force -ErrorAction SilentlyContinue

            Remove-Item $responseFile `
                -Force -ErrorAction SilentlyContinue
        }

        [PSCustomObject]@{
            Request = $Id
            Status = $status
            Success = $success
            Code = $errorCode
            StartedAt = $actualStart
            DurationMs = $duration
            Error = $errorMessage
        }
    }
}

$results = @($jobs | Wait-Job | Receive-Job)

$jobs | Remove-Job

$results |
    Sort-Object Request |
    Format-Table Request, Status, Success, Code, DurationMs, Error -AutoSize

$accepted = @(
    $results | Where-Object {
        $_.Status -eq 200 -and $_.Success
    }
).Count

$rejected = @(
    $results | Where-Object {
        $_.Status -eq 409 -and
        $_.Code -eq "ALREADY_SCANNED" -and
        -not $_.Success
    }
).Count

$unexpected = $Requests - $accepted - $rejected

$finalTicket = Invoke-RestMethod `
    -Uri "$BaseUrl/api/tickets/$ticketId" `
    -Headers $headers

Write-Host ""
Write-Host "========== TEST SUMMARY ==========" -ForegroundColor Cyan
Write-Host "Accepted: $accepted" -ForegroundColor Green
Write-Host "Rejected: $rejected" -ForegroundColor Yellow
Write-Host "Unexpected: $unexpected"
Write-Host "Final Ticket Status: $($finalTicket.data.status)"
Write-Host "Scanned At: $($finalTicket.data.scanned_at)"
Write-Host "=================================="

if (
    $results.Count -eq $Requests -and
    $accepted -eq 1 -and
    $rejected -eq ($Requests - 1) -and
    $finalTicket.data.status -eq "SCANNED_IN"
) {
    Write-Host "TEST PASSED" -ForegroundColor Green
    exit 0
}

Write-Host "TEST FAILED" -ForegroundColor Red
exit 1