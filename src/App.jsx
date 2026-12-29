import { useEffect, useRef } from 'react'
import { usar, usarRuta } from './estado.jsx'
import { Camiseta, Icono, Marca } from './piezas.jsx'
import { Rotulo } from './rotulo.jsx'
import { POSICIONES } from './datos.js'
import Entrada from './pantallas/Entrada.jsx'
import { Retos, Reto } from './pantallas/Retos.jsx'
import Armar from './pantallas/Armar.jsx'
import { Equipos, Equipo } from './pantallas/Equipo.jsx'
import Dorsal from './pantallas/Dorsal.jsx'
import { Ajustes, Trato } from './pantallas/Otras.jsx'
import { Pyme, PymeReto, Publicar } from './pantallas/Pyme.jsx'
import Celebra from './pantallas/Celebra.jsx'

const JOVEN = [['', 'retos', 'Retos'], ['equipo', 'equipo', 'Equipo'], ['dorsal', 'dorsal', 'Mi dorsal'], ['trato', 'trato', 'Trato justo']]
const PYME = [['pyme', 'pyme', 'Mis retos'], ['pyme/publicar', 'mas', 'Publicar'], ['trato', 'trato', 'Trato justo']]
const TITULOS = { '': 'Retos abiertos', reto: 'Reto', armar: 'Armar equipo', equipo: 'Equipo', dorsal: 'Mi dorsal', trato: 'Trato justo', ajustes: 'Ajustes', pyme: 'Lado de la pyme', entrada: 'Entrada' }

export default function App() {
  const { s, reto, aviso } = usar()
  const ruta = usarRuta()
  const [a = '', b, c] = ruta
  const principal = useRef(null)
  const lado = a === 'pyme' || (a === 'trato' && b === 'pyme') || (a === 'ajustes' && b === 'pyme') ? 'pyme' : 'joven'
  const entrada = (!s.yo && !['pyme', 'trato', 'ajustes', 'reto'].includes(a)) || a === 'entrada'
  const clave = entrada ? 'entrada' : ruta.join('/')
  const antes = useRef(clave)

  useEffect(() => {
    document.title = `${TITULOS[a] ?? 'Dorsal'} | Dorsal`
    if (antes.current !== clave) {
      antes.current = clave
      scrollTo(0, 0)
      principal.current?.focus({ preventScroll: true })
    }
  }, [clave, a])

  if (entrada) return <Entrada />

  let vista
  if (a === 'reto') vista = reto(b) && <Reto r={reto(b)} key={b} />
  else if (a === 'armar') vista = reto(b) && <Armar r={reto(b)} key={b} />
  else if (a === 'equipo') vista = b ? s.equipos[b] && reto(b) && <Equipo r={reto(b)} e={s.equipos[b]} key={b} /> : <Equipos />
  else if (a === 'dorsal') vista = <Dorsal />
  else if (a === 'trato') vista = <Trato lado={lado} />
  else if (a === 'ajustes') vista = <Ajustes lado={lado} />
  else if (a === 'pyme') vista = b === 'publicar' ? <Publicar /> : b === 'reto' ? reto(c) && <PymeReto r={reto(c)} key={c} /> : <Pyme />
  else if (a === '') vista = <Retos />
  vista ||= <NoEsta />

  const menu = lado === 'pyme' ? PYME : JOVEN
  const activo = a === 'reto' || a === 'armar' ? '' : a === 'pyme' && b === 'reto' ? 'pyme' : a === 'pyme' ? clave : a

  return (
    <div className={`marco lado-${lado}`}>
      <a className="saltar" href="#principal" onClick={(e) => { e.preventDefault(); principal.current.focus() }}>Saltar al contenido</a>
      <header className="barra">
        <a className="barra-marca" href={lado === 'pyme' ? '#/pyme' : '#/'} aria-label="Dorsal, inicio"><Marca t={36} /><Rotulo grosor={24}>Dorsal</Rotulo></a>
        <nav aria-label="Principal">
          {menu.map(([r, i, t]) => (
            <a key={r} href={`#/${r}${r === 'trato' && lado === 'pyme' ? '/pyme' : ''}`} aria-current={activo === r ? 'page' : undefined}><Icono n={i} /><span>{t}</span></a>
          ))}
        </nav>
        <div className="barra-fin">
          <a className="cambio-lado" href={lado === 'pyme' ? '#/' : '#/pyme'}>{lado === 'pyme' ? 'Volver al lado joven' : 'Tengo una pyme'}</a>
          <a className="redondo" href={`#/ajustes${lado === 'pyme' ? '/pyme' : ''}`} aria-label="Ajustes"><Icono n="ajustes" /></a>
          {lado === 'joven' && s.yo && <a className="barra-yo" href="#/dorsal" aria-label={`Mi dorsal, número ${s.yo.resueltos.length}`}><Camiseta nombre={s.yo.nombre} numero={s.yo.resueltos.length} color={s.yo.color} patron={POSICIONES[s.yo.posiciones[0]].patron} /></a>}
        </div>
      </header>
      <main id="principal" ref={principal} tabIndex={-1} key={clave}>{vista}</main>
      {s.celebra && lado === 'joven' && <Celebra />}
      <div className="aviso" role="status">{aviso && <p>{aviso.t}</p>}</div>
    </div>
  )
}

const NoEsta = () => (
  <section className="hueco">
    <Rotulo como="h1">Fuera de juego</Rotulo>
    <p>Esta página no existe o el reto se borró al reiniciar la muestra.</p>
    <a className="boton boton-rojo" href="#/">Ver retos abiertos</a>
  </section>
)
