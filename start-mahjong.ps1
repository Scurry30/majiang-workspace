# Start the local static server (if not running) and open the Wenling mahjong page.
# ASCII only: Windows PowerShell 5.1 reads BOM-less .ps1 as ANSI.
$ErrorActionPreference = 'Stop'

$root = $PSScriptRoot                      # ...\麻将
$dist = Join-Path $root 'Majiang\dist'
$port = 8777
$url  = "http://127.0.0.1:$port/wenling.html"

function Test-Port([int]$p) {
    $c = New-Object System.Net.Sockets.TcpClient
    try { $c.Connect('127.0.0.1', $p); $c.Close(); return $true }
    catch { return $false }
}

if (-not (Test-Path (Join-Path $dist 'wenling.html'))) {
    Write-Host "dist missing - run build.ps1 first." -ForegroundColor Yellow
    Start-Sleep -Seconds 4
    exit 1
}

if (-not (Test-Port $port)) {
    $py = (Get-Command python -ErrorAction SilentlyContinue).Source
    if (-not $py) { $py = (Get-Command py -ErrorAction SilentlyContinue).Source }
    if (-not $py) {
        Write-Host "Python not found; cannot start the local server." -ForegroundColor Red
        Start-Sleep -Seconds 4
        exit 1
    }
    # serve.py 带 no-store，改完代码刷新就能拿到新 JS
    Start-Process -FilePath $py `
        -ArgumentList (Join-Path $root 'serve.py') `
        -WorkingDirectory $root -WindowStyle Hidden

    for ($i = 0; $i -lt 40; $i++) {
        Start-Sleep -Milliseconds 200
        if (Test-Port $port) { break }
    }
}

Start-Process $url
