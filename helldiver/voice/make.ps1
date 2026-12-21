# Records the coach's lines (lines.json) with a voice built into Windows, one WAV per line, then pack.py joins them.
# Run with Windows PowerShell 5.1:  powershell -File voice\make.ps1 -Out <temp folder>
param([string]$Out, [string]$Voice = 'Microsoft Mark')
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Runtime.WindowsRuntime
$null = [Windows.Media.SpeechSynthesis.SpeechSynthesizer, Windows.Media.SpeechSynthesis, ContentType = WindowsRuntime]
$null = [Windows.Storage.Streams.DataReader, Windows.Storage.Streams, ContentType = WindowsRuntime]
$null = [Windows.Media.Transcoding.MediaTranscoder, Windows.Media.Transcoding, ContentType = WindowsRuntime]
$null = [Windows.Media.MediaProperties.MediaEncodingProfile, Windows.Media.MediaProperties, ContentType = WindowsRuntime]
$null = [Windows.Storage.StorageFile, Windows.Storage, ContentType = WindowsRuntime]
$ext = [System.WindowsRuntimeSystemExtensions].GetMethods()
$asOp = ($ext | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncOperation`1' })[0]
$asAct = ($ext | Where-Object { $_.Name -eq 'AsTask' -and $_.GetParameters().Count -eq 1 -and $_.GetParameters()[0].ParameterType.Name -eq 'IAsyncActionWithProgress`1' })[0]
function Await($op, $type) { $t = $asOp.MakeGenericMethod($type).Invoke($null, @($op)); $t.Wait(); $t.Result }
New-Item -ItemType Directory -Force $Out | Out-Null
$lines = Get-Content -Raw -Encoding UTF8 (Join-Path $PSScriptRoot 'lines.json') | ConvertFrom-Json
$all = [ordered]@{}; $lines.PSObject.Properties | ForEach-Object { $all[$_.Name] = $_.Value }
1..40 | ForEach-Object { $all["n$_"] = "$_." }
$s = New-Object Windows.Media.SpeechSynthesis.SpeechSynthesizer
$s.Voice = [Windows.Media.SpeechSynthesis.SpeechSynthesizer]::AllVoices | Where-Object { $_.DisplayName -eq $Voice } | Select-Object -First 1
$s.Options.SpeakingRate = 1.12
foreach ($k in $all.Keys) {
  $st = Await ($s.SynthesizeTextToStreamAsync($all[$k])) ([Windows.Media.SpeechSynthesis.SpeechSynthesisStream])
  $r = New-Object Windows.Storage.Streams.DataReader($st.GetInputStreamAt(0))
  $null = Await ($r.LoadAsync([uint32]$st.Size)) ([uint32])
  $b = New-Object byte[] $st.Size; $r.ReadBytes($b); [IO.File]::WriteAllBytes((Join-Path $Out "$k.wav"), $b)
}
& python (Join-Path $PSScriptRoot 'pack.py') $Out
# WAV -> MP3 with Windows' own encoder
$src = Await ([Windows.Storage.StorageFile]::GetFileFromPathAsync((Join-Path $Out '_coach.wav'))) ([Windows.Storage.StorageFile])
$dir = Await ([Windows.Storage.StorageFolder, Windows.Storage, ContentType = WindowsRuntime]::GetFolderFromPathAsync($PSScriptRoot)) ([Windows.Storage.StorageFolder])
$dst = Await ($dir.CreateFileAsync('coach.mp3', [Windows.Storage.CreationCollisionOption]::ReplaceExisting)) ([Windows.Storage.StorageFile])
$p = [Windows.Media.MediaProperties.MediaEncodingProfile]::CreateMp3([Windows.Media.MediaProperties.AudioEncodingQuality]::Low)
$p.Audio = [Windows.Media.MediaProperties.AudioEncodingProperties]::CreateMp3(24000, 1, 48000)
$tr = New-Object Windows.Media.Transcoding.MediaTranscoder
$pr = Await ($tr.PrepareFileTranscodeAsync($src, $dst, $p)) ([Windows.Media.Transcoding.PrepareTranscodeResult])
if (-not $pr.CanTranscode) { throw "Can't encode: $($pr.FailureReason)" }
$asAct.MakeGenericMethod([double]).Invoke($null, @($pr.TranscodeAsync())).Wait()
"coach.mp3: $((Get-Item (Join-Path $PSScriptRoot 'coach.mp3')).Length) bytes"
