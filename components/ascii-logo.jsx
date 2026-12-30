"use client"

import { useEffect, useRef } from "react"
import { LOGO_COLORS, LOGO_PATHS, LOGO_STROKE, LOGO_VIEWBOX } from "@/components/jp-logo"

// Characters used to "write" the logo. Code-flavoured on purpose.
const GLYPHS = "01{}[]<>/\\=+*#%&$JP;:"
// Cell size in px; smaller on phones so the logo keeps enough resolution.
let CELL_W = 11
let CELL_H = 16
const FPS = 24
const CURSOR_RADIUS = 110

const randomGlyph = () => GLYPHS[(Math.random() * GLYPHS.length) | 0]

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}
const PALETTE = LOGO_COLORS.map(hexToRgb)

function gradientAt(t) {
  const scaled = Math.min(Math.max(t, 0), 1) * (PALETTE.length - 1)
  const i = Math.min(Math.floor(scaled), PALETTE.length - 2)
  const f = scaled - i
  const [a, b] = [PALETTE[i], PALETTE[i + 1]]
  return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]
}

/**
 * Canvas background for the hero: the JP logo rendered as ASCII characters,
 * surrounded by a sparse field of dim glyphs. A diagonal light wave sweeps
 * across it and characters scramble near the pointer.
 */
export default function AsciiLogo() {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext("2d")
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const dpr = Math.min(window.devicePixelRatio || 1, 2)

    let cells = []
    let cols = 0
    let rows = 0
    let width = 0
    let height = 0
    let raf = 0
    let last = 0
    let visible = true
    const pointer = { x: -9999, y: -9999 }
    const start = performance.now()

    const build = () => {
      const rect = canvas.getBoundingClientRect()
      width = rect.width
      height = rect.height
      const compact = width < 640
      CELL_W = compact ? 7 : 11
      CELL_H = compact ? 11 : 16
      // The canvas can momentarily measure 0x0 (route change, hidden parent).
      if (width < CELL_W || height < CELL_H) { cells = []; return false }
      canvas.width = Math.round(width * dpr)
      canvas.height = Math.round(height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      cols = Math.ceil(width / CELL_W)
      rows = Math.ceil(height / CELL_H)

      // Rasterise the logo once into a low-res mask: one pixel per cell.
      const size = Math.min(rows * (compact ? 0.62 : 0.92), cols * (compact ? 0.86 : 0.55) * (CELL_W / CELL_H))
      const mask = document.createElement("canvas")
      mask.width = cols
      mask.height = rows
      const m = mask.getContext("2d")
      const scaleX = (size * (CELL_H / CELL_W)) / LOGO_VIEWBOX
      const scaleY = size / LOGO_VIEWBOX
      m.translate((cols - LOGO_VIEWBOX * scaleX) / 2, (rows - LOGO_VIEWBOX * scaleY) / 2 - rows * (compact ? 0.12 : 0.04))
      m.scale(scaleX, scaleY)
      m.lineWidth = LOGO_STROKE
      m.lineJoin = "miter"
      m.strokeStyle = "#fff"
      m.stroke(new Path2D(LOGO_PATHS.j))
      m.stroke(new Path2D(LOGO_PATHS.p))
      const data = m.getImageData(0, 0, cols, rows).data

      cells = []
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const inLogo = data[(r * cols + c) * 4 + 3] > 90
          // Sparse ambient field, denser near the centre so it fades out.
          const dx = (c / cols - 0.5) * 2
          const dy = (r / rows - 0.45) * 2
          const falloff = Math.max(0, 1 - Math.sqrt(dx * dx + dy * dy))
          if (!inLogo && Math.random() > (compact ? 0.06 : 0.11) * falloff) continue
          cells.push({
            x: c * CELL_W,
            y: r * CELL_H + CELL_H * 0.8,
            inLogo,
            glyph: randomGlyph(),
            color: inLogo ? gradientAt(c / cols * 1.6 - 0.3) : [150, 140, 125],
            base: inLogo ? (compact ? 0.26 : 0.34) : 0.05 + falloff * 0.1,
          })
        }
      }
      return true
    }

    const draw = now => {
      if (!cells.length) return
      const time = (now - start) / 1000
      ctx.clearRect(0, 0, width, height)
      ctx.font = `500 ${CELL_H * 0.78}px ui-monospace, SFMono-Regular, Menlo, monospace`
      // Diagonal light wave position, sweeping every ~6s.
      const wave = ((time / 6) % 1) * (width + height) * 1.4 - height * 0.4
      for (const cell of cells) {
        const dxp = cell.x - pointer.x
        const dyp = cell.y - pointer.y
        const near = Math.max(0, 1 - Math.sqrt(dxp * dxp + dyp * dyp) / CURSOR_RADIUS)
        if (!reduced) {
          if (near > 0 && Math.random() < 0.5) cell.glyph = randomGlyph()
          else if (Math.random() < (cell.inLogo ? 0.012 : 0.004)) cell.glyph = randomGlyph()
        }
        const band = reduced ? 0 : Math.max(0, 1 - Math.abs(cell.x + cell.y - wave) / 170)
        const alpha = Math.min(1, cell.base + band * (cell.inLogo ? 0.4 : 0.12) + near * 0.55)
        const [r, g, b] = cell.color
        ctx.fillStyle = `rgba(${r | 0},${g | 0},${b | 0},${alpha})`
        ctx.fillText(cell.glyph, cell.x, cell.y)
      }
    }

    const loop = now => {
      raf = requestAnimationFrame(loop)
      if (!visible || now - last < 1000 / FPS) return
      last = now
      draw(now)
    }

    build()
    draw(performance.now())
    if (!reduced) raf = requestAnimationFrame(loop)

    const onResize = () => { build(); draw(performance.now()) }
    const onPointer = event => {
      const rect = canvas.getBoundingClientRect()
      pointer.x = event.clientX - rect.left
      pointer.y = event.clientY - rect.top
    }
    const onLeave = () => { pointer.x = pointer.y = -9999 }
    const io = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting })
    io.observe(canvas)
    const ro = new ResizeObserver(onResize)
    ro.observe(canvas)
    window.addEventListener("pointermove", onPointer, { passive: true })
    document.documentElement.addEventListener("pointerleave", onLeave)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      window.removeEventListener("pointermove", onPointer)
      document.documentElement.removeEventListener("pointerleave", onLeave)
    }
  }, [])

  return <canvas ref={canvasRef} className="ascii-logo" aria-hidden="true" />
}
