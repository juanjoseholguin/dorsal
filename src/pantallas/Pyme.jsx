import { useState } from 'react'
import { COLORES, GENTE, MAX_HORAS, PISO, POSICIONES, REPARTO, pesos } from '../datos.js'
import { ir, usar } from '../estado.jsx'
import { Boton, Icono, Muestra, Objeto } from '../piezas.jsx'
import { Rotulo, RotuloLleno } from '../rotulo.jsx'
import { T } from '../textos/index.js'
import { Formacion, Mensajes } from './Equipo.jsx'

const queFalta = (s, r) => {
  const e = s.equipos[r.id]
  if (s.elegidos[r.id] === 'rival') return [T.pyme.otroEquipo, false]
  if (!e || e.estado === 'armando') return [r.propio ? T.pyme.sinPost : T.pyme.postulados(1), !r.propio]
  if (e.estado === 'postulado') return [T.pyme.postulados(r.propio ? 1 : 2), true]
  if (e.estado === 'terminado') return [T.pyme.cerrado, false]
  if (e.etapa === 3) return [T.pyme.faltaEval, true]
  if (e.entregas[e.etapa].estado === 'enviada') return [T.pyme.revisa(T.enEtapa[e.etapa]), true]
  return [T.pyme.trabaja(T.enEtapa[e.etapa]), false]
}

export function Pyme() {
  const { s, retos } = usar()
  const peso = (r) => (s.equipos[r.id] && s.equipos[r.id].estado !== 'armando' ? 2 : 0) + (r.propio ? 1 : 0)
  const lista = [...retos].sort((a, b) => peso(b) - peso(a))
  return (
    <>
      <section className="pyme-cabeza">
        <RotuloLleno lineas={T.pyme.titulo} alto={(w) => Math.min(108, w * 0.18)} />
        <p>{T.pyme.bajada}</p>
        <Boton href="#/pyme/publicar">{T.pyme.publicar}</Boton>
      </section>
      <section className="cabeza"><h2>{T.pyme.enCurso}</h2><Muestra>{T.pyme.muestraTodas}</Muestra></section>
      <ul className="filas">
        {lista.map((r) => { const [t, toca] = queFalta(s, r); return <li key={r.id}><a href={`#/pyme/reto/${r.id}`}><span className={`fila-objeto c-${r.color}`}><Objeto n={r.objeto} color={r.color} /></span><span><b>{r.titulo}</b><small>{r.pyme}</small></span><i className={toca ? 'toca' : ''}>{t}</i></a></li> })}
      </ul>
    </>
  )
}

export function PymeReto({ r }) {
  const { s, hacer, rival, avisar } = usar()
  const e = s.equipos[r.id]
  const elegido = s.elegidos[r.id]
  const activo = e && ['jugando', 'terminado'].includes(e.estado)
  const otro = rival(r)
  const libres = GENTE.filter((g) => !Object.values(e?.miembros ?? {}).includes(g.id))
  const suyos = Object.fromEntries(r.posiciones.map((p) => { const i = Math.max(0, libres.findIndex((g) => g.posiciones[0] === p)); return [p, libres.splice(i, 1)[0].id] }))
  const elegir = (equipo) => { hacer({ tipo: 'elegir', reto: r, equipo }); avisar(equipo === 'yo' ? T.pyme.empieza(e.nombre) : T.pyme.elegiste(otro.nombre)) }
  const candidatos = [e?.estado === 'postulado' && { id: 'yo', e }, !r.propio && { id: 'rival', e: { ...otro, miembros: suyos } }].filter(Boolean)

  return (
    <div className="equipo">
      <header className={`equipo-cabeza c-${r.color}`}>
        <a className="volver" href="#/pyme"><Icono n="volver" />{T.pyme.mis}</a>
        <Rotulo como="h1">{r.titulo}</Rotulo>
        <p>{T.pyme.guardados(r.pyme, pesos(r.bolsa), r.posiciones.length)}</p>
      </header>
      {!activo && elegido !== 'rival' && (
        <section className="candidatos">
          <h2>{candidatos.length ? T.pyme.elige : T.pyme.sinAun}</h2>
          {!candidatos.length && <p>{T.pyme.sinAun1}<a href={`#/armar/${r.id}`}>{T.pyme.sinAun2}</a>.</p>}
          {candidatos.map((c) => (
            <article key={c.id}>
              <Rotulo como="h3">{c.e.nombre}</Rotulo>
              <blockquote>{c.e.mensaje}</blockquote>
              <Formacion e={c.e} yo={s.yo} />
              <Boton onClick={() => elegir(c.id)}>{T.pyme.elegirA(c.e.nombre)}</Boton>
              {c.id === 'rival' && <Muestra>{T.pyme.equipoMuestra}</Muestra>}
            </article>
          ))}
        </section>
      )}
      {elegido === 'rival' && <section className="hueco"><h2>{T.pyme.trabajando(otro.nombre)}</h2><p>{T.pyme.trabajandoTexto}</p><Boton href="#/pyme">{T.pyme.volverMis}</Boton></section>}
      {activo && <Revision r={r} e={e} hacer={hacer} avisar={avisar} />}
    </div>
  )
}

function Revision({ r, e, hacer, avisar }) {
  const [pide, setPide] = useState(false)
  const [c, setC] = useState('')
  const x = e.entregas[e.etapa]
  const lista = e.entregas.slice(0, e.etapa)
  return (
    <div className="trabajo revision">
      <section className="tareas">
        {x?.estado === 'enviada' && (
          <div className="entrega enviada">
            <h2>{T.pyme.etapaDe(T.etapas[e.etapa], e.nombre)}</h2>
            <p>{x.texto}</p>
            {x.enlace && <a href={x.enlace} target="_blank" rel="noreferrer">{x.enlace.replace(/^https?:\/\//, '')}</a>}
            {pide ? (
              <form onSubmit={(ev) => { ev.preventDefault(); if (c.trim().length > 9) { hacer({ tipo: 'ajuste', id: r.id, comentario: c.trim() }); setPide(false); setC(''); avisar(T.pyme.pediste) } }}>
                <label className="campo">{T.pyme.cambiar}<textarea autoFocus rows={3} minLength={10} required maxLength={240} value={c} onChange={(ev) => setC(ev.target.value)} /></label>
                <div className="acciones"><Boton type="submit">{T.pyme.pedir}</Boton><Boton tono="linea" onClick={() => setPide(false)}>{T.pyme.cancelar}</Boton></div>
              </form>
            ) : (
              <>
                <div className="acciones">
                  <Boton onClick={() => { hacer({ tipo: 'aprobar', id: r.id }); avisar(T.pyme.liberaste(pesos(r.bolsa * REPARTO[e.etapa]))) }}>{T.pyme.aprobar(pesos(r.bolsa * REPARTO[e.etapa]))}</Boton>
                  {!x.ajuste && <Boton tono="linea" onClick={() => setPide(true)}>{T.pyme.pedirUn}</Boton>}
                </div>
                {x.ajuste && <p className="nota">{T.pyme.yaAjuste}</p>}
              </>
            )}
          </div>
        )}
        {x && x.estado !== 'enviada' && <div className="entrega"><h2>{T.pyme.trabaja(T.enEtapa[e.etapa])}</h2><p>{x.estado === 'ajuste' ? T.pyme.pedisteX(x.comentario) : T.pyme.cuando}</p><Boton tono="linea" href={`#/equipo/${r.id}`}>{T.pyme.volverEquipo}</Boton></div>}
        {e.etapa === 3 && e.estado === 'jugando' && <Evaluar r={r} e={e} hacer={hacer} />}
        {e.estado === 'terminado' && <div className="entrega aprobada"><h2>{T.pyme.retoCerrado}</h2><p>{T.pyme.retoCerradoT}</p><Boton href="#/dorsal">{T.pyme.verJoven}</Boton></div>}
        {lista.length > 0 && <><h2>{T.pyme.aprobadas}</h2><ul className="aprobadas">{lista.map((y, i) => <li key={i}><Icono n="listo" /><span><b>{T.etapas[i]}</b>{y.texto}</span><i>{pesos(r.bolsa * REPARTO[i])}</i></li>)}</ul></>}
      </section>
      <Mensajes r={r} e={e} de="pyme" hacer={hacer} />
    </div>
  )
}

function Evaluar({ r, e, hacer }) {
  const [notas, setNotas] = useState({})
  const [comentario, setC] = useState('')
  const [vuelve, setV] = useState(true)
  const [error, setError] = useState(null)
  const enviar = (ev) => {
    ev.preventDefault()
    if (Object.keys(notas).length < 4) return setError(T.pyme.eCuatro)
    if (comentario.trim().length < 10) return setError(T.pyme.eFrase)
    hacer({ tipo: 'evaluar', reto: r, datos: { notas, comentario: comentario.trim(), vuelve } })
    ir('dorsal')
  }
  return (
    <form className="evaluar" onSubmit={enviar} noValidate>
      <h2>{T.pyme.evalua(e.nombre)}</h2>
      <p>{T.pyme.evaluaT}</p>
      {Object.entries(T.criterios).map(([k, t]) => (
        <fieldset key={k} className="niveles"><legend>{t}</legend>{T.niveles.map((n, i) => <label key={n}><input type="radio" name={k} checked={notas[k] === i} onChange={() => { setNotas({ ...notas, [k]: i }); setError(null) }} /><span>{n}</span></label>)}</fieldset>
      ))}
      <label className="campo">{T.pyme.dirias}<textarea rows={3} maxLength={240} value={comentario} onChange={(ev) => { setC(ev.target.value); setError(null) }} /></label>
      <label className="casilla"><input type="checkbox" checked={vuelve} onChange={(ev) => setV(ev.target.checked)} /><span>{T.pyme.otraVez}</span></label>
      <p className="error" role="alert">{error}</p>
      <Boton type="submit">{T.pyme.firmar}</Boton>
    </form>
  )
}

export function Publicar() {
  const { hacer, avisar } = usar()
  const [d, setD] = useState({ pyme: '', ciudad: '', titulo: '', problema: '', exito: '', posiciones: ['explora', 'disena', 'comunica'], horas: 14, semanas: 2, bolsa: 630000, remoto: true, color: 'verde', objeto: 'caja' })
  const [error, setError] = useState(null)
  const p = (k) => (e) => { setD({ ...d, [k]: e.target.type === 'checkbox' ? e.target.checked : e.target.type === 'range' ? +e.target.value : e.target.value }); setError(null) }
  const n = d.posiciones.length
  const minima = n * d.horas * PISO
  const hora = n ? d.bolsa / n / d.horas : 0
  const alcanza = d.bolsa >= minima
  const alternar = (k) => { setD({ ...d, posiciones: d.posiciones.includes(k) ? d.posiciones.filter((x) => x !== k) : [...d.posiciones, k] }); setError(null) }
  const enviar = (e) => {
    e.preventDefault()
    if (!d.pyme.trim() || !d.ciudad.trim()) return setError(T.publicar.eNegocio)
    if (!d.titulo.trim()) return setError(T.publicar.eTitulo)
    if (d.problema.trim().length < 40) return setError(T.publicar.eProblema)
    if (d.exito.trim().length < 15) return setError(T.publicar.eExito)
    if (n < 3 || n > 4) return setError(T.publicar.eEquipo)
    if (!alcanza) return setError(T.publicar.eBolsa(pesos(minima)))
    const problema = d.problema.trim()
    const corte = problema.split(/(?<=[.!?])\s/)[0]
    hacer({ tipo: 'publicar', reto: { ...d, titulo: d.titulo.trim(), pyme: d.pyme.trim(), ciudad: d.ciudad.trim(), exito: d.exito.trim(), problema, resumen: corte.length > 130 ? corte.slice(0, 127).trimEnd() + '...' : corte, id: 'r' + Date.now().toString(36), cierra: 14, propio: true, record: { retos: 0, atiempo: 0 } } })
    avisar(T.publicar.listo)
    ir('pyme')
  }
  return (
    <form className="publicar" onSubmit={enviar} noValidate>
      <div className="publicar-datos">
        <section className="cabeza"><Rotulo como="h1">{T.pyme.publicar}</Rotulo></section>
        <fieldset><legend>{T.publicar.negocio}</legend>
          <div className="dos"><label className="campo">{T.publicar.nombre}<input maxLength={40} value={d.pyme} onChange={p('pyme')} autoComplete="organization" /></label><label className="campo">{T.comun.ciudad}<input maxLength={30} value={d.ciudad} onChange={p('ciudad')} /></label></div>
          <label className="casilla"><input type="checkbox" checked={d.remoto} onChange={p('remoto')} /><span>{T.publicar.remoto}</span></label>
        </fieldset>
        <fieldset><legend>{T.publicar.problema}</legend>
          <label className="campo">{T.publicar.titulo}<input maxLength={22} value={d.titulo} onChange={p('titulo')} aria-describedby="t-ayuda" /></label><p className="nota" id="t-ayuda">{T.publicar.ayuda}</p>
          <label className="campo">{T.publicar.pasa}<textarea rows={4} maxLength={500} value={d.problema} onChange={p('problema')} /></label>
          <label className="campo">{T.publicar.exito}<textarea rows={2} maxLength={240} value={d.exito} onChange={p('exito')} /></label>
        </fieldset>
        <fieldset><legend>{T.publicar.equipo}</legend>
          <div className="posiciones">{Object.entries(POSICIONES).map(([k, x]) => <label key={k}><input type="checkbox" checked={d.posiciones.includes(k)} onChange={() => alternar(k)} /><span><Icono n={k} t={28} /><span><b>{x.nombre}</b><small>{x.hace}</small></span></span></label>)}</div>
        </fieldset>
        <fieldset><legend>{T.publicar.pago}</legend>
          <label className="campo">{T.publicar.horas} <b>{d.horas}</b><input type="range" min="6" max={MAX_HORAS} value={d.horas} onChange={p('horas')} /></label>
          <label className="campo">{T.publicar.semanas} <b>{d.semanas}</b><input type="range" min="1" max="4" value={d.semanas} onChange={p('semanas')} /></label>
          <label className="campo">{T.publicar.bolsa} <b>{pesos(d.bolsa)}</b><input type="range" min="200000" max="2000000" step="10000" value={d.bolsa} onChange={p('bolsa')} aria-valuetext={pesos(d.bolsa)} /></label>
          <div className={`cuenta-viva ${alcanza ? 'bien' : 'mal'}`} role="status">
            <Rotulo grosor={21}>{pesos(hora)}</Rotulo><span>{T.publicar.porHora} {alcanza ? T.publicar.sobre(pesos(PISO)) : T.publicar.bajo(pesos(PISO))}</span>
            {!alcanza && n > 0 && <Boton tono="tinta" onClick={() => { setD({ ...d, bolsa: Math.ceil(minima / 10000) * 10000 }); setError(null) }}>{T.publicar.subir(pesos(Math.ceil(minima / 10000) * 10000))}</Boton>}
          </div>
        </fieldset>
        <fieldset className="colores"><legend>{T.publicar.color}</legend>{Object.entries(COLORES).map(([k, c]) => <label key={k} style={{ '--c': c.fondo, '--t': c.tinta }}><input type="radio" name="color-z" checked={d.color === k} onChange={() => setD({ ...d, color: k })} /><span><Icono n="listo" t={20} /><b className="oculto">{c.nombre}</b></span></label>)}</fieldset>
        <label className="campo">{T.publicar.dibujo}<select value={d.objeto} onChange={p('objeto')}>{Object.entries(T.publicar.dibujos).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
        <p className="error" role="alert">{error}</p>
        <Boton ancho type="submit">{T.publicar.guardar}</Boton>
        <Muestra>{T.publicar.noDinero}</Muestra>
      </div>
      <aside className="publicar-vista" aria-label={T.publicar.asi}>
        <h2>{T.publicar.asi}</h2>
        <div className={`zona c-${d.color}`}><div><Objeto n={d.objeto} color={d.color} /><div className="zona-texto"><Rotulo como="p">{d.titulo.trim() || T.publicar.tuTitulo}</Rotulo><p>{d.problema.trim() ? d.problema.trim().split(/(?<=[.!?])\s/)[0].slice(0, 130) : T.publicar.tuProblema}</p><dl><div><dt>{T.lista.cadaUno}</dt><dd>{n ? pesos(d.bolsa / n) : pesos(0)}</dd></div><div><dt>{T.lista.tiempo}</dt><dd>{T.lista.horasEn(d.horas, d.semanas)}</dd></div></dl></div></div></div>
      </aside>
    </form>
  )
}
