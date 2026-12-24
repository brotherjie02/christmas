// A rounded compression sound with a faint layer of fine powder.
let audio
const sounds = []
function crunch(ctx) {
  const rate = ctx.sampleRate
  const buffer = ctx.createBuffer(1, Math.ceil(rate * .14), rate)
  const data = buffer.getChannelData(0)
  let low = 0, mid = 0, high = 0
  const smooth = hz => 1 - Math.exp(-2*Math.PI*hz/rate)
  const a = smooth(145), b = smooth(520), c = smooth(1900)
  const noise = () => Math.random()*2-1
  let grain = 0, peak = 0
  for(let i=0; i<data.length; i++){
    const t = i/rate
    const n = noise()
    low += a*(n-low)
    mid += b*(n-mid)
    high += c*(n-high)
    if(Math.random()<125/rate) grain=.25+Math.random()*.75
    grain *= 1-240/rate
    const envelope = Math.min(1,t/.014)*Math.exp(-t*26)*Math.min(1,(data.length-i)/(.02*rate))
    data[i] = envelope*(low*1.6 + (mid-low)*.38 + (high-mid)*(.05+grain*.21))
    peak = Math.max(peak, Math.abs(data[i]))
  }
  for(let i=0;i<data.length;i++)data[i]*=.077/peak
  return buffer
}

// Unlock on a real gesture, including touch release in mobile Safari.
function unlock(){
  const Context=window.AudioContext || window.webkitAudioContext
  if(!Context)return
  if(!audio){
    audio=new Context({latencyHint:'interactive'})
    for(let i=0;i<6;i++)sounds.push(crunch(audio))
  }
  if(audio.state!=='running')audio.resume().catch(()=>{})
}
for(const event of ['pointerdown','touchend','keydown'])
  addEventListener(event,unlock,{passive:true})

let index=0
export function footstep(){
  if(!audio || audio.state!=='running')return
  const source=audio.createBufferSource()
  source.buffer=sounds[index++%sounds.length]
  source.playbackRate.value=.9+Math.random()*.16
  source.connect(audio.destination)
  source.start()
}
