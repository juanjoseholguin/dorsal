import { useEffect, useRef, useState } from 'react'
import { COLORES, PAISES, POSICIONES } from '../datos.js'
import { ir, usar } from '../estado.jsx'
import { Boton, Camiseta, Cancha, Icono, Marca } from '../piezas.jsx'
import { Rotulo, RotuloLleno } from '../rotulo.jsx'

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
    if (paso === 1 && !d.nombre.trim()) return setError('Escribe tu nombre para ponerlo en la camiseta.')
    if (paso === 2 && !d.posiciones.length) return setError('Elige al menos una posición.')
    if (paso === 3) {
      if (!d.ciudad.trim()) return setError('Escribe tu ciudad para mostrarte retos cerca.')
      if (!d.mayor) return setError('Dorsal es para mayores de 18 años.')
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
        <Camiseta className="entrada-camiseta" nombre={d.nombre.trim() || 'Nombre'} numero={0} color={d.color} patron={POSICIONES[d.posiciones[0]]?.patron} etiqueta={`Camiseta ${COLORES[d.color].nombre.toLowerCase()} con el número 0`} />
      </div>
      <main className="entrada-texto">
        {paso === 0 ? (
          <>
            <RotuloLleno lineas={['Todos', 'empiezan', 'en cero']} alto={(w) => Math.min(84, w * 0.17)} />
            <p className="entrada-bajada">Arma un equipo de 3 o 4, resuelve un reto pagado de una pyme y súmale uno a tu número. Eso muestras cuando te pidan experiencia.</p>
            <div className="entrada-botones">
              <Boton ancho onClick={() => setPaso(1)}>Ponerme el dorsal</Boton>
              <Boton ancho tono="linea" onClick={() => { hacer({ tipo: 'muestra' }); ir('') }}>Entrar con un perfil de muestra</Boton>
            </div>
            <p className="entrada-pie"><a href="#/pyme">Tengo una pyme con un problema</a></p>
            <p className="muestra">Prototipo. Las personas, pymes y retos son de muestra.</p>
          </>
        ) : (
          <form onSubmit={seguir} noValidate>
            <p className="pasos">Paso {paso} de 3</p>
            {paso === 1 && (
              <>
                <h1 tabIndex={-1} ref={titulo}>¿Qué nombre va en la espalda?</h1>
                <label className="campo">Tu nombre<input value={d.nombre} maxLength={40} autoComplete="given-name" onChange={(e) => poner({ nombre: e.target.value })} aria-invalid={!!error} aria-describedby="error" /></label>
                <fieldset className="colores"><legend>Color de la camiseta</legend>
                  {Object.entries(COLORES).map(([k, c]) => (
                    <label key={k} style={{ '--c': c.fondo, '--t': c.tinta }}><input type="radio" name="color" checked={d.color === k} onChange={() => poner({ color: k })} /><span><Icono n="listo" t={20} /><b className="oculto">{c.nombre}</b></span></label>
                  ))}
                </fieldset>
              </>
            )}
            {paso === 2 && (
              <>
                <h1 tabIndex={-1} ref={titulo}>¿En qué posición juegas?</h1>
                <p>Elige una o dos. La primera cambia el diseño de tu camiseta.</p>
                <div className="posiciones">
                  {Object.entries(POSICIONES).map(([k, p]) => (
                    <label key={k}><input type="checkbox" checked={d.posiciones.includes(k)} onChange={() => elegir(k)} /><span><Icono n={k} t={28} /><span><b>{p.nombre}</b><small>{p.hace}</small></span></span></label>
                  ))}
                </div>
              </>
            )}
            {paso === 3 && (
              <>
                <h1 tabIndex={-1} ref={titulo}>¿Dónde y cuánto tiempo?</h1>
                <div className="dos">
                  <label className="campo">Ciudad<input value={d.ciudad} maxLength={40} autoComplete="address-level2" onChange={(e) => poner({ ciudad: e.target.value })} /></label>
                  <label className="campo">País<select value={d.pais} onChange={(e) => poner({ pais: e.target.value })}>{PAISES.map((p) => <option key={p}>{p}</option>)}</select></label>
                </div>
                {d.pais !== 'Colombia' && <p className="nota">Por ahora los retos se pagan en pesos colombianos. Desde {d.pais === 'Otro' ? 'tu país' : d.pais} puedes entrar a los remotos.</p>}
                <label className="campo">Horas libres por semana: <b>{d.horas}</b><input type="range" min="4" max="24" step="2" value={d.horas} onChange={(e) => poner({ horas: +e.target.value })} /></label>
                <label className="casilla"><input type="checkbox" checked={d.mayor} onChange={(e) => poner({ mayor: e.target.checked })} /><span>Tengo 18 años o más</span></label>
              </>
            )}
            <p className="error" id="error" role="alert">{error}</p>
            <div className="entrada-botones fila">
              <Boton tono="linea" onClick={() => { setPaso(paso - 1); setError(null) }}>Atrás</Boton>
              <Boton type="submit">{paso === 3 ? 'Entrar a la cancha' : 'Seguir'}</Boton>
            </div>
          </form>
        )}
        {s.yo && paso === 0 && <p className="entrada-pie"><a href="#/">Volver a mis retos</a></p>}
      </main>
    </div>
  )
}
