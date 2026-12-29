import { useEffect, useRef } from 'react'
import { COLORES, POSICIONES } from './datos.js'
import { T } from './textos/index.js'
import { componer, Trazos } from './rotulo.jsx'

/* Iconos: 24 px, trazo 2.5, puntas rectas, una sola curva por icono, como la D. */
const ICONOS = {
  retos: 'M3 4h18v16H3zM3 8.5h4a3.5 3.5 0 0 1 0 7H3M14 4v16',
  equipo: 'M12 3v5M9.5 5.5h5M5 14v5M2.5 16.5h5M19 14v5M16.5 16.5h5M12 11v3',
  dorsal: 'M8 3 2.5 6.5 5 11l2-1v11h10V10l2 1 2.5-4.5L16 3a4 4 0 0 1-8 0z',
  pyme: 'M4 10v11h16V10M2.5 9 5 3h14l2.5 6zM10 21v-6h4v6',
  trato: 'M4 3h9a5 5 0 0 1 5 5v13H4zM8 9h6M8 13h6M8 17h3',
  ajustes: 'M3 7h9M18 7h3M3 17h3M12 17h9M15 4v6M9 14v6',
  explora: 'M3 3h8a7 7 0 0 1 0 14H3zM16 16l5 5',
  disena: 'M4 20V9l8-6 8 6v11M12 3v10M9 13h6',
  arma: 'M3 13h8v8H3zM13 13h8v8h-8zM8 3h8v8H8z',
  comunica: 'M3 4h12a6 6 0 0 1 0 12H9l-6 5z',
  cuentas: 'M4 21V11M12 21V3M20 21v-7M2 21h20',
  listo: 'M4 12.5 10 18 20 6',
  volver: 'M20 12H5M11 5l-7 7 7 7',
  cerrar: 'M5 5l14 14M19 5 5 19',
  mas: 'M12 4v16M4 12h16',
  enlace: 'M10 7H3v10h7M14 7h3a5 5 0 0 1 0 10h-3M8 12h8',
  camara: 'M3 7h5l2-3h4l2 3h5v13H3zM12 10a3.5 3.5 0 1 1 0 7 3.5 3.5 0 0 1 0-7',
  bajar: 'M12 3v13M6 10l6 6 6-6M3 21h18',
  dia: 'M12 7.5a4.5 4.5 0 1 1 0 9 4.5 4.5 0 0 1 0-9M12 1v3M12 20v3M1 12h3M20 12h3',
  noche: 'M9 3a9 9 0 1 0 12 12A9.5 9.5 0 0 1 9 3z',
}
export const Icono = ({ n, t = 24 }) => (
  <svg className="icono" width={t} height={t} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" aria-hidden="true"><path d={ICONOS[n]} /></svg>
)

export const Marca = ({ t = 40, piso = '#D3241B', cinta = '#fff', punto = '#FFC91F' }) => (
  <svg className="marca" width={t} height={t} viewBox="0 0 100 100" aria-hidden="true">
    <path fill={piso} d="M8 4h38a46 46 0 0 1 0 92H8z" />
    <path fill="none" stroke={cinta} strokeWidth="11" d="M23.5 19.5H46a30.5 30.5 0 0 1 0 61H23.5z" />
    <circle className="marca-punto" cx="46" cy="50" r="11" fill={punto} />
  </svg>
)

const CUERPO = 'M70 14C78 30 122 30 130 14L152 22 190 58 166 88 154 78V206H46V78L34 88 10 58 48 22Z'
export function dibujarCamiseta({ nombre = '', numero = 0, color = 'rojo', patron = 'liso' }) {
  const c = COLORES[color]
  const primero = (nombre.trim().split(/\s+/)[0] || '').slice(0, 11)
  const n = String(numero)
  return {
    c, patron,
    nom: primero && componer(primero, { alto: 17, grosor: primero.length > 8 ? 3.4 : 4.4, ancho: 88, aire: 2.4 }),
    num: componer(n, { alto: 82, grosor: 20, ancho: n.length > 1 ? 88 : 58, aire: 8 }),
    xn: n.length > 1 ? 56 : 71,
  }
}
let k = 0
export function Camiseta({ nombre, numero, color, patron, etiqueta, className = '', cambio, ...resto }) {
  const { c, nom, num, xn } = dibujarCamiseta({ nombre, numero, color, patron })
  const id = useRef(`cam${k++}`).current
  return (
    <svg className={`camiseta ${className}`} viewBox="4 8 192 204" {...resto} role={etiqueta ? 'img' : undefined} aria-label={etiqueta} aria-hidden={etiqueta ? undefined : true}>
      <clipPath id={id}><path d={CUERPO} /></clipPath>
      <g clipPath={`url(#${id})`}>
        <rect width="200" height="220" fill={c.fondo} />
        <g fill={c.franja}>
          {patron === 'banda' && <path d="M0 96 64 14H20L0 40zM136 220l64-90v90z" />}
          {patron === 'rayas' && <path d="M46 60h7v160h-7zM147 60h7v160h-7zM0 40h40v9H0zM160 40h40v9h-40z" />}
          {patron === 'mitades' && <path d="M0 0h46v220H0zM154 0h46v220h-46z" />}
          {patron === 'franja' && <path d="M46 186h108v20H46z" />}
          {patron === 'liso' && <path d="M66 10C74 38 126 38 134 10z" />}
        </g>
      </g>
      {nom && <g transform="translate(56 50)"><Trazos c={nom} color={c.tinta} /></g>}
      <g key={cambio ? numero : 'n'} className={cambio ? 'numero-cambia' : undefined}>
        <g transform={`translate(${xn} 88)`}><Trazos c={num} color={c.tinta} /></g>
      </g>
      <path className="camiseta-borde" d={CUERPO} fill="none" strokeWidth="2" />
    </svg>
  )
}

/** Puesto sin nadie: la camiseta en línea punteada. */
export const CamisetaVacia = () => (
  <svg className="camiseta camiseta-vacia" viewBox="4 8 192 204" aria-hidden="true">
    <path d={CUERPO} strokeWidth="7" strokeDasharray="16 11" />
    <path d="M100 92v56M72 120h56" strokeWidth="11" />
  </svg>
)

/* Objetos de los retos: trazo grueso y planos, sin degradados. a = tinta, b = apoyo. */
const OBJETOS = {
  pan: (a, b) => <><path fill={b} d="M20 150V92a80 62 0 0 1 160 0v58z" /><path fill="none" stroke={a} strokeWidth="13" d="M20 150V92a80 62 0 0 1 160 0v58zM62 60l16 38M96 50l16 40M130 56l16 38" /></>,
  rueda: (a, b) => <><circle cx="100" cy="100" r="80" fill={b} /><g fill="none" stroke={a}><circle cx="100" cy="100" r="80" strokeWidth="15" /><path strokeWidth="6" d="M100 20v160M20 100h160M43 43l114 114M157 43 43 157" /></g><circle cx="100" cy="100" r="17" fill={a} /></>,
  cafe: (a, b) => <><path fill={b} d="M42 44h116v140H42z" /><path fill="none" stroke={a} strokeWidth="13" d="M42 44h116v140H42zM42 66h116M56 44V20h88v24" /><path fill={a} d="M100 88a36 36 0 0 1 0 72 36 36 0 0 1 0-72" /><path fill="none" stroke={b} strokeWidth="8" d="M100 88c-16 22 16 48 0 72" /></>,
  planta: (a, b) => <><path fill={b} d="M100 112C40 112 24 70 24 28c50 0 76 30 76 84zM100 96c0-46 24-70 74-70 0 44-24 70-74 70z" /><path fill="none" stroke={a} strokeWidth="13" d="M100 132V84M100 112C40 112 24 70 24 28c50 0 76 30 76 84zM100 96c0-46 24-70 74-70 0 44-24 70-74 70zM46 132h108l-14 54H60z" /></>,
  hilo: (a, b) => <><path fill={b} d="M56 52h88v96H56z" /><path fill="none" stroke={a} strokeWidth="13" d="M38 26h124v26H38zM38 148h124v26H38zM56 52v96M144 52v96" /><path fill="none" stroke={a} strokeWidth="7" d="M56 78l88-14M56 100l88-14M56 122l88-14M56 144l88-14M144 130c40 0 44 30 44 60" /></>,
  libro: (a, b) => <><path fill={b} d="M100 52C74 30 44 30 16 36v122c28-6 58-6 84 14z" /><path fill="none" stroke={a} strokeWidth="13" d="M100 52C74 30 44 30 16 36v122c28-6 58-6 84 14 26-20 56-20 84-14V36c-28-6-58-6-84 16zM100 52v120" /><path fill="none" stroke={a} strokeWidth="7" d="M124 78c14-6 26-8 38-8M124 104c14-6 26-8 38-8" /></>,
  helado: (a, b) => <><path fill={b} d="M44 90a56 56 0 0 1 112 0z" /><path fill="none" stroke={a} strokeWidth="13" d="M44 90a56 56 0 0 1 112 0zM56 90l44 98 44-98" /><path fill="none" stroke={a} strokeWidth="6" d="M72 120l50 18M126 122l-44 34" /></>,
  caja: (a, b) => <><path fill={b} d="M24 70h152v112H24z" /><path fill="none" stroke={a} strokeWidth="13" d="M24 70h152v112H24zM24 70l26-46h100l26 46M100 24v78" /></>,
}
export const Objeto = ({ n, color, className = '' }) => {
  const c = COLORES[color]
  return <svg className={`objeto ${className}`} viewBox="0 0 200 200" aria-hidden="true">{(OBJETOS[n] ?? OBJETOS.caja)(c.tinta, c.apoyo)}</svg>
}

/* Líneas de cancha: media cancha vista desde arriba. */
export const Cancha = ({ className = '' }) => (
  <svg className={`cancha ${className}`} viewBox="0 0 400 400" preserveAspectRatio="xMidYMin slice" aria-hidden="true" fill="none" strokeWidth="5">
    <path d="M12 -20V388H388V-20M12 60h376M130 388V268h140v120M130 268a70 70 0 0 1 140 0M50 388v-70a150 170 0 0 1 300 0v70M130 60a70 70 0 0 0 140 0" />
  </svg>
)

export function Boton({ children, tono = 'rojo', ancho, className = '', href, ...r }) {
  const cl = `boton boton-${tono} ${ancho ? 'boton-ancho' : ''} ${className}`
  return href ? <a className={cl} href={href} {...r}>{children}</a> : <button type="button" className={cl} {...r}>{children}</button>
}

export function Foto({ p, t = 56 }) {
  if (p.foto) return <img className="foto" src={p.foto} alt={T.comun.fotoDe(p.nombre)} width={t} height={t} />
  return <span className="foto-camiseta" style={{ width: t }}><Camiseta nombre={p.nombre} numero={Array.isArray(p.resueltos) ? p.resueltos.length : p.resueltos} color={p.color} patron={POSICIONES[p.posiciones?.[0]]?.patron} /></span>
}

/** Hoja modal con <dialog>: el navegador se encarga del foco y de Escape. */
export function Hoja({ abierta, titulo, cerrar, children }) {
  const ref = useRef(null)
  useEffect(() => {
    const d = ref.current
    if (abierta && !d.open) d.showModal()
    if (!abierta && d.open) d.close()
  }, [abierta])
  return (
    <dialog ref={ref} className="hoja" onClose={cerrar} onClick={(e) => e.target === ref.current && cerrar()} aria-label={titulo}>
      {abierta && (
        <div className="hoja-cuerpo">
          <header><h2>{titulo}</h2><button type="button" className="redondo" onClick={cerrar} aria-label={T.comun.cerrar}><Icono n="cerrar" /></button></header>
          {children}
        </div>
      )}
    </dialog>
  )
}

export const Muestra = ({ children }) => <small className="muestra">{children ?? T.comun.muestra}</small>

/** Cambia entre inglés y español. El texto va en el idioma al que se cambia. */
export function CambioIdioma({ hacer }) {
  const { codigo, corto, cambiar } = T.otro
  return <button type="button" className="cambio-idioma" lang={codigo} aria-label={`${corto}, ${cambiar}`} title={cambiar} onClick={() => hacer({ tipo: 'idioma', idioma: codigo })}>{corto}</button>
}
