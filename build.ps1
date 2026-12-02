# Local build for the Majiang app.
# Prereq: pnpm workspace install at the workspace root (see Majiang\docs\local-dev.md).
# Usage: powershell -NoProfile -ExecutionPolicy Bypass -File build.ps1
# NOTE: keep this file ASCII-only. Windows PowerShell 5.1 reads BOM-less .ps1 as ANSI,
#       so non-ASCII paths inside the script get mangled.
$ErrorActionPreference = 'Stop'

# Prefer node on PATH; fall back to the original hardcoded interpreter.
$node = (Get-Command node -ErrorAction SilentlyContinue).Source
if (-not $node) {
    $node = 'C:\Users\liangyuwei\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe'
}
$nodeDir = Split-Path $node
$ws      = $PSScriptRoot
$root    = Join-Path $ws 'Majiang'
$env:PATH = "$nodeDir;$env:PATH"

Push-Location $root
try {
    Write-Host '[1/3] pug -> dist\*.html'
    cmd /c "node_modules\.bin\pug.CMD -o dist -P src\html\page\"
    if ($LASTEXITCODE -ne 0) { throw "pug failed: $LASTEXITCODE" }

    Write-Host '[2/3] stylus -> dist\css'
    cmd /c "node_modules\.bin\stylus.CMD src\css\index.styl -o dist\css\majiang-2.5.4.css"
    if ($LASTEXITCODE -ne 0) { throw "stylus failed: $LASTEXITCODE" }

    Write-Host '[3/3] webpack -> dist\js'
    & $node (Join-Path $root 'tools\build.js')
    if ($LASTEXITCODE -ne 0) { throw "webpack failed: $LASTEXITCODE" }

    Write-Host "OK -> $root\dist\index.html"
}
finally {
    Pop-Location
}
