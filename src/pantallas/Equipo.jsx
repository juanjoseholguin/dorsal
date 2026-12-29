import { useState } from 'react'
import { ETAPAS, POSICIONES, REPARTO, persona, pesos } from '../datos.js'
import { usar } from '../estado.jsx'
import { Boton, Camiseta, Icono, Muestra, Objeto } from '../piezas.jsx'
import { Rotulo, RotuloLleno } from '../rotulo.jsx'

const DICE = { armando: 'A medias', postulado: 'Esperando respuesta', jugando: 'En juego', terminado: 'Resuelto', no: 'No quedó' }

export function Equipos() {
  const { s, reto } = usar()
  const lista = Object.entries(s.equipos).filter(([id]) => reto(id))
  return (
    <>
      <section className="cabeza"><Rotulo como="h1">Mis equipos</Rotulo></section>
      {lista.length ? (
        <ul className="filas">
          {lista.reverse().map(([id, e]) => {
            const r = reto(id)
            return <li key={id}><a href={e.estado === 'armando' ? `#/armar/${id}` : `#/equipo/${id}`}><span className={`fila-objeto c-${r.color}`}><Objeto n={r.objeto} color={r.color} /></span><span><b>{e.nombre || 'Equipo sin nombre'}</b><small>{r.titulo}, {r.pyme}</small></span><i>{DICE[e.estado]}</i></a></li>
          })}
        </ul>
      ) : (
        <section className="hueco"><h2>Todavía no tienes equipo</h2><p>Elige un reto y arma uno de 3 o 4 personas. Aquí van a quedar las tareas, las entregas y los pagos.</p><Boton href="#/">Ver retos abiertos</Boton></section>
      )}
    </>
  )
}

export const Formacion = ({ e, yo }) => (
  <ul className="formacion">
    {Object.entries(e.miembros).map(([p, id]) => {
      const g = persona(id, yo)
      return <li key={p}><Camiseta nombre={g.nombre} numero={g.resueltos} color={g.color} patron={POSICIONES[p].patron} /><b>{id === 'yo' ? 'Tú' : g.nombre.split(' ')[0]}</b><small>{POSICIONES[p].nombre}</small></li>
    })}
  </ul>
)

export function Equipo({ r, e }) {
  const { s, hacer } = usar()
  const jugando = e.estado === 'jugando' || e.estado === 'terminado'
  const n = r.posiciones.length
  return (
    <div className="equipo">
      <header className={`equipo-cabeza c-${r.color}`}>
        <a className="volver" href="#/equipo"><Icono n="volver" />Mis equipos</a>
        <RotuloLleno lineas={[e.nombre]} alto={(w) => Math.min(88, w * 0.16)} />
        <p>{r.titulo}, para {r.pyme}</p>
        <Formacion e={e} yo={s.yo} />
      </header>
      {e.estado === 'postulado' && (
        <section className="hueco">
          <h2>La pyme tiene su postulación</h2>
          <p>Va a leer su mensaje, ver sus dorsales y elegir un solo equipo. Si no quedan, no perdieron horas de trabajo.</p>
          <div className="demo"><p>En esta muestra tú respondes por la pyme.</p><Boton href={`#/pyme/reto/${r.id}`}>Responder como la pyme</Boton></div>
        </section>
      )}
      {e.estado === 'no' && <section className="hueco"><h2>Eligieron a otro equipo</h2><p>Pueden postularse juntos a otro reto. Solo mandaron un mensaje, así que no hay trabajo perdido.</p><Boton href="#/">Ver retos abiertos</Boton></section>}
      {jugando && <Trabajo r={r} e={e} n={n} hacer={hacer} yo={s.yo} />}
    </div>
  )
}

function Trabajo({ r, e, n, hacer, yo }) {
  const [ver, setVer] = useState(Math.min(e.etapa, 2))
  const pagado = REPARTO.slice(0, e.etapa).reduce((a, b) => a + b, 0) * r.bolsa
  const entrega = e.entregas[ver]
  const actual = ver === e.etapa
  const quien = (p) => { const id = e.miembros[p]; return id === 'yo' ? 'Tú' : persona(id, yo).nombre.split(' ')[0] }
  return (
    <div className="trabajo">
      <section className="avance">
        <h2 className="oculto">Avance</h2>
        <ol className="recorrido" style={{ '--x': Math.min(e.etapa, 3) / 3 }}>
          {ETAPAS.map((t, i) => (
            <li key={t} className={i < e.etapa ? 'hecha' : i === e.etapa ? 'va' : ''}>
              <button type="button" aria-pressed={ver === i} onClick={() => setVer(i)}><b>{t}</b><small>{i < e.etapa ? `${pesos((r.bolsa * REPARTO[i]) / n)} pagados` : `${pesos((r.bolsa * REPARTO[i]) / n)} para ti`}</small></button>
            </li>
          ))}
          <i className="bola" aria-hidden="true" />
        </ol>
        <p className="bolsa"><span>Has recibido</span><Rotulo grosor={21}>{pesos(pagado / n)}</Rotulo><span>{e.etapa === 3 ? 'Pago completo.' : `de ${pesos(r.bolsa / n)}. El resto está guardado.`}</span></p>
        {e.estado === 'terminado' && !e.paraPyme && <EvaluarPyme r={r} hacer={hacer} />}
        {e.paraPyme && <p className="nota">Gracias. Los próximos equipos van a ver cómo les fue con {r.pyme}.</p>}
      </section>

      <section className="tareas">
        <h2>{ETAPAS[ver]}</h2>
        <ul>
          {e.tareas[ver].map((t, i) => (
            <li key={i}><label className="casilla"><input type="checkbox" checked={t.hecha} disabled={!actual} onChange={() => hacer({ tipo: 'tarea', id: r.id, etapa: ver, n: i })} /><span>{t.texto}<small>{quien(t.pos)}, {POSICIONES[t.pos].nombre.toLowerCase()}</small></span></label></li>
          ))}
        </ul>
        {actual && <Muestra>En la muestra puedes marcar las tareas de todo el equipo.</Muestra>}
        {!actual && ver > e.etapa && <p className="nota">Se abre cuando la pyme apruebe {ETAPAS[ver - 1].toLowerCase()}.</p>}
        <Entrega key={`${ver}-${entrega.estado}`} {...{ r, e, entrega, actual, ver, hacer }} />
      </section>

      <Mensajes r={r} e={e} de="equipo" hacer={hacer} />
    </div>
  )
}

function Entrega({ r, e, entrega, actual, ver, hacer }) {
  const [d, setD] = useState({ texto: entrega.texto, enlace: entrega.enlace })
  const [error, setError] = useState(null)
  const enviar = (ev) => {
    ev.preventDefault()
    const pendientes = e.tareas[ver].filter((t) => !t.hecha).length
    if (pendientes) return setError(pendientes === 1 ? 'Queda 1 tarea sin marcar.' : `Quedan ${pendientes} tareas sin marcar.`)
    if (d.texto.trim().length < 15) return setError('Cuenta qué entregan en una o dos frases.')
    let enlace = d.enlace.trim()
    if (enlace) {
      if (!/^https?:\/\//i.test(enlace)) enlace = 'https://' + enlace
      try { if (!new URL(enlace).hostname.includes('.')) throw 0 } catch { return setError('Revisa el enlace: no parece una dirección web.') }
    }
    hacer({ tipo: 'entregar', id: r.id, datos: { texto: d.texto.trim(), enlace } })
  }
  if (entrega.estado === 'aprobada' || entrega.estado === 'enviada') {
    return (
      <div className={`entrega ${entrega.estado}`}>
        <h3>{entrega.estado === 'aprobada' ? 'Aprobada y pagada' : 'Enviada a la pyme'}</h3>
        <p>{entrega.texto}</p>
        {entrega.enlace && <a href={entrega.enlace} target="_blank" rel="noreferrer">{entrega.enlace.replace(/^https?:\/\//, '')}</a>}
        {entrega.estado === 'enviada' && <div className="demo"><p>La pyme tiene 5 días para responder. En esta muestra tú respondes por ella.</p><Boton href={`#/pyme/reto/${r.id}`}>Responder como la pyme</Boton></div>}
      </div>
    )
  }
  if (!actual) return null
  return (
    <form className="entrega" onSubmit={enviar} noValidate>
      <h3>Entregar</h3>
      {entrega.estado === 'ajuste' && <p className="ajuste"><b>La pyme pidió un ajuste:</b> {entrega.comentario}</p>}
      <label className="campo">Qué entregan<textarea rows={3} maxLength={400} value={d.texto} onChange={(ev) => { setD({ ...d, texto: ev.target.value }); setError(null) }} /></label>
      <label className="campo">Enlace (opcional)<input type="url" inputMode="url" value={d.enlace} onChange={(ev) => { setD({ ...d, enlace: ev.target.value }); setError(null) }} /></label>
      <p className="error" role="alert">{error}</p>
      <Boton type="submit">Enviar entrega</Boton>
    </form>
  )
}

export function Mensajes({ r, e, de, hacer }) {
  const [t, setT] = useState('')
  const enviar = (ev) => { ev.preventDefault(); if (t.trim()) { hacer({ tipo: 'mensaje', id: r.id, de, texto: t.trim() }); setT('') } }
  return (
    <section className="mensajes">
      <h2>Conversación con {de === 'pyme' ? 'el equipo' : 'la pyme'}</h2>
      <ul>{e.mensajes.map((m, i) => <li key={i} className={m.de === de ? 'mio' : ''}><b>{m.de === 'pyme' ? r.pyme : e.nombre}</b><p>{m.texto}</p>{m.muestra && <Muestra>Mensaje de muestra</Muestra>}</li>)}</ul>
      <form onSubmit={enviar}><label className="oculto" htmlFor="mensaje">Mensaje</label><input id="mensaje" value={t} maxLength={300} placeholder="Escribe un mensaje" onChange={(ev) => setT(ev.target.value)} /><Boton type="submit" tono="tinta">Enviar</Boton></form>
    </section>
  )
}

function EvaluarPyme({ r, hacer }) {
  const [d, setD] = useState({ claro: null, respondio: null, volverian: null })
  const P = { claro: '¿El problema estaba claro?', respondio: '¿Respondió a tiempo?', volverian: '¿Volverían a trabajar con ellos?' }
  const listo = Object.values(d).every((v) => v !== null)
  return (
    <div className="evaluar-pyme">
      <h3>Ahora evalúen ustedes a {r.pyme}</h3>
      {Object.entries(P).map(([k, t]) => (
        <fieldset key={k} className="si-no"><legend>{t}</legend>{[true, false].map((v) => <label key={String(v)}><input type="radio" name={k} checked={d[k] === v} onChange={() => setD({ ...d, [k]: v })} /><span>{v ? 'Sí' : 'No'}</span></label>)}</fieldset>
      ))}
      <Boton disabled={!listo} onClick={() => hacer({ tipo: 'paraPyme', id: r.id, datos: d })}>Enviar evaluación</Boton>
    </div>
  )
}
