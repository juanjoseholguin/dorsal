# Dorsal: diseño

App de primer empleo. Equipos de 3 o 4 jóvenes resuelven retos pagados de pymes. **Tu número es lo que has resuelto**: todos empiezan con el 0 en la camiseta y sube con cada reto aprobado.

## Rutas comparadas

| Ruta | Idea | Decisión |
|---|---|---|
| Parqués | Fichas y tablero de cuatro colores, un puesto por jugador | Se parece demasiado a Carrera a la Locura, que ya es un juego de mesa |
| Aviso de barrio | Rótulos pintados a mano de las pymes | Habla del negocio, no del joven |
| **Polideportivo** | Piso de cancha pintada, líneas, posiciones y camisetas | **Elegida**: equipo, posición y número explican la app sin texto |

## Paleta

| Nombre | Hex | Uso |
|---|---|---|
| Rosa prensa | `#FFE4EC` | Fondo de lectura, como los diarios deportivos |
| Verde botella | `#06302A` | Texto, fondo de noche |
| Rojo piso | `#D3241B` | Acción principal, zonas |
| Rosa chicle | `#FF9DBF` | Zonas |
| Amarillo línea | `#FFC91F` | Zonas, avisos |
| Azul tablero | `#2145D9` | Zonas, foco |
| Verde cancha | `#0A7550` | Zonas, aprobado |

De noche el piso pasa a verde botella y el texto a rosa. Nunca negro.

## Tipografía

- **Rótulo Dorsal**, dibujada para la app en `src/rotulo.jsx`: letras de trazo constante, como cinta de cancha. El ancho se estira y el trazo se mantiene (solo adelgaza en palabras muy largas), así cualquier nombre llena la camiseta y cualquier título llena la pantalla.
- **Fira Sans** 400 y 600 para leer.

## Logo

Una D que es el área de la cancha, con un jugador adentro (el punto). La forma de D queda solo en el logo: los botones son rectos, con una línea pintada por dentro como la de una cancha, para no parecerse a los de Dispensa. Los puestos vacíos son camisetas punteadas.

## Layout

Franjas de color a todo el ancho separadas por línea de cancha. Sin tarjetas flotantes, sin sombras, sin píldoras. Las esquinas son rectas.

## Movimiento

100 a 300 ms, solo `transform` y `opacity`. Dos momentos propios: el título que se estira bajo el dedo y el número que cambia al cerrar un reto. Todo se apaga con `prefers-reduced-motion`.

## Referencias (antiwebslop.com)

- Jamm: franjas enormes de color que se abren, una idea por sección.
- Dessn: bloques de color plano apilados.
- Nike After Dark Tour y Balmoral Running (categoría Deporte): el número y la camiseta como protagonistas.
