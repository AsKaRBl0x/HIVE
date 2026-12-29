// Local fixed-purpose Windows speech helper. No model-supplied code, audio files or network clients.
using System;
using System.Collections;
using System.Collections.Generic;
using System.Globalization;
using System.Linq;
using System.Speech.Recognition;
using System.Speech.Synthesis;
using System.Threading;
using System.Web.Script.Serialization;
public static class HiveSpeech {
 static readonly object OutputLock = new object();
 static readonly JavaScriptSerializer Json = new JavaScriptSerializer();
 static void Emit(object value) { lock(OutputLock) { Console.WriteLine(Json.Serialize(value)); Console.Out.Flush(); } }
 static object Get(Dictionary<string,object> values,string key,object fallback) { object v; return values.TryGetValue(key,out v) ? v : fallback; }
 public static int Main(string[] args) {
  Console.OutputEncoding = new System.Text.UTF8Encoding(false); Console.InputEncoding = new System.Text.UTF8Encoding(false);
  try {
   string action=args.Length>0?args[0]:"info";
   if(action=="info") {
    using(var synth=new SpeechSynthesizer()) Emit(new {type="info",recognizers=SpeechRecognitionEngine.InstalledRecognizers().Select(r=>new {id=r.Id,name=r.Name,culture=r.Culture.Name}).ToArray(),voices=synth.GetInstalledVoices().Where(v=>v.Enabled).Select(v=>new {name=v.VoiceInfo.Name,culture=v.VoiceInfo.Culture.Name}).ToArray()});
    return 0;
   }
   var config=Json.Deserialize<Dictionary<string,object>>(Console.ReadLine()??"{}");
   if(action=="speak") {
    using(var synth=new SpeechSynthesizer()) { string voice=Convert.ToString(Get(config,"voice","")); if(voice.Length>0)synth.SelectVoice(voice); synth.Rate=Math.Max(-5,Math.Min(5,Convert.ToInt32(Get(config,"rate",0)))); synth.SetOutputToDefaultAudioDevice(); Emit(new {type="speaking"}); synth.Speak(Convert.ToString(Get(config,"text",""))); Emit(new {type="spoken"}); }
    return 0;
   }
   if(action!="listen")throw new InvalidOperationException("Unsupported speech action.");
   var installed=SpeechRecognitionEngine.InstalledRecognizers(); if(installed.Count==0)throw new InvalidOperationException("No local Windows speech recognizer is installed. Add a supported Windows speech language first.");
   string culture=Convert.ToString(Get(config,"culture","auto")); var selected=culture=="auto"?installed[0]:installed.FirstOrDefault(r=>r.Culture.Name==culture); if(selected==null)throw new InvalidOperationException("The selected local speech language is not installed.");
   using(var recognizer=new SpeechRecognitionEngine(selected)) using(var completed=new ManualResetEventSlim(false)) {
    var dictation=new DictationGrammar(); dictation.Name="HiveFollowupDictation"; recognizer.LoadGrammar(dictation);
    try { var raw=Get(config,"names",new object[0]) as IEnumerable; var phrases=new List<string>(); if(raw!=null)foreach(var n in raw)phrases.Add("hey "+Convert.ToString(n)); if(phrases.Count>0) { var builder=new GrammarBuilder(); builder.Culture=selected.Culture; builder.Append(new Choices(phrases.ToArray())); builder.AppendDictation(); var grammar=new Grammar(builder);grammar.Name="HiveAgentCommands";grammar.Priority=2;recognizer.LoadGrammar(grammar); } } catch { /* Dictation remains available if a speech pack rejects phrase grammar. */ }
    recognizer.SpeechRecognized+=(sender,e)=>Emit(new {type="recognized",text=e.Result.Text,confidence=e.Result.Confidence});
    recognizer.RecognizeCompleted+=(sender,e)=>{ if(e.Error!=null)Emit(new {type="error",message=e.Error.Message}); completed.Set(); };
    recognizer.SetInputToDefaultAudioDevice(); recognizer.RecognizeAsync(RecognizeMode.Multiple); Emit(new {type="ready",culture=selected.Culture.Name});
    var control=new Thread(()=>{ Console.ReadLine();try {recognizer.RecognizeAsyncStop();}catch {completed.Set();} });control.IsBackground=true;control.Start();
    completed.Wait(); recognizer.SetInputToNull(); Emit(new {type="stopped"});
   }
   return 0;
  } catch(Exception error) { Emit(new {type="error",message=error.Message});return 1; }
 }
}
