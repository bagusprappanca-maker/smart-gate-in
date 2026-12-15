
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
$startAt = [DateTime]::UtcNow.AddSeconds(20)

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

        $body = @{
            ticket_code = $Code
        } | ConvertTo-Json -Compress

        $headers = @{
            Accept = "application/json"
            Authorization = "Bearer $AccessToken"
        }

        while ([DateTime]::UtcNow -lt $StartAt) {
            Start-Sleep -Milliseconds 10
        }

        $actualStart = [DateTime]::UtcNow
        $timer = [System.Diagnostics.Stopwatch]::StartNew()

        $status = 0
        $content = ""

        try {
            $response = Invoke-WebRequest `
                -Uri $Endpoint `
                -Method Post `
                -ContentType "application/json" `
                -Headers $headers `
                -Body $body `
                -UseBasicParsing `
                -TimeoutSec 60 `
                -ErrorAction Stop

            $status = [int]$response.StatusCode
            $content = $response.Content

        } catch {
            if ($null -ne $_.Exception.Response) {
                $status = [int]$_.Exception.Response.StatusCode
            }

            $content = $_.ErrorDetails.Message
        }

        $timer.Stop()

        $success = $false
        $errorCode = ""

        try {
            $json = $content | ConvertFrom-Json
            $success = $json.success -eq $true
            $errorCode = $json.code
        } catch {
            # Unexpected response
        }

        [PSCustomObject]@{
            Request = $Id
            Status = $status
            Success = $success
            Code = $errorCode
            StartedAt = $actualStart.ToString("HH:mm:ss.fff")
            DurationMs = $timer.ElapsedMilliseconds
        }
    }
}

$results = @($jobs | Wait-Job | Receive-Job)

$jobs | Remove-Job

$results |
    Sort-Object Request |
    Format-Table Request, Status, Success, Code, StartedAt, DurationMs -AutoSize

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
