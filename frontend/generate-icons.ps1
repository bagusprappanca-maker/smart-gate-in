Add-Type -AssemblyName System.Drawing

$output = Join-Path $PSScriptRoot "public/icons"

New-Item -ItemType Directory -Force -Path $output | Out-Null

function New-AppIcon {
    param(
        [int]$Size,
        [string]$FileName,
        [bool]$Maskable = $false
    )

    $bitmap = [System.Drawing.Bitmap]::new($Size, $Size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)

    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias

    $graphics.Clear(
        [System.Drawing.ColorTranslator]::FromHtml("#155DFC")
    )

    $scale = $Size / 192.0

    $graphics.ScaleTransform($scale, $scale)

    if ($Maskable) {
        $graphics.TranslateTransform(19.2, 19.2)
        $graphics.ScaleTransform(0.8, 0.8)
    }

    $pen = [System.Drawing.Pen]::new(
        [System.Drawing.Color]::White,
        6
    )

    $pen.LineJoin = [System.Drawing.Drawing2D.LineJoin]::Round
    $pen.StartCap = [System.Drawing.Drawing2D.LineCap]::Round
    $pen.EndCap = [System.Drawing.Drawing2D.LineCap]::Round

    $lines = @(
        @(44,76,108,40),
        @(108,40,150,65),
        @(150,65,86,102),
        @(86,102,44,76),
        @(44,76,44,124),
        @(44,124,86,150),
        @(86,150,150,113),
        @(150,113,150,65),
        @(86,102,86,150),
        @(65,89,65,136),
        @(107,91,107,138),
        @(129,78,129,125)
    )

    foreach ($line in $lines) {
        $graphics.DrawLine(
            $pen,
            [single]$line[0],
            [single]$line[1],
            [single]$line[2],
            [single]$line[3]
        )
    }

    $bitmap.Save(
        (Join-Path $output $FileName),
        [System.Drawing.Imaging.ImageFormat]::Png
    )

    $pen.Dispose()
    $graphics.Dispose()
    $bitmap.Dispose()

    Write-Host "Generated $FileName" -ForegroundColor Green
}

New-AppIcon -Size 192 -FileName "icon-192.png"
New-AppIcon -Size 512 -FileName "icon-512.png"
New-AppIcon -Size 512 -FileName "icon-maskable-512.png" -Maskable $true