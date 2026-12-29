// Idioma de la interfaz: inglés, o español si el navegador está en español. La elección se guarda.
// T es un enlace vivo: al cambiar de idioma, la app se vuelve a dibujar sin perder lo escrito.
import en from './en.js'
import es from './es.js'

export const IDIOMAS = { en, es }
export let T = en
export const idiomaDelNavegador = () => (/^es\b/i.test(navigator.language || '') ? 'es' : 'en')
export function fijarIdioma(i) {
  T = IDIOMAS[i] ?? en
  document.documentElement.lang = T.codigo
}
