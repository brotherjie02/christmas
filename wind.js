// A traveling pressure wave shared by every layer, in screen coordinates.
const reduced = matchMedia('(prefers-reduced-motion: reduce)')
const listeners = new Set()
let frame, last = 0, moving = false
export function cameraMoving(value){moving=value}
export let time = 0

export function wind(x, y, lag = 0) {
  if (reduced.matches) return 0
  const t = time - lag - x / 570 + y / 1400
  const surge = (.5 + .5 * Math.sin(t * 1.37)) ** 3
  return .19 + .46 * Math.sin(t * .81) + surge * .87
    + .17 * Math.sin(t * 2.7 + y * .007) + .09 * Math.sin(t * 5.1 - x * .009)
}

// Roots stay fixed. Higher branches bend farther and trail the gust.
export function bend(height, force) {
  return 17 * Math.max(0, (360 + height) / 740) ** 2 * force
}

export function onWeather(fn) {
  listeners.add(fn)
}

function update(now) {
  if (!reduced.matches) frame = requestAnimationFrame(update)
  if (!moving && last && now - last < 30) return
  const dt = last ? Math.min(.075, (now - last) / 1000) : 0
  last = now
  time += dt
  for (const draw of listeners) draw(dt)
}

reduced.addEventListener('change', () => {
  cancelAnimationFrame(frame)
  last = 0
  update(performance.now())
})
if (!reduced.matches) frame = requestAnimationFrame(update)
