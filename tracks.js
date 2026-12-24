import {footstep} from './footsteps.js'
// Leave one alternating hind print per half stride. The front and rear
// paws follow almost the same track at this scale.
const tracks = []
let nextContact = Math.PI / 2

export function stepTracks(x, y, heading, phase, now) {
  if (phase < nextContact) return
  const side = Math.sin(nextContact) > 0 ? -1 : 1
  const behind = 10 + (phase - nextContact) / .067
  const dx = Math.cos(heading), dy = Math.sin(heading)
  tracks.push({
    x: x - behind * dx - side * 10 * dy,
    y: y - behind * dy + side * 10 * dx,
    angle: heading + Math.PI / 2 + side * .12,
    born: now
  })
  nextContact += Math.PI
  footstep()
}

// Pre-render the five ASCII characters so even a long trail stays inexpensive.
function stamp(toes) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = 64
  const c = canvas.getContext('2d')
  c.translate(32,32)
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.fillStyle = '#e1efff'
  c.strokeStyle = '#0b151c'
  c.lineWidth = 5
  function print(ch,x,y){
    c.strokeText(ch,x,y)
    c.fillText(ch,x,y)
  }
  if (toes) {
    c.font = 'bold 16px monospace'
    for (const side of [-1,1]) {
      print('o',side*18,-3)
      print('o',side*7,-15)
    }
  } else {
    c.font = 'bold 31px monospace'
    print('@',0,11)
  }
  return canvas
}
const toes = stamp(true), pad = stamp(false)

export function drawTracks(c, now) {
  while (tracks.length && now - tracks[0].born >= 12000) tracks.shift()
  for (const track of tracks) {
    const age = (now - track.born) / 1000
    c.save()
    c.translate(track.x,track.y)
    c.rotate(track.angle)
    // Shallow toe marks fill first, then the deeper central pad.
    c.globalAlpha = .94 * Math.min(1,(12-age)/10)
    c.drawImage(pad,-11,-11,22,22)
    c.globalAlpha = .94 * Math.max(0,Math.min(1,(10-age)/8))
    c.drawImage(toes,-11,-11,22,22)
    c.restore()
  }
  return tracks.length
}
