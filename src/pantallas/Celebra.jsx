import { useEffect, useRef, useState } from 'react'
import { COLORES, POSICIONES } from '../datos.js'
import { ir, usar } from '../estado.jsx'
import { Boton, Camiseta, Cancha } from '../piezas.jsx'
import { RotuloLleno } from '../rotulo.jsx'
import { T } from '../textos/index.js'

export default function Celebra() {
  const { s, hacer, reto } = usar()
  const { de, a, id } = s.celebra
  const [n, setN] = useState(de)
  const ref = useRef(null)
  useEffect(() => {
    ref.current.showModal()
    const t = setTimeout(() => setN(a), 900)
    return () => clearTimeout(t)
  }, [a])
  const seguir = () => { hacer({ tipo: 'celebrado' }); ir('dorsal') }
  return (
    <dialog ref={ref} className={`celebra c-${COLORES[s.yo.color].piso}`} aria-label={T.celebra.etiqueta(de, a)} onCancel={(e) => { e.preventDefault(); seguir() }}>
      <Cancha />
      <Camiseta className="celebra-camiseta" cambio nombre={s.yo.nombre} numero={n} color={s.yo.color} patron={POSICIONES[s.yo.posiciones[0]].patron} />
      <div>
        <RotuloLleno lineas={de === 0 ? T.celebra.primero : T.celebra.otro} alto={(w) => Math.min(72, w * 0.15)} como="h2" vivo={false} />
        <p>{T.celebra.texto(reto(id)?.pyme)}</p>
        <Boton tono="tinta" ancho autoFocus onClick={seguir}>{T.celebra.ver}</Boton>
      </div>
    </dialog>
  )
}
