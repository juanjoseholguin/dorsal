import { useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import { createRoot } from 'react-dom/client'
import { COLORES, POSICIONES, mes, persona, pesos } from '../datos.js'
import { usar } from '../estado.jsx'
import { Boton, Camiseta, Cancha, Hoja, Icono, Marca, Muestra, Objeto } from '../piezas.jsx'
import { Rotulo, RotuloLleno, Trazos, componer } from '../rotulo.jsx'
import { T } from '../textos/index.js'

function reducirFoto(archivo) {
  return new Promise((ok, mal) => {
    const img = new Image()
    img.onload = () => {
      const k = Math.min(1, 900 / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = img.width * k
      c.height = img.height * k
      c.getContext('2d').drawImage(img, 0, 0, c.width, c.height)
      URL.revokeObjectURL(img.src)
      ok(c.toDataURL('image/jpeg', 0.85))
    }
    img.onerror = mal
    img.src = URL.createObjectURL(archivo)
  })
}

export default function Dorsal() {
  const { s, hacer, avisar } = usar()
  const { yo } = s
  const n = yo.resueltos.length
  const archivo = useRef(null)
  const [editar, setEditar] = useState(false)
  const jugadas = Object.fromEntries(Object.keys(POSICIONES).map((p) => [p, yo.resueltos.filter((r) => r.posicion === p).length]))
  const ganado = yo.resueltos.reduce((t, r) => t + r.pago, 0)
  const horas = yo.resueltos.reduce((t, r) => t + r.horas, 0)
  const patron = POSICIONES[yo.posiciones[0]].patron

  const foto = async (e) => {
    const a = e.target.files[0]
    e.target.value = ''
    if (!a) return
    try { hacer({ tipo: 'perfil', datos: { foto: await reducirFoto(a) } }) } catch { avisar(T.dorsal.eImagen) }
  }
  const tarjeta = async () => {
    const caja = document.createElement('div')
    const raiz = createRoot(caja)
    flushSync(() => raiz.render(<Tarjeta yo={yo} n={n} patron={patron} />))
    const svg = new XMLSerializer().serializeToString(caja.firstChild)
    raiz.unmount()
    const img = new Image()
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg)
    await img.decode()
    const c = document.createElement('canvas')
    c.width = 1080
    c.height = 1350
    c.getContext('2d').drawImage(img, 0, 0, 1080, 1350)
    const blob = await new Promise((ok) => c.toBlob(ok, 'image/png'))
    const f = new File([blob], `dorsal-${yo.nombre.split(' ')[0].toLowerCase()}.png`, { type: 'image/png' })
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [f] })) return navigator.share({ files: [f] }).catch(() => {})
    const a = document.createElement('a')
    a.href = URL.createObjectURL(blob)
    a.download = f.name
    a.click()
    setTimeout(() => URL.revokeObjectURL(a.href), 2000)
    avisar(T.dorsal.guardada)
  }

  return (
    <div className="dorsal">
      <header className={`dorsal-cabeza c-${COLORES[yo.color].piso}`}>
        <Cancha />
        <Camiseta className="dorsal-camiseta" nombre={yo.nombre} numero={n} color={yo.color} patron={patron} etiqueta={T.dorsal.etiqueta(yo.nombre, n)} />
        <div className="dorsal-foto">
          {yo.foto ? <img src={yo.foto} alt={T.comun.fotoDe(yo.nombre)} /> : <button type="button" onClick={() => archivo.current.click()}><Icono n="camara" t={36} /><b>{T.dorsal.ponFoto}</b><small>{T.dorsal.fotoNota}</small></button>}
          <input ref={archivo} type="file" accept="image/*" hidden onChange={foto} />
        </div>
      </header>

      <section className="dorsal-datos">
        <RotuloLleno lineas={yo.nombre.split(/\s+/).slice(0, 2)} alto={(w) => Math.min(92, w * 0.17)} />
        <p className="dorsal-frase">{yo.frase || T.dorsal.sinFrase}</p>
        <p>{yo.ciudad}, {T.paises[yo.pais] ?? yo.pais}. {T.dorsal.horas(yo.horas)}{yo.muestra && <> <Muestra>{T.dorsal.perfilMuestra}</Muestra></>}</p>
        <div className="acciones"><Boton onClick={tarjeta}><Icono n="bajar" />{T.dorsal.compartir}</Boton><Boton tono="linea" onClick={() => setEditar(true)}>{T.dorsal.editar}</Boton>{yo.foto && <Boton tono="linea" onClick={() => archivo.current.click()}>{T.dorsal.cambiarFoto}</Boton>}</div>
      </section>

      <section className="dorsal-resueltos">
        <h2>{n ? T.dorsal.resueltos(n) : T.dorsal.enCero}</h2>
        {n ? <ul>{yo.resueltos.map((r) => <Resuelto key={r.id} r={r} yo={yo} hacer={hacer} />)}</ul> : <div className="hueco-en"><p>{T.dorsal.enCeroTexto}</p><Boton href="#/">{T.dorsal.primero}</Boton></div>}
      </section>

      <aside className="dorsal-lado">
        <h2>{T.dorsal.jugado}</h2>
        <ul className="jugadas">{Object.entries(jugadas).map(([p, v]) => <li key={p} className={v ? '' : 'cero'}><Icono n={p} t={24} /><span>{POSICIONES[p].nombre}</span><Rotulo grosor={22}>{v}</Rotulo></li>)}</ul>
        {n > 0 && <p>{T.dorsal.total(horas, pesos(ganado))} <small>{T.dorsal.soloTu}</small></p>}
      </aside>

      <Hoja abierta={editar} titulo={T.dorsal.editarT} cerrar={() => setEditar(false)}><Editar yo={yo} guardar={(datos) => { hacer({ tipo: 'perfil', datos }); setEditar(false); avisar(T.dorsal.guardados) }} /></Hoja>
    </div>
  )
}

function Resuelto({ r, yo, hacer }) {
  const [texto, setTexto] = useState('')
  return (
    <li className="resuelto">
      <div className={`resuelto-objeto c-${r.color}`}><Objeto n={r.objeto} color={r.color} /></div>
      <div className="resuelto-texto">
        <Rotulo como="h3">{r.titulo}</Rotulo>
        <p className="resuelto-meta">{r.pyme}. {mes(r.mes)}. {r.muestra && <Muestra />}</p>
        <dl>
          <div><dt>{T.dorsal.antes}</dt><dd>{r.antes}</dd></div>
          <div><dt>{T.dorsal.ahora}</dt><dd>{r.despues}{r.enlace && <> <a href={r.enlace} target="_blank" rel="noreferrer">{T.dorsal.ver}</a></>}</dd></div>
          <div><dt>{T.dorsal.parte}</dt><dd>{r.parte || (
            <form className="parte" onSubmit={(e) => { e.preventDefault(); if (texto.trim()) hacer({ tipo: 'parte', id: r.id, texto: texto.trim() }) }}>
              <label className="oculto" htmlFor={`parte-${r.id}`}>{T.dorsal.queHiciste}</label>
              <input id={`parte-${r.id}`} value={texto} maxLength={200} placeholder={T.dorsal.escribeQue} onChange={(e) => setTexto(e.target.value)} /><Boton tono="tinta" type="submit">{T.dorsal.guardar}</Boton>
            </form>
          )}</dd></div>
        </dl>
        <figure className="nota-pyme">
          <blockquote>{r.comentario}</blockquote>
          <figcaption>{r.pyme}{r.vuelve && T.dorsal.otraVez}</figcaption>
          <ul>{Object.entries(T.criterios).map(([k, t]) => <li key={k}><span>{t}</span><span className="nivel" aria-hidden="true">{[0, 1, 2].map((i) => <i key={i} className={i <= r.notas[k] ? 'si' : ''} />)}</span><b>{T.niveles[r.notas[k]]}</b></li>)}</ul>
        </figure>
        <p className="con">{T.dorsal.con(POSICIONES[r.posicion].nombre, r.equipo.map((id) => persona(id, yo)?.nombre).filter(Boolean).join(', '))}</p>
      </div>
    </li>
  )
}

function Editar({ yo, guardar }) {
  const [d, setD] = useState({ nombre: yo.nombre, frase: yo.frase, ciudad: yo.ciudad, horas: yo.horas, color: yo.color })
  const p = (k) => (e) => setD({ ...d, [k]: e.target.value })
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (d.nombre.trim() && d.ciudad.trim()) guardar({ ...d, nombre: d.nombre.trim(), ciudad: d.ciudad.trim(), horas: +d.horas }) }}>
      <label className="campo">{T.dorsal.nombre}<input required maxLength={40} value={d.nombre} onChange={p('nombre')} /></label>
      <label className="campo">{T.dorsal.frase}<textarea rows={3} maxLength={120} value={d.frase} onChange={p('frase')} /></label>
      <label className="campo">{T.comun.ciudad}<input required maxLength={40} value={d.ciudad} onChange={p('ciudad')} /></label>
      <label className="campo">{T.comun.horasLibres} <b>{d.horas}</b><input type="range" min="4" max="24" step="2" value={d.horas} onChange={p('horas')} /></label>
      <fieldset className="colores"><legend>{T.dorsal.color}</legend>{Object.entries(COLORES).map(([k, c]) => <label key={k} style={{ '--c': c.fondo, '--t': c.tinta }}><input type="radio" name="color-e" checked={d.color === k} onChange={() => setD({ ...d, color: k })} /><span><Icono n="listo" t={20} /><b className="oculto">{c.nombre}</b></span></label>)}</fieldset>
      <Boton ancho type="submit">{T.dorsal.guardarC}</Boton>
    </form>
  )
}

/** Imagen de 1080 x 1350 para compartir. Todo es trazo, así que no depende de fuentes. */
function Tarjeta({ yo, n, patron }) {
  const c = COLORES[COLORES[yo.color].piso]
  const linea = (t, y, alto, ancho = 960) => { const x = componer(t, { alto, ancho }); return <g transform={`translate(60 ${y})`}><Trazos c={x} color={c.tinta} /></g> }
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
      <rect width="1080" height="1350" fill={c.fondo} />
      <path d="M30 30h1020v1290H30zM30 760h1020M310 760a230 230 0 0 1 460 0" fill="none" stroke={c.apoyo} strokeWidth="10" />
      <g transform="translate(255 60) scale(2.85)"><Camiseta nombre={yo.nombre} numero={n} color={yo.color} patron={patron} width={192} height={204} /></g>
      {linea(yo.nombre.split(/\s+/).slice(0, 2).join(' '), 830, 120)}
      {linea(T.dorsal.tarjeta(n), 1010, 62)}
      {yo.resueltos.slice(0, 2).map((r, i) => <g key={r.id}>{linea(r.titulo, 1136 + i * 76, 44, Math.min(760, r.titulo.length * 36))}</g>)}
      <g transform="translate(890 1136)"><Marca t={130} piso={c.tinta} cinta={c.fondo} punto={c.apoyo} /></g>
    </svg>
  )
}
