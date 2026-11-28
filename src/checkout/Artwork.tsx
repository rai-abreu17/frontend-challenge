import { useEffect, useRef } from 'react'

// A small deterministic generative print, rendered entirely offline.
export function Artwork({ itemId, name }: { itemId: string; name: string }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (!ctx) return
    const w = 1100, h = 570
    const mist = itemId === 'bruma'
    const sky = ctx.createLinearGradient(0, 0, w, h)
    sky.addColorStop(0, mist ? '#778c90' : '#d98260')
    sky.addColorStop(0.56, mist ? '#c4d5c6' : '#f4c693')
    sky.addColorStop(1, '#eddab1')
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#ffde9e'
    ctx.beginPath()
    ctx.arc(720, 141, 79, 0, 2 * Math.PI)
    ctx.fill()
    const colors = mist ? ['#9eafb1','#789597','#527879','#355d60','#25474b'] :
      ['#c48c6c','#af785e','#7a8d7e','#4e736b','#294d47']
    let seed = 81
    const random = () => { seed = (seed * 48271) % 2147483647; return seed / 2147483647 }
    for (let layer = 0; layer < colors.length; layer++) {
      const ridge = (x: number) => 190 + layer * 52
        + Math.sin(x / 140 + layer * 1.8) * (27 + layer * 6)
        + Math.sin(x / 66 + layer) * 13 + Math.cos(x / 29 + layer * 2) * 4
      ctx.fillStyle = colors[layer]
      ctx.beginPath()
      ctx.moveTo(0, h)
      for (let x = 0; x <= w; x += 2) ctx.lineTo(x, ridge(x))
      ctx.lineTo(w, h)
      ctx.closePath()
      ctx.fill()
      for (let band = 0; band < 85; band++) {
        ctx.strokeStyle = band % 4 === 0 ? 'rgba(251,222,173,.36)' : 'rgba(35,63,56,.18)'
        ctx.lineWidth = 0.85 + random() * 1.1
        ctx.beginPath()
        for (let x = 0; x <= w; x += 3) {
          const y = ridge(x) + band * 3.4 + Math.sin(x / 93 + band / 20) * band * 0.28
          if (!x) ctx.moveTo(x, y)
          else ctx.lineTo(x, y)
        }
        ctx.stroke()
      }
    }
    for (let i = 0; i < 42000; i++) {
      ctx.fillStyle = random() > .5 ? 'rgba(249,238,211,.12)' : 'rgba(29,45,38,.08)'
      ctx.fillRect(random() * w, random() * h, 1.5, 1.5)
    }
  }, [itemId])
  return <canvas ref={canvas} width="1100" height="570" className="art" role="img" aria-label={name + ', gravura de montanhas ao amanhecer'} />
}
