import { useState } from 'react'
import { GENTE, POSICIONES, persona, plural } from '../datos.js'
import { ir, usar } from '../estado.jsx'
import { Boton, Camiseta, CamisetaVacia, Cancha, Foto, Hoja, Icono, Muestra } from '../piezas.jsx'
import { Rotulo, RotuloLleno } from '../rotulo.jsx'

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
  if (e && !['armando'].includes(e.estado)) return <section className="hueco"><Rotulo como="h1">Ya está enviado</Rotulo><p>Este equipo ya se postuló.</p><Boton href={`#/equipo/${r.id}`}>Ver mi equipo</Boton></section>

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
    try { await navigator.clipboard.writeText(url); avisar('Enlace del reto copiado.') } catch { avisar(`Copia este enlace: ${url}`) }
  }
  const postular = (ev) => {
    ev.preventDefault()
    if (!usados.includes('yo')) return setError('Faltas tú. Ponte en una posición.')
    if (faltan.length) return setError(`Falta cubrir: ${faltan.map((p) => POSICIONES[p].nombre).join(', ')}.`)
    if (!d.nombre.trim()) return setError('Ponle nombre al equipo.')
    if (d.mensaje.trim().length < 20) return setError('Cuéntale a la pyme por qué ustedes, en una o dos frases.')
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
        <div className={`pizarra-nombre ${d.nombre.trim() ? '' : 'corto'}`}>{d.nombre.trim() ? <RotuloLleno lineas={[d.nombre.trim()]} alto={42} como="p" vivo={false} /> : <Rotulo como="p">Tu equipo</Rotulo>}</div>
        <ul>
          {r.posiciones.map((p, i) => {
            const id = d.miembros[p]
            const g = id && persona(id, s.yo)
            const [x, y] = LUGAR[r.posiciones.length][i]
            return (
              <li key={p} style={{ left: `${x}%`, top: `${y}%` }}>
                <button type="button" onClick={() => setAbre(p)} className={g ? 'lleno' : 'vacio'} aria-label={g ? `${POSICIONES[p].nombre}: ${id === 'yo' ? 'tú' : g.nombre}. Cambiar` : `${POSICIONES[p].nombre}: vacío. Elegir a alguien`}>
                  {g ? <Camiseta key={id} className="entra" nombre={g.nombre} numero={g.resueltos} color={g.color} patron={POSICIONES[p].patron} /> : <CamisetaVacia />}
                  <span className="puesto-nombre"><Icono n={p} t={18} />{POSICIONES[p].nombre}</span>
                </button>
              </li>
            )
          })}
        </ul>
      </div>
      <div className="armar-datos">
        <h1>Arma el equipo</h1>
        <p>{faltan.length ? `Toca un puesto vacío para llenarlo. ${faltan.length === 1 ? 'Falta 1 persona' : `Faltan ${faltan.length} personas`}.` : 'Equipo completo.'}</p>
        <button type="button" className="enlace" onClick={invitar}><Icono n="enlace" />Copiar enlace para invitar a alguien</button>
        <label className="campo">Nombre del equipo<input value={d.nombre} maxLength={22} onChange={(ev) => guardar({ nombre: ev.target.value })} /></label>
        <label className="campo">¿Por qué ustedes?<textarea rows={4} maxLength={240} value={d.mensaje} onChange={(ev) => guardar({ mensaje: ev.target.value })} aria-describedby="por-que" /></label>
        <p className="nota" id="por-que">No mandes propuestas ni bocetos. Eso ya es trabajo y se paga. {240 - d.mensaje.length} letras libres.</p>
        <p className="error" role="alert">{error}</p>
        <Boton ancho type="submit">Postular equipo</Boton>
      </div>
      <Hoja abierta={!!abre} titulo={abre ? `¿Quién ${POSICIONES[abre].nombre.toLowerCase()}?` : ''} cerrar={() => setAbre(null)}>
        <ul className="gente">
          {abre && d.miembros[abre] !== 'yo' && <li><button type="button" onClick={() => poner('yo')}><Foto p={{ ...s.yo }} /><span><b>Yo</b><small>{s.yo.posiciones.map((x) => POSICIONES[x].nombre).join(' y ')}</small></span></button></li>}
          {orden.map((g) => (
            <li key={g.id}><button type="button" onClick={() => poner(g.id)}><Foto p={g} /><span><b>{g.nombre}</b><small>{g.posiciones.map((x) => POSICIONES[x].nombre).join(' y ')}, {g.ciudad}</small><small>{g.frase}. {plural(g.horas, 'hora', 'horas')} por semana.</small></span>{g.posiciones.includes(abre) && <i>Es su posición</i>}</button></li>
          ))}
        </ul>
        {abre && d.miembros[abre] && <Boton tono="linea" ancho onClick={() => poner(null)}>Dejar el puesto vacío</Boton>}
        <Muestra>Personas de muestra.</Muestra>
      </Hoja>
    </form>
  )
}
