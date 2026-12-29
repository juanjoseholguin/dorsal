import { useState } from 'react'
import { GENTE, POSICIONES, persona } from '../datos.js'
import { ir, usar } from '../estado.jsx'
import { Boton, Camiseta, CamisetaVacia, Cancha, Foto, Hoja, Icono, Muestra } from '../piezas.jsx'
import { Rotulo, RotuloLleno } from '../rotulo.jsx'
import { T } from '../textos/index.js'

// Dónde se para cada quien, en porcentaje de la media cancha.
const LUGAR = { 3: [[50, 27], [23, 66], [77, 66]], 4: [[50, 23], [21, 47], [79, 47], [50, 77]] }

export default function Armar({ r }) {
  const { s, hacer, avisar } = usar()
  const e = s.equipos[r.id]
  const [d, setD] = useState(() => {
    if (e) return { nombre: e.nombre, mensaje: e.mensaje, miembros: e.miembros }
    const mia = r.posiciones.find((p) => s.yo.posiciones.includes(p)) ?? r.posiciones[0]
    return { nombre: '', mensaje: '', miembros: { [mia]: 'yo' } }
  })
  const [abre, setAbre] = useState(null)
  const [error, setError] = useState(null)
  const guardar = (x) => { const n = { ...d, ...x }; setD(n); setError(null); hacer({ tipo: 'equipo', id: r.id, datos: n }) }
  const faltan = r.posiciones.filter((p) => !d.miembros[p])
  const usados = Object.values(d.miembros)
  if (e && !['armando'].includes(e.estado)) return <section className="hueco"><Rotulo como="h1">{T.armar.enviado}</Rotulo><p>{T.armar.yaPostulo}</p><Boton href={`#/equipo/${r.id}`}>{T.reto.verEquipo}</Boton></section>

  const poner = (id) => {
    const m = { ...d.miembros }
    if (id === 'yo') for (const k in m) if (m[k] === 'yo') delete m[k]
    if (id) m[abre] = id
    else delete m[abre]
    guardar({ miembros: m })
    setAbre(null)
  }
  const invitar = async () => {
    const url = `${location.origin}${location.pathname}#/reto/${r.id}`
    try { await navigator.clipboard.writeText(url); avisar(T.armar.copiado) } catch { avisar(T.armar.copia(url)) }
  }
  const postular = (ev) => {
    ev.preventDefault()
    if (!usados.includes('yo')) return setError(T.armar.eTu)
    if (faltan.length) return setError(T.armar.eFalta(faltan.map((p) => POSICIONES[p].nombre).join(', ')))
    if (!d.nombre.trim()) return setError(T.armar.eNombre)
    if (d.mensaje.trim().length < 20) return setError(T.armar.eMensaje)
    guardar({ nombre: d.nombre.trim() })
    hacer({ tipo: 'postular', id: r.id })
    ir(`equipo/${r.id}`)
  }
  const orden = GENTE.filter((g) => !usados.includes(g.id)).sort((a, b) => b.posiciones.includes(abre) - a.posiciones.includes(abre) || (b.ciudad === r.ciudad) - (a.ciudad === r.ciudad))

  return (
    <form className="armar" onSubmit={postular} noValidate>
      <div className="pizarra">
        <Cancha />
        <a className="volver" href={`#/reto/${r.id}`}><Icono n="volver" />{r.titulo}</a>
        <div className={`pizarra-nombre ${d.nombre.trim() ? '' : 'corto'}`}>{d.nombre.trim() ? <RotuloLleno lineas={[d.nombre.trim()]} alto={42} como="p" vivo={false} /> : <Rotulo como="p">{T.armar.tuEquipo}</Rotulo>}</div>
        <ul>
          {r.posiciones.map((p, i) => {
            const id = d.miembros[p]
            const g = id && persona(id, s.yo)
            const [x, y] = LUGAR[r.posiciones.length][i]
            return (
              <li key={p} style={{ left: `${x}%`, top: `${y}%` }}>
                <button type="button" onClick={() => setAbre(p)} className={g ? 'lleno' : 'vacio'} aria-label={g ? T.armar.lleno(POSICIONES[p].nombre, id === 'yo' ? null : g.nombre) : T.armar.vacio(POSICIONES[p].nombre)}>
                  {g ? <Camiseta key={id} className="entra" nombre={g.nombre} numero={g.resueltos} color={g.color} patron={POSICIONES[p].patron} /> : <CamisetaVacia />}
                  <span className="puesto-nombre"><Icono n={p} t={18} />{POSICIONES[p].nombre}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <div className="armar-datos">
        <h1>{T.armar.titulo}</h1>
        <p>{faltan.length ? T.armar.toca(faltan.length) : T.armar.completo}</p>
        <button type="button" className="enlace" onClick={invitar}><Icono n="enlace" />{T.armar.invitar}</button>
        <label className="campo">{T.armar.nombre}<input value={d.nombre} maxLength={22} onChange={(ev) => guardar({ nombre: ev.target.value })} /></label>
        <label className="campo">{T.armar.porQue}<textarea rows={4} maxLength={240} value={d.mensaje} onChange={(ev) => guardar({ mensaje: ev.target.value })} aria-describedby="por-que" /></label>
        <p className="nota" id="por-que">{T.armar.nota(240 - d.mensaje.length)}</p>
        <p className="error" role="alert">{error}</p>
        <Boton ancho type="submit">{T.armar.postular}</Boton>
      </div>
      <Hoja abierta={!!abre} titulo={abre ? T.quien[abre] : ''} cerrar={() => setAbre(null)}>
        <ul className="gente">
          {abre && d.miembros[abre] !== 'yo' && <li><button type="button" onClick={() => poner('yo')}><Foto p={{ ...s.yo }} /><span><b>{T.comun.yo}</b><small>{s.yo.posiciones.map((x) => POSICIONES[x].nombre).join(T.y)}</small></span></button></li>}
          {orden.map((g) => (
            <li key={g.id}><button type="button" onClick={() => poner(g.id)}><Foto p={g} /><span><b>{g.nombre}</b><small>{g.posiciones.map((x) => POSICIONES[x].nombre).join(T.y)}, {g.ciudad}</small><small>{g.frase}. {T.armar.horas(g.horas)}</small></span>{g.posiciones.includes(abre) && <i>{T.armar.suya}</i>}</button></li>
          ))}
        </ul>
        {abre && d.miembros[abre] && <Boton tono="linea" ancho onClick={() => poner(null)}>{T.armar.dejar}</Boton>}
        <Muestra>{T.armar.muestra}</Muestra>
      </Hoja>
    </form>
  )
}
