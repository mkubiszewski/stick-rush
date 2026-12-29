// Saves the last blow as a short film: the replay runs once more and the canvas is recorded. Nothing leaves the device by itself.
const Clip=(()=>{
 const kinds=['video/mp4;codecs=avc1.42E01E','video/mp4','video/webm;codecs=vp9','video/webm'],canvas=document.getElementById('scene')
 const kind=()=>typeof MediaRecorder==='undefined'||!canvas.captureStream?'':kinds.find(k=>MediaRecorder.isTypeSupported(k))||''
 const can=()=>!!kind(),able=()=>can()&&(Replay.has()||Moments.has())
 let tape=null
 // done(ok) comes once the file has been shared or saved.
 function start(done,best){
  if(tape||!can()||!(best?Moments.play():Replay.again()))return false
  const type=kind(),parts=[],stream=canvas.captureStream(30)
  BrawlSound.stream?.()?.getAudioTracks().forEach(t=>stream.addTrack(t))
  try{tape=new MediaRecorder(stream,{mimeType:type,videoBitsPerSecond:7e6})}catch{Replay.stop();return false}
  tape.ondataavailable=e=>{if(e.data.size)parts.push(e.data)}
  tape.onstop=()=>{const cut=tape.cut;tape=null;stream.getVideoTracks().forEach(t=>t.stop());if(cut)return done(false);give(new File(parts,'stick-rush.'+(type.includes('mp4')?'mp4':'webm'),{type:type.split(';')[0]})).then(()=>done(true),()=>done(false))}
  tape.start();return true
 }
 async function give(file){
  if(navigator.canShare?.({files:[file]}))try{return await navigator.share({files:[file]})}catch(e){if(e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),20000)
 }
 // Called every frame: when the replay is over the tape stops.
 function watch(){if(tape?.state==='recording'&&!Replay.on())tape.stop()}
 const cut=()=>{if(tape){tape.cut=true}}
 return {able,can,start,watch,cut,on:()=>!!tape}
})()
