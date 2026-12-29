import { useState } from 'react'
import { MINIMO, PISO, POSICIONES, REPARTO, pesos, porHora, porPersona } from '../datos.js'
import { usar } from '../estado.jsx'
import { Boton, Icono, Muestra, Objeto } from '../piezas.jsx'
import { Rotulo, RotuloLleno } from '../rotulo.jsx'
import { T } from '../textos/index.js'

export function Retos() {
  const { s, retos } = usar()
  const [filtro, setFiltro] = useState('todos')
  const { yo } = s
  const normal = (t) => t.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
  const pasa = { todos: () => true, mio: (r) => r.posiciones.some((p) => yo.posiciones.includes(p)), remoto: (r) => r.remoto, cerca: (r) => normal(r.ciudad) === normal(yo.ciudad) }
  const lista = retos.filter((r) => s.equipos[r.id]?.estado !== 'terminado' && s.elegidos[r.id] !== 'rival').filter(pasa[filtro])
  const activo = Object.entries(s.equipos).find(([, e]) => e.estado === 'jugando')

  return (
    <>
      <section className="retos-cabeza">
        <RotuloLleno lineas={T.lista.titulo} alto={(w) => Math.min(116, w * 0.19)} />
        <p>{T.lista.bajada}</p>
        <div className="filtros" role="group" aria-label={T.lista.filtrar}>
          {Object.entries(T.lista.filtros).map(([k, t]) => <button key={k} type="button" aria-pressed={filtro === k} onClick={() => setFiltro(k)}>{t}</button>)}
        </div>
      </section>
      {activo && <a className="franja-activa" href={`#/equipo/${activo[0]}`}><Icono n="equipo" /><span>{T.lista.enJuego(activo[1].nombre)}</span><b>{T.lista.seguir}</b></a>}
      <ul className="zonas">
        {lista.map((r) => (
          <li key={r.id} className={`zona c-${r.color}`}>
            <a href={`#/reto/${r.id}`}>
              <Objeto n={r.objeto} color={r.color} />
              <div className="zona-texto">
                <Rotulo como="h2">{r.titulo}</Rotulo>
                <p>{r.resumen}</p>
                <dl>
                  <div><dt>{T.lista.cadaUno}</dt><dd>{pesos(porPersona(r))}</dd></div>
                  <div><dt>{T.lista.tiempo}</dt><dd>{T.lista.horasEn(r.horas, r.semanas)}</dd></div>
                  <div><dt>{T.lista.donde}</dt><dd>{r.ciudad}{r.remoto && T.lista.oRemoto}</dd></div>
                </dl>
                <p className="zona-pos">{r.posiciones.map((p) => <span key={p} title={POSICIONES[p].nombre}><Icono n={p} t={22} /><span className="oculto">{POSICIONES[p].nombre}</span></span>)}<b>{s.equipos[r.id] ? T.lista.estado[s.equipos[r.id].estado] : T.lista.equipoDe(r.posiciones.length)}</b></p>
              </div>
            </a>
          </li>
        ))}
      </ul>
      {!lista.length && (
        <section className="hueco"><h2>{T.lista.vacio}</h2><p>{filtro === 'cerca' ? T.lista.vacioCerca(yo.ciudad) : T.lista.vacioOtro}</p><Boton onClick={() => setFiltro(filtro === 'cerca' ? 'remoto' : 'todos')}>{filtro === 'cerca' ? T.lista.verRemotos : T.lista.verTodos}</Boton></section>
      )}
      <p className="pie-muestra"><Muestra>{T.lista.muestra}</Muestra></p>
    </>
  )
}

export function Reto({ r }) {
  const { s } = usar()
  const e = s.equipos[r.id]
  const n = r.posiciones.length
  const hora = porHora(r)
  const tope = Math.max(hora, PISO) * 1.1
  return (
    <article className="reto">
      <header className={`reto-cabeza c-${r.color}`}>
        <a className="volver" href="#/"><Icono n="volver" />{T.reto.volver}</a>
        <Objeto n={r.objeto} color={r.color} />
        <Rotulo como="h1">{r.titulo}</Rotulo>
        <p>{r.pyme}, {r.ciudad}. {r.remoto ? T.reto.remoto : T.reto.presencial}</p>
      </header>
      <div className="reto-cuerpo">
        <div className="reto-izq">
          <section><h2>{T.reto.pasa}</h2><blockquote>{r.problema}</blockquote></section>
          <section><h2>{T.reto.resuelto}</h2><p>{r.exito}</p></section>
          <section>
            <h2>{T.reto.tres}</h2>
            <p>{T.reto.guardo(pesos(r.bolsa))}</p>
            <ol className="reparto">{T.etapas.map((t, i) => <li key={t} style={{ '--p': REPARTO[i] }}><b>{t}</b><span>{pesos(r.bolsa * REPARTO[i])}</span></li>)}</ol>
          </section>
          <section>
            <h2>{T.reto.falta}</h2>
            <ul className="hacen-falta">{r.posiciones.map((p) => <li key={p}><Icono n={p} t={28} /><div><b>{POSICIONES[p].nombre}</b><span>{POSICIONES[p].hace}</span></div></li>)}</ul>
          </section>
          <section>
            <h2>{T.reto.pyme}</h2>
            <p>{r.record.retos ? T.reto.record(r.pyme, r.record.retos, r.record.atiempo) : T.reto.primero(r.pyme)} <Muestra /></p>
          </section>
        </div>
        <aside className="ganas">
          <h2>{T.reto.ganas}</h2>
          <p className="ganas-plata"><Rotulo grosor={21}>{pesos(porPersona(r))}</Rotulo><span>{T.reto.porHoras(r.horas)}</span></p>
          <div className="hora" role="img" aria-label={T.reto.barras(pesos(hora), pesos(PISO), pesos(MINIMO.hora))}>
            <Barra t={T.reto.este} v={hora} tope={tope} fuerte /><Barra t={T.reto.piso} v={PISO} tope={tope} /><Barra t={T.reto.minimo} v={MINIMO.hora} tope={tope} />
          </div>
          <ul className="lista-si">
            {T.reto.si.map((t) => <li key={t}><Icono n="listo" t={20} />{t}</li>)}
          </ul>
          {e?.estado === 'jugando' || e?.estado === 'postulado' || e?.estado === 'terminado' ? <Boton ancho href={`#/equipo/${r.id}`}>{T.reto.verEquipo}</Boton>
            : s.elegidos[r.id] === 'rival' ? <p className="nota">{T.reto.otro}</p>
              : <Boton ancho href={s.yo ? `#/armar/${r.id}` : '#/entrada'}>{e ? T.reto.seguirArmando : T.reto.armar}</Boton>}
          <small>{T.reto.cierra(r.cierra, n)}</small>
        </aside>
      </div>
    </article>
  )
}

const Barra = ({ t, v, tope, fuerte }) => <div className={fuerte ? 'fuerte' : ''}><span>{t}</span><b>{pesos(v)}</b><i style={{ transform: `scaleX(${v / tope})` }} /></div>
