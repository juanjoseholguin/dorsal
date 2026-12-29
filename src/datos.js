// Todo lo de este archivo es de muestra: personas, pymes, retos y evaluaciones no existen.
// Las únicas cifras reales son las del salario mínimo, con su fuente.

export const MINIMO = { mes: 1750905, horasMes: 210, hora: 8338 } // Colombia, desde el 15 de julio de 2026
export const PISO = 12000 // Decisión de producto: lo mínimo que un reto paga por hora en Dorsal
export const MAX_HORAS = 24
export const REPARTO = [0.3, 0.3, 0.4]
export const ETAPAS = ['Diagnóstico', 'Propuesta', 'Entrega final']

export const POSICIONES = {
  explora: { nombre: 'Explora', hace: 'Entrevista, observa y entiende qué está pasando', patron: 'liso' },
  disena: { nombre: 'Diseña', hace: 'Dibuja la solución y la vuelve clara', patron: 'banda' },
  arma: { nombre: 'Arma', hace: 'Construye: páginas, hojas de cálculo, automatizaciones', patron: 'rayas' },
  comunica: { nombre: 'Comunica', hace: 'Escribe, presenta y habla con la pyme', patron: 'mitades' },
  cuentas: { nombre: 'Saca cuentas', hace: 'Mide, calcula costos y revisa que sirva', patron: 'franja' },
}

export const COLORES = {
  rojo: { fondo: '#D3241B', tinta: '#FFFFFF', apoyo: '#FF9DBF', franja: '#FF9DBF', piso: 'verde', nombre: 'Rojo' },
  azul: { fondo: '#2145D9', tinta: '#FFFFFF', apoyo: '#FF9DBF', franja: '#FFC91F', piso: 'rojo', nombre: 'Azul' },
  verde: { fondo: '#0A7550', tinta: '#FFFFFF', apoyo: '#FFC91F', franja: '#FFC91F', piso: 'rosa', nombre: 'Verde' },
  amarillo: { fondo: '#FFC91F', tinta: '#06302A', apoyo: '#D3241B', franja: '#FF9DBF', piso: 'rojo', nombre: 'Amarillo' },
  rosa: { fondo: '#FF9DBF', tinta: '#06302A', apoyo: '#D3241B', franja: '#FFC91F', piso: 'azul', nombre: 'Rosa' },
}

export const PAISES = ['Colombia', 'Ecuador', 'México', 'Perú', 'Chile', 'Argentina', 'Otro']

export const RETOS = [
  {
    id: 'pan', titulo: 'Pan que sobra', pyme: 'Panadería La Esquina de Nelly', ciudad: 'Cali', remoto: false, color: 'rojo', objeto: 'pan',
    resumen: 'Cada noche quedan bandejas llenas. Hay que lograr que ese pan se venda antes de cerrar.',
    problema: 'Horneamos tres veces al día y la última tanda casi nunca se acaba. No sabemos cuánto sobra ni a quién avisarle. Probamos con un cartel de descuento y nadie lo vio.',
    exito: 'Que la panadería sepa cuánto sobra cada día y tenga una forma fácil de avisarles a los vecinos.',
    posiciones: ['explora', 'cuentas', 'comunica'], horas: 16, semanas: 2, bolsa: 720000, cierra: 5,
    record: { retos: 2, atiempo: 2 },
  },
  {
    id: 'bici', titulo: '¿Ya está mi bici?', pyme: 'Taller Doble Piñón', ciudad: 'Palmira', remoto: true, color: 'amarillo', objeto: 'rueda',
    resumen: 'El teléfono suena todo el día con la misma pregunta. Hay que responderla sin contestar.',
    problema: 'Recibimos unas quince bicis por semana y anotamos todo en un cuaderno. La gente llama para saber si ya está lista y tenemos que parar de trabajar para buscar la hoja.',
    exito: 'Que cada cliente pueda ver en qué va su bici desde el celular.',
    posiciones: ['explora', 'disena', 'arma'], horas: 20, semanas: 3, bolsa: 960000, cierra: 8,
    record: { retos: 0, atiempo: 0 },
  },
  {
    id: 'cafe', titulo: 'Café en inglés', pyme: 'Tostadora Loma Alta', ciudad: 'Pitalito', remoto: true, color: 'azul', objeto: 'cafe',
    resumen: 'Llegó el primer pedido de afuera y la bolsa solo habla español.',
    problema: 'Un comprador nos pidió muestras con etiqueta en inglés. Tenemos la bolsa, el logo y las notas de cata, pero no sabemos qué información debe ir ni cómo contarla corto.',
    exito: 'Una etiqueta lista para imprimir y una página de una sola hoja para mandar al comprador.',
    posiciones: ['comunica', 'disena', 'explora'], horas: 14, semanas: 2, bolsa: 630000, cierra: 3,
    record: { retos: 1, atiempo: 1 },
  },
  {
    id: 'plantas', titulo: 'Precios al día', pyme: 'Vivero Tres Hojas', ciudad: 'Popayán', remoto: true, color: 'verde', objeto: 'planta',
    resumen: 'Son muchas matas y los precios cambian. La lista vive en la cabeza de una sola persona.',
    problema: 'Cuando la dueña no está, nadie sabe cuánto cuesta cada planta. Mandamos fotos por chat una por una y a veces damos dos precios distintos.',
    exito: 'Una lista que cualquiera en el vivero pueda actualizar y un catálogo para mandar por chat.',
    posiciones: ['arma', 'disena', 'cuentas', 'explora'], horas: 18, semanas: 3, bolsa: 1080000, cierra: 10,
    record: { retos: 3, atiempo: 3 },
  },
  {
    id: 'costura', titulo: 'Citas sin cuaderno', pyme: 'Arreglos Mireya', ciudad: 'Bogotá', remoto: false, color: 'rosa', objeto: 'hilo',
    resumen: 'Dos clientas a la misma hora, otra vez. La agenda necesita un arreglo.',
    problema: 'Tomo medidas y anoto las citas a mano. Se me cruzan, se me pierden las medidas y termino llamando a la gente para volver a medir.',
    exito: 'Una agenda que no permita cruces y un lugar para guardar las medidas.',
    posiciones: ['explora', 'arma', 'comunica'], horas: 15, semanas: 2, bolsa: 585000, cierra: 6,
    record: { retos: 0, atiempo: 0 },
  },
  {
    id: 'libros', titulo: 'Libros perdidos', pyme: 'Librería Segunda Vuelta', ciudad: 'Medellín', remoto: false, color: 'azul', objeto: 'libro',
    resumen: 'El libro está en el local, pero nadie lo encuentra. Hay que ponerle orden a miles de usados.',
    problema: 'Compramos lotes completos y los libros van a donde quepan. Perdemos ventas porque el cliente pregunta y no sabemos si lo tenemos.',
    exito: 'Un sistema de ubicación que funcione con lo que ya hay y una prueba en un estante.',
    posiciones: ['explora', 'cuentas', 'arma', 'comunica'], horas: 20, semanas: 4, bolsa: 1120000, cierra: 12,
    record: { retos: 1, atiempo: 1 },
  },
  {
    id: 'helado', titulo: 'Lunes de helado', pyme: 'Heladería Páramo', ciudad: 'Pasto', remoto: true, color: 'rojo', objeto: 'helado',
    resumen: 'El sábado hay fila y el lunes no entra nadie. Hay que darles una razón para venir.',
    problema: 'Vendemos casi todo entre viernes y domingo. Los lunes abrimos y no cubrimos ni la luz. No queremos regalar descuentos porque sí.',
    exito: 'Una idea probada durante dos lunes, con números de antes y después.',
    posiciones: ['cuentas', 'comunica', 'disena'], horas: 16, semanas: 3, bolsa: 672000, cierra: 9,
    record: { retos: 2, atiempo: 1 },
  },
]

const p = (id, nombre, ciudad, posiciones, resueltos, horas, color, frase) => ({ id, nombre, ciudad, posiciones, resueltos, horas, color, frase, muestra: true })
export const GENTE = [
  p('sara', 'Sara Mina', 'Cali', ['explora', 'comunica'], 2, 12, 'amarillo', 'Pregunto hasta entender'),
  p('dani', 'Daniel Ortiz', 'Palmira', ['arma', 'cuentas'], 0, 16, 'azul', 'Hago hojas de cálculo que la gente sí usa'),
  p('luisa', 'Luisa Cárdenas', 'Bogotá', ['disena'], 1, 10, 'rosa', 'Dibujo primero, abro el computador después'),
  p('kevin', 'Kevin Angulo', 'Buenaventura', ['comunica', 'explora'], 0, 20, 'verde', 'Me gusta hablar con clientes'),
  p('manu', 'Manuela Ríos', 'Medellín', ['cuentas', 'explora'], 3, 8, 'rojo', 'Si no se mide, no se sabe'),
  p('tomas', 'Tomás Yepes', 'Pereira', ['disena', 'arma'], 1, 14, 'amarillo', 'Diseño y programo páginas sencillas'),
  p('ana', 'Ana Guetio', 'Popayán', ['arma', 'disena'], 0, 18, 'rosa', 'Aprendí a programar por mi cuenta'),
  p('julian', 'Julián Paz', 'Pasto', ['cuentas', 'comunica'], 2, 12, 'azul', 'Atendí tienda cuatro años'),
]

export const CRITERIOS = {
  entendio: 'Entendió el problema',
  sirve: 'Lo que entregó sirve',
  hablo: 'Comunicó a tiempo',
  cumplio: 'Cumplió las fechas',
}
export const NIVELES = ['Faltó', 'Cumplió', 'Superó']

export const TAREAS = {
  explora: ['Hablar con la persona que atiende', 'Observar un día normal del negocio', 'Probar la solución con dos clientes'],
  disena: ['Hacer tres bocetos distintos', 'Pasar el elegido a limpio', 'Preparar los archivos finales'],
  arma: ['Revisar qué herramientas ya usan', 'Armar una primera versión', 'Dejarla funcionando y explicada'],
  comunica: ['Escribir el resumen del problema', 'Presentarle la propuesta a la pyme', 'Escribir la guía de uso'],
  cuentas: ['Anotar los números de hoy', 'Calcular qué cambia con la propuesta', 'Comparar antes y después'],
}

const res = (o) => ({ muestra: true, ...o })
export const PERFIL_MUESTRA = {
  nombre: 'Valentina Rojas', ciudad: 'Cali', pais: 'Colombia', posiciones: ['disena', 'explora'], horas: 14, color: 'rojo', foto: null, muestra: true,
  frase: 'Terminé el técnico en diseño y nadie me contestaba. Prefiero mostrar lo que hago.',
  resueltos: [
    res({ id: 'm3', titulo: 'Menú de una hoja', pyme: 'Fonda El Trapiche', color: 'verde', objeto: 'planta', mes: 'Noviembre de 2026', posicion: 'disena', equipo: ['sara', 'julian'],
      antes: 'Un menú de seis páginas que nadie terminaba de leer.', despues: 'Un menú de una hoja, ordenado por antojo, que ya está en las mesas.',
      parte: 'Dibujé la hoja, probé dos tamaños de letra con clientes y dejé el archivo para que lo editen solos.', pago: 260000, horas: 16,
      notas: { entendio: 2, sirve: 2, hablo: 1, cumplio: 1 }, comentario: 'Nos escucharon antes de proponer. El menú lo seguimos usando.', vuelve: true }),
    res({ id: 'm2', titulo: 'Turnos claros', pyme: 'Barbería Nueve', color: 'amarillo', objeto: 'hilo', mes: 'Septiembre de 2026', posicion: 'explora', equipo: ['dani', 'manu'],
      antes: 'Los clientes llegaban y no sabían cuánto iban a esperar.', despues: 'Un tablero en la entrada con la hora estimada de cada turno.',
      parte: 'Pasé dos sábados anotando tiempos reales y hablé con doce clientes en la fila.', pago: 225000, horas: 15,
      notas: { entendio: 2, sirve: 1, hablo: 2, cumplio: 1 }, comentario: 'Se tomaron el trabajo de venir en sábado.', vuelve: true }),
    res({ id: 'm1', titulo: 'Etiqueta que se lee', pyme: 'Miel Guadual', color: 'azul', objeto: 'cafe', mes: 'Julio de 2026', posicion: 'disena', equipo: ['kevin', 'luisa', 'manu'],
      antes: 'Una etiqueta con letra tan pequeña que la gente preguntaba qué era.', despues: 'Una etiqueta nueva, con el uso y el origen en grande.',
      parte: 'Hice la versión final de la etiqueta y la prueba de impresión.', pago: 180000, horas: 12,
      notas: { entendio: 1, sirve: 1, hablo: 1, cumplio: 0 }, comentario: 'Se pasaron dos días, pero avisaron.', vuelve: false }),
  ],
}

export const persona = (id, yo) => (id === 'yo' ? { ...yo, id: 'yo', resueltos: yo?.resueltos?.length ?? 0 } : GENTE.find((g) => g.id === id))
export const pesos = (n) => '$' + Math.round(n).toLocaleString('es-CO')
export const porPersona = (r) => r.bolsa / r.posiciones.length
export const porHora = (r) => porPersona(r) / r.horas
export const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`
