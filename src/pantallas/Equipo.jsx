import { useState } from 'react'
import { POSICIONES, REPARTO, persona, pesos } from '../datos.js'
import { usar } from '../estado.jsx'
import { Boton, Camiseta, Icono, Muestra, Objeto } from '../piezas.jsx'
import { Rotulo, RotuloLleno } from '../rotulo.jsx'
import { T } from '../textos/index.js'

export function Equipos() {
  const { s, reto } = usar()
  const lista = Object.entries(s.equipos).filter(([id]) => reto(id))
  return (
    <>
      <section className="cabeza"><Rotulo como="h1">{T.equipo.mis}</Rotulo></section>
      {lista.length ? (
        <ul className="filas">
          {lista.reverse().map(([id, e]) => {
            const r = reto(id)
            return <li key={id}><a href={e.estado === 'armando' ? `#/armar/${id}` : `#/equipo/${id}`}><span className={`fila-objeto c-${r.color}`}><Objeto n={r.objeto} color={r.color} /></span><span><b>{e.nombre || T.equipo.sinNombre}</b><small>{T.equipo.para(r.titulo, r.pyme)}</small></span><i>{T.equipo.dice[e.estado]}</i></a></li>
          })}
        </ul>
      ) : (
        <section className="hueco"><h2>{T.equipo.nada}</h2><p>{T.equipo.nadaTexto}</p><Boton href="#/">{T.comun.verAbiertos}</Boton></section>
      )}
    </>
  )
}

export const Formacion = ({ e, yo }) => (
  <ul className="formacion">
    {Object.entries(e.miembros).map(([p, id]) => {
      const g = persona(id, yo)
      return <li key={p}><Camiseta nombre={g.nombre} numero={g.resueltos} color={g.color} patron={POSICIONES[p].patron} /><b>{id === 'yo' ? T.comun.tu : g.nombre.split(' ')[0]}</b><small>{POSICIONES[p].nombre}</small></li>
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
        <a className="volver" href="#/equipo"><Icono n="volver" />{T.equipo.mis}</a>
        <RotuloLleno lineas={[e.nombre]} alto={(w) => Math.min(88, w * 0.16)} />
        <p>{T.equipo.para(r.titulo, r.pyme)}</p>
        <Formacion e={e} yo={s.yo} />
      </header>
      {e.estado === 'postulado' && (
        <section className="hueco">
          <h2>{T.equipo.postulado}</h2>
          <p>{T.equipo.postuladoTexto}</p>
          <div className="demo"><p>{T.equipo.respondes}</p><Boton href={`#/pyme/reto/${r.id}`}>{T.comun.responder}</Boton></div>
        </section>
      )}
      {e.estado === 'no' && <section className="hueco"><h2>{T.equipo.no}</h2><p>{T.equipo.noTexto}</p><Boton href="#/">{T.comun.verAbiertos}</Boton></section>}
      {jugando && <Trabajo r={r} e={e} n={n} hacer={hacer} yo={s.yo} />}
    </div>
  )
}

function Trabajo({ r, e, n, hacer, yo }) {
  const [ver, setVer] = useState(Math.min(e.etapa, 2))
  const pagado = REPARTO.slice(0, e.etapa).reduce((a, b) => a + b, 0) * r.bolsa
  const entrega = e.entregas[ver]
  const actual = ver === e.etapa
  const quien = (p) => { const id = e.miembros[p]; return id === 'yo' ? T.comun.tu : persona(id, yo).nombre.split(' ')[0] }
  return (
    <div className="trabajo">
      <section className="avance">
        <h2 className="oculto">{T.equipo.avance}</h2>
        <ol className="recorrido" style={{ '--x': Math.min(e.etapa, 3) / 3 }}>
          {T.etapas.map((t, i) => (
            <li key={t} className={i < e.etapa ? 'hecha' : i === e.etapa ? 'va' : ''}>
              <button type="button" aria-pressed={ver === i} onClick={() => setVer(i)}><b>{t}</b><small>{i < e.etapa ? T.equipo.pagados(pesos((r.bolsa * REPARTO[i]) / n)) : T.equipo.paraTi(pesos((r.bolsa * REPARTO[i]) / n))}</small></button>
            </li>
          ))}
          <i className="bola" aria-hidden="true" />
        </ol>
        <p className="bolsa"><span>{T.equipo.recibido}</span><Rotulo grosor={21}>{pesos(pagado / n)}</Rotulo><span>{e.etapa === 3 ? T.equipo.completo : T.equipo.resto(pesos(r.bolsa / n))}</span></p>
        {e.estado === 'terminado' && !e.paraPyme && <EvaluarPyme r={r} hacer={hacer} />}
        {e.paraPyme && <p className="nota">{T.equipo.gracias(r.pyme)}</p>}
      </section>

      <section className="tareas">
        <h2>{T.etapas[ver]}</h2>
        <ul>
          {e.tareas[ver].map((t, i) => (
            <li key={i}><label className="casilla"><input type="checkbox" checked={t.hecha} disabled={!actual} onChange={() => hacer({ tipo: 'tarea', id: r.id, etapa: ver, n: i })} /><span>{T.tareas[t.pos][ver]}<small>{quien(t.pos)}, {POSICIONES[t.pos].nombre.toLowerCase()}</small></span></label></li>
          ))}
        </ul>
        {actual && <Muestra>{T.equipo.tareasMuestra}</Muestra>}
        {!actual && ver > e.etapa && <p className="nota">{T.equipo.abre(T.enEtapa[ver - 1])}</p>}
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
    if (pendientes) return setError(T.equipo.eTareas(pendientes))
    if (d.texto.trim().length < 15) return setError(T.equipo.eTexto)
    let enlace = d.enlace.trim()
    if (enlace) {
      if (!/^https?:\/\//i.test(enlace)) enlace = 'https://' + enlace
      try { if (!new URL(enlace).hostname.includes('.')) throw 0 } catch { return setError(T.comun.enlaceSeguro) }
    }
    hacer({ tipo: 'entregar', id: r.id, datos: { texto: d.texto.trim(), enlace } })
  }
  if (entrega.estado === 'aprobada' || entrega.estado === 'enviada') {
    return (
      <div className={`entrega ${entrega.estado}`}>
        <h3>{entrega.estado === 'aprobada' ? T.equipo.aprobada : T.equipo.enviada}</h3>
        <p>{entrega.texto}</p>
        {entrega.enlace && <a href={entrega.enlace} target="_blank" rel="noreferrer">{entrega.enlace.replace(/^https?:\/\//, '')}</a>}
        {entrega.estado === 'enviada' && <div className="demo"><p>{T.equipo.cinco}</p><Boton href={`#/pyme/reto/${r.id}`}>{T.comun.responder}</Boton></div>}
      </div>
    )
  }
  if (!actual) return null
  return (
    <form className="entrega" onSubmit={enviar} noValidate>
      <h3>{T.equipo.entregar}</h3>
      {entrega.estado === 'ajuste' && <p className="ajuste"><b>{T.equipo.ajuste}</b> {entrega.comentario}</p>}
      <label className="campo">{T.equipo.que}<textarea rows={3} maxLength={400} value={d.texto} onChange={(ev) => { setD({ ...d, texto: ev.target.value }); setError(null) }} /></label>
      <label className="campo">{T.equipo.enlace}<input type="url" inputMode="url" value={d.enlace} onChange={(ev) => { setD({ ...d, enlace: ev.target.value }); setError(null) }} /></label>
      <p className="error" role="alert">{error}</p>
      <Boton type="submit">{T.equipo.enviar}</Boton>
    </form>
  )
}

export function Mensajes({ r, e, de, hacer }) {
  const [t, setT] = useState('')
  const enviar = (ev) => { ev.preventDefault(); if (t.trim()) { hacer({ tipo: 'mensaje', id: r.id, de, texto: t.trim() }); setT('') } }
  return (
    <section className="mensajes">
      <h2>{de === 'pyme' ? T.equipo.chatEquipo : T.equipo.chatPyme}</h2>
      <ul>{e.mensajes.map((m, i) => <li key={i} className={m.de === de ? 'mio' : ''}><b>{m.de === 'pyme' ? r.pyme : e.nombre}</b><p>{m.muestra ? T.bienvenida : m.texto}</p>{m.muestra && <Muestra>{T.equipo.msgMuestra}</Muestra>}</li>)}</ul>
      <form onSubmit={enviar}><label className="oculto" htmlFor="mensaje">{T.equipo.mensaje}</label><input id="mensaje" value={t} maxLength={300} placeholder={T.equipo.escribe} onChange={(ev) => setT(ev.target.value)} /><Boton type="submit" tono="tinta">{T.equipo.mandar}</Boton></form>
    </section>
  )
}

function EvaluarPyme({ r, hacer }) {
  const [d, setD] = useState({ claro: null, respondio: null, volverian: null })
  const listo = Object.values(d).every((v) => v !== null)
  return (
    <div className="evaluar-pyme">
      <h3>{T.equipo.evaluen(r.pyme)}</h3>
      {Object.entries(T.equipo.preguntas).map(([k, t]) => (
        <fieldset key={k} className="si-no"><legend>{t}</legend>{[true, false].map((v) => <label key={String(v)}><input type="radio" name={k} checked={d[k] === v} onChange={() => setD({ ...d, [k]: v })} /><span>{v ? T.equipo.si : T.equipo.noo}</span></label>)}</fieldset>
      ))}
      <Boton disabled={!listo} onClick={() => hacer({ tipo: 'paraPyme', id: r.id, datos: d })}>{T.equipo.enviarEval}</Boton>
    </div>
  )
}
