// Generates the PWA icon PNGs and favicon SVG without external tooling.
// Run with: pnpm run generate:icons
import { mkdirSync, writeFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { deflateSync } from 'node:zlib'

const here = dirname(fileURLToPath(import.meta.url))
const appRoot = resolve(here, '..')
const iconsDir = resolve(appRoot, 'public/icons')
mkdirSync(iconsDir, { recursive: true })

const hexToRgb = (hex) => [
  Number.parseInt(hex.slice(1, 3), 16),
  Number.parseInt(hex.slice(3, 5), 16),
  Number.parseInt(hex.slice(5, 7), 16),
]

const mix = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
]

const BG_START = hexToRgb('#0b1120')
const BG_END = hexToRgb('#16224a')
const GLOW = hexToRgb('#38bdf8')

// Unscaled glyph geometry in a 512x512 viewBox.
const BARS = [
  { x: 168, width: 48, height: 92, top: '#7478f7', bottom: '#5154d4' },
  { x: 232, width: 48, height: 152, top: '#8a98fb', bottom: '#6373ea' },
  { x: 296, width: 48, height: 212, top: '#5cc9fa', bottom: '#2a9fe0' },
].map((bar) => ({
  ...bar,
  top: hexToRgb(bar.top),
  bottom: hexToRgb(bar.bottom),
}))
const BAR_BOTTOM = 360
const BAR_RADIUS = 16

function insideRoundedRect(x, y, rx, ry, w, h, r) {
  const cx = Math.max(rx + r, Math.min(x, rx + w - r))
  const cy = Math.max(ry + r, Math.min(y, ry + h - r))
  const dx = x - cx
  const dy = y - cy
  return dx * dx + dy * dy <= r * r
}

function scaleAroundCenter(value, scale, center = 256) {
  return center + (value - center) * scale
}

function samplePixel(x, y, size, { fullBleed, radius, glyphScale }) {
  if (!fullBleed && !insideRoundedRect(x, y, 0, 0, size, size, radius)) {
    return null
  }

  const unit = size / 512
  const t = Math.min(1, Math.max(0, (x + y) / (2 * size)))
  let color = mix(BG_START, BG_END, t)

  // Soft cyan glow near the top-right of the mark.
  const glowDistance = Math.hypot(x - size * 0.72, y - size * 0.28) / (size * 0.55)
  const glow = Math.max(0, 1 - glowDistance) * 0.22
  color = mix(color, GLOW, glow)

  for (const bar of BARS) {
    const bx = scaleAroundCenter(bar.x, glyphScale) * unit
    const bw = bar.width * glyphScale * unit
    const bh = bar.height * glyphScale * unit
    const by = scaleAroundCenter(BAR_BOTTOM - bar.height, glyphScale) * unit
    const br = BAR_RADIUS * glyphScale * unit

    if (insideRoundedRect(x, y, bx, by, bw, bh, br)) {
      const vertical = Math.min(1, Math.max(0, (y - by) / bh))
      color = mix(bar.bottom, bar.top, 1 - vertical)
      break
    }
  }

  return color
}

function renderIcon(size, options) {
  const supersample = 4
  const radius = options.fullBleed ? 0 : (112 / 512) * size
  const pixels = Buffer.alloc(size * size * 4)
  const samples = supersample * supersample

  for (let py = 0; py < size; py += 1) {
    for (let px = 0; px < size; px += 1) {
      let r = 0
      let g = 0
      let b = 0
      let covered = 0

      for (let sy = 0; sy < supersample; sy += 1) {
        for (let sx = 0; sx < supersample; sx += 1) {
          const x = px + (sx + 0.5) / supersample
          const y = py + (sy + 0.5) / supersample
          const color = samplePixel(x, y, size, { ...options, radius })
          if (color) {
            r += color[0]
            g += color[1]
            b += color[2]
            covered += 1
          }
        }
      }

      const offset = (py * size + px) * 4
      if (covered > 0) {
        pixels[offset] = Math.round(r / covered)
        pixels[offset + 1] = Math.round(g / covered)
        pixels[offset + 2] = Math.round(b / covered)
        pixels[offset + 3] = Math.round((covered / samples) * 255)
      }
    }
  }

  return encodePng(size, size, pixels)
}

const crcTable = new Uint32Array(256).map((_, n) => {
  let c = n
  for (let k = 0; k < 8; k += 1) {
    c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
  }
  return c >>> 0
})

function crc32(buffer) {
  let crc = 0xffffffff
  for (const byte of buffer) {
    crc = crcTable[(crc ^ byte) & 0xff] ^ (crc >>> 8)
  }
  return (crc ^ 0xffffffff) >>> 0
}

function pngChunk(type, data) {
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length, 0)
  const typeBuffer = Buffer.from(type, 'ascii')
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])), 0)
  return Buffer.concat([length, typeBuffer, data, crc])
}

function encodePng(width, height, rgba) {
  const stride = width * 4
  const raw = Buffer.alloc((stride + 1) * height)
  for (let y = 0; y < height; y += 1) {
    raw[y * (stride + 1)] = 0
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride)
  }

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // RGBA
  ihdr[10] = 0
  ihdr[11] = 0
  ihdr[12] = 0

  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', deflateSync(raw, { level: 9 })),
    pngChunk('IEND', Buffer.alloc(0)),
  ])
}

const outputs = [
  ['icon-192.png', 192, { fullBleed: false, glyphScale: 1 }],
  ['icon-512.png', 512, { fullBleed: false, glyphScale: 1 }],
  ['icon-maskable-192.png', 192, { fullBleed: true, glyphScale: 0.82 }],
  ['icon-maskable-512.png', 512, { fullBleed: true, glyphScale: 0.82 }],
  ['apple-touch-icon.png', 180, { fullBleed: true, glyphScale: 0.94 }],
]

for (const [fileName, size, options] of outputs) {
  writeFileSync(resolve(iconsDir, fileName), renderIcon(size, options))
}

const faviconSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="#0b1120"/>
      <stop offset="1" stop-color="#16224a"/>
    </linearGradient>
  </defs>
  <rect x="2" y="2" width="508" height="508" rx="112" fill="url(#bg)" stroke="rgba(255,255,255,0.12)" stroke-width="4"/>
  <rect x="168" y="268" width="48" height="92" rx="16" fill="#6366f1"/>
  <rect x="232" y="208" width="48" height="152" rx="16" fill="#7c8cf8"/>
  <rect x="296" y="148" width="48" height="212" rx="16" fill="#38bdf8"/>
</svg>
`
writeFileSync(resolve(appRoot, 'public/favicon.svg'), faviconSvg)

console.log(`Generated ${outputs.length} PWA icons in public/icons and public/favicon.svg`)
