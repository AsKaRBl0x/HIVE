param([ValidateSet('info','listen','speak')][string]$Action='info')
$ErrorActionPreference='Stop'
[Console]::OutputEncoding=New-Object System.Text.UTF8Encoding($false)
[Console]::InputEncoding=New-Object System.Text.UTF8Encoding($false)
function Emit-Voice($value) { [Console]::Out.WriteLine(($value | ConvertTo-Json -Compress -Depth 6)); [Console]::Out.Flush() }
$recognizer=$null
$synth=$null
try {
 Add-Type -AssemblyName System.Speech
 if($Action -eq 'info') {
  $synth=New-Object System.Speech.Synthesis.SpeechSynthesizer
  $recognizers=@([System.Speech.Recognition.SpeechRecognitionEngine]::InstalledRecognizers() | ForEach-Object { @{id=$_.Id;name=$_.Name;culture=$_.Culture.Name} })
  $voices=@($synth.GetInstalledVoices() | Where-Object Enabled | ForEach-Object { @{name=$_.VoiceInfo.Name;culture=$_.VoiceInfo.Culture.Name} })
  Emit-Voice @{type='info';recognizers=$recognizers;voices=$voices}
  return
 }
 $config=[Console]::In.ReadLine() | ConvertFrom-Json
 if($Action -eq 'speak') {
  $synth=New-Object System.Speech.Synthesis.SpeechSynthesizer
  if($config.voice) { $synth.SelectVoice([string]$config.voice) }
  $synth.Rate=[Math]::Max(-5,[Math]::Min(5,[int]$config.rate))
  $synth.SetOutputToDefaultAudioDevice()
  Emit-Voice @{type='speaking'}
  $synth.Speak([string]$config.text)
  Emit-Voice @{type='spoken'}
  return
 }
 $installed=@([System.Speech.Recognition.SpeechRecognitionEngine]::InstalledRecognizers())
 if($installed.Count -eq 0) { throw 'No local Windows speech recognizer is installed. Add a supported speech language in Windows Settings before using voice.' }
 $selected=$installed[0]
 if($config.culture -and $config.culture -ne 'auto') { $selected=$installed | Where-Object { $_.Culture.Name -eq $config.culture } | Select-Object -First 1; if(-not $selected) { throw 'The selected local speech language is not installed.' } }
 $recognizer=[System.Speech.Recognition.SpeechRecognitionEngine]::new($selected)
 $dictation=New-Object System.Speech.Recognition.DictationGrammar
 $dictation.Name='HiveFollowupDictation'
 $recognizer.LoadGrammar($dictation)
 # Optional phrase grammar improves recognition of current custom names. Dictation remains available if a speech pack rejects it.
 try {
  $phrases=@($config.names | ForEach-Object { 'hey ' + [string]$_ })
  if($phrases.Count -gt 0) {
   $choices=New-Object System.Speech.Recognition.Choices
   $choices.Add([string[]]$phrases)
   $builder=New-Object System.Speech.Recognition.GrammarBuilder
   $builder.Culture=$selected.Culture
   $builder.Append($choices)
   $builder.AppendDictation()
   $grammar=New-Object System.Speech.Recognition.Grammar($builder)
   $grammar.Name='HiveAgentCommands'
   $grammar.Priority=2
   $recognizer.LoadGrammar($grammar)
  }
 } catch { }
 $null=Register-ObjectEvent -InputObject $recognizer -EventName SpeechRecognized -SourceIdentifier HiveRecognized
 $null=Register-ObjectEvent -InputObject $recognizer -EventName RecognizeCompleted -SourceIdentifier HiveCompleted
 $recognizer.SetInputToDefaultAudioDevice()
 $recognizer.RecognizeAsync([System.Speech.Recognition.RecognizeMode]::Multiple)
 Emit-Voice @{type='ready';culture=$selected.Culture.Name}
 Add-Type -TypeDefinition @'
public static class HiveVoiceControl {
 public static volatile bool Stop = false;
 public static void Start() {
  var thread = new System.Threading.Thread(new System.Threading.ThreadStart(ReadControl));
  thread.IsBackground = true;
  thread.Start();
 }
 private static void ReadControl() { System.Console.ReadLine(); Stop = true; }
}
'@
 [HiveVoiceControl]::Start()
 $stopping=$false
 $deadline=[DateTime]::MaxValue
 $done=$false
 while(-not $done) {
  foreach($event in @(Get-Event)) {
   if($event.SourceIdentifier -eq 'HiveRecognized') { $result=$event.SourceEventArgs.Result; Emit-Voice @{type='recognized';text=$result.Text;confidence=$result.Confidence} }
   if($event.SourceIdentifier -eq 'HiveCompleted') { if($event.SourceEventArgs.Error) { throw $event.SourceEventArgs.Error }; $done=$true }
   Remove-Event -EventIdentifier $event.EventIdentifier
  }
  if(-not $stopping -and [HiveVoiceControl]::Stop) { $stopping=$true; $deadline=[DateTime]::UtcNow.AddSeconds(3); $recognizer.RecognizeAsyncStop() }
  if([DateTime]::UtcNow -gt $deadline) { $done=$true }
  Start-Sleep -Milliseconds 80
 }
 Emit-Voice @{type='stopped'}
} catch { Emit-Voice @{type='error';message=$_.Exception.Message}; exit 1 }
finally {
 Unregister-Event -SourceIdentifier HiveRecognized -ErrorAction SilentlyContinue
 Unregister-Event -SourceIdentifier HiveCompleted -ErrorAction SilentlyContinue
 if($recognizer) { try { $recognizer.RecognizeAsyncCancel(); $recognizer.SetInputToNull() } catch { }; $recognizer.Dispose() }
 if($synth) { $synth.Dispose() }
}
