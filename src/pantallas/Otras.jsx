import { useState } from 'react'
import { MAX_HORAS, MINIMO, PISO, pesos } from '../datos.js'
import { ir, usar } from '../estado.jsx'
import { Boton, Icono } from '../piezas.jsx'
import { Rotulo, RotuloLleno } from '../rotulo.jsx'
import { IDIOMAS, T } from '../textos/index.js'

export function Trato({ lado }) {
  return (
    <div className="trato">
      <section className="trato-cabeza"><RotuloLleno lineas={T.trato.titulo} alto={(w) => Math.min(100, w * 0.16)} /><p>{T.trato.bajada}</p></section>
      <ol className="reglas">{T.trato.reglas(pesos(PISO), MAX_HORAS).map(([t, d], i) => <li key={t}><Rotulo aria-hidden="true">{i + 1}</Rotulo><div><h2>{t}</h2><p>{d}</p></div></li>)}</ol>
      <section className="cuenta">
        <h2>{T.trato.deDonde}</h2>
        <p>{T.trato.cuenta(pesos(MINIMO.mes), MINIMO.horasMes, pesos(MINIMO.hora))}</p>
        <p>{T.trato.margen(pesos(PISO))}</p>
        <p className="nota">{T.trato.legal}<a href="https://www.noticiasrcn.com/economia/jornada-laboral-42-horas-calculo-horas-extra-julio-2026-1034497" target="_blank" rel="noreferrer">{T.trato.fuente}</a>.</p>
      </section>
      <Boton href={lado === 'pyme' ? '#/pyme/publicar' : '#/'}>{lado === 'pyme' ? T.trato.publicar : T.comun.verAbiertos}</Boton>
    </div>
  )
}

export function Ajustes({ lado }) {
  const { s, idioma, hacer } = usar()
  const [seguro, setSeguro] = useState(false)
  return (
    <div className="ajustes">
      <section className="cabeza"><Rotulo como="h1">{T.comun.ajustes}</Rotulo></section>
      <fieldset className="tema"><legend>{T.ajustes.idioma}</legend>
        {Object.entries(IDIOMAS).map(([k, t]) => <label key={k} lang={k}><input type="radio" name="idioma" checked={idioma === k} onChange={() => hacer({ tipo: 'idioma', idioma: k })} /><span>{t.nombre}</span></label>)}
      </fieldset>
      <fieldset className="tema"><legend>{T.ajustes.luz}</legend>
        {[['auto', T.ajustes.auto, 'ajustes'], ['dia', T.ajustes.dia, 'dia'], ['noche', T.ajustes.noche, 'noche']].map(([k, t, i]) => <label key={k}><input type="radio" name="tema" checked={s.tema === k} onChange={() => hacer({ tipo: 'tema', tema: k })} /><span><Icono n={i} />{t}</span></label>)}
      </fieldset>
      <section><h2>{T.ajustes.lado}</h2><p>{lado === 'pyme' ? T.ajustes.eresPyme : T.ajustes.eresJoven}</p><Boton tono="linea" href={lado === 'pyme' ? '#/' : '#/pyme'}>{lado === 'pyme' ? T.app.volverJoven : T.ajustes.verPyme}</Boton></section>
      <section><h2>{T.ajustes.datos}</h2><p>{T.ajustes.datosTexto}</p>
        {seguro ? <div className="acciones"><Boton onClick={() => { hacer({ tipo: 'reiniciar' }); ir('') }}>{T.ajustes.siBorrar}</Boton><Boton tono="linea" onClick={() => setSeguro(false)}>{T.ajustes.noBorrar}</Boton></div> : <Boton tono="linea" onClick={() => setSeguro(true)}>{T.ajustes.reiniciar}</Boton>}
      </section>
    </div>
  )
}
