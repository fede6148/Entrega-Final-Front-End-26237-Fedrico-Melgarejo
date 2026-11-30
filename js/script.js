/* =========================================================
   ZURIPANTIS — script.js
   Maneja toda la interactividad de la página:
   1. Carga de productos con fetch (API REST)
   2. Filtros por colección
   6. Menú mobile y mensajes al usuario
========================================================= */

// ---------- CONFIGURACIÓN ----------

// API REST: my-json-server publica el db.json de este repo de GitHub como API.
// Endpoint: GET https://my-json-server.typicode.com/<usuario>/<repo>/productos
const API_URL = "https://my-json-server.typicode.com/fede6148/Entrega-Final-Front-End-26237-Fedrico-Melgarejo/productos";

// Respaldo: el mismo db.json servido junto a la página (por si la API no responde).
const API_RESPALDO = "db.json";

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
let filtroActual = "todos";


// ---------- ELEMENTOS DEL DOM ----------
const listaProductos = document.getElementById("productos-lista");
const estadoProductos = document.getElementById("estado-productos");
const botonesFiltro = document.querySelectorAll(".filtro");
const linksCategoria = document.querySelectorAll(".categoria a[data-filtro]");


const toast = document.getElementById("toast");

const menuToggle = document.getElementById("menu-toggle");
const navLista = document.getElementById("nav-lista");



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

// Crea una card por producto y la agrega a la lista
function mostrarProductos() {
    const visibles = filtroActual === "todos"
        ? productos
        : productos.filter((producto) => producto.categoria === filtroActual);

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



/* =========================================================
   2. FILTROS POR COLECCIÓN
========================================================= */

function aplicarFiltro(filtro) {
    filtroActual = filtro;

    botonesFiltro.forEach((boton) => {
        const activo = boton.dataset.filtro === filtro;
        boton.classList.toggle("activo", activo);
        boton.setAttribute("aria-pressed", activo);
    });

    mostrarProductos();
}

botonesFiltro.forEach((boton) => {
    boton.addEventListener("click", () => aplicarFiltro(boton.dataset.filtro));
});

// Las cards de "Elegí tu colección" llevan a Productos ya filtrado
linksCategoria.forEach((link) => {
    link.addEventListener("click", () => aplicarFiltro(link.dataset.filtro));
});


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
cargarProductos();    // trae los productos de la API
