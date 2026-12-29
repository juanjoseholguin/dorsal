import { useEffect, useRef, useState } from 'react'
import { COLORES, PAISES, POSICIONES } from '../datos.js'
import { ir, usar } from '../estado.jsx'
import { Boton, Camiseta, CambioIdioma, Cancha, Icono, Marca } from '../piezas.jsx'
import { Rotulo, RotuloLleno } from '../rotulo.jsx'
import { T } from '../textos/index.js'

export default function Entrada() {
  const { s, hacer } = usar()
  const [paso, setPaso] = useState(0)
  const [d, setD] = useState({ nombre: '', color: 'amarillo', posiciones: [], ciudad: '', pais: 'Colombia', horas: 12, mayor: false })
  const [error, setError] = useState(null)
  const titulo = useRef(null)
  const poner = (x) => { setD((v) => ({ ...v, ...x })); setError(null) }
  useEffect(() => { if (paso) titulo.current?.focus() }, [paso])

  const seguir = (e) => {
    e.preventDefault()
    if (paso === 1 && !d.nombre.trim()) return setError(T.entrada.eNombre)
    if (paso === 2 && !d.posiciones.length) return setError(T.entrada.ePosicion)
    if (paso === 3) {
      if (!d.ciudad.trim()) return setError(T.entrada.eCiudad)
      if (!d.mayor) return setError(T.entrada.eMayor)
      const { mayor, ...datos } = d
      hacer({ tipo: 'perfil', datos: { ...datos, nombre: d.nombre.trim(), ciudad: d.ciudad.trim().replace(/^./, (l) => l.toUpperCase()), resueltos: [] } })
      return ir('')
    }
    setPaso(paso + 1)
  }
  const elegir = (p) => poner({ posiciones: d.posiciones.includes(p) ? d.posiciones.filter((x) => x !== p) : [...d.posiciones, p].slice(-2) })

  return (
    <div className={`entrada paso-${paso}`}>
      <div className="entrada-piso">
        <Cancha />
        <span className="entrada-marca"><Marca t={44} piso="#fff" cinta="#D3241B" /><Rotulo grosor={24}>Dorsal</Rotulo></span>
        <CambioIdioma hacer={hacer} />
        <Camiseta className="entrada-camiseta" nombre={d.nombre.trim() || T.entrada.nombre} numero={0} color={d.color} patron={POSICIONES[d.posiciones[0]]?.patron} etiqueta={T.entrada.camiseta(COLORES[d.color].nombre)} />
      </div>
      <main className="entrada-texto">
        {paso === 0 ? (
          <>
            <RotuloLleno lineas={T.entrada.titulo} alto={(w) => Math.min(84, w * 0.17)} />
            <p className="entrada-bajada">{T.entrada.bajada}</p>
            <div className="entrada-botones">
              <Boton ancho onClick={() => setPaso(1)}>{T.entrada.empezar}</Boton>
              <Boton ancho tono="linea" onClick={() => { hacer({ tipo: 'muestra' }); ir('') }}>{T.entrada.conMuestra}</Boton>
            </div>
            <p className="entrada-pie"><a href="#/pyme">{T.entrada.pyme}</a></p>
            <p className="muestra">{T.entrada.prototipo}</p>
          </>
        ) : (
          <form onSubmit={seguir} noValidate>
            <p className="pasos">{T.entrada.paso(paso)}</p>
            {paso === 1 && (
              <>
                <h1 tabIndex={-1} ref={titulo}>{T.entrada.p1}</h1>
                <label className="campo">{T.entrada.tuNombre}<input value={d.nombre} maxLength={40} autoComplete="given-name" onChange={(e) => poner({ nombre: e.target.value })} aria-invalid={!!error} aria-describedby="error" /></label>
                <fieldset className="colores"><legend>{T.entrada.color}</legend>
                  {Object.entries(COLORES).map(([k, c]) => (
                    <label key={k} style={{ '--c': c.fondo, '--t': c.tinta }}><input type="radio" name="color" checked={d.color === k} onChange={() => poner({ color: k })} /><span><Icono n="listo" t={20} /><b className="oculto">{c.nombre}</b></span></label>
                  ))}
                </fieldset>
              </>
            )}
            {paso === 2 && (
              <>
                <h1 tabIndex={-1} ref={titulo}>{T.entrada.p2}</h1>
                <p>{T.entrada.p2nota}</p>
                <div className="posiciones">
                  {Object.entries(POSICIONES).map(([k, p]) => (
                    <label key={k}><input type="checkbox" checked={d.posiciones.includes(k)} onChange={() => elegir(k)} /><span><Icono n={k} t={28} /><span><b>{p.nombre}</b><small>{p.hace}</small></span></span></label>
                  ))}
                </div>
              </>
            )}
            {paso === 3 && (
              <>
                <h1 tabIndex={-1} ref={titulo}>{T.entrada.p3}</h1>
                <div className="dos">
                  <label className="campo">{T.comun.ciudad}<input value={d.ciudad} maxLength={40} autoComplete="address-level2" onChange={(e) => poner({ ciudad: e.target.value })} /></label>
                  <label className="campo">{T.entrada.pais}<select value={d.pais} onChange={(e) => poner({ pais: e.target.value })}>{PAISES.map((p) => <option key={p} value={p}>{T.paises[p]}</option>)}</select></label>
                </div>
                {d.pais !== 'Colombia' && <p className="nota">{T.entrada.otroPais(T.paises[d.pais])}</p>}
                <label className="campo">{T.comun.horasLibres} <b>{d.horas}</b><input type="range" min="4" max="24" step="2" value={d.horas} onChange={(e) => poner({ horas: +e.target.value })} /></label>
                <label className="casilla"><input type="checkbox" checked={d.mayor} onChange={(e) => poner({ mayor: e.target.checked })} /><span>{T.entrada.mayor}</span></label>
              </>
            )}
            <p className="error" id="error" role="alert">{error}</p>
            <div className="entrada-botones fila">
              <Boton tono="linea" onClick={() => { setPaso(paso - 1); setError(null) }}>{T.entrada.atras}</Boton>
              <Boton type="submit">{paso === 3 ? T.entrada.entrar : T.entrada.seguir}</Boton>
            </div>
          </form>
        )}
        {s.yo && paso === 0 && <p className="entrada-pie"><a href="#/">{T.entrada.volver}</a></p>}
      </main>
    </div>
  )
}
