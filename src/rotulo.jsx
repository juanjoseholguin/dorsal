// Rótulo Dorsal: letras de trazo constante, dibujadas como cinta de cancha.
// El ancho de cada letra se estira, el trazo no. Por eso un nombre corto y uno largo
// llenan la misma camiseta.
//
// Cada letra es una o más líneas de puntos "x,y" entre 0 y 1.
// L, R, T, B son los bordes exteriores. Un * redondea la esquina. z cierra.
import { useEffect, useLayoutEffect, useRef, useState } from 'react'

const G = {
  A: ['0,B 0,0* 1,0* 1,B', '0,.6 1,.6'],
  B: ['0,0 .9,0* .9,.48* 0,.48 z', '0,.48 1,.48* 1,1* 0,1 z'],
  C: ['1,.32 1,0* 0,0* 0,1* 1,1* 1,.68'],
  D: ['0,0 1,0** 1,1** 0,1 z'],
  E: ['R,0 0,0 0,1 R,1', '0,.5 .94,.5'],
  F: ['R,0 0,0 0,B', '0,.52 .9,.52'],
  G: ['1,.3 1,0* 0,0* 0,1* 1,1* 1,.54 .48,.54'],
  H: ['0,T 0,B', '1,T 1,B', '0,.5 1,.5'],
  I: ['.5,T .5,B'],
  J: ['1,T 1,1* 0,1* 0,.64'],
  K: ['0,T 0,B', '1,T 1,.5* 0,.5', '0,.5 1,.5* 1,B'],
  L: ['0,T 0,1 R,1'],
  M: ['0,B 0,0 1,0* 1,B', '.5,0 .5,B'],
  N: ['0,B 0,0 1,0* 1,B'],
  O: ['0,0* 1,0* 1,1* 0,1* z'],
  P: ['0,B 0,0 1,0* 1,.58* 0,.58'],
  Q: ['0,0* 1,0* 1,1* 0,1* z', '.62,.6 .62,1.3'],
  R: ['0,B 0,0 1,0* 1,.52* 0,.52', '.4,.52 1,.52* 1,B'],
  S: ['1,.27 1,0* 0,0* 0,.5* 1,.5* 1,1* 0,1* 0,.73'],
  T: ['L,0 R,0', '.5,0 .5,B'],
  U: ['0,T 0,1* 1,1* 1,T'],
  V: ['0,T 0,.52 .5,1 1,.52 1,T'],
  W: ['0,T 0,1 1,1* 1,T', '.5,T .5,1'],
  X: ['-.3,-.3 1.3,1.3', '1.3,-.3 -.3,1.3'],
  Y: ['0,T 0,.56* 1,.56* 1,T', '.5,.56 .5,B'],
  Z: ['L,0 1,0 0,1 R,1'],
  0: ['0,0* 1,0* 1,1* 0,1* z'],
  1: ['L,0 .5,0 .5,1', 'L,1 R,1'],
  2: ['0,.27 0,0* 1,0* 1,.5* 0,.5* 0,1 R,1'],
  3: ['0,.25 0,0* 1,0* 1,.48* .3,.48', '.3,.48 1,.48* 1,1* 0,1* 0,.75'],
  4: ['0,T 0,.62 1,.62', '1,T 1,B'],
  5: ['R,0 0,0 0,.44 1,.44* 1,1* 0,1* 0,.76'],
  6: ['1,.24 1,0* 0,0* 0,1* 1,1* 1,.45* 0,.45'],
  7: ['L,0 1,0 1,.3 .4,.75 .4,B'],
  8: ['0,0* 1,0* 1,.48* 0,.48* z', '0,.48* 1,.48* 1,1* 0,1* z'],
  9: ['0,.76 0,1* 1,1* 1,0* 0,0* 0,.55* 1,.55'],
  '.': ['.5,.94 .5,B'],
  ',': ['.5,.94 .5,1.25'],
  ':': ['.5,.2 .5,.4', '.5,.94 .5,B'],
  '-': ['L,.5 R,.5'],
  '!': ['.5,T .5,.58', '.5,.94 .5,B'],
  '¡': ['.5,T .5,.06', '.5,.42 .5,B'],
  '?': ['0,.27 0,0* 1,0* 1,.5* .5,.5 .5,.66', '.5,.94 .5,B'],
  '¿': ['1,.73 1,1* 0,1* 0,.5* .5,.5 .5,.34', '.5,T .5,.06'],
  '/': ['-.2,1.2 1.2,-.2'],
  '+': ['L,.5 R,.5', '.5,.2 .5,.8'],
  $: ['1,.27 1,0* 0,0* 0,.5* 1,.5* 1,1* 0,1* 0,.73', '.5,-.3 .5,1.3'],
}
// Ancho relativo. 0 = solo el trazo.
const ANCHO = { I: 0, '.': 0, ',': 0, ':': 0, '!': 0, '¡': 0, M: 1.45, W: 1.45, 1: 0.84, J: 0.85, L: 0.86, E: 0.9, F: 0.86, '-': 0.6, ' ': 0.45 }
const TILDES = { Á: 'A´', É: 'E´', Í: 'I´', Ó: 'O´', Ú: 'U´', Ü: 'U¨', Ñ: 'N~' }

const f = (n) => Math.round(n * 100) / 100

function linea(def, w, h, s) {
  const cierra = def.endsWith('z')
  const px = (v) => (v === 'L' ? 0 : v === 'R' ? w : s / 2 + parseFloat(v) * (w - s))
  const py = (v) => (v === 'T' ? 0 : v === 'B' ? h : s / 2 + parseFloat(v) * (h - s))
  const P = def.replace(' z', '').split(' ').map((t) => {
    const [x, y] = t.replace(/\*/g, '').split(',')
    return { x: px(x), y: py(y), r: (t.match(/\*/g) || []).length }
  })
  const n = P.length
  let d = ''
  P.forEach((p, i) => {
    const a = P[(i - 1 + n) % n]
    const b = P[(i + 1) % n]
    const punta = !cierra && (i === 0 || i === n - 1)
    if (!p.r || punta) {
      d += `${i ? 'L' : 'M'}${f(p.x)} ${f(p.y)}`
      return
    }
    const la = Math.hypot(a.x - p.x, a.y - p.y)
    const lb = Math.hypot(b.x - p.x, b.y - p.y)
    const r = Math.min(p.r > 1 ? h : h * 0.3, a.r ? la / 2 : la, b.r ? lb / 2 : lb)
    const x1 = p.x + ((a.x - p.x) / la) * r
    const y1 = p.y + ((a.y - p.y) / la) * r
    const x2 = p.x + ((b.x - p.x) / lb) * r
    const y2 = p.y + ((b.y - p.y) / lb) * r
    const giro = (p.x - x1) * (y2 - p.y) - (p.y - y1) * (x2 - p.x) > 0 ? 1 : 0
    d += `${i ? 'L' : 'M'}${f(x1)} ${f(y1)}A${f(r)} ${f(r)} 0 0 ${giro} ${f(x2)} ${f(y2)}`
  })
  return d + (cierra ? 'Z' : '')
}

function tilde(m, w, h, s) {
  const g = s * 0.72
  const y = -h * 0.17
  const c = w / 2
  if (m === '´') return `M${f(c - g * 0.5)} ${f(y)}L${f(c + g * 1.1)} ${f(y)}`
  if (m === '¨') return `M${f(c - g * 1.4)} ${f(y)}h${f(g)}M${f(c + g * 0.4)} ${f(y)}h${f(g)}`
  return `M${f(w * 0.2)} ${f(y)}L${f(w * 0.8)} ${f(y)}`
}

export function letras(texto) {
  return [...texto.toUpperCase()].map((c) => {
    const [base, marca] = TILDES[c] ? [...TILDES[c]] : [c]
    return { base: base === ' ' || G[base] ? base : ' ', marca, u: ANCHO[base] ?? 1 }
  })
}

/** Calcula los trazos de una línea. Con `ancho`, las letras se estiran para llenarlo. */
export function componer(texto, { alto = 100, grosor = alto * 0.23, ancho, u = alto * 0.64, aire = alto * 0.085, pesos } = {}) {
  const L = letras(texto)
  const unidades = L.reduce((t, l, i) => t + l.u * (pesos?.[i] ?? 1), 0)
  if (ancho) {
    const medir = () => (ancho - aire * (L.length - 1) - L.reduce((t, l) => t + (l.u ? 0 : grosor), 0)) / (unidades || 1)
    u = medir()
    // Si la palabra es muy larga, el trazo adelgaza para que las letras no se cierren.
    for (let i = 0; i < 3 && u < grosor * 2.5; i++) { grosor = Math.max(u / 2.5, alto * 0.08); u = medir() }
    u = Math.max(u, grosor * 1.2)
  }
  let x = 0
  const partes = L.map((l, i) => {
    const w = l.u ? l.u * u * (ancho ? (pesos?.[i] ?? 1) : 1) : grosor
    const p = { x: f(x), w, d: l.base === ' ' ? '' : G[l.base].map((q) => linea(q, w, alto, grosor)).join(''), t: l.marca && tilde(l.marca, w, alto, grosor), recorte: 'VXZ/'.includes(l.base) }
    x += w + aire
    return p
  })
  return { partes, ancho: Math.max(f(x - aire), 1), alto, grosor }
}

let serie = 0
export function Trazos({ c, color = 'currentColor' }) {
  const [id] = useState(() => `rc${serie++}`)
  return c.partes.map((p, i) => (
    <g key={i} transform={`translate(${p.x} 0)`} fill="none" stroke={color} strokeWidth={f(c.grosor)}>
      {p.recorte && <clipPath id={`${id}-${i}`}><rect width={f(p.w)} height={c.alto} /></clipPath>}
      <path d={p.d} strokeMiterlimit="8" clipPath={p.recorte ? `url(#${id}-${i})` : undefined} />
      {p.t && <path d={p.t} strokeWidth={f(c.grosor * 0.72)} />}
    </g>
  ))
}

/** Texto en rótulo que fluye como texto normal: cada palabra es un dibujo del tamaño de la letra. */
export function Rotulo({ children, como: E = 'span', className = '', grosor = 23, ...resto }) {
  const texto = String(children)
  return (
    <E className={`rotulo ${className}`} {...resto}>
      <span className="oculto">{texto}</span>
      <span aria-hidden="true" className="rotulo-palabras">
        {texto.split(/[ \u00a0]/).map((p, i) => {
          const c = componer(p, { grosor })
          return (
            <svg key={i} viewBox={`0 0 ${c.ancho} 100`} style={{ width: `${c.ancho / 100}em` }}>
              <Trazos c={c} />
            </svg>
          )
        })}
      </span>
    </E>
  )
}

const quieto = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Título que llena el ancho disponible. Las letras cerca del dedo o del cursor se abren. */
export function RotuloLleno({ lineas, alto = 64, como: E = 'h1', className = '', grosor = 0.23, vivo = true }) {
  const caja = useRef(null)
  const [ancho, setAncho] = useState(0)
  const [foco, setFoco] = useState(null)
  const meta = useRef(null)
  const cuadro = useRef(0)
  const fuerza = useRef(0)

  useLayoutEffect(() => {
    setAncho(Math.floor(caja.current.clientWidth))
    const ro = new ResizeObserver(([e]) => setAncho(Math.floor(e.contentRect.width)))
    ro.observe(caja.current)
    return () => { ro.disconnect(); cancelAnimationFrame(cuadro.current) }
  }, [])

  const animar = () => {
    cancelAnimationFrame(cuadro.current)
    const paso = () => {
      const destino = meta.current ? 1 : 0
      fuerza.current += (destino - fuerza.current) * 0.18
      if (Math.abs(destino - fuerza.current) < 0.01) fuerza.current = destino
      setFoco((v) => {
        const m = meta.current ?? v
        if (!m || (!meta.current && fuerza.current === 0)) return null
        const x = v ? v.x + (m.x - v.x) * 0.25 : m.x
        return { x, f: fuerza.current }
      })
      if (meta.current || fuerza.current > 0) cuadro.current = requestAnimationFrame(paso)
    }
    cuadro.current = requestAnimationFrame(paso)
  }
  const mover = (e) => {
    if (!vivo || quieto()) return
    const r = caja.current.getBoundingClientRect()
    const antes = meta.current
    meta.current = { x: (e.clientX - r.left) / r.width }
    if (!antes) animar()
  }
  const salir = () => { meta.current = null }

  const altoPx = typeof alto === 'function' ? alto(ancho) : alto
  return (
    <E className={`lleno ${className}`} ref={caja} onPointerMove={mover} onPointerLeave={salir} onPointerCancel={salir}>
      <span className="oculto">{lineas.join(' ')}</span>
      {ancho > 0 && lineas.map((l, i) => {
        const n = letras(l).length
        const pesos = foco && [...Array(n)].map((_, k) => 1 + 1.5 * foco.f * Math.exp(-(((k + 0.5) / n - foco.x) ** 2) / 0.02))
        const c = componer(l, { alto: altoPx, grosor: altoPx * grosor, ancho, pesos })
        return (
          <svg key={i} aria-hidden="true" width={ancho} height={altoPx} viewBox={`0 0 ${ancho} ${altoPx}`}>
            <Trazos c={c} />
          </svg>
        )
      })}
    </E>
  )
}
