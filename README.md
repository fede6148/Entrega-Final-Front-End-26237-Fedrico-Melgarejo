# ZURIPANTIS 🩷 — Entrega final Front-End (Talento Tech)

Tienda online de ropa interior femenina con estética **pop-art / cómic**.
El sitio tiene tres páginas (inicio, productos y carrito) y permite ver productos traídos desde una API REST, filtrarlos por colección, sumarlos a un carrito que se guarda en el navegador, editar cantidades, ver el total y simular la compra. También tiene un formulario de contacto que envía los mensajes con Formspree.

**Sitio publicado:** https://fede6148.github.io/Entrega-Final-Front-End-26237-Fedrico-Melgarejo/

Autor: Federico Melgarejo · Curso Front-End 26237

---

## De la pre-entrega a la entrega final

### Lo planeado en la pre-entrega

- Repo de la pre-entrega: https://github.com/fede6148/fede6148-Pre-Entrega-Front-End-26237-Federico-Melgarejo
- GitHub Pages de la pre-entrega: https://fede6148.github.io/fede6148-Pre-Entrega-Front-End-26237-Federico-Melgarejo/

En la pre-entrega quedó escrito el plan:

> La idea de esta primera fase del proyecto es armar la base de la estructura de carpetas y archivos.
> En próximas fases se desarrollarán páginas individuales para cada sección,
> también se mejorará lo visual y funcional del proyecto con la inclusión de JavaScript.

Para eso se habían dejado creados (vacíos) `productos.html`, `carrito.html` y una carpeta `js/pages/` con un archivo por página (`app.js`, `productos.js`, `carrito.js`).

### Lo que se hizo en la entrega final

| Plan de la pre-entrega | Entrega final |
|---|---|
| Páginas individuales para cada sección | ✅ `index.html` (inicio con destacados, reseñas, nosotras y contacto), `productos.html` (catálogo completo) y `carrito.html` (detalle del carrito) |
| Mejorar lo visual | ✅ Imágenes optimizadas a `.webp` (de ~2 MB a ~30 KB), ilustraciones pop-art, tarjetas inclinadas estilo viñeta, menú hamburguesa, panel lateral del carrito |
| Incluir JavaScript | ✅ Productos por API REST con `fetch`, filtros, carrito persistente, validación y envío del formulario |
| Un archivo JS por página (`js/pages/`) | 🔄 **Cambió:** la consigna final pide un único `script.js` para toda la interactividad. Se reemplazó por `js/script.js`, compartido por las tres páginas: cada bloque se ejecuta solo si su HTML existe en la página actual |
| Carpeta `CSS/` en mayúsculas e imágenes con espacios en el nombre | 🔄 **Cambió:** se pasó a `css/` y a nombres sin espacios, para evitar errores de rutas en GitHub Pages (que distingue mayúsculas de minúsculas) |

---

## Tecnologías

- HTML5 semántico (`header`, `nav`, `main`, `section`, `article`, `footer`, `dialog`)
- CSS3: Flexbox, Grid, Media Queries, variables, degradados y tramas de puntos con `background`
- Google Fonts: **Bangers** (títulos) y **Poppins** (texto)
- JavaScript (sin librerías): `fetch`, `async/await`, manipulación del DOM, `localStorage`
- [Formspree](https://formspree.io) para el formulario de contacto
- [My JSON Server](https://my-json-server.typicode.com) para servir `db.json` como API REST
- GitHub Pages para el hosting

## Cómo cumple cada consigna

| Consigna | Dónde está |
|---|---|
| Estructura semántica | Las tres páginas usan header, nav, main con sections, footer |
| Formulario con Formspree | Sección **Contacto** (`#form-contacto`) |
| `styles.css` externo + Google Fonts + background | `css/styles.css` (hero con degradado + trama, productos con rayas, contacto con puntos) |
| Productos con **Flexbox** | `.productos-lista` (`display: flex; flex-wrap: wrap`): destacados en el inicio, catálogo completo en `productos.html` |
| Reseñas con **Grid** | `.resenas-grid` (3 columnas, la reseña destacada ocupa 2 filas) |
| Contacto responsivo con **Media Queries** | Pasa de 2 columnas a 1 en ≤ 900px y ajusta tamaños en ≤ 600px |
| Multimedia | Imágenes optimizadas (`.webp` y `.svg`) + `iframe` de Google Maps con la zona de entregas |
| Navegación | Lista `ul` con enlaces internos (`#inicio`, `#resenas`, `#nosotras`, `#contacto`) y a las páginas `productos.html` y `carrito.html`; marca la página actual y tiene menú hamburguesa en mobile |
| `script.js` enlazado | `js/script.js` con `defer` |
| Validación de formulario | Campos obligatorios, largo mínimo y formato de correo, con mensajes debajo de cada campo |
| Fetch a API REST | `GET /productos` en My JSON Server; si no responde, usa `db.json` local como respaldo |
| Filtros | En `productos.html`, por colección; el filtro queda en la URL (`productos.html?categoria=plus`) y las tarjetas de colecciones del inicio llevan directo ahí |
| Cards de productos | Imagen, título, descripción, precio y botón "Agregar al carrito" |
| Carrito + `localStorage` | Se guarda en la clave `zuripantis-carrito`; sobrevive a recargar, cerrar la página y pasar de una página a otra. Se ve en el panel lateral (inicio y productos) y en `carrito.html` |
| Contador dinámico | Burbuja rosa sobre el botón del carrito, se actualiza en tiempo real |
| Edición del carrito | Botones − / +, input de cantidad editable y botón para eliminar |
| Total dinámico | Subtotal por producto y total general que se recalculan en cada cambio |
| Compra simulada | "Finalizar compra" muestra la confirmación y vacía el carrito |
| Accesibilidad | `alt` en todas las imágenes, enlace "Saltar al contenido", foco visible, `aria-*`, carrito y modal con `<dialog>` (se cierran con Escape) |
| SEO | `title`, `description`, `keywords`, `author`, `robots`, Open Graph, `lang="es"` |

## Estructura

```text
├── index.html              # inicio: hero, colecciones, destacados, reseñas, nosotras, contacto
├── productos.html          # catálogo completo con filtros
├── carrito.html            # detalle del carrito, resumen y compra simulada
├── db.json                 # datos de productos (fuente de la API REST)
├── css/
│   └── styles.css
├── js/
│   └── script.js           # único archivo JS, compartido por las tres páginas
└── assets/
    └── img/
        ├── favicon.svg
        ├── cartelera/      # hero, afiche y imagen para redes (og-image)
        └── productos/      # fotos .webp e ilustraciones pop-art .svg
```

## La API de productos

`db.json` vive en este repositorio y My JSON Server lo expone como API REST:

```
GET https://my-json-server.typicode.com/fede6148/Entrega-Final-Front-End-26237-Fedrico-Melgarejo/productos
```

Cada producto tiene `id`, `nombre`, `descripcion`, `precio`, `categoria`, `imagen`, `alt` y, en algunos, `destacado` (los que se muestran en el inicio).
Como My JSON Server es un servicio gratuito en beta, el script tiene un **respaldo**: si la API no responde en 6 segundos, lee el mismo `db.json` directamente desde GitHub Pages.

## Correr en local

Por usar `fetch`, la página necesita un servidor (abrir el archivo con doble clic no alcanza):

```bash
# opción 1: extensión Live Server de VS Code
# opción 2: con Python
python -m http.server 8000
# y abrir http://localhost:8000
```

## Notas

- Las reseñas son de ejemplo, ya que es un proyecto educativo.
- Las ilustraciones pop-art de productos fueron generadas como SVG para este proyecto; las fotos son de la colección de ZURIPANTIS.
