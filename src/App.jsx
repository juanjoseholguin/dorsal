import { useEffect, useRef } from 'react'
import { usar, usarRuta } from './estado.jsx'
import { Camiseta, CambioIdioma, Icono, Marca } from './piezas.jsx'
import { Rotulo } from './rotulo.jsx'
import { POSICIONES } from './datos.js'
import { T } from './textos/index.js'
import Entrada from './pantallas/Entrada.jsx'
import { Retos, Reto } from './pantallas/Retos.jsx'
import Armar from './pantallas/Armar.jsx'
import { Equipos, Equipo } from './pantallas/Equipo.jsx'
import Dorsal from './pantallas/Dorsal.jsx'
import { Ajustes, Trato } from './pantallas/Otras.jsx'
import { Pyme, PymeReto, Publicar } from './pantallas/Pyme.jsx'
import Celebra from './pantallas/Celebra.jsx'

const JOVEN = [['', 'retos'], ['equipo', 'equipo'], ['dorsal', 'dorsal'], ['trato', 'trato']]
const PYME = [['pyme', 'pyme'], ['pyme/publicar', 'mas'], ['trato', 'trato']]

export default function App() {
  const { s, idioma, hacer, reto, aviso } = usar()
  const ruta = usarRuta()
  const [a = '', b, c] = ruta
  const principal = useRef(null)
  const lado = a === 'pyme' || (a === 'trato' && b === 'pyme') || (a === 'ajustes' && b === 'pyme') ? 'pyme' : 'joven'
  const entrada = (!s.yo && !['pyme', 'trato', 'ajustes', 'reto'].includes(a)) || a === 'entrada'
  const clave = entrada ? 'entrada' : ruta.join('/')
  const antes = useRef(clave)

  useEffect(() => {
    document.title = `${T.app.titulos[a] ?? 'Dorsal'} | Dorsal`
    if (antes.current !== clave) {
      antes.current = clave
      scrollTo(0, 0)
      principal.current?.focus({ preventScroll: true })
    }
  }, [clave, a, idioma])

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
  const nombres = lado === 'pyme' ? T.app.menuPyme : T.app.menuJoven
  const activo = a === 'reto' || a === 'armar' ? '' : a === 'pyme' && b === 'reto' ? 'pyme' : a === 'pyme' ? clave : a

  return (
    <div className={`marco lado-${lado}`}>
      <a className="saltar" href="#principal" onClick={(e) => { e.preventDefault(); principal.current.focus() }}>{T.app.saltar}</a>
      <header className="barra">
        <a className="barra-marca" href={lado === 'pyme' ? '#/pyme' : '#/'} aria-label={T.app.inicio}><Marca t={36} /><Rotulo grosor={24}>Dorsal</Rotulo></a>
        <nav aria-label={T.app.principal}>
          {menu.map(([r, i], k) => (
            <a key={r} href={`#/${r}${r === 'trato' && lado === 'pyme' ? '/pyme' : ''}`} aria-current={activo === r ? 'page' : undefined}><Icono n={i} /><span>{nombres[k]}</span></a>
          ))}
        </nav>
        <div className="barra-fin">
          <a className="cambio-lado" href={lado === 'pyme' ? '#/' : '#/pyme'}>{lado === 'pyme' ? T.app.volverJoven : T.app.tengoPyme}</a>
          <CambioIdioma hacer={hacer} />
          <a className="redondo" href={`#/ajustes${lado === 'pyme' ? '/pyme' : ''}`} aria-label={T.comun.ajustes}><Icono n="ajustes" /></a>
          {lado === 'joven' && s.yo && <a className="barra-yo" href="#/dorsal" aria-label={T.app.miNumero(s.yo.resueltos.length)}><Camiseta nombre={s.yo.nombre} numero={s.yo.resueltos.length} color={s.yo.color} patron={POSICIONES[s.yo.posiciones[0]].patron} /></a>}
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
    <Rotulo como="h1">{T.app.fuera}</Rotulo>
    <p>{T.app.noExiste}</p>
    <a className="boton boton-rojo" href="#/">{T.comun.verAbiertos}</a>
  </section>
)
