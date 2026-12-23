# Builds the coach's recording from lines.json: records a few takes of every line with Kokoro (make.mjs), lets Windows' speech
# recognition pick the take it understands best, then joins them (pack.py) and encodes coach.mp3. NOTES.md lists the downloads.
# Run with Windows PowerShell 5.1:  powershell.exe -File voice\make.ps1 -Tools <folder with the downloads> -Out <temp folder> [-Reuse]
# -Reuse keeps the takes already in the temp folder and only scores, joins and encodes them.
param([Parameter(Mandatory)][string]$Tools, [Parameter(Mandatory)][string]$Out, [string]$Voice = 'bm_daniel', [switch]$Reuse)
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
$Out = (Resolve-Path $Out).Path; $Tools = (Resolve-Path $Tools).Path; $shares = 8
if (-not $Reuse) {
  $jobs = 1..$shares | ForEach-Object { Start-Process node -PassThru -NoNewWindow -RedirectStandardOutput "$Out\_$_.log" -ArgumentList "`"$PSScriptRoot\make.mjs`"", "`"$Tools`"", "`"$Out`"", $Voice, "$_/$shares" }
  $jobs | ForEach-Object { $null = $_.Handle; $_.WaitForExit(); if ($_.ExitCode) { throw "make.mjs failed ($($_.ExitCode))" } }
}
& python (Join-Path $PSScriptRoot 'pack.py') prep $Out; if ($LASTEXITCODE) { throw 'pack.py prep failed' }

# Score each take: which of all the lines does it sound like, and how surely? Heard twice, bare and with room noise around it.
Add-Type -AssemblyName System.Speech
$want = [ordered]@{}
(Get-Content -Raw -Encoding UTF8 (Join-Path $PSScriptRoot 'lines.json') | ConvertFrom-Json).PSObject.Properties | ForEach-Object { $want[$_.Name] = ($_.Value.ToLower() -replace '[.,!?]', '' -replace '-', ' ').Trim() }
$ones = -split 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'; $tens = '', '', 'twenty', 'thirty', 'forty'
1..40 | ForEach-Object { $want["n$_"] = if ($_ -lt 20) { $ones[$_] } elseif ($_ % 10) { "$($tens[[math]::Floor($_ / 10)]) $($ones[$_ % 10])" } else { $tens[$_ / 10] } }
$ear = New-Object System.Speech.Recognition.SpeechRecognitionEngine
function Listen($texts) {   # listen for these lines only
  $c = New-Object System.Speech.Recognition.Choices; $c.Add([string[]]($texts | Sort-Object -Unique))
  $ear.UnloadAllGrammars(); $ear.LoadGrammar((New-Object System.Speech.Recognition.Grammar((New-Object System.Speech.Recognition.GrammarBuilder($c)))))
}
# Numbers are only ever heard while counting, so they're told apart from each other, not from every line.
# These short ones the recognizer can't judge alone: the take was picked by hearing it between its neighbours (check_count.ps1).
$counted = @{ n3 = 10; n6 = 1 }
$ear.UpdateRecognizerSetting('CFGConfidenceRejectionThreshold', 0); $ear.UpdateRecognizerSetting('AdaptationOn', 0)
$ear.BabbleTimeout = 0; $ear.InitialSilenceTimeout = [TimeSpan]::FromSeconds(20)
function Hear($file, $text) { $ear.SetInputToWaveFile($file); $x = $ear.Recognize(); if ($x -and $x.Text -eq $text) { [double]$x.Confidence } elseif ($x) { -[double]$x.Confidence } else { 0.0 } }
$picks = [ordered]@{}; $weak = 0; $nums = $want.Keys | Where-Object { $_ -match '^n\d+$' }
Listen $want.Values
foreach ($k in $want.Keys) {
  if ($k -eq 'n1') { Listen ($nums | ForEach-Object { $want[$_] }) }   # the numbers come last
  if ($Voice -eq 'bm_daniel' -and $counted.ContainsKey($k)) { $picks[$k] = $counted[$k]; continue }
  $best = $null
  foreach ($f in Get-ChildItem $Out -Filter "$k~*.wav") {
    $a = Hear $f.FullName $want[$k]; $b = Hear (Join-Path "$Out\heard" $f.Name) $want[$k]
    if (-not $best -or $a + $b -gt $best.sum) { $best = @{ sum = $a + $b; a = $a; b = $b; take = [int]($f.BaseName -split '~')[1] } }
  }
  if (-not $best) { throw "no recording of $k" }
  $picks[$k] = $best.take
  if ($best.a -le 0.3 -or $best.b -le 0.3) { $weak++; 'unclear: {0} "{1}" {2:n2} {3:n2}' -f $k, $want[$k], $best.a, $best.b }   # below 0: heard as another line
}
$picks | ConvertTo-Json | Set-Content -Encoding UTF8 (Join-Path $Out 'picks.json')
"$($want.Count) lines, $weak unclear"
& python (Join-Path $PSScriptRoot 'pack.py') join $Out; if ($LASTEXITCODE) { throw 'pack.py join failed' }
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
