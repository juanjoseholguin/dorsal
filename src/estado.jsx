import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import { PERFIL_MUESTRA, REPARTO, RETOS, perfilEnIdioma } from './datos.js'
import { T, fijarIdioma, idiomaDelNavegador } from './textos/index.js'

const LLAVE = 'dorsal'
const inicial = { v: 1, idioma: null, tema: 'auto', yo: null, publicados: [], equipos: {}, elegidos: {}, celebra: null, ultimaPyme: null }

const rival = (reto) => ({
  nombre: T.rivales[reto.id] ?? T.rivales.otro,
  mensaje: T.mensajeRival,
  muestra: true,
})

function nuevoTrabajo(reto) {
  return {
    etapa: 0,
    entregas: REPARTO.map(() => ({ estado: 'pendiente', texto: '', enlace: '', comentario: '', ajuste: false })),
    tareas: [0, 1, 2].map(() => reto.posiciones.map((pos) => ({ pos, hecha: false }))),
    mensajes: [{ de: 'pyme', muestra: true }],
    evaluacion: null,
    paraPyme: null,
  }
}

function reducir(s, a) {
  const conEquipo = (id, cambio) => ({ ...s, equipos: { ...s.equipos, [id]: { ...s.equipos[id], ...cambio(s.equipos[id]) } } })
  switch (a.tipo) {
    case 'tema': return { ...s, tema: a.tema }
    case 'idioma': return { ...s, idioma: a.idioma }
    case 'perfil': return { ...s, yo: { resueltos: [], foto: null, frase: '', ...s.yo, ...a.datos } }
    case 'muestra': return { ...s, yo: PERFIL_MUESTRA }
    case 'reiniciar': return { ...inicial, tema: s.tema, idioma: s.idioma }
    case 'equipo': return { ...s, equipos: { ...s.equipos, [a.id]: { estado: 'armando', nombre: '', mensaje: '', miembros: {}, ...s.equipos[a.id], ...a.datos } } }
    case 'borrarEquipo': { const { [a.id]: _, ...resto } = s.equipos; return { ...s, equipos: resto } }
    case 'postular': return conEquipo(a.id, () => ({ estado: 'postulado' }))
    case 'elegir':
      if (a.equipo === 'yo') return { ...conEquipo(a.reto.id, () => ({ estado: 'jugando', ...nuevoTrabajo(a.reto) })), elegidos: { ...s.elegidos, [a.reto.id]: 'yo' } }
      return {
        ...s,
        elegidos: { ...s.elegidos, [a.reto.id]: 'rival' },
        equipos: s.equipos[a.reto.id] ? { ...s.equipos, [a.reto.id]: { ...s.equipos[a.reto.id], estado: 'no' } } : s.equipos,
      }
    case 'tarea': return conEquipo(a.id, (e) => ({ tareas: e.tareas.map((l, i) => (i === a.etapa ? l.map((t, j) => (j === a.n ? { ...t, hecha: !t.hecha } : t)) : l)) }))
    case 'mensaje': return conEquipo(a.id, (e) => ({ mensajes: [...e.mensajes, { de: a.de, texto: a.texto }] }))
    case 'entregar': return conEquipo(a.id, (e) => ({ entregas: e.entregas.map((x, i) => (i === e.etapa ? { ...x, ...a.datos, estado: 'enviada' } : x)) }))
    case 'ajuste': return conEquipo(a.id, (e) => ({ entregas: e.entregas.map((x, i) => (i === e.etapa ? { ...x, estado: 'ajuste', ajuste: true, comentario: a.comentario } : x)) }))
    case 'aprobar': return conEquipo(a.id, (e) => ({ entregas: e.entregas.map((x, i) => (i === e.etapa ? { ...x, estado: 'aprobada' } : x)), etapa: e.etapa + 1 }))
    case 'evaluar': {
      const e = s.equipos[a.reto.id]
      const pos = Object.keys(e.miembros).find((k) => e.miembros[k] === 'yo')
      const logro = {
        id: a.reto.id, titulo: a.reto.titulo, pyme: a.reto.pyme, color: a.reto.color, objeto: a.reto.objeto,
        mes: `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`, posicion: pos,
        equipo: Object.values(e.miembros).filter((m) => m !== 'yo'),
        antes: a.reto.resumen, despues: e.entregas[2].texto, enlace: e.entregas[2].enlace, parte: '',
        pago: a.reto.bolsa / a.reto.posiciones.length, horas: a.reto.horas, ...a.datos,
      }
      const antes = s.yo.resueltos.length
      return {
        ...conEquipo(a.reto.id, () => ({ estado: 'terminado', evaluacion: a.datos })),
        yo: { ...s.yo, resueltos: [logro, ...s.yo.resueltos] },
        celebra: { id: a.reto.id, de: antes, a: antes + 1 },
      }
    }
    case 'celebrado': return { ...s, celebra: null }
    case 'paraPyme': return conEquipo(a.id, () => ({ paraPyme: a.datos }))
    case 'parte': return { ...s, yo: { ...s.yo, resueltos: s.yo.resueltos.map((r) => (r.id === a.id ? { ...r, parte: a.texto } : r)) } }
    case 'publicar': return { ...s, publicados: [a.reto, ...s.publicados] }
    default: return s
  }
}

function cargar() {
  try {
    const g = JSON.parse(localStorage.getItem(LLAVE))
    return g?.v === 1 ? { ...inicial, ...g } : inicial
  } catch { return inicial }
}

const Ctx = createContext(null)
export const usar = () => useContext(Ctx)

export function Proveedor({ children }) {
  const [s, hacer] = useReducer(reducir, null, cargar)
  const idioma = s.idioma ?? idiomaDelNavegador()
  fijarIdioma(idioma)
  const [aviso, setAviso] = useState(null)
  useEffect(() => {
    try { localStorage.setItem(LLAVE, JSON.stringify(s)) } catch { setAviso({ t: T.comun.fotoPesada }) }
  }, [s])
  useEffect(() => {
    const mq = matchMedia('(prefers-color-scheme: dark)')
    const poner = () => { document.documentElement.dataset.tema = s.tema === 'noche' || (s.tema === 'auto' && mq.matches) ? 'noche' : 'dia' }
    poner()
    mq.addEventListener('change', poner)
    return () => mq.removeEventListener('change', poner)
  }, [s.tema])
  useEffect(() => {
    if (!aviso) return
    const t = setTimeout(() => setAviso(null), 4500)
    return () => clearTimeout(t)
  }, [aviso])
  const avisar = useCallback((t) => setAviso({ t }), [])
  const retos = useMemo(() => [...s.publicados, ...RETOS], [s.publicados])
  const valor = useMemo(() => ({ s: { ...s, yo: perfilEnIdioma(s.yo) }, idioma, hacer, retos, reto: (id) => retos.find((r) => r.id === id), rival, avisar, aviso }), [s, idioma, retos, avisar, aviso])
  return <Ctx.Provider value={valor}>{children}</Ctx.Provider>
}

export function usarRuta() {
  const leer = () => location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent)
  const [ruta, setRuta] = useState(leer)
  useEffect(() => {
    const f = () => setRuta(leer())
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  return ruta
}
export const ir = (r) => { location.hash = '#/' + r }
