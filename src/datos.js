import { T } from './textos/index.js'

// Todo lo de este archivo es de muestra: personas, pymes, retos y evaluaciones no existen.
// Las únicas cifras reales son las del salario mínimo, con su fuente.

export const MINIMO = { mes: 1750905, horasMes: 210, hora: 8338 } // Colombia, desde el 15 de julio de 2026
export const PISO = 12000 // Decisión de producto: lo mínimo que un reto paga por hora en Dorsal
export const MAX_HORAS = 24
export const REPARTO = [0.3, 0.3, 0.4]

// Los textos se leen al dibujar.
const conTextos = (o, donde, claves) => Object.defineProperties(o, Object.fromEntries(claves.map((k) => [k, { enumerable: true, get: () => donde()[k] }])))
const pos = (id, patron) => conTextos({ patron }, () => T.posiciones[id], ['nombre', 'hace'])
export const POSICIONES = { explora: pos('explora', 'liso'), disena: pos('disena', 'banda'), arma: pos('arma', 'rayas'), comunica: pos('comunica', 'mitades'), cuentas: pos('cuentas', 'franja') }

export const COLORES = {
  rojo: { fondo: '#D3241B', tinta: '#FFFFFF', apoyo: '#FF9DBF', franja: '#FF9DBF', piso: 'verde' },
  azul: { fondo: '#2145D9', tinta: '#FFFFFF', apoyo: '#FF9DBF', franja: '#FFC91F', piso: 'rojo' },
  verde: { fondo: '#0A7550', tinta: '#FFFFFF', apoyo: '#FFC91F', franja: '#FFC91F', piso: 'rosa' },
  amarillo: { fondo: '#FFC91F', tinta: '#06302A', apoyo: '#D3241B', franja: '#FF9DBF', piso: 'rojo' },
  rosa: { fondo: '#FF9DBF', tinta: '#06302A', apoyo: '#D3241B', franja: '#FFC91F', piso: 'azul' },
}

for (const k in COLORES) Object.defineProperty(COLORES[k], 'nombre', { get: () => T.colores[k] })

export const PAISES = ['Colombia', 'Ecuador', 'México', 'Perú', 'Chile', 'Argentina', 'Otro']

export const RETOS = [
  {
    id: 'pan', pyme: 'Panadería La Esquina de Nelly', ciudad: 'Cali', remoto: false, color: 'rojo', objeto: 'pan',
    posiciones: ['explora', 'cuentas', 'comunica'], horas: 16, semanas: 2, bolsa: 720000, cierra: 5,
    record: { retos: 2, atiempo: 2 },
  },
  {
    id: 'bici', pyme: 'Taller Doble Piñón', ciudad: 'Palmira', remoto: true, color: 'amarillo', objeto: 'rueda',
    posiciones: ['explora', 'disena', 'arma'], horas: 20, semanas: 3, bolsa: 960000, cierra: 8,
    record: { retos: 0, atiempo: 0 },
  },
  {
    id: 'cafe', pyme: 'Tostadora Loma Alta', ciudad: 'Pitalito', remoto: true, color: 'azul', objeto: 'cafe',
    posiciones: ['comunica', 'disena', 'explora'], horas: 14, semanas: 2, bolsa: 630000, cierra: 3,
    record: { retos: 1, atiempo: 1 },
  },
  {
    id: 'plantas', pyme: 'Vivero Tres Hojas', ciudad: 'Popayán', remoto: true, color: 'verde', objeto: 'planta',
    posiciones: ['arma', 'disena', 'cuentas', 'explora'], horas: 18, semanas: 3, bolsa: 1080000, cierra: 10,
    record: { retos: 3, atiempo: 3 },
  },
  {
    id: 'costura', pyme: 'Arreglos Mireya', ciudad: 'Bogotá', remoto: false, color: 'rosa', objeto: 'hilo',
    posiciones: ['explora', 'arma', 'comunica'], horas: 15, semanas: 2, bolsa: 585000, cierra: 6,
    record: { retos: 0, atiempo: 0 },
  },
  {
    id: 'libros', pyme: 'Librería Segunda Vuelta', ciudad: 'Medellín', remoto: false, color: 'azul', objeto: 'libro',
    posiciones: ['explora', 'cuentas', 'arma', 'comunica'], horas: 20, semanas: 4, bolsa: 1120000, cierra: 12,
    record: { retos: 1, atiempo: 1 },
  },
  {
    id: 'helado', pyme: 'Heladería Páramo', ciudad: 'Pasto', remoto: true, color: 'rojo', objeto: 'helado',
    posiciones: ['cuentas', 'comunica', 'disena'], horas: 16, semanas: 3, bolsa: 672000, cierra: 9,
    record: { retos: 2, atiempo: 1 },
  },
]

for (const r of RETOS) conTextos(r, () => T.retos[r.id], ['titulo', 'resumen', 'problema', 'exito'])

const p = (id, nombre, ciudad, posiciones, resueltos, horas, color) => conTextos({ id, nombre, ciudad, posiciones, resueltos, horas, color, muestra: true }, () => T.gente[id], ['frase'])
export const GENTE = [
  p('sara', 'Sara Mina', 'Cali', ['explora', 'comunica'], 2, 12, 'amarillo'),
  p('dani', 'Daniel Ortiz', 'Palmira', ['arma', 'cuentas'], 0, 16, 'azul'),
  p('luisa', 'Luisa Cárdenas', 'Bogotá', ['disena'], 1, 10, 'rosa'),
  p('kevin', 'Kevin Angulo', 'Buenaventura', ['comunica', 'explora'], 0, 20, 'verde'),
  p('manu', 'Manuela Ríos', 'Medellín', ['cuentas', 'explora'], 3, 8, 'rojo'),
  p('tomas', 'Tomás Yepes', 'Pereira', ['disena', 'arma'], 1, 14, 'amarillo'),
  p('ana', 'Ana Guetio', 'Popayán', ['arma', 'disena'], 0, 18, 'rosa'),
  p('julian', 'Julián Paz', 'Pasto', ['cuentas', 'comunica'], 2, 12, 'azul'),
]


// Los textos de este perfil y de sus tres problemas están en textos/, por id.
export const PERFIL_MUESTRA = {
  nombre: 'Valentina Rojas', ciudad: 'Cali', pais: 'Colombia', posiciones: ['disena', 'explora'], horas: 14, color: 'rojo', foto: null, muestra: true, frase: '',
  resueltos: [
    { id: 'm3', muestra: true, pyme: 'Fonda El Trapiche', color: 'verde', objeto: 'planta', mes: '2026-11', posicion: 'disena', equipo: ['sara', 'julian'], pago: 260000, horas: 16, notas: { entendio: 2, sirve: 2, hablo: 1, cumplio: 1 }, vuelve: true },
    { id: 'm2', muestra: true, pyme: 'Barbería Nueve', color: 'amarillo', objeto: 'hilo', mes: '2026-09', posicion: 'explora', equipo: ['dani', 'manu'], pago: 225000, horas: 15, notas: { entendio: 2, sirve: 1, hablo: 2, cumplio: 1 }, vuelve: true },
    { id: 'm1', muestra: true, pyme: 'Miel Guadual', color: 'azul', objeto: 'cafe', mes: '2026-07', posicion: 'disena', equipo: ['kevin', 'luisa', 'manu'], pago: 180000, horas: 12, notas: { entendio: 1, sirve: 1, hablo: 1, cumplio: 0 }, vuelve: false },
  ],
}
// La segunda es la de la primera versión, en español: quien la tenga guardada la ve en inglés.
const FRASES = [T.perfil.frase, 'Terminé el técnico en diseño y nadie me contestaba. Prefiero mostrar lo que hago.']

/** Pone los textos de muestra actuales a un perfil guardado con una versión anterior. */
export function perfilActual(yo) {
  if (!yo) return yo
  return {
    ...yo,
    frase: yo.muestra && (!yo.frase || FRASES.includes(yo.frase)) ? T.perfil.frase : yo.frase,
    resueltos: yo.resueltos.map((r) => {
      if (T.resueltos[r.id]) return { ...r, ...PERFIL_MUESTRA.resueltos.find((x) => x.id === r.id), ...T.resueltos[r.id] }
      const reto = RETOS.find((x) => x.id === r.id)
      return reto ? { ...r, titulo: reto.titulo, antes: reto.resumen } : r
    }),
  }
}
export const mes = (m) => (/^\d{4}-\d\d$/.test(m) ? T.mes(new Date(+m.slice(0, 4), +m.slice(5) - 1, 1)) : m)

export const persona = (id, yo) => (id === 'yo' ? { ...yo, id: 'yo', resueltos: yo?.resueltos?.length ?? 0 } : GENTE.find((g) => g.id === id))
export const pesos = (n) => T.pesos(n)
export const porPersona = (r) => r.bolsa / r.posiciones.length
export const porHora = (r) => porPersona(r) / r.horas
