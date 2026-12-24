param([int]$StartIndex=0,[int]$EndIndex=[int]::MaxValue)
$ErrorActionPreference='Stop'
Add-Type -AssemblyName System.Speech
$voice=New-Object System.Speech.Synthesis.SpeechSynthesizer
$voice.SelectVoice("Microsoft Zira Desktop")
$voice.Rate=-1
New-Item -ItemType Directory -Force -Path tmp/voice | Out-Null
$lines=Get-Content tmp/speech.txt -Encoding utf8
for ($n=$StartIndex; $n -lt $lines.Count -and $n -le $EndIndex; $n++){
 $dest=Join-Path $PWD "tmp/voice/$n.wav"
 $voice.SetOutputToWaveFile($dest)
 if ($lines[$n].Contains('<phoneme ')){
  $voice.SpeakSsml('<speak version="1.0" xml:lang="en-US" xmlns="http://www.w3.org/2001/10/synthesis">'+$lines[$n]+'</speak>')
 } else { $voice.Speak($lines[$n]) }
 $voice.SetOutputToNull()
 if ($n % 500 -eq 0){Write-Output $n}
}
$voice.Dispose()
