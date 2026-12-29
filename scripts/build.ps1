param([string]$Runtime = (Join-Path $PSScriptRoot '..\runtime'), [string]$Destination = (Join-Path $PSScriptRoot '..\release\HIVE-Windows'))
$ErrorActionPreference = 'Stop'
$projectRoot = [IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..'))
$runtimeRoot = [IO.Path]::GetFullPath($Runtime)
$outputRoot = [IO.Path]::GetFullPath($Destination)
if (-not (Test-Path -LiteralPath (Join-Path $runtimeRoot 'electron.exe'))) { throw 'Extract the official Electron 45.4.1 win32-x64 distribution into runtime first.' }
if (Test-Path -LiteralPath $outputRoot) { throw 'Destination already exists. Choose a new empty destination so existing files are preserved.' }
New-Item -ItemType Directory -Path $outputRoot -Force | Out-Null
Get-ChildItem -LiteralPath $runtimeRoot | Where-Object Name -ne 'electron.exe' | Copy-Item -Destination $outputRoot -Recurse
Copy-Item -LiteralPath (Join-Path $runtimeRoot 'electron.exe') -Destination (Join-Path $outputRoot 'HIVE.exe')
$applicationRoot = Join-Path $outputRoot 'resources\app'
New-Item -ItemType Directory -Path $applicationRoot -Force | Out-Null
foreach ($name in @('src','ui','package.json','README.md','LICENSE')) { Copy-Item -LiteralPath (Join-Path $projectRoot $name) -Destination $applicationRoot -Recurse }
Copy-Item -LiteralPath (Join-Path $projectRoot 'README.md') -Destination (Join-Path $outputRoot 'START-HERE.md')
Copy-Item -LiteralPath (Join-Path $projectRoot 'TEST-RESULTS.md') -Destination (Join-Path $outputRoot 'TEST-RESULTS.md')
Copy-Item -LiteralPath (Join-Path $projectRoot 'policies') -Destination (Join-Path $outputRoot 'POLICIES') -Recurse
$docsRoot = Join-Path $projectRoot 'docs'
if (Test-Path -LiteralPath $docsRoot) {
 Copy-Item -LiteralPath $docsRoot -Destination (Join-Path $outputRoot 'docs') -Recurse
 Copy-Item -LiteralPath $docsRoot -Destination (Join-Path $applicationRoot 'docs') -Recurse
}
Write-Output "Built $outputRoot\HIVE.exe"
