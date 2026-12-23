# Hears the numbers 2 to 19 the way the game says them: each take between its neighbours ("two, THREE, four"), any number allowed in the middle.
# Run after make.ps1 (it uses the takes make.ps1 picked as the neighbours):  powershell.exe -File voice\check_count.ps1 -Out <temp folder> [-Numbers 3,4]
param([Parameter(Mandatory)][string]$Out, [int[]]$Numbers = 2..19)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Speech
$Out = (Resolve-Path $Out).Path; $picks = Get-Content -Raw -Encoding UTF8 "$Out\picks.json" | ConvertFrom-Json
$ones = -split 'zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'; $tens = '', '', 'twenty', 'thirty', 'forty'
$say = @{}; 1..40 | ForEach-Object { $say[$_] = if ($_ -lt 20) { $ones[$_] } elseif ($_ % 10) { "$($tens[[math]::Floor($_ / 10)]) $($ones[$_ % 10])" } else { $tens[$_ / 10] } }
$ear = New-Object System.Speech.Recognition.SpeechRecognitionEngine
$ear.UpdateRecognizerSetting('CFGConfidenceRejectionThreshold', 0); $ear.UpdateRecognizerSetting('AdaptationOn', 0); $ear.BabbleTimeout = 0
$ear.EndSilenceTimeout = $ear.EndSilenceTimeoutAmbiguous = [TimeSpan]::FromSeconds(2)      # so a pause between numbers doesn't end it
$fmt = New-Object System.Speech.AudioFormat.SpeechAudioFormatInfo(24000, [System.Speech.AudioFormat.AudioBitsPerSample]::Sixteen, [System.Speech.AudioFormat.AudioChannel]::Mono)
function Pcm($n, $t) { $b = [IO.File]::ReadAllBytes("$Out\heard\n$n~$t.wav"); , $b[44..($b.Length - 1)] }
foreach ($n in $Numbers) {
  $any = New-Object System.Speech.Recognition.Choices; $any.Add([string[]]$say.Values)
  $g = New-Object System.Speech.Recognition.GrammarBuilder($say[$n - 1]); $g.Append($any); $g.Append($say[$n + 1])
  $ear.UnloadAllGrammars(); $ear.LoadGrammar((New-Object System.Speech.Recognition.Grammar($g)))
  $before = Pcm ($n - 1) $picks."n$($n - 1)"; $after = Pcm ($n + 1) $picks."n$($n + 1)"
  $res = foreach ($f in Get-ChildItem $Out -Filter "n$n~*.wav") {
    $t = [int]($f.BaseName -split '~')[1]; $m = New-Object IO.MemoryStream(, [byte[]]($before + (Pcm $n $t) + $after))
    $ear.SetInputToAudioStream($m, $fmt); $x = $ear.Recognize(); $mid = if ($x) { @($x.Words)[1..($x.Words.Count - 2)] }
    $heard = ($mid | ForEach-Object Text) -join ' '; $c = ($mid | Measure-Object Confidence -Minimum).Minimum
    [pscustomobject]@{ take = $t; heard = $heard; score = if ($heard -eq $say[$n]) { [double]$c } else { -[double]$c } }
  }
  $p = $res | Where-Object take -eq $picks."n$n"
  '{0,-3} picked take {1}: heard "{2}" {3:n2}   best: {4}' -f $n, $p.take, $p.heard, $p.score, (($res | Sort-Object score -Descending | Select-Object -First 4 | ForEach-Object { '{0} ({1:n2})' -f $_.take, $_.score }) -join ', ')
}
