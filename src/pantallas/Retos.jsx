import { useState } from 'react'
import { ETAPAS, MINIMO, PISO, POSICIONES, REPARTO, pesos, plural, porHora, porPersona } from '../datos.js'
import { usar } from '../estado.jsx'
import { Boton, Icono, Muestra, Objeto } from '../piezas.jsx'
import { Rotulo, RotuloLleno } from '../rotulo.jsx'

const FILTROS = { todos: 'Todos', mio: 'Mi posición', remoto: 'Remotos', cerca: 'En mi ciudad' }
const ESTADO = { armando: 'Equipo a medias', postulado: 'Esperando a la pyme', jugando: 'En juego', terminado: 'Resuelto', no: 'Eligieron a otro equipo' }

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
        <RotuloLleno lineas={['Retos', 'abiertos']} alto={(w) => Math.min(116, w * 0.19)} />
        <p>Un solo equipo por reto y la plata guardada desde antes. Nadie trabaja para ver si gana.</p>
        <div className="filtros" role="group" aria-label="Filtrar retos">
          {Object.entries(FILTROS).map(([k, t]) => <button key={k} type="button" aria-pressed={filtro === k} onClick={() => setFiltro(k)}>{t}</button>)}
        </div>
      </section>
      {activo && <a className="franja-activa" href={`#/equipo/${activo[0]}`}><Icono n="equipo" /><span>Tu equipo {activo[1].nombre} está en juego</span><b>Seguir</b></a>}
      <ul className="zonas">
        {lista.map((r) => (
          <li key={r.id} className={`zona c-${r.color}`}>
            <a href={`#/reto/${r.id}`}>
              <Objeto n={r.objeto} color={r.color} />
              <div className="zona-texto">
                <Rotulo como="h2">{r.titulo}</Rotulo>
                <p>{r.resumen}</p>
                <dl>
                  <div><dt>Para cada uno</dt><dd>{pesos(porPersona(r))}</dd></div>
                  <div><dt>Tiempo</dt><dd>{r.horas} horas en {plural(r.semanas, 'semana', 'semanas')}</dd></div>
                  <div><dt>Dónde</dt><dd>{r.ciudad}{r.remoto && ' o remoto'}</dd></div>
                </dl>
                <p className="zona-pos">{r.posiciones.map((p) => <span key={p} title={POSICIONES[p].nombre}><Icono n={p} t={22} /><span className="oculto">{POSICIONES[p].nombre}</span></span>)}<b>{s.equipos[r.id] ? ESTADO[s.equipos[r.id].estado] : `Equipo de ${r.posiciones.length}`}</b></p>
              </div>
            </a>
          </li>
        ))}
      </ul>
      {!lista.length && (
        <section className="hueco"><h2>No hay retos con ese filtro</h2><p>{filtro === 'cerca' ? `Todavía no hay pymes de ${yo.ciudad}. Los remotos se resuelven desde cualquier lugar.` : 'Prueba con otro filtro.'}</p><Boton onClick={() => setFiltro(filtro === 'cerca' ? 'remoto' : 'todos')}>{filtro === 'cerca' ? 'Ver remotos' : 'Ver todos'}</Boton></section>
      )}
      <p className="pie-muestra"><Muestra>Los retos y las pymes son de muestra.</Muestra></p>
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
        <a className="volver" href="#/"><Icono n="volver" />Retos</a>
        <Objeto n={r.objeto} color={r.color} />
        <Rotulo como="h1">{r.titulo}</Rotulo>
        <p>{r.pyme}, {r.ciudad}. {r.remoto ? 'Se puede hacer remoto.' : 'Hay que ir al menos dos veces.'}</p>
      </header>
      <div className="reto-cuerpo">
        <div className="reto-izq">
          <section><h2>Qué está pasando</h2><blockquote>{r.problema}</blockquote></section>
          <section><h2>Cuándo queda resuelto</h2><p>{r.exito}</p></section>
          <section>
            <h2>Tres entregas, tres pagos</h2>
            <p>La pyme ya guardó {pesos(r.bolsa)}. Se liberan por partes, cuando aprueba cada entrega.</p>
            <ol className="reparto">{ETAPAS.map((t, i) => <li key={t} style={{ '--p': REPARTO[i] }}><b>{t}</b><span>{pesos(r.bolsa * REPARTO[i])}</span></li>)}</ol>
          </section>
          <section>
            <h2>Quién hace falta</h2>
            <ul className="hacen-falta">{r.posiciones.map((p) => <li key={p}><Icono n={p} t={28} /><div><b>{POSICIONES[p].nombre}</b><span>{POSICIONES[p].hace}</span></div></li>)}</ul>
          </section>
          <section>
            <h2>La pyme</h2>
            <p>{r.record.retos ? `${r.pyme} ha cerrado ${plural(r.record.retos, 'reto', 'retos')} y pagó a tiempo en ${r.record.atiempo}.` : `Es el primer reto de ${r.pyme}. Aún no tiene evaluaciones de otros equipos.`} <Muestra /></p>
          </section>
        </div>
        <aside className="ganas">
          <h2>Lo que ganas</h2>
          <p className="ganas-plata"><Rotulo grosor={21}>{pesos(porPersona(r))}</Rotulo><span>para cada uno, por {r.horas} horas</span></p>
          <div className="hora" role="img" aria-label={`Paga ${pesos(hora)} por hora. El piso de Dorsal es ${pesos(PISO)} y la hora del salario mínimo es ${pesos(MINIMO.hora)}.`}>
            <Barra t="Este reto" v={hora} tope={tope} fuerte /><Barra t="Piso Dorsal" v={PISO} tope={tope} /><Barra t="Hora del mínimo" v={MINIMO.hora} tope={tope} />
          </div>
          <ul className="lista-si">
            <li><Icono n="listo" t={20} />Uno más en tu dorsal, con lo que hiciste tú</li>
            <li><Icono n="listo" t={20} />Una evaluación firmada por la pyme</li>
            <li><Icono n="listo" t={20} />Derecho a mostrar el trabajo</li>
          </ul>
          {e?.estado === 'jugando' || e?.estado === 'postulado' || e?.estado === 'terminado' ? <Boton ancho href={`#/equipo/${r.id}`}>Ver mi equipo</Boton>
            : s.elegidos[r.id] === 'rival' ? <p className="nota">La pyme eligió a otro equipo.</p>
              : <Boton ancho href={s.yo ? `#/armar/${r.id}` : '#/entrada'}>{e ? 'Seguir armando' : 'Armar equipo'}</Boton>}
          <small>Cierra en {plural(r.cierra, 'día', 'días')}. Equipo de {n}.</small>
        </aside>
      </div>
    </article>
  )
}

const Barra = ({ t, v, tope, fuerte }) => <div className={fuerte ? 'fuerte' : ''}><span>{t}</span><b>{pesos(v)}</b><i style={{ transform: `scaleX(${v / tope})` }} /></div>
