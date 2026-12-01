/* =========================================================
   ZURIPANTIS — script.js
   Un solo archivo para toda la interactividad del sitio.
   Lo usan las tres páginas (index, productos y carrito):
   cada parte se ejecuta solo si su HTML existe en la página.

   1. Carga de productos con fetch (API REST)
   2. Filtros por colección
   3. Carrito de compras (localStorage, cantidades, total)
   4. Compra simulada
   5. Validación y envío del formulario (Formspree)
   6. Menú mobile y mensajes al usuario
========================================================= */

// ---------- CONFIGURACIÓN ----------

// API REST: my-json-server publica el db.json de este repo de GitHub como API.
// Endpoint: GET https://my-json-server.typicode.com/<usuario>/<repo>/productos
const API_URL = "https://my-json-server.typicode.com/fede6148/Entrega-Final-Front-End-26237-Fedrico-Melgarejo/productos";

// Respaldo: el mismo db.json servido junto a la página (por si la API no responde).
const API_RESPALDO = "db.json";

const CLAVE_CARRITO = "zuripantis-carrito";

const NOMBRES_CATEGORIA = {
    adulta: "Mujer adulta",
    plus: "Plus size",
    juvenil: "Juvenil",
    infantil: "Infantil"
};

// Formato de precios en pesos argentinos: $ 7.900
const formatoPrecio = new Intl.NumberFormat("es-AR", {
    style: "currency",
    currency: "ARS",
    maximumFractionDigits: 0
});


// ---------- ESTADO ----------
let productos = [];          // lo que devuelve la API
let carrito = cargarCarrito(); // lo que el usuario fue agregando
let filtroActual = "todos";


// ---------- ELEMENTOS DEL DOM ----------
// Productos: en index muestra los destacados, en productos.html el catálogo completo
const listaProductos = document.getElementById("productos-lista");
const estadoProductos = document.getElementById("estado-productos");
const botonesFiltro = document.querySelectorAll(".filtro");

// Carrito: panel lateral (index y productos) o página propia (carrito.html)
const dialogCarrito = document.getElementById("carrito");
const botonAbrirCarrito = document.getElementById("carrito-abrir");
const botonCerrarCarrito = document.getElementById("carrito-cerrar");
const contador = document.getElementById("carrito-contador");
const listaCarrito = document.getElementById("carrito-lista");
const textoVacio = document.getElementById("carrito-vacio");
const totalCarrito = document.getElementById("carrito-total");
const botonComprar = document.getElementById("carrito-comprar");
const botonVaciar = document.getElementById("carrito-vaciar");
const tituloCarrito = document.getElementById("carrito-titulo");
const unidadesCarrito = document.getElementById("carrito-unidades"); // solo en carrito.html

const modalCompra = document.getElementById("modal-compra");
const modalDetalle = document.getElementById("modal-detalle");
const botonCerrarModal = document.getElementById("modal-cerrar");

const toast = document.getElementById("toast");

const menuToggle = document.getElementById("menu-toggle");
const navLista = document.getElementById("nav-lista");

const formulario = document.getElementById("form-contacto");
const formEstado = document.getElementById("form-estado");
const formBoton = document.getElementById("form-enviar");


/* =========================================================
   1. PRODUCTOS (FETCH)
========================================================= */

// Hace un fetch con límite de tiempo, para no quedar esperando para siempre.
async function pedirJSON(url, milisegundos = 6000) {
    const controlador = new AbortController();
    const temporizador = setTimeout(() => controlador.abort(), milisegundos);

    try {
        const respuesta = await fetch(url, { signal: controlador.signal });
        if (!respuesta.ok) {
            throw new Error(`Error HTTP ${respuesta.status}`);
        }
        return await respuesta.json();
    } finally {
        clearTimeout(temporizador);
    }
}

async function cargarProductos() {
    estadoProductos.textContent = "Cargando productos…";

    try {
        productos = await pedirJSON(API_URL);
        console.info("Productos cargados desde la API REST:", API_URL);
    } catch (errorApi) {
        console.warn("La API no respondió, uso el respaldo local.", errorApi);
        try {
            const datos = await pedirJSON(API_RESPALDO);
            productos = datos.productos;
        } catch (errorRespaldo) {
            console.error("No se pudieron cargar los productos.", errorRespaldo);
            estadoProductos.textContent = "¡Ups! No pudimos cargar los productos. Probá recargar la página.";
            return;
        }
    }

    estadoProductos.textContent = "";
    mostrarProductos();
}

// Elige qué productos mostrar según la página y el filtro activo
function productosVisibles() {
    // En el inicio (data-vista="destacados") solo van los marcados como destacados
    if (listaProductos.dataset.vista === "destacados") {
        return productos.filter((producto) => producto.destacado);
    }
    if (filtroActual === "todos") {
        return productos;
    }
    return productos.filter((producto) => producto.categoria === filtroActual);
}

// Crea una card por producto y la agrega a la lista
function mostrarProductos() {
    const visibles = productosVisibles();

    listaProductos.innerHTML = "";

    if (visibles.length === 0) {
        estadoProductos.textContent = "No hay productos en esta colección por ahora.";
        return;
    }

    estadoProductos.textContent = "";

    visibles.forEach((producto) => {
        const card = document.createElement("article");
        card.className = "producto-card";

        card.innerHTML = `
            <div class="producto-imagen">
                <img src="${producto.imagen}" alt="${producto.alt}" width="600" height="600" loading="lazy">
                <span class="producto-categoria">${NOMBRES_CATEGORIA[producto.categoria]}</span>
            </div>
            <div class="producto-info">
                <h3>${producto.nombre}</h3>
                <p class="producto-descripcion">${producto.descripcion}</p>
                <p class="precio">${formatoPrecio.format(producto.precio)}</p>
                <button type="button" class="boton-agregar" data-id="${producto.id}">
                    AGREGAR AL CARRITO <span class="sr-only">${producto.nombre}</span>
                </button>
            </div>
        `;

        listaProductos.appendChild(card);
    });
}

// Un solo listener para todos los botones "Agregar" (delegación de eventos)
if (listaProductos) {
    listaProductos.addEventListener("click", (evento) => {
        const boton = evento.target.closest(".boton-agregar");
        if (!boton) return;

        agregarAlCarrito(Number(boton.dataset.id));
    });
}


/* =========================================================
   2. FILTROS POR COLECCIÓN
========================================================= */

// Solo existen en productos.html
function aplicarFiltro(filtro) {
    filtroActual = filtro;

    botonesFiltro.forEach((boton) => {
        const activo = boton.dataset.filtro === filtro;
        boton.classList.toggle("activo", activo);
        boton.setAttribute("aria-pressed", activo);
    });

    // Guarda el filtro en la URL (productos.html?categoria=plus) para poder compartirla
    const url = new URL(window.location);
    if (filtro === "todos") {
        url.searchParams.delete("categoria");
    } else {
        url.searchParams.set("categoria", filtro);
    }
    history.replaceState(null, "", url);

    if (productos.length > 0) mostrarProductos();
}

botonesFiltro.forEach((boton) => {
    boton.addEventListener("click", () => aplicarFiltro(boton.dataset.filtro));
});

// Las tarjetas de "Elegí tu colección" del inicio llevan a productos.html?categoria=...
function leerFiltroDeLaURL() {
    const categoria = new URLSearchParams(window.location.search).get("categoria");
    if (categoria && NOMBRES_CATEGORIA[categoria]) {
        aplicarFiltro(categoria);
    }
}


/* =========================================================
   3. CARRITO
========================================================= */

function cargarCarrito() {
    try {
        return JSON.parse(localStorage.getItem(CLAVE_CARRITO)) || [];
    } catch {
        return [];
    }
}

function guardarCarrito() {
    localStorage.setItem(CLAVE_CARRITO, JSON.stringify(carrito));
}

function agregarAlCarrito(id) {
    const producto = productos.find((p) => p.id === id);
    if (!producto) return;

    const existente = carrito.find((item) => item.id === id);

    if (existente) {
        existente.cantidad++;
    } else {
        carrito.push({
            id: producto.id,
            nombre: producto.nombre,
            precio: producto.precio,
            imagen: producto.imagen,
            cantidad: 1
        });
    }

    actualizarCarrito();
    mostrarMensaje(`¡Sumaste ${producto.nombre} al carrito!`);

    // Pequeña animación del contador
    contador.classList.remove("pop");
    void contador.offsetWidth; // reinicia la animación
    contador.classList.add("pop");
}

function cambiarCantidad(id, nuevaCantidad) {
    const item = carrito.find((i) => i.id === id);
    if (!item) return;

    if (nuevaCantidad < 1) {
        eliminarDelCarrito(id);
        return;
    }

    item.cantidad = Math.min(nuevaCantidad, 99);
    actualizarCarrito();
}

function eliminarDelCarrito(id) {
    const item = carrito.find((i) => i.id === id);
    carrito = carrito.filter((i) => i.id !== id);
    actualizarCarrito();

    if (item) {
        mostrarMensaje(`Quitaste ${item.nombre} del carrito`);
    }
    devolverFocoAlCarrito();
}

// Si se borró el botón que tenía el foco, lo devolvemos al carrito
function devolverFocoAlCarrito() {
    if (dialogCarrito && dialogCarrito.open) {
        botonCerrarCarrito.focus();
    } else if (tituloCarrito) {
        tituloCarrito.focus();
    }
}

function vaciarCarrito() {
    carrito = [];
    actualizarCarrito();
}

function cantidadTotal() {
    return carrito.reduce((suma, item) => suma + item.cantidad, 0);
}

function importeTotal() {
    return carrito.reduce((suma, item) => suma + item.precio * item.cantidad, 0);
}

// Guarda y vuelve a dibujar todo lo que depende del carrito
function actualizarCarrito() {
    guardarCarrito();

    contador.textContent = cantidadTotal();
    totalCarrito.textContent = formatoPrecio.format(importeTotal());

    if (unidadesCarrito) {
        const unidades = cantidadTotal();
        unidadesCarrito.textContent = `${unidades} ${unidades === 1 ? "producto" : "productos"}`;
    }

    const vacio = carrito.length === 0;
    textoVacio.hidden = !vacio;
    botonComprar.disabled = vacio;
    botonVaciar.hidden = vacio;

    listaCarrito.innerHTML = "";

    carrito.forEach((item) => {
        const li = document.createElement("li");
        li.className = "item-carrito";
        li.dataset.id = item.id;

        li.innerHTML = `
            <img src="${item.imagen}" alt="">
            <div>
                <p class="item-nombre">${item.nombre}</p>
                <p class="item-precio">${formatoPrecio.format(item.precio)} c/u</p>
                <div class="cantidad">
                    <button type="button" data-accion="restar" aria-label="Restar una unidad de ${item.nombre}">−</button>
                    <input type="number" min="1" max="99" value="${item.cantidad}"
                        aria-label="Cantidad de ${item.nombre}">
                    <button type="button" data-accion="sumar" aria-label="Sumar una unidad de ${item.nombre}">+</button>
                </div>
                <p class="item-subtotal">Subtotal: ${formatoPrecio.format(item.precio * item.cantidad)}</p>
            </div>
            <button type="button" class="item-eliminar" data-accion="eliminar" aria-label="Eliminar ${item.nombre} del carrito">✕</button>
        `;

        listaCarrito.appendChild(li);
    });
}

// Botones +, − y eliminar dentro del carrito
listaCarrito.addEventListener("click", (evento) => {
    const boton = evento.target.closest("button[data-accion]");
    if (!boton) return;

    const id = Number(boton.closest(".item-carrito").dataset.id);
    const item = carrito.find((i) => i.id === id);
    const accion = boton.dataset.accion;

    if (accion === "sumar") {
        cambiarCantidad(id, item.cantidad + 1);
        enfocarControl(id, "sumar");
    } else if (accion === "restar") {
        cambiarCantidad(id, item.cantidad - 1);
        enfocarControl(id, "restar");
    } else if (accion === "eliminar") {
        eliminarDelCarrito(id);
    }
});

// Edición manual de la cantidad escribiendo en el input
listaCarrito.addEventListener("change", (evento) => {
    if (!evento.target.matches("input[type='number']")) return;

    const id = Number(evento.target.closest(".item-carrito").dataset.id);
    const valor = parseInt(evento.target.value, 10);

    cambiarCantidad(id, Number.isNaN(valor) ? 1 : valor);
});

// Al redibujar el carrito se pierde el foco: lo devolvemos al mismo botón
function enfocarControl(id, accion) {
    const boton = listaCarrito.querySelector(`[data-id="${id}"] [data-accion="${accion}"]`);
    if (boton) boton.focus();
}

// Abrir y cerrar el panel lateral (no existe en carrito.html)
if (dialogCarrito) {
    botonAbrirCarrito.addEventListener("click", () => dialogCarrito.showModal());
    botonCerrarCarrito.addEventListener("click", () => dialogCarrito.close());

    // Click afuera del panel (en el fondo oscuro) lo cierra
    dialogCarrito.addEventListener("click", (evento) => {
        if (evento.target === dialogCarrito) dialogCarrito.close();
    });
}

botonVaciar.addEventListener("click", () => {
    vaciarCarrito();
    mostrarMensaje("Carrito vacío");
    devolverFocoAlCarrito();
});


/* =========================================================
   4. COMPRA SIMULADA
========================================================= */

botonComprar.addEventListener("click", () => {
    if (carrito.length === 0) {
        mostrarMensaje("Tu carrito está vacío");
        return;
    }

    const unidades = cantidadTotal();
    const total = formatoPrecio.format(importeTotal());

    modalDetalle.textContent =
        `Compraste ${unidades} ${unidades === 1 ? "producto" : "productos"} por ${total}. ` +
        "Te vamos a contactar para coordinar la entrega. (Compra simulada)";

    vaciarCarrito();
    if (dialogCarrito) dialogCarrito.close();
    modalCompra.showModal();
});

botonCerrarModal.addEventListener("click", () => modalCompra.close());


/* =========================================================
   5. FORMULARIO DE CONTACTO
========================================================= */

const REGEX_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

// Devuelve el mensaje de error de un campo, o "" si está bien
function validarCampo(campo) {
    const valor = campo.value.trim();

    if (valor === "") {
        return "Este campo es obligatorio.";
    }
    if (campo.id === "nombre" && valor.length < 2) {
        return "El nombre tiene que tener al menos 2 letras.";
    }
    if (campo.id === "email" && !REGEX_EMAIL.test(valor)) {
        return "Ingresá un correo válido, por ejemplo: nombre@email.com";
    }
    if (campo.id === "mensaje" && valor.length < 10) {
        return "Contanos un poco más (mínimo 10 caracteres).";
    }
    return "";
}

function mostrarErrorCampo(campo) {
    const error = validarCampo(campo);
    const contenedorError = document.getElementById(`error-${campo.id}`);

    contenedorError.textContent = error;
    campo.classList.toggle("invalido", error !== "");
    campo.setAttribute("aria-invalid", error !== "");

    return error === "";
}

// Solo en index.html, que es donde está el formulario
if (formulario) {
    const campos = formulario.querySelectorAll("input, textarea");

    // Valida al salir de cada campo, y re-valida mientras corrige
    campos.forEach((campo) => {
        campo.addEventListener("blur", () => mostrarErrorCampo(campo));
        campo.addEventListener("input", () => {
            if (campo.classList.contains("invalido")) mostrarErrorCampo(campo);
        });
    });

    formulario.addEventListener("submit", async (evento) => {
        evento.preventDefault();

        // Validamos todos y enfocamos el primero con error
        const camposInvalidos = [...campos].filter((campo) => !mostrarErrorCampo(campo));

        if (camposInvalidos.length > 0) {
            camposInvalidos[0].focus();
            formEstado.textContent = "Revisá los campos marcados.";
            formEstado.className = "form-estado mal";
            return;
        }

        // Enviamos a Formspree con fetch para quedarnos en la página
        formBoton.disabled = true;
        formEstado.textContent = "Enviando…";
        formEstado.className = "form-estado";

        try {
            const respuesta = await fetch(formulario.action, {
                method: "POST",
                body: new FormData(formulario),
                headers: { Accept: "application/json" }
            });

            if (!respuesta.ok) throw new Error(`Error HTTP ${respuesta.status}`);

            formulario.reset();
            formEstado.textContent = "¡Mensaje enviado! Te respondemos pronto.";
            formEstado.className = "form-estado ok";
            mostrarMensaje("¡Mensaje enviado!");
        } catch (error) {
            console.error("Error al enviar el formulario:", error);
            formEstado.textContent = "No pudimos enviar el mensaje. Probá de nuevo en unos minutos.";
            formEstado.className = "form-estado mal";
        } finally {
            formBoton.disabled = false;
        }
    });
}


/* =========================================================
   6. MENÚ MOBILE Y MENSAJES
========================================================= */

function cerrarMenu() {
    navLista.classList.remove("abierta");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menú");
}

menuToggle.addEventListener("click", () => {
    const abierto = navLista.classList.toggle("abierta");
    menuToggle.setAttribute("aria-expanded", abierto);
    menuToggle.setAttribute("aria-label", abierto ? "Cerrar menú" : "Abrir menú");
});

// Al elegir una sección, el menú se cierra
navLista.addEventListener("click", (evento) => {
    if (evento.target.closest("a")) cerrarMenu();
});

// Escape cierra el menú (los <dialog> ya se cierran solos con Escape)
document.addEventListener("keydown", (evento) => {
    if (evento.key === "Escape" && navLista.classList.contains("abierta")) {
        cerrarMenu();
        menuToggle.focus();
    }
});

let temporizadorToast;

function mostrarMensaje(texto) {
    toast.textContent = texto;

    // Como "popover", el mensaje se ve incluso por encima del carrito abierto
    if (toast.showPopover) {
        if (toast.matches(":popover-open")) toast.hidePopover();
        toast.showPopover();
    }
    toast.classList.add("visible");

    clearTimeout(temporizadorToast);
    temporizadorToast = setTimeout(() => {
        toast.classList.remove("visible");
        if (toast.hidePopover && toast.matches(":popover-open")) toast.hidePopover();
    }, 2500);
}


/* =========================================================
   INICIO
========================================================= */
actualizarCarrito();  // muestra lo guardado en localStorage (en todas las páginas)

if (listaProductos) {
    leerFiltroDeLaURL(); // productos.html?categoria=...
    cargarProductos();   // trae los productos de la API
}
