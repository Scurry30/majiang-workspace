# Run the engine test suites.
#   .\check.ps1                      Wenling fast set
#   .\check.ps1 -Full                Wenling full set (adds ai-test.js)
#   .\check.ps1 --only=taizhou       Taizhou quick check (all 8 suites)
#   .\check.ps1 -Only taizhou        same, PowerShell-native form
# ASCII only: Windows PowerShell 5.1 reads BOM-less .ps1 as ANSI.
param([switch]$Full, [string]$Only)

$ErrorActionPreference = 'Continue'

$node = (Get-Command node -ErrorAction SilentlyContinue).Source
if (-not $node) {
    $node = 'C:\Users\liangyuwei\.dsh\dsh-runtimes\dsh-primary-runtime\dependencies\node\bin\node.exe'
}

# Accept both "--only=taizhou" and "-Only taizhou"
$onlyName = $Only
foreach ($a in $args) {
    if ($a -like '--only=*') { $onlyName = $a.Substring(7) }
}

$taizhouTests = @('deal.js', 'rules-test.js', 'hule-test.js', 'score-test.js',
                  'settle-test.js', 'bao-test.js', 'game-test.js', 'record-test.js')
$wenlingFast  = @('test.js', 'hule-test.js', 'score-test.js', 'rules-test.js',
                  'game-test.js', 'record-test.js')

if ($onlyName) {
    if ($onlyName -eq 'taizhou') {
        $dev  = Join-Path $PSScriptRoot 'majiang-taizhou\dev'
        $list = $taizhouTests
    }
    elseif ($onlyName -eq 'wenling') {
        $dev  = Join-Path $PSScriptRoot 'majiang-wenling\dev'
        $list = if ($Full) { $wenlingFast + 'ai-test.js' } else { $wenlingFast }
    }
    else {
        Write-Host "unknown --only=$onlyName (taizhou|wenling)" -ForegroundColor Red
        exit 1
    }
}
else {
    $dev  = Join-Path $PSScriptRoot 'majiang-wenling\dev'
    $list = if ($Full) { $wenlingFast + 'ai-test.js' } else { $wenlingFast }
}

$fail = 0
foreach ($t in $list) {
    $out = & $node (Join-Path $dev $t) 2>&1
    if ($LASTEXITCODE -ne 0) {
        $fail++
        Write-Host "FAIL  $t" -ForegroundColor Red
        $out | Select-Object -Last 4
    }
    else {
        Write-Host "ok    $t"
    }
}

if ($fail) {
    Write-Host "$fail suite(s) failed" -ForegroundColor Red
    exit 1
}
Write-Host "all passed" -ForegroundColor Green
