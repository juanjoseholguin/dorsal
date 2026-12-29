import { useEffect, useRef, useState } from 'react'
import { COLORES, POSICIONES } from '../datos.js'
import { ir, usar } from '../estado.jsx'
import { Boton, Camiseta, Cancha } from '../piezas.jsx'
import { RotuloLleno } from '../rotulo.jsx'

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
    <dialog ref={ref} className={`celebra c-${COLORES[s.yo.color].piso}`} aria-label={`Tu dorsal pasó de ${de} a ${a}`} onCancel={(e) => { e.preventDefault(); seguir() }}>
      <Cancha />
      <Camiseta className="celebra-camiseta" cambio nombre={s.yo.nombre} numero={n} color={s.yo.color} patron={POSICIONES[s.yo.posiciones[0]].patron} />
      <div>
        <RotuloLleno lineas={de === 0 ? ['Ya no estás', 'en cero'] : ['Uno más', 'en la espalda']} alto={(w) => Math.min(72, w * 0.15)} como="h2" vivo={false} />
        <p>{reto(id)?.pyme} aprobó la última entrega y firmó la evaluación. Quedó en tu dorsal.</p>
        <Boton tono="tinta" ancho autoFocus onClick={seguir}>Ver mi dorsal</Boton>
      </div>
    </dialog>
  )
}
