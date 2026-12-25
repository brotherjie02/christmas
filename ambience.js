import {wind,onWeather} from './wind.js'

// Route only the two background tracks through these controls. The game
// effects use their own audio path. Gain nodes also work on mobile Safari.
const music=new Audio('./silliest.mp3')
music.loop=true
music.preload='metadata'
let ctx,windSource,loading=false
const tracks=['music','breeze'].map(id=>{
 const button=document.getElementById(id)
 let muted=false
 try{muted=localStorage.getItem('treeTales.'+id)==='off'}catch{}
 const track={button,id,muted}
 function label(){
  const name=id==='music'?'music':'winter breeze'
  button.title=(track.muted?'Unmute ':'Mute ')+name
  button.setAttribute('aria-label',button.title)
  button.classList.toggle('muted',track.muted)
 }
 label()
 button.onclick=()=>{
  track.muted=!track.muted
  label()
  try{localStorage.setItem('treeTales.'+id,track.muted?'off':'on')}catch{}
  start()
  mix()
 }
 return track
})
const [song,breeze]=tracks
function mix(){
 if(!ctx)return
 song.gain.gain.setTargetAtTime(song.muted?0:.115,ctx.currentTime,.07)
 breeze.gain.gain.setTargetAtTime(breeze.muted?0:(.19+.13*Math.abs(wind(0,0)))/8,ctx.currentTime,.35)
}
async function loadWind(){
 loading=true
 try{
  const res=await fetch('./breeze.wav')
  if(!res.ok)throw Error('Missing winter breeze')
  const buffer=await ctx.decodeAudioData(await res.arrayBuffer())
  windSource=ctx.createBufferSource()
  windSource.buffer=buffer
  windSource.loop=true
  windSource.connect(breeze.gain)
  windSource.start()
 }catch(error){console.warn(error)}
 finally{loading=false}
}
function start(){
 if(!ctx){
  ctx=new (window.AudioContext||window.webkitAudioContext)()
  completion=loadEffect("snowman.wav")
  treasure=loadEffect("chest.mp3")
  for(const track of tracks){
   track.gain=ctx.createGain()
   track.gain.gain.value=0
   track.gain.connect(ctx.destination)
  }
  ctx.createMediaElementSource(music).connect(song.gain)
  mix()
 }
 if(ctx.state!=='running')ctx.resume().catch(()=>{})
 if(!scene&&!song.muted&&music.paused)music.play().catch(()=>{})
 if(!breeze.muted&&!windSource&&!loading)loadWind()
}
for(const event of ['pointerdown','touchend','click','keydown']){
 addEventListener(event,e=>{
  if(e.target.closest?.('#sound')||e.repeat)return
  start()
 },{passive:true})
}
let last=0
onWeather(()=>{
 if(!ctx||breeze.muted||performance.now()-last<175)return
 last=performance.now()
 mix()
})

// Decode both cues on the gesture-unlocked context for delayed playback on iOS.
let completion,treasure
async function loadEffect(file){
 try{
  const response=await fetch('./'+file)
  return await ctx.decodeAudioData(await response.arrayBuffer())
 }catch(error){console.warn(error)}
}
async function playEffect(effect,volume){
 const buffer=await effect
 if(!buffer)return
 const source=ctx.createBufferSource(),gain=ctx.createGain()
 source.buffer=buffer
 gain.gain.value=volume
 source.connect(gain).connect(ctx.destination)
 source.start()
}
export const playCompletion=()=>playEffect(completion,.34)
// Use the same clock for the camera and the uploaded recording.
let scene
export function playTreasure(){
 start()
 music.pause()
 const shot=scene={begin:null,source:null}
 treasure.then(buffer=>{
  if(scene!==shot)return
  shot.begin=performance.now()
  if(!buffer||ctx.state!=='running')return
  const source=shot.source=ctx.createBufferSource()
  source.buffer=buffer
  const gain=ctx.createGain()
  gain.gain.value=.67
  source.connect(gain).connect(ctx.destination)
  shot.at=ctx.currentTime
  source.start(shot.at)
 })
 return ()=>{
  if(shot.source)return ctx.currentTime-shot.at
  return shot.begin===null?0:(performance.now()-shot.begin)/1000
 }
}
export function finishTreasure(){
 scene?.source?.stop()
 scene=null
 if(!song.muted)music.play().catch(()=>{})
}
