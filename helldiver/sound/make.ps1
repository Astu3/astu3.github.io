# Builds the game's instruments and impact sounds: make.mjs makes every sound from scratch, then Windows' own encoder writes bank.mp3.
# Run with Windows PowerShell 5.1:  powershell.exe -File sound\make.ps1 -Out <temp folder>
param([Parameter(Mandatory)][string]$Out)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.Transcoding.MediaTranscoder, Windows.Media.Transcoding, ContentType = WindowsRuntime]
$null = [Windows.Media.MediaProperties.MediaEncodingProfile, Windows.Media.MediaProperties, ContentType = WindowsRuntime]
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$ext = [System.WindowsRuntimeSystemExtensions].GetMethods()
$asOp = ($ext | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$asAct = ($ext | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress`1' })[0]
function Await($op, $type) { $t = $asOp.MakeGenericMethod($type).Invoke($null, @($op)); $t.Wait(); $t.Result }
New-Item -ItemType Directory -Force $Out | Out-Null
$Out = (Resolve-Path $Out).Path
& node (Join-Path $PSScriptRoot 'make.mjs') $Out; if ($LASTEXITCODE) { throw 'make.mjs failed' }
$src = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync((Join-Path $Out '_bank.wav'))) ([Windows.Storage.StorageFile])
$dir = Await ([Windows.Storage.StorageFolder, Windows.Storage, ContentType = WindowsRuntime]::GetFolderFromPathAsync($PSScriptRoot)) ([Windows.Storage.StorageFolder])
$dst = Await ($dir.CreateFileAsync('bank.mp3', [Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
$p = [Windows.Media.MediaProperties.MediaEncodingProfile]::CreateMp3([Windows.Media.MediaProperties.AudioEncodingQuality]::Medium)
$p.Audio = [Windows.Media.MediaProperties.AudioEncodingProperties]::CreateMp3(32000, 2, 128000)
$tr = New-Object Windows.Media.Transcoding.MediaTranscoder
$pr = Await ($tr.PrepareFileTranscodeAsync($src, $dst, $p)) ([Windows.Media.Transcoding.PrepareTranscodeResult])
if (-not $pr.CanTranscode) { throw "Can't encode: $($pr.FailureReason)" }
$asAct.MakeGenericMethod([double]).Invoke($null, @($pr.TranscodeAsync())).Wait()
Copy-Item (Join-Path $Out 'bank.json') $PSScriptRoot -Force
"bank.mp3: $((Get-Item (Join-Path $PSScriptRoot 'bank.mp3')).Length) bytes"
