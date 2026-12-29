$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$speechAssembly=[System.Speech.Recognition.SpeechRecognitionEngine].Assembly.Location
$compiler=Join-Path $env:WINDIR 'Microsoft.NET\Framework64\v4.0.30319\csc.exe'
$sourceFile=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\src\voice-worker.cs'))
$outputFile=[IO.Path]::GetFullPath((Join-Path $PSScriptRoot '..\src\HiveSpeech.exe'))
if(Test-Path -LiteralPath $outputFile){throw 'Speech helper already exists. Preserve it and choose a clean source checkout for rebuilding.'}
& $compiler /nologo /target:exe /optimize+ /r:System.Core.dll /r:System.Web.Extensions.dll "/r:$speechAssembly" "/out:$outputFile" $sourceFile
if($LASTEXITCODE -ne 0){throw 'Local Windows speech helper compilation failed'}
Write-Output "Built $outputFile"
