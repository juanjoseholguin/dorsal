import { useState } from 'react'
import { COLORES, CRITERIOS, ETAPAS, GENTE, MAX_HORAS, NIVELES, PISO, POSICIONES, REPARTO, pesos, plural } from '../datos.js'
import { ir, usar } from '../estado.jsx'
import { Boton, Icono, Muestra, Objeto } from '../piezas.jsx'
import { Rotulo, RotuloLleno } from '../rotulo.jsx'
import { Formacion, Mensajes } from './Equipo.jsx'

const queFalta = (s, r) => {
  const e = s.equipos[r.id]
  if (s.elegidos[r.id] === 'rival') return ['En juego con otro equipo', false]
  if (!e || e.estado === 'armando') return [r.propio ? 'Abierto, sin postulaciones' : '1 equipo postulado', !r.propio]
  if (e.estado === 'postulado') return [r.propio ? '1 equipo postulado' : '2 equipos postulados', true]
  if (e.estado === 'terminado') return ['Cerrado y evaluado', false]
  if (e.etapa === 3) return ['Falta tu evaluación', true]
  if (e.entregas[e.etapa].estado === 'enviada') return [`Revisa: ${ETAPAS[e.etapa].toLowerCase()}`, true]
  return [`El equipo trabaja en ${ETAPAS[e.etapa].toLowerCase()}`, false]
}

export function Pyme() {
  const { s, retos } = usar()
  const peso = (r) => (s.equipos[r.id] && s.equipos[r.id].estado !== 'armando' ? 2 : 0) + (r.propio ? 1 : 0)
  const lista = [...retos].sort((a, b) => peso(b) - peso(a))
  return (
    <>
      <section className="pyme-cabeza">
        <RotuloLleno lineas={['Cuenta el', 'problema']} alto={(w) => Math.min(108, w * 0.18)} />
        <p>Un equipo de 3 o 4 jóvenes lo resuelve en pocas semanas. Tú pones el pago, resuelves sus dudas y firmas lo que hicieron.</p>
        <Boton href="#/pyme/publicar">Publicar un reto</Boton>
      </section>
      <section className="cabeza"><h2>Retos en curso</h2><Muestra>En la muestra respondes por todas las pymes.</Muestra></section>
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
  const elegir = (equipo) => { hacer({ tipo: 'elegir', reto: r, equipo }); avisar(equipo === 'yo' ? `${e.nombre} ya puede empezar.` : `Elegiste a ${otro.nombre}.`) }
  const candidatos = [e?.estado === 'postulado' && { id: 'yo', e }, !r.propio && { id: 'rival', e: { ...otro, miembros: suyos } }].filter(Boolean)

  return (
    <div className="equipo">
      <header className={`equipo-cabeza c-${r.color}`}>
        <a className="volver" href="#/pyme"><Icono n="volver" />Mis retos</a>
        <Rotulo como="h1">{r.titulo}</Rotulo>
        <p>{r.pyme}. {pesos(r.bolsa)} guardados para un equipo de {r.posiciones.length}.</p>
      </header>
      {!activo && elegido !== 'rival' && (
        <section className="candidatos">
          <h2>{candidatos.length ? 'Elige un equipo' : 'Aún no hay postulaciones'}</h2>
          {!candidatos.length && <p>Los equipos ya ven tu reto en la lista. Para probar el recorrido, <a href={`#/armar/${r.id}`}>arma un equipo desde el lado joven</a>.</p>}
          {candidatos.map((c) => (
            <article key={c.id}>
              <Rotulo como="h3">{c.e.nombre}</Rotulo>
              <blockquote>{c.e.mensaje}</blockquote>
              <Formacion e={c.e} yo={s.yo} />
              <Boton onClick={() => elegir(c.id)}>Elegir a {c.e.nombre}</Boton>
              {c.id === 'rival' && <Muestra>Equipo de muestra</Muestra>}
            </article>
          ))}
        </section>
      )}
      {elegido === 'rival' && <section className="hueco"><h2>{otro.nombre} está trabajando</h2><p>Te avisamos cuando llegue el diagnóstico. En esta muestra el equipo inventado no entrega; para ver el recorrido completo, elige el tuyo en otro reto.</p><Boton href="#/pyme">Volver a mis retos</Boton></section>}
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
            <h2>{ETAPAS[e.etapa]} de {e.nombre}</h2>
            <p>{x.texto}</p>
            {x.enlace && <a href={x.enlace} target="_blank" rel="noreferrer">{x.enlace.replace(/^https?:\/\//, '')}</a>}
            {pide ? (
              <form onSubmit={(ev) => { ev.preventDefault(); if (c.trim().length > 9) { hacer({ tipo: 'ajuste', id: r.id, comentario: c.trim() }); setPide(false); setC(''); avisar('Pediste un ajuste.') } }}>
                <label className="campo">Qué hay que cambiar<textarea autoFocus rows={3} minLength={10} required maxLength={240} value={c} onChange={(ev) => setC(ev.target.value)} /></label>
                <div className="acciones"><Boton type="submit">Pedir ajuste</Boton><Boton tono="linea" onClick={() => setPide(false)}>Cancelar</Boton></div>
              </form>
            ) : (
              <>
                <div className="acciones">
                  <Boton onClick={() => { hacer({ tipo: 'aprobar', id: r.id }); avisar(`Liberaste ${pesos(r.bolsa * REPARTO[e.etapa])}.`) }}>Aprobar y pagar {pesos(r.bolsa * REPARTO[e.etapa])}</Boton>
                  {!x.ajuste && <Boton tono="linea" onClick={() => setPide(true)}>Pedir un ajuste</Boton>}
                </div>
                {x.ajuste && <p className="nota">Ya usaste el ajuste de esta entrega.</p>}
              </>
            )}
          </div>
        )}
        {x && x.estado !== 'enviada' && <div className="entrega"><h2>El equipo trabaja en {ETAPAS[e.etapa].toLowerCase()}</h2><p>{x.estado === 'ajuste' ? `Pediste un ajuste: ${x.comentario}` : 'Cuando entreguen, aquí decides si la apruebas.'}</p><Boton tono="linea" href={`#/equipo/${r.id}`}>Volver como el equipo</Boton></div>}
        {e.etapa === 3 && e.estado === 'jugando' && <Evaluar r={r} e={e} hacer={hacer} />}
        {e.estado === 'terminado' && <div className="entrega aprobada"><h2>Reto cerrado</h2><p>Tu evaluación ya está en el dorsal de cada persona del equipo.</p><Boton href="#/dorsal">Ver el dorsal como joven</Boton></div>}
        {lista.length > 0 && <><h2>Aprobadas</h2><ul className="aprobadas">{lista.map((y, i) => <li key={i}><Icono n="listo" /><span><b>{ETAPAS[i]}</b>{y.texto}</span><i>{pesos(r.bolsa * REPARTO[i])}</i></li>)}</ul></>}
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
    if (Object.keys(notas).length < 4) return setError('Responde las cuatro preguntas.')
    if (comentario.trim().length < 10) return setError('Escribe una frase concreta. Es lo que otros van a leer.')
    hacer({ tipo: 'evaluar', reto: r, datos: { notas, comentario: comentario.trim(), vuelve } })
    ir('dorsal')
  }
  return (
    <form className="evaluar" onSubmit={enviar} noValidate>
      <h2>Evalúa a {e.nombre}</h2>
      <p>Queda firmado con el nombre de tu negocio en el dorsal de cada uno.</p>
      {Object.entries(CRITERIOS).map(([k, t]) => (
        <fieldset key={k} className="niveles"><legend>{t}</legend>{NIVELES.map((n, i) => <label key={n}><input type="radio" name={k} checked={notas[k] === i} onChange={() => { setNotas({ ...notas, [k]: i }); setError(null) }} /><span>{n}</span></label>)}</fieldset>
      ))}
      <label className="campo">Qué le dirías a otra pyme sobre este equipo<textarea rows={3} maxLength={240} value={comentario} onChange={(ev) => { setC(ev.target.value); setError(null) }} /></label>
      <label className="casilla"><input type="checkbox" checked={vuelve} onChange={(ev) => setV(ev.target.checked)} /><span>Los llamaría otra vez</span></label>
      <p className="error" role="alert">{error}</p>
      <Boton type="submit">Firmar evaluación</Boton>
    </form>
  )
}

const OBJ = { caja: 'Caja', pan: 'Pan', rueda: 'Rueda', cafe: 'Café', planta: 'Planta', hilo: 'Hilo', libro: 'Libro', helado: 'Helado' }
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
    if (!d.pyme.trim() || !d.ciudad.trim()) return setError('Falta el nombre del negocio o la ciudad.')
    if (!d.titulo.trim()) return setError('Ponle un título corto al reto.')
    if (d.problema.trim().length < 40) return setError('Cuenta un poco más del problema: qué pasa, cuándo y a quién le afecta.')
    if (d.exito.trim().length < 15) return setError('Escribe cómo vas a saber que quedó resuelto.')
    if (n < 3 || n > 4) return setError('El equipo debe ser de 3 o 4 posiciones.')
    if (!alcanza) return setError(`La bolsa mínima para este trabajo es ${pesos(minima)}.`)
    const problema = d.problema.trim()
    const corte = problema.split(/(?<=[.!?])\s/)[0]
    hacer({ tipo: 'publicar', reto: { ...d, titulo: d.titulo.trim(), pyme: d.pyme.trim(), ciudad: d.ciudad.trim(), exito: d.exito.trim(), problema, resumen: corte.length > 130 ? corte.slice(0, 127).trimEnd() + '...' : corte, id: 'r' + Date.now().toString(36), cierra: 14, propio: true, record: { retos: 0, atiempo: 0 } } })
    avisar('Reto publicado.')
    ir('pyme')
  }
  return (
    <form className="publicar" onSubmit={enviar} noValidate>
      <div className="publicar-datos">
        <section className="cabeza"><Rotulo como="h1">Publicar un reto</Rotulo></section>
        <fieldset><legend>El negocio</legend>
          <div className="dos"><label className="campo">Nombre<input maxLength={40} value={d.pyme} onChange={p('pyme')} autoComplete="organization" /></label><label className="campo">Ciudad<input maxLength={30} value={d.ciudad} onChange={p('ciudad')} /></label></div>
          <label className="casilla"><input type="checkbox" checked={d.remoto} onChange={p('remoto')} /><span>Se puede resolver sin ir al local</span></label>
        </fieldset>
        <fieldset><legend>El problema</legend>
          <label className="campo">Título corto<input maxLength={22} value={d.titulo} onChange={p('titulo')} aria-describedby="t-ayuda" /></label><p className="nota" id="t-ayuda">Nombra el problema, no la solución. «Pan que sobra» sirve más que «Necesito una app».</p>
          <label className="campo">Qué está pasando<textarea rows={4} maxLength={500} value={d.problema} onChange={p('problema')} /></label>
          <label className="campo">Cómo sabrás que quedó resuelto<textarea rows={2} maxLength={240} value={d.exito} onChange={p('exito')} /></label>
        </fieldset>
        <fieldset><legend>El equipo: elige 3 o 4 posiciones</legend>
          <div className="posiciones">{Object.entries(POSICIONES).map(([k, x]) => <label key={k}><input type="checkbox" checked={d.posiciones.includes(k)} onChange={() => alternar(k)} /><span><Icono n={k} t={28} /><span><b>{x.nombre}</b><small>{x.hace}</small></span></span></label>)}</div>
        </fieldset>
        <fieldset><legend>El tiempo y el pago</legend>
          <label className="campo">Horas por persona: <b>{d.horas}</b><input type="range" min="6" max={MAX_HORAS} value={d.horas} onChange={p('horas')} /></label>
          <label className="campo">Semanas: <b>{d.semanas}</b><input type="range" min="1" max="4" value={d.semanas} onChange={p('semanas')} /></label>
          <label className="campo">Bolsa para todo el equipo: <b>{pesos(d.bolsa)}</b><input type="range" min="200000" max="2000000" step="10000" value={d.bolsa} onChange={p('bolsa')} aria-valuetext={pesos(d.bolsa)} /></label>
          <div className={`cuenta-viva ${alcanza ? 'bien' : 'mal'}`} role="status">
            <Rotulo grosor={21}>{pesos(hora)}</Rotulo><span>por hora y por persona. {alcanza ? `Está sobre el piso de ${pesos(PISO)}.` : `No llega al piso de ${pesos(PISO)}.`}</span>
            {!alcanza && n > 0 && <Boton tono="tinta" onClick={() => { setD({ ...d, bolsa: Math.ceil(minima / 10000) * 10000 }); setError(null) }}>Subir a {pesos(Math.ceil(minima / 10000) * 10000)}</Boton>}
          </div>
        </fieldset>
        <fieldset className="colores"><legend>Color de la zona</legend>{Object.entries(COLORES).map(([k, c]) => <label key={k} style={{ '--c': c.fondo, '--t': c.tinta }}><input type="radio" name="color-z" checked={d.color === k} onChange={() => setD({ ...d, color: k })} /><span><Icono n="listo" t={20} /><b className="oculto">{c.nombre}</b></span></label>)}</fieldset>
        <label className="campo">Dibujo<select value={d.objeto} onChange={p('objeto')}>{Object.entries(OBJ).map(([k, t]) => <option key={k} value={k}>{t}</option>)}</select></label>
        <p className="error" role="alert">{error}</p>
        <Boton ancho type="submit">Guardar la bolsa y publicar</Boton>
        <Muestra>En este prototipo no se mueve dinero.</Muestra>
      </div>
      <aside className="publicar-vista" aria-label="Así lo verán los equipos">
        <h2>Así lo verán los equipos</h2>
        <div className={`zona c-${d.color}`}><div><Objeto n={d.objeto} color={d.color} /><div className="zona-texto"><Rotulo como="p">{d.titulo.trim() || 'Tu título'}</Rotulo><p>{d.problema.trim() ? d.problema.trim().split(/(?<=[.!?])\s/)[0].slice(0, 130) : 'La primera frase de tu problema va aquí.'}</p><dl><div><dt>Para cada uno</dt><dd>{n ? pesos(d.bolsa / n) : '$0'}</dd></div><div><dt>Tiempo</dt><dd>{d.horas} horas en {plural(d.semanas, 'semana', 'semanas')}</dd></div></dl></div></div></div>
      </aside>
    </form>
  )
}
