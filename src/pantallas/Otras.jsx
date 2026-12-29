import { useState } from 'react'
import { MAX_HORAS, MINIMO, PISO, pesos } from '../datos.js'
import { ir, usar } from '../estado.jsx'
import { Boton, Icono } from '../piezas.jsx'
import { Rotulo, RotuloLleno } from '../rotulo.jsx'

const REGLAS = [
  ['La plata va primero', 'La pyme guarda el pago completo antes de que el reto se abra. Se libera por partes: 30 % con el diagnóstico, 30 % con la propuesta y 40 % al final.'],
  ['Un reto, un equipo', 'Nadie compite con trabajo hecho. Para postularse basta un mensaje corto y los dorsales del equipo.'],
  ['Hay un piso', `Ningún reto paga menos de ${pesos(PISO)} por hora y por persona. La app no deja publicarlo.`],
  ['Tiene final', `Máximo ${MAX_HORAS} horas por persona. Si la pyme necesita más, publica otro reto o contrata a alguien.`],
  ['Un ajuste por entrega', 'La pyme puede pedir un cambio en cada entrega y explicar cuál. Si pasan 5 días sin respuesta, la entrega se aprueba sola.'],
  ['El trabajo se puede mostrar', 'Al pagar, la pyme queda con los derechos de uso. El equipo conserva siempre el derecho a mostrarlo.'],
  ['La evaluación va en los dos sentidos', 'El equipo también evalúa a la pyme, y los próximos equipos ven si pagó a tiempo.'],
]

export function Trato({ lado }) {
  return (
    <div className="trato">
      <section className="trato-cabeza"><RotuloLleno lineas={['Esto no es', 'trabajo gratis']} alto={(w) => Math.min(100, w * 0.16)} /><p>Siete reglas que cumplen todos los retos de Dorsal.</p></section>
      <ol className="reglas">{REGLAS.map(([t, d], i) => <li key={t}><Rotulo aria-hidden="true">{i + 1}</Rotulo><div><h2>{t}</h2><p>{d}</p></div></li>)}</ol>
      <section className="cuenta">
        <h2>De dónde sale el piso</h2>
        <p>El salario mínimo de Colombia en 2026 es {pesos(MINIMO.mes)} al mes. Con la jornada de 42 horas, desde el 15 de julio, son {MINIMO.horasMes} horas mensuales: {pesos(MINIMO.hora)} por hora.</p>
        <p>Un equipo independiente no recibe prestaciones, así que Dorsal pone el piso más arriba, en {pesos(PISO)}. Ese margen es una decisión del producto, no una norma.</p>
        <p className="nota">Este prototipo no mueve dinero ni reemplaza la asesoría laboral. Fuente: <a href="https://www.noticiasrcn.com/economia/jornada-laboral-42-horas-calculo-horas-extra-julio-2026-1034497" target="_blank" rel="noreferrer">Noticias RCN, valor de la hora con 42 horas semanales</a>.</p>
      </section>
      <Boton href={lado === 'pyme' ? '#/pyme/publicar' : '#/'}>{lado === 'pyme' ? 'Publicar un reto' : 'Ver retos abiertos'}</Boton>
    </div>
  )
}

export function Ajustes({ lado }) {
  const { s, hacer } = usar()
  const [seguro, setSeguro] = useState(false)
  return (
    <div className="ajustes">
      <section className="cabeza"><Rotulo como="h1">Ajustes</Rotulo></section>
      <fieldset className="tema"><legend>Luz de la cancha</legend>
        {[['auto', 'Como el sistema', 'ajustes'], ['dia', 'De día', 'dia'], ['noche', 'De noche', 'noche']].map(([k, t, i]) => <label key={k}><input type="radio" name="tema" checked={s.tema === k} onChange={() => hacer({ tipo: 'tema', tema: k })} /><span><Icono n={i} />{t}</span></label>)}
      </fieldset>
      <section><h2>Cambiar de lado</h2><p>{lado === 'pyme' ? 'Estás viendo lo que ve una pyme.' : 'Mira cómo una pyme publica un reto y elige equipo.'}</p><Boton tono="linea" href={lado === 'pyme' ? '#/' : '#/pyme'}>{lado === 'pyme' ? 'Volver al lado joven' : 'Ver el lado de la pyme'}</Boton></section>
      <section><h2>Datos de muestra</h2><p>Todo se guarda solo en este dispositivo. Reiniciar borra tu dorsal, tus equipos y los retos que publicaste.</p>
        {seguro ? <div className="acciones"><Boton onClick={() => { hacer({ tipo: 'reiniciar' }); ir('') }}>Sí, borrar todo</Boton><Boton tono="linea" onClick={() => setSeguro(false)}>No borrar</Boton></div> : <Boton tono="linea" onClick={() => setSeguro(true)}>Reiniciar la muestra</Boton>}
      </section>
    </div>
  )
}
