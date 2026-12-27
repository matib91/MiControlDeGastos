// Lista de movimientos. Cada uno guarda tipo, descripción e importe.
let movimientos = [];
let graficoGastos = null;
let graficoMensual = null;

// Indica qué movimiento estamos editando.
let indiceEdicion = -1;

// Clave con la que se guardan los movimientos en LocalStorage.
const CLAVE_MOVIMIENTOS = "movimientos";
// Lista de presupuestos mensuales.
let presupuestos = [];

// Clave para guardar los presupuestos en LocalStorage.
const CLAVE_PRESUPUESTOS = "presupuestos";
// Categorías disponibles según el tipo de movimiento.
const categorias = {
    ingreso: [
        "Nómina",
        "Trabajo extra",
        "Alquileres",
        "Inversiones",
        "Otros ingresos"
    ],
    gasto: [
        "Vivienda",
        "Supermercado",
        "Transporte",
        "Restaurantes",
        "Servicios",
        "Salud",
        "Ocio",
        "Ropa",
        "Suscripciones",
        "Otros gastos"
    ]
};


// ==============================
// ESTILOS VISUALES POR CATEGORÍA
// ==============================

const estilosCategorias = {

    "Vivienda": {
        icono: "house",
        color: "#2563eb",
        fondo: "#dbeafe"
    },

    "Supermercado": {
        icono: "shopping-cart",
        color: "#ea580c",
        fondo: "#ffedd5"
    },

    "Transporte": {
        icono: "bus",
        color: "#7c3aed",
        fondo: "#ede9fe"
    },

    "Restaurantes": {
        icono: "utensils",
        color: "#db2777",
        fondo: "#fce7f3"
    },

    "Servicios": {
        icono: "zap",
        color: "#ca8a04",
        fondo: "#fef9c3"
    },

    "Salud": {
        icono: "heart-pulse",
        color: "#dc2626",
        fondo: "#fee2e2"
    },

    "Ocio": {
        icono: "gamepad-2",
        color: "#0891b2",
        fondo: "#cffafe"
    },

    "Ropa": {
        icono: "shirt",
        color: "#9333ea",
        fondo: "#f3e8ff"
    },

    "Suscripciones": {
        icono: "repeat",
        color: "#4f46e5",
        fondo: "#e0e7ff"
    },

    "Otros gastos": {
        icono: "wallet",
        color: "#64748b",
        fondo: "#f1f5f9"
    },

    "Nómina": {
        icono: "briefcase-business",
        color: "#15803d",
        fondo: "#dcfce7"
    },

    "Trabajo extra": {
        icono: "laptop",
        color: "#15803d",
        fondo: "#dcfce7"
    },

    "Alquileres": {
        icono: "building-2",
        color: "#15803d",
        fondo: "#dcfce7"
    },

    "Inversiones": {
        icono: "trending-up",
        color: "#15803d",
        fondo: "#dcfce7"
    },

    "Otros ingresos": {
        icono: "circle-plus",
        color: "#15803d",
        fondo: "#dcfce7"
    },

    "Sin categoría": {
        icono: "wallet",
        color: "#64748b",
        fondo: "#f1f5f9"
    }

};

// Elementos de la página que vamos a leer o modificar.
const tipoInput = document.getElementById("tipo");
const categoriaInput = document.getElementById("categoria");
const fechaInput = document.getElementById("fecha");
const descripcionInput = document.getElementById("descripcion");
const importeInput = document.getElementById("importe");
const botonAgregar = document.getElementById("boton-agregar");

const botonCancelar = document.getElementById("boton-cancelar");
const mensaje = document.getElementById("mensaje");
const totalIngresos = document.getElementById("total-ingresos");
const totalGastos = document.getElementById("total-gastos");
const saldo = document.getElementById("saldo");
const tasaAhorro = document.getElementById("tasa-ahorro");
const progresoAhorro = document.getElementById("progreso-ahorro");
const canvasGastos = document.getElementById("grafico-gastos");
const canvasMensual = document.getElementById("grafico-mensual");

// Elementos de los filtros del dashboard.
const dashboardAnio = document.getElementById("dashboard-anio");
const dashboardMes = document.getElementById("dashboard-mes");
const limpiarDashboard = document.getElementById("limpiar-dashboard");

const historial = document.getElementById("historial");

// Elementos de la sección de presupuestos.
const presupuestoMesInput = document.getElementById("presupuesto-mes");
const presupuestoCategoriaInput = document.getElementById("presupuesto-categoria");
const presupuestoImporteInput = document.getElementById("presupuesto-importe");
const botonGuardarPresupuesto = document.getElementById("boton-guardar-presupuesto");
const mensajePresupuesto = document.getElementById("mensaje-presupuesto");
const listaPresupuestos = document.getElementById("lista-presupuestos");


// Elementos de los filtros del historial.
const filtroBusqueda = document.getElementById("filtro-busqueda");
const filtroTipo = document.getElementById("filtro-tipo");
const filtroCategoria = document.getElementById("filtro-categoria");
const filtroDesde = document.getElementById("filtro-desde");
const filtroHasta = document.getElementById("filtro-hasta");
const botonLimpiarFiltros = document.getElementById("boton-limpiar-filtros");


// Cuando el usuario pulsa Agregar, registramos el movimiento.
botonAgregar.addEventListener("click", agregarMovimiento);

botonCancelar.addEventListener("click", cancelarEdicion);

tipoInput.addEventListener("change", actualizarCategorias);

// Actualizamos el dashboard al cambiar el período.
dashboardAnio.addEventListener("change", actualizarResumen);
dashboardMes.addEventListener("change", actualizarResumen);

// Restablecemos los filtros del dashboard.
limpiarDashboard.addEventListener("click", function () {
    dashboardAnio.value = "";
    dashboardMes.value = "";

    actualizarResumen();
});


// Actualizamos el historial cuando cambia un filtro.
filtroBusqueda.addEventListener("input", mostrarHistorial);
filtroTipo.addEventListener("change", mostrarHistorial);
filtroCategoria.addEventListener("change", mostrarHistorial);
filtroDesde.addEventListener("change", mostrarHistorial);
filtroHasta.addEventListener("change", mostrarHistorial);

botonLimpiarFiltros.addEventListener("click", limpiarFiltros);


// Al abrir la página, recuperamos lo guardado y actualizamos la vista.

movimientos = cargarMovimientos();
cargarCategoriasFiltro();
actualizarResumen();
mostrarHistorial();
actualizarCategorias();
establecerFechaActual();



function agregarMovimiento() {

    const descripcion = descripcionInput.value.trim();
    const importe = Number(importeInput.value);
    const tipo = tipoInput.value;
    const categoria = categoriaInput.value;
    const fecha = fechaInput.value;

    // Validamos la descripción.

    if (descripcion === "") {

        mensaje.textContent =
            "La descripción no puede estar vacía.";

        mostrarToast(
            "Descripción obligatoria",
            "Ingresá una descripción para el movimiento.",
            "error"
        );

        return;
    }

    // Validamos el importe.

    if (!Number.isFinite(importe) || importe <= 0) {

        mensaje.textContent =
            "El importe debe ser mayor que cero.";

        mostrarToast(
            "Importe incorrecto",
            "Ingresá un importe mayor que cero.",
            "error"
        );

        return;
    }

    // Validamos la categoría seleccionada.

    if (!categorias[tipo]?.includes(categoria)) {

        mensaje.textContent =
            "Selecciona una categoría válida.";

        mostrarToast(
            "Categoría obligatoria",
            "Seleccioná una categoría válida.",
            "error"
        );

        return;
    }

    // Validamos que exista una fecha.

    if (fecha === "") {

        mensaje.textContent =
            "Selecciona una fecha.";

        mostrarToast(
            "Fecha obligatoria",
            "Seleccioná la fecha del movimiento.",
            "error"
        );

        return;
    }

    // Identificamos si estamos editando.

    const esEdicion = indiceEdicion !== -1;

    // Creamos el objeto del movimiento.

    const nuevoMovimiento = {
        id: indiceEdicion === -1
            ? generarId()
            : movimientos[indiceEdicion].id,
        tipo: tipo,
        descripcion: descripcion,
        importe: importe,
        categoria: categoria,
        fecha: fecha
    };

    // Comprobamos si estamos creando o editando.

    if (indiceEdicion === -1) {

        movimientos.push(nuevoMovimiento);

    } else {

        movimientos[indiceEdicion] = nuevoMovimiento;

    }

    // Guardamos la lista completa.

    const guardado = guardarMovimientos();

    // Limpiamos los campos del formulario.

    descripcionInput.value = "";
    importeInput.value = "";
    categoriaInput.value = "";

    establecerFechaActual();

    // Volvemos al modo de creación.

    indiceEdicion = -1;
    botonAgregar.textContent = "Agregar";
    botonCancelar.hidden = true;

    // Mostramos la notificación correspondiente.

    if (guardado) {

        mensaje.textContent = "";

        if (esEdicion) {

            mostrarToast(
                "Movimiento actualizado",
                "Los cambios se guardaron correctamente.",
                "info"
            );

        } else {

            mostrarToast(
                "Movimiento registrado",
                "Tu movimiento se guardó correctamente.",
                "exito"
            );

        }

    } else {

        mostrarToast(
            "Error de almacenamiento",
            "El movimiento está en memoria, pero no se pudo guardar permanentemente.",
            "error"
        );

    }

    // Actualizamos toda la información financiera.

    actualizarResumen();
    mostrarHistorial();
    mostrarPresupuestos();

}

// Convierte la lista a texto y la guarda. Devuelve false si no se pudo guardar.
function guardarMovimientos() {
    try {
        const texto = JSON.stringify(movimientos);
        localStorage.setItem(CLAVE_MOVIMIENTOS, texto);
        return true;
    } catch (error) {
        console.error("No se pudieron guardar los movimientos.", error);
        mensaje.textContent = "No se pudieron guardar los movimientos. Seguirán visibles hasta que cierres la página.";
        return false;
    }
}

// Lee LocalStorage. Si no hay datos o algo falla, usa una lista vacía y no escribe nada.
function cargarMovimientos() {
    let textoGuardado;

    try {
        textoGuardado = localStorage.getItem(CLAVE_MOVIMIENTOS);
    } catch (error) {
        console.error("No se pudieron leer los movimientos.", error);
        mensaje.textContent = "No se pudieron recuperar los movimientos guardados.";
        return [];
    }

    // Primera visita: todavía no hay nada guardado.
    if (textoGuardado === null) {
        return [];
    }

    try {
        const datos = JSON.parse(textoGuardado);

        if (!Array.isArray(datos)) {
            throw new Error("Los datos guardados no son una lista.");
        }

        const validos = [];
        let hayInvalidos = false;

        for (let i = 0; i < datos.length; i++) {
            if (esMovimientoValido(datos[i])) {
                validos.push(migrarMovimiento(datos[i]));
            } else {
                hayInvalidos = true;
            }
        }

        // Avisamos, pero no volvemos a guardar: el texto original se queda como está.
        if (hayInvalidos) {
            console.error("Había movimientos guardados sin tipo, descripción o importe válidos.");
            mensaje.textContent = "Algunos movimientos guardados no eran válidos y no se han cargado.";
        }

        return validos;
    } catch (error) {
        console.error("No se pudieron recuperar los movimientos.", error);
        mensaje.textContent = "No se pudieron recuperar los movimientos guardados.";
        return [];
    }
}

// Un movimiento válido tiene tipo ingreso o gasto, descripción y un importe mayor que cero.
function esMovimientoValido(movimiento) {
    if (movimiento === null || typeof movimiento !== "object") {
        return false;
    }

    const tipoValido = movimiento.tipo === "ingreso" || movimiento.tipo === "gasto";
    const descripcionValida = typeof movimiento.descripcion === "string" && movimiento.descripcion.trim() !== "";
    const importeValido = typeof movimiento.importe === "number" && !Number.isNaN(movimiento.importe) && movimiento.importe > 0;

    return tipoValido && descripcionValida && importeValido;
}

function actualizarResumen() {
    actualizarAniosDashboard();

    // Obtenemos los movimientos del período seleccionado.
    const movimientosPeriodo = obtenerMovimientosDashboard();

    let ingresos = 0;
    let gastos = 0;

    // Sumamos los ingresos y gastos del período seleccionado.
    for (let i = 0; i < movimientosPeriodo.length; i++) {
        if (movimientosPeriodo[i].tipo === "ingreso") {
            ingresos = ingresos + movimientosPeriodo[i].importe;
        } else {
            gastos = gastos + movimientosPeriodo[i].importe;
        }
    }


    totalIngresos.textContent = formatearImporte(ingresos);
    totalGastos.textContent = formatearImporte(gastos);
    saldo.textContent = formatearImporte(ingresos - gastos);
    actualizarTasaAhorro(ingresos, gastos);
    actualizarGraficoGastos();
    actualizarGraficoMensual();
}





function mostrarHistorial() {

    historial.textContent = "";

    // Recuperamos los movimientos filtrados y los ordenamos.
    const movimientosFiltrados = ordenarMovimientosPorFecha(
        obtenerMovimientosFiltrados()
    );

    // Mostramos un mensaje si no existen movimientos.
    if (movimientosFiltrados.length === 0) {

        const mensaje = document.createElement("li");

        mensaje.className = "historial-vacio";
        mensaje.textContent = "No hay movimientos para mostrar.";

        historial.appendChild(mensaje);

        return;

    }

    // Contamos los movimientos de cada mes.
    const cantidadesPorMes = {};

    for (const movimiento of movimientosFiltrados) {

        const mes = obtenerMesMovimiento(movimiento.fecha);

        cantidadesPorMes[mes] =
            (cantidadesPorMes[mes] || 0) + 1;

    }

    // Guardamos el último mes mostrado.
    let mesAnterior = null;

    for (let i = 0; i < movimientosFiltrados.length; i++) {

        const movimiento = movimientosFiltrados[i];

        const mesActual = obtenerMesMovimiento(movimiento.fecha);

        // Creamos un encabezado cuando cambia el mes.
        if (mesActual !== mesAnterior) {

            const encabezado = document.createElement("li");

            encabezado.className = "encabezado-mes";

            const nombreMes = document.createElement("span");

            nombreMes.className = "nombre-mes";
            nombreMes.textContent = formatearMesHistorial(mesActual);

            const cantidad = document.createElement("span");

            cantidad.className = "cantidad-mes";

            const total = cantidadesPorMes[mesActual];

            cantidad.textContent =
                total + (total === 1
                    ? " movimiento"
                    : " movimientos");

            encabezado.appendChild(nombreMes);
            encabezado.appendChild(cantidad);

            historial.appendChild(encabezado);

            // Incorporamos el resumen financiero del mes.
            if (mesActual !== "sin-fecha") {

                const resumenMensual = crearResumenMensual(
                    movimientosFiltrados,
                    mesActual
                );

                historial.appendChild(resumenMensual);

            }

            mesAnterior = mesActual;

        }

        // Creamos la tarjeta del movimiento.
        const item = document.createElement("li");

        const estilo = obtenerEstiloCategoria(movimiento.categoria);

        const esIngreso = movimiento.tipo === "ingreso";

        item.classList.add("tarjeta-movimiento");

        // Contenedor principal.
        const contenido = document.createElement("div");

        contenido.className = "movimiento-contenido";

        // Icono de la categoría.
        const icono = document.createElement("div");

        icono.className = "movimiento-icono";
        icono.style.backgroundColor = estilo.fondo;
        icono.style.color = estilo.color;

        icono.innerHTML = obtenerIconoSVG(estilo.icono);

        // Contenedor de información.
        const informacion = document.createElement("div");

        informacion.className = "movimiento-informacion";

        // Descripción.
        const descripcion = document.createElement("span");

        descripcion.className = "movimiento-descripcion";
        descripcion.textContent = movimiento.descripcion;

        // Categoría.
        const categoria = document.createElement("span");

        categoria.className = "movimiento-categoria";
        categoria.textContent =
            movimiento.categoria || "Sin categoría";

        // Fecha.
        const fecha = document.createElement("span");

        fecha.className = "movimiento-fecha";
        fecha.textContent = formatearFechaVisual(movimiento.fecha);

        informacion.appendChild(descripcion);
        informacion.appendChild(categoria);
        informacion.appendChild(fecha);

        // Importe.
        const importe = document.createElement("span");

        importe.className = esIngreso
            ? "movimiento-importe importe-ingreso"
            : "movimiento-importe importe-gasto";

        importe.textContent =
            (esIngreso ? "+" : "−") +
            formatearImporte(Math.abs(movimiento.importe));

        contenido.appendChild(icono);
        contenido.appendChild(informacion);
        contenido.appendChild(importe);

        item.appendChild(contenido);

        // Contenedor de acciones.
        const acciones = document.createElement("div");

        acciones.className =
            "acciones-movimiento movimiento-acciones";

        // Botón Editar.
        const botonEditar = document.createElement("button");

        botonEditar.type = "button";

        botonEditar.innerHTML =
            obtenerIconoSVG("pencil") + "<span>Editar</span>";

        botonEditar.className = "boton-editar accion-editar";

        botonEditar.addEventListener("click", function () {
            editarMovimiento(movimiento.id);
        });

        // Botón Eliminar.
        const botonEliminar = document.createElement("button");

        botonEliminar.type = "button";

        botonEliminar.innerHTML =
            obtenerIconoSVG("trash-2") + "<span>Eliminar</span>";

        botonEliminar.className =
            "boton-eliminar accion-eliminar";

        botonEliminar.addEventListener("click", function () {
            eliminarMovimiento(movimiento.id);
        });

        acciones.appendChild(botonEditar);
        acciones.appendChild(botonEliminar);

        item.appendChild(acciones);

        historial.appendChild(item);

    }

}


// ==============================
// ORDEN CRONOLÓGICO
// ==============================

function ordenarMovimientosPorFecha(lista) {

    return [...lista].sort(function (a, b) {

        const fechaA = a.fecha || "";
        const fechaB = b.fecha || "";

        return fechaB.localeCompare(fechaA);

    });

}

// ==============================
// AGRUPACIÓN POR MESES
// ==============================

function obtenerMesMovimiento(fecha) {

    if (!fecha) {
        return "sin-fecha";
    }

    return fecha.slice(0, 7);

}

function formatearMesHistorial(mes) {

    if (mes === "sin-fecha") {
        return "Sin fecha";
    }

    const partes = mes.split("-");

    const fecha = new Date(
        Number(partes[0]),
        Number(partes[1]) - 1,
        1
    );

    const texto = new Intl.DateTimeFormat("es-ES", {
        month: "long",
        year: "numeric"
    }).format(fecha);

    return texto.charAt(0).toUpperCase() + texto.slice(1);

}





// Actualiza las categorías según el tipo seleccionado.
function actualizarCategorias() {
    const tipo = tipoInput.value;

    categoriaInput.textContent = "";

    const opcionInicial = document.createElement("option");
    opcionInicial.value = "";
    opcionInicial.textContent = "Selecciona una categoría";
    categoriaInput.appendChild(opcionInicial);

    for (let i = 0; i < categorias[tipo].length; i++) {
        const opcion = document.createElement("option");

        opcion.value = categorias[tipo][i];
        opcion.textContent = categorias[tipo][i];

        categoriaInput.appendChild(opcion);
    }
}


// Establece la fecha local actual en el formulario.
function establecerFechaActual() {
    const hoy = new Date();

    const anio = hoy.getFullYear();
    const mes = String(hoy.getMonth() + 1).padStart(2, "0");
    const dia = String(hoy.getDate()).padStart(2, "0");

    fechaInput.value = anio + "-" + mes + "-" + dia;
}


// Adapta los movimientos antiguos al nuevo modelo de datos.

function migrarMovimiento(movimiento) {
    if (!movimiento.id) {
        movimiento.id = generarId();
    }

    if (movimiento.categoria === undefined) {
        movimiento.categoria = "Sin categoría";
    }

    if (movimiento.fecha === undefined) {
        movimiento.fecha = null;
    }

    return movimiento;
}



// Convierte una fecha al formato DD/MM/YYYY.
function formatearFecha(fecha) {
    if (!fecha) {
        return "Sin fecha";
    }

    const partes = fecha.split("-");

    return partes[2] + "/" + partes[1] + "/" + partes[0];
}


// Elimina un movimiento según su posición en el array.



async function eliminarMovimiento(id) {

    let indice = movimientos.findIndex(
        movimiento => movimiento.id === id
    );

    if (indice === -1) {

        mostrarToast(
            "Movimiento no encontrado",
            "No se encontró el movimiento seleccionado.",
            "error"
        );

        return;
    }

    // Obtenemos los datos del movimiento seleccionado.

    const movimiento = movimientos[indice];

    // Solicitamos confirmación mediante nuestro modal.

    const confirmado = await mostrarConfirmacion(
        "Eliminar movimiento",
        '¿Querés eliminar el movimiento "' +
        movimiento.descripcion + '" de ' +
        formatearImporte(movimiento.importe) +
        "? Esta acción no se puede deshacer.",
        "Eliminar",
        "!"
    );

    if (!confirmado) {
        return;
    }

    // Comprobamos nuevamente que el movimiento exista.

    indice = movimientos.findIndex(
        movimiento => movimiento.id === id
    );

    if (indice === -1) {

        mostrarToast(
            "Movimiento no encontrado",
            "El movimiento ya no está disponible.",
            "error"
        );

        return;

    }

    // Eliminamos el movimiento.

    movimientos.splice(indice, 1);

    // Reiniciamos la edición si había una activa.

    if (indiceEdicion !== -1) {

        indiceEdicion = -1;
        botonAgregar.textContent = "Agregar";
        botonCancelar.hidden = true;
        descripcionInput.value = "";
        importeInput.value = "";
        categoriaInput.value = "";

        establecerFechaActual();

    }

    // Guardamos los cambios.

    const guardado = guardarMovimientos();

    if (guardado) {

        mensaje.textContent = "";

        mostrarToast(
            "Movimiento eliminado",
            "El movimiento se eliminó correctamente.",
            "exito"
        );

    } else {

        mostrarToast(
            "Error de almacenamiento",
            "El movimiento se eliminó de la memoria, pero no se pudieron guardar los cambios.",
            "error"
        );

    }

    // Actualizamos la información financiera.

    actualizarResumen();
    mostrarHistorial();
    mostrarPresupuestos();

}


// Carga los datos del movimiento en el formulario.

function editarMovimiento(id) {
    const indice = movimientos.findIndex(
        movimiento => movimiento.id === id
    );

    if (indice === -1) {
        return;
    }

    const movimiento = movimientos[indice];

    indiceEdicion = indice;


    tipoInput.value = movimiento.tipo;
    descripcionInput.value = movimiento.descripcion;
    importeInput.value = movimiento.importe;

    actualizarCategorias();

    categoriaInput.value = movimiento.categoria;
    fechaInput.value = movimiento.fecha || "";

    botonAgregar.textContent = "Guardar cambios";

    botonCancelar.hidden = false;


    mensaje.textContent = "";

    tipoInput.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}


// Restablece el formulario sin modificar los movimientos.
function cancelarEdicion() {
    indiceEdicion = -1;

    botonAgregar.textContent = "Agregar";
    botonCancelar.hidden = true;

    descripcionInput.value = "";
    importeInput.value = "";
    categoriaInput.value = "";

    establecerFechaActual();

    mensaje.textContent = "";
}


// Genera un identificador único para cada movimiento.
function generarId() {
    return crypto.randomUUID();
}


// Carga todas las categorías disponibles en el filtro.
function cargarCategoriasFiltro() {
    const todasLasCategorias = [
        ...categorias.ingreso,
        ...categorias.gasto,
        "Sin categoría"
    ];

    filtroCategoria.textContent = "";

    const opcionInicial = document.createElement("option");
    opcionInicial.value = "todas";
    opcionInicial.textContent = "Todas las categorías";

    filtroCategoria.appendChild(opcionInicial);

    for (let i = 0; i < todasLasCategorias.length; i++) {
        const opcion = document.createElement("option");

        opcion.value = todasLasCategorias[i];
        opcion.textContent = todasLasCategorias[i];

        filtroCategoria.appendChild(opcion);
    }
}


// Devuelve los movimientos que cumplen los filtros.

function obtenerMovimientosFiltrados() {

    // Normalizamos los textos para facilitar la búsqueda.

    function normalizarTexto(texto) {

        return String(texto ?? "")
            .trim()
            .toLowerCase()
            .normalize("NFD")
            .replace(/[\u0300-\u036f]/g, "");

    }

    // Recuperamos los filtros seleccionados.

    const busqueda = normalizarTexto(filtroBusqueda.value);
    const tipo = filtroTipo.value;
    const categoria = filtroCategoria.value;
    const desde = filtroDesde.value;
    const hasta = filtroHasta.value;

    return movimientos.filter(function (movimiento) {

        // Normalizamos la descripción y la categoría.

        const descripcionMovimiento =
            normalizarTexto(movimiento.descripcion);

        const categoriaMovimiento =
            normalizarTexto(movimiento.categoria);

        // Buscamos coincidencias parciales.

        const coincideBusqueda =
            descripcionMovimiento.includes(busqueda) ||
            categoriaMovimiento.includes(busqueda);

        // Comprobamos el tipo de movimiento.

        const coincideTipo =
            tipo === "todos" || movimiento.tipo === tipo;

        // Comprobamos la categoría.

        const coincideCategoria =
            categoria === "todas" ||
            movimiento.categoria === categoria;

        // Comprobamos la fecha inicial.

        const coincideDesde =
            desde === "" ||
            (movimiento.fecha && movimiento.fecha >= desde);

        // Comprobamos la fecha final.

        const coincideHasta =
            hasta === "" ||
            (movimiento.fecha && movimiento.fecha <= hasta);

        // Aplicamos todos los filtros conjuntamente.

        return coincideBusqueda &&
            coincideTipo &&
            coincideCategoria &&
            coincideDesde &&
            coincideHasta;

    });

}


// Restablece todos los filtros del historial.
function limpiarFiltros() {
    filtroBusqueda.value = "";
    filtroTipo.value = "todos";
    filtroCategoria.value = "todas";
    filtroDesde.value = "";
    filtroHasta.value = "";

    mostrarHistorial();
}


// Calcula y muestra la tasa de ahorro.

function actualizarTasaAhorro(ingresos, gastos) {

    const esOscuro = document.body.classList.contains(
        "modo-oscuro"
    );

    // Evitamos dividir entre cero.
    if (ingresos === 0) {

        tasaAhorro.textContent = "N/D";

        tasaAhorro.style.color = esOscuro
            ? "#a8b5c7"
            : "#64748b";

        progresoAhorro.style.width = "0%";

        return;
    }

    // Calculamos el porcentaje de ahorro.
    const porcentaje =
        ((ingresos - gastos) / ingresos) * 100;

    tasaAhorro.textContent =
        porcentaje.toFixed(1).replace(".", ",") + " %";

    // Limitamos el ancho de la barra.
    const anchoBarra = Math.max(
        0,
        Math.min(100, porcentaje)
    );

    progresoAhorro.style.width = anchoBarra + "%";

    // Adaptamos los colores al tema seleccionado.
    if (porcentaje >= 0) {

        tasaAhorro.style.color = esOscuro
            ? "#4ade80"
            : "#16a34a";

    } else {

        tasaAhorro.style.color = esOscuro
            ? "#f87171"
            : "#dc2626";

    }

}



// Agrupa los gastos por categoría del período seleccionado.
function obtenerGastosPorCategoria() {

    const movimientosPeriodo = obtenerMovimientosDashboard();

    const gastosPorCategoria = {};

    for (let i = 0; i < movimientosPeriodo.length; i++) {

        const movimiento = movimientosPeriodo[i];

        if (movimiento.tipo === "gasto") {

            const categoria = movimiento.categoria || "Sin categoría";

            if (!gastosPorCategoria[categoria]) {
                gastosPorCategoria[categoria] = 0;
            }

            gastosPorCategoria[categoria] += movimiento.importe;
        }
    }

    return gastosPorCategoria;
}



// Crea y actualiza el gráfico de gastos por categoría.
function actualizarGraficoGastos() {

    // Comprobamos que la librería esté disponible.
    if (typeof Chart === "undefined") {
        return;
    }

    // Recuperamos los gastos agrupados.
    const datos = obtenerGastosPorCategoria();

    const etiquetas = Object.keys(datos);
    const valores = Object.values(datos);

    // Si el gráfico ya existe, actualizamos sus datos.
    if (graficoGastos !== null) {

        graficoGastos.data.labels = etiquetas;
        graficoGastos.data.datasets[0].data = valores;

        graficoGastos.update();

        return;
    }

    // Creamos el gráfico por primera vez.
    graficoGastos = new Chart(canvasGastos, {

        type: "doughnut",

        data: {
            labels: etiquetas,

            datasets: [{
                label: "Gastos",
                data: valores,

                backgroundColor: [
                    "#2563eb",
                    "#16a34a",
                    "#f59e0b",
                    "#dc2626",
                    "#8b5cf6",
                    "#06b6d4",
                    "#ec4899",
                    "#64748b",
                    "#14b8a6",
                    "#f97316",
                    "#84cc16"
                ],

                borderWidth: 2,
                borderColor: "#ffffff"
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: "65%",

            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}



// Agrupa los ingresos y gastos por mes del período seleccionado.
function obtenerResumenMensual() {

    const movimientosPeriodo = obtenerMovimientosDashboard();

    const resumenMensual = {};

    for (let i = 0; i < movimientosPeriodo.length; i++) {

        const movimiento = movimientosPeriodo[i];

        // Ignoramos los movimientos que no tienen fecha.
        if (!movimiento.fecha) {
            continue;
        }

        // Extraemos el año y el mes.
        const mes = movimiento.fecha.slice(0, 7);

        // Si el mes no existe, lo inicializamos.
        if (resumenMensual[mes] === undefined) {

            resumenMensual[mes] = {
                ingresos: 0,
                gastos: 0
            };
        }

        // Acumulamos los importes según el tipo.
        if (movimiento.tipo === "ingreso") {

            resumenMensual[mes].ingresos += movimiento.importe;

        } else {

            resumenMensual[mes].gastos += movimiento.importe;
        }
    }

    return resumenMensual;
}



// Crea y actualiza el gráfico de evolución mensual.
function actualizarGraficoMensual() {

    if (typeof Chart === "undefined") {
        return;
    }

    const datos = obtenerResumenMensual();

    // Ordenamos los meses cronológicamente.
    const meses = Object.keys(datos).sort();

    // Creamos un array para cada indicador.
    const ingresos = [];
    const gastos = [];

    for (let i = 0; i < meses.length; i++) {

        ingresos.push(datos[meses[i]].ingresos);
        gastos.push(datos[meses[i]].gastos);
    }

    // Actualizamos el gráfico si ya existe.
    if (graficoMensual !== null) {

        graficoMensual.data.labels = meses;
        graficoMensual.data.datasets[0].data = ingresos;
        graficoMensual.data.datasets[1].data = gastos;

        graficoMensual.update();

        return;
    }

    // Creamos el gráfico por primera vez.
    graficoMensual = new Chart(canvasMensual, {

        type: "bar",

        data: {
            labels: meses,

            datasets: [
                {
                    label: "Ingresos",
                    data: ingresos,
                    backgroundColor: "#16a34a",
                    borderRadius: 5
                },
                {
                    label: "Gastos",
                    data: gastos,
                    backgroundColor: "#dc2626",
                    borderRadius: 5
                }
            ]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            scales: {
                y: {
                    beginAtZero: true
                }
            },

            plugins: {
                legend: {
                    position: "bottom"
                }
            }
        }
    });
}


// Genera los años disponibles en el dashboard.
function actualizarAniosDashboard() {

    const anioSeleccionado = dashboardAnio.value;

    const anios = new Set();

    for (let i = 0; i < movimientos.length; i++) {

        const movimiento = movimientos[i];

        if (movimiento.fecha) {
            anios.add(movimiento.fecha.slice(0, 4));
        }
    }

    const aniosOrdenados = Array.from(anios).sort();

    dashboardAnio.textContent = "";

    const opcionInicial = document.createElement("option");

    opcionInicial.value = "";
    opcionInicial.textContent = "Todos los años";

    dashboardAnio.appendChild(opcionInicial);

    for (let i = 0; i < aniosOrdenados.length; i++) {

        const opcion = document.createElement("option");

        opcion.value = aniosOrdenados[i];
        opcion.textContent = aniosOrdenados[i];

        dashboardAnio.appendChild(opcion);
    }

    if (anios.has(anioSeleccionado)) {
        dashboardAnio.value = anioSeleccionado;
    }
}


// Devuelve los movimientos del período seleccionado.
function obtenerMovimientosDashboard() {

    const anio = dashboardAnio.value;
    const mes = dashboardMes.value;

    return movimientos.filter(function (movimiento) {

        // Si no hay filtros, mostramos todos los movimientos.
        if (anio === "" && mes === "") {
            return true;
        }

        // Excluimos los movimientos sin fecha al filtrar.
        if (!movimiento.fecha) {
            return false;
        }

        const anioMovimiento = movimiento.fecha.slice(0, 4);
        const mesMovimiento = movimiento.fecha.slice(5, 7);

        if (anio !== "" && anioMovimiento !== anio) {
            return false;
        }

        if (mes !== "" && mesMovimiento !== mes) {
            return false;
        }

        return true;
    });
}


// Carga las categorías disponibles para los presupuestos.
function cargarCategoriasPresupuesto() {

    presupuestoCategoriaInput.textContent = "";

    const opcionInicial = document.createElement("option");

    opcionInicial.value = "";
    opcionInicial.textContent = "Selecciona una categoría";

    presupuestoCategoriaInput.appendChild(opcionInicial);

    for (let i = 0; i < categorias.gasto.length; i++) {

        const opcion = document.createElement("option");

        opcion.value = categorias.gasto[i];
        opcion.textContent = categorias.gasto[i];

        presupuestoCategoriaInput.appendChild(opcion);
    }
}


// Establece el mes y año actuales.
function establecerMesPresupuesto() {

    const hoy = new Date();

    const anio = hoy.getFullYear();

    const mes = String(hoy.getMonth() + 1).padStart(2, "0");

    presupuestoMesInput.value = anio + "-" + mes;
}

cargarCategoriasPresupuesto();
establecerMesPresupuesto();


// Registra un presupuesto nuevo o actualiza uno existente.

function registrarPresupuesto() {

    const mes = presupuestoMesInput.value;
    const categoria = presupuestoCategoriaInput.value;
    const importe = Number(presupuestoImporteInput.value);

    // Validamos el mes.

    if (mes === "") {

        mensajePresupuesto.style.color = "#dc2626";
        mensajePresupuesto.textContent = "Selecciona un mes.";

        mostrarToast(
            "Mes obligatorio",
            "Seleccioná el mes del presupuesto.",
            "error"
        );

        return;
    }

    // Validamos la categoría.

    if (!categorias.gasto.includes(categoria)) {

        mensajePresupuesto.style.color = "#dc2626";
        mensajePresupuesto.textContent = "Selecciona una categoría válida.";

        mostrarToast(
            "Categoría obligatoria",
            "Seleccioná una categoría válida.",
            "error"
        );

        return;
    }

    // Validamos el importe.

    if (!Number.isFinite(importe) || importe <= 0) {

        mensajePresupuesto.style.color = "#dc2626";
        mensajePresupuesto.textContent = "Introduce un importe mayor que cero.";

        mostrarToast(
            "Importe incorrecto",
            "Ingresá un importe mayor que cero.",
            "error"
        );

        return;
    }

    // Buscamos si ya existe un presupuesto.

    const indice = presupuestos.findIndex(p =>
        p.mes === mes && p.categoria === categoria
    );

    const esEdicion = indice !== -1;

    if (esEdicion) {

        // Actualizamos el presupuesto existente.

        presupuestos[indice].importe = importe;

    } else {

        // Creamos un presupuesto nuevo.

        presupuestos.push({
            mes: mes,
            categoria: categoria,
            importe: importe
        });

    }

    // Guardamos los presupuestos.

    if (guardarPresupuestos()) {

        mensajePresupuesto.style.color = "#16a34a";
        mensajePresupuesto.textContent = "Presupuesto guardado correctamente.";

        presupuestoImporteInput.value = "";
        presupuestoCategoriaInput.value = "";

        if (esEdicion) {

            mostrarToast(
                "Presupuesto actualizado",
                "El límite mensual se actualizó correctamente.",
                "info"
            );

        } else {

            mostrarToast(
                "Presupuesto creado",
                "Tu presupuesto mensual se guardó correctamente.",
                "exito"
            );

        }

    } else {

        mensajePresupuesto.style.color = "#dc2626";
        mensajePresupuesto.textContent = "No se pudo guardar el presupuesto.";

        mostrarToast(
            "Error de almacenamiento",
            "El cambio está en memoria, pero no se pudo guardar permanentemente.",
            "error"
        );

    }

    mostrarPresupuestos();

}


// Guarda los presupuestos en LocalStorage.
function guardarPresupuestos() {

    try {

        const texto = JSON.stringify(presupuestos);

        localStorage.setItem(CLAVE_PRESUPUESTOS, texto);

        return true;

    } catch (error) {

        console.error("Error al guardar los presupuestos.", error);

        return false;
    }
}


// Recupera los presupuestos guardados.
function cargarPresupuestos() {

    try {

        const texto = localStorage.getItem(CLAVE_PRESUPUESTOS);

        if (texto === null) {
            return [];
        }

        const datos = JSON.parse(texto);

        if (!Array.isArray(datos)) {
            return [];
        }

        return datos.filter(p =>
            p !== null &&
            typeof p === "object" &&
            typeof p.mes === "string" &&
            /^\d{4}-(0[1-9]|1[0-2])$/.test(p.mes) &&
            categorias.gasto.includes(p.categoria) &&
            Number.isFinite(p.importe) &&
            p.importe > 0
        );

    } catch (error) {

        console.error("Error al cargar los presupuestos.", error);

        return [];
    }
}

presupuestos = cargarPresupuestos();

botonGuardarPresupuesto.addEventListener("click", registrarPresupuesto);


// Calcula cuánto se gastó en una categoría durante un mes.
function calcularGastoPresupuesto(categoria, mes) {

    let totalGastado = 0;

    for (let i = 0; i < movimientos.length; i++) {

        const movimiento = movimientos[i];

        if (
            movimiento.tipo === "gasto" &&
            movimiento.categoria === categoria &&
            movimiento.fecha &&
            movimiento.fecha.slice(0, 7) === mes
        ) {

            totalGastado += movimiento.importe;
        }
    }

    return totalGastado;
}


// Muestra los presupuestos del mes seleccionado.
function mostrarPresupuestos() {

    listaPresupuestos.textContent = "";

    const mesSeleccionado = presupuestoMesInput.value;

    const presupuestosMes = presupuestos.filter(p =>
        p.mes === mesSeleccionado
    );

    if (presupuestosMes.length === 0) {

        listaPresupuestos.textContent =
            "No hay presupuestos para este mes.";

        return;
    }

    for (let i = 0; i < presupuestosMes.length; i++) {

        const presupuesto = presupuestosMes[i];

        const gastado = calcularGastoPresupuesto(
            presupuesto.categoria,
            presupuesto.mes
        );

        const disponible = presupuesto.importe - gastado;

        const porcentaje = gastado / presupuesto.importe * 100;
        // Limitamos el ancho de la barra al 100 %.
        const anchoBarra = Math.min(porcentaje, 100);

        // Estado inicial del presupuesto.
        let color = "#16a34a";
        let estado = "Dentro del presupuesto";

        // Evaluamos el porcentaje utilizado.
        if (porcentaje >= 100) {
            color = "#dc2626";

            estado = porcentaje > 100
                ? "Presupuesto superado"
                : "Presupuesto agotado";

        } else if (porcentaje >= 80) {
            color = "#f59e0b";
            estado = "Cerca del límite";
        }

        const tarjeta = document.createElement("div");

        tarjeta.className = "tarjeta-presupuesto";

        tarjeta.innerHTML = `
        <h3>${presupuesto.categoria}</h3>
    
        <p>Presupuesto: ${formatearImporte(presupuesto.importe)}</p>

<p>Gastado: ${formatearImporte(gastado)}</p>

<p>Disponible: ${formatearImporte(disponible)}</p>
    
        <div class="barra-presupuesto">
            <div class="progreso-presupuesto"
                 style="width: ${anchoBarra}%; background-color: ${color};">
            </div>
        </div>
    
        <p>Presupuesto utilizado: ${porcentaje.toFixed(1)} %</p>
    
        <p class="estado-presupuesto" style="color: ${color};">
            ${estado}
        </p>
    `;



        // Creamos el botón para eliminar el presupuesto.
        const botonEliminar = document.createElement("button");

        botonEliminar.textContent = "Eliminar presupuesto";

        botonEliminar.className = "boton-eliminar-presupuesto";

        botonEliminar.addEventListener("click", function () {

            eliminarPresupuesto(
                presupuesto.categoria,
                presupuesto.mes
            );

        });

        tarjeta.appendChild(botonEliminar);

        listaPresupuestos.appendChild(tarjeta);
    }
}

mostrarPresupuestos();

presupuestoMesInput.addEventListener("change", mostrarPresupuestos);

botonGuardarPresupuesto.addEventListener("click", mostrarPresupuestos);


// Elimina un presupuesto de una categoría y un mes.


async function eliminarPresupuesto(categoria, mes) {

    // Convertimos el mes a un formato más amigable.

    const fechaPresupuesto = new Date(mes + "-01T00:00:00");

    const mesFormateado = fechaPresupuesto.toLocaleDateString(
        "es-ES",
        {
            month: "long",
            year: "numeric"
        }
    );

    // Solicitamos confirmación mediante nuestro modal.

    const confirmar = await mostrarConfirmacion(
        "Eliminar presupuesto",
        "¿Querés eliminar el presupuesto de " +
        categoria + " de " + mesFormateado +
        "? Los movimientos asociados no se eliminarán.",
        "Eliminar",
        "!"
    );

    if (!confirmar) {
        return;
    }

    // Comprobamos que el presupuesto siga existiendo.

    const existe = presupuestos.some(p =>
        p.categoria === categoria && p.mes === mes
    );

    if (!existe) {

        mostrarToast(
            "Presupuesto no encontrado",
            "El presupuesto ya no está disponible.",
            "error"
        );

        return;

    }

    // Eliminamos el presupuesto seleccionado.

    presupuestos = presupuestos.filter(p =>
        !(p.categoria === categoria && p.mes === mes)
    );

    // Guardamos los cambios.

    const guardado = guardarPresupuestos();

    if (guardado) {

        mensajePresupuesto.textContent = "";

        mostrarToast(
            "Presupuesto eliminado",
            "El presupuesto se eliminó correctamente.",
            "exito"
        );

    } else {

        mostrarToast(
            "Error de almacenamiento",
            "El presupuesto se eliminó de la memoria, pero no se pudieron guardar los cambios.",
            "error"
        );

    }

    // Actualizamos las tarjetas de presupuestos.

    mostrarPresupuestos();

}


// Exporta todos los movimientos a un archivo CSV.

function exportarMovimientos() {

    // Comprobamos si existen movimientos.

    if (movimientos.length === 0) {

        mostrarToast(
            "Sin movimientos",
            "No hay movimientos disponibles para exportar.",
            "advertencia"
        );

        return;
    }

    try {

        // Encabezados del archivo.

        let csv = "Fecha;Tipo;Descripción;Categoría;Importe\n";

        // Recorremos todos los movimientos.

        for (let i = 0; i < movimientos.length; i++) {

            const movimiento = movimientos[i];

            const fila = [
                formatearFecha(movimiento.fecha),
                movimiento.tipo,
                movimiento.descripcion,
                movimiento.categoria,
                movimiento.importe.toFixed(2).replace(".", ",")
            ];

            csv += fila.map(escaparCSV).join(";") + "\n";
        }

        // Creamos el archivo en memoria.

        const archivo = new Blob(
            ["\uFEFF", csv],
            { type: "text/csv;charset=utf-8;" }
        );

        // Generamos una URL temporal.

        const url = URL.createObjectURL(archivo);

        // Creamos un enlace de descarga.

        const enlace = document.createElement("a");

        enlace.href = url;
        enlace.download = "movimientos.csv";

        document.body.appendChild(enlace);

        enlace.click();

        enlace.remove();

        // Liberamos la URL temporal.

        setTimeout(function () {
            URL.revokeObjectURL(url);
        }, 1000);

        // Mostramos la notificación de éxito.

        mostrarToast(
            "Exportación generada",
            "Se inició la descarga de tus movimientos en CSV.",
            "exito"
        );

    } catch (error) {

        console.error(
            "Error al exportar los movimientos.",
            error
        );

        mostrarToast(
            "Error de exportación",
            "No se pudo generar el archivo CSV.",
            "error"
        );

    }

}


// Protege los textos y caracteres especiales del CSV.
function escaparCSV(valor) {

    let texto = String(valor ?? "");

    // Evita que Excel interprete textos como fórmulas.
    if (/^\s*[=+\-@]/.test(texto) || /^[\t\r\n]/.test(texto)) {
        texto = "'" + texto;
    }

    return '"' + texto.replace(/"/g, '""') + '"';
}

const botonExportar = document.getElementById("boton-exportar");

botonExportar.addEventListener("click", exportarMovimientos);


// ==============================
// NAVEGACIÓN DE LA APLICACIÓN
// ==============================

// Recuperamos todas las secciones.
const seccionesApp = document.querySelectorAll(".seccion-app");

// Recuperamos todos los botones del menú.
const botonesNav = document.querySelectorAll(".boton-nav");


// Muestra la sección seleccionada.
function mostrarSeccion(nombreSeccion) {

    // Ocultamos todas las secciones.
    seccionesApp.forEach(function (seccion) {

        seccion.classList.remove("activa");

    });

    // Mostramos la sección seleccionada.
    const seccionSeleccionada = document.getElementById(
        "seccion-" + nombreSeccion
    );

    seccionSeleccionada.classList.add("activa");


    // Actualizamos los botones del menú.
    botonesNav.forEach(function (boton) {

        boton.classList.remove("activo");
        boton.removeAttribute("aria-current");

        if (boton.dataset.seccion === nombreSeccion) {

            boton.classList.add("activo");
            boton.setAttribute("aria-current", "page");

        }

    });


    // Volvemos al inicio de la sección.
    window.scrollTo({
        top: 0,
        behavior: "instant"
    });


    // Ajustamos los gráficos cuando volvemos al dashboard.
    if (nombreSeccion === "inicio") {

        requestAnimationFrame(function () {

            if (graficoGastos !== null) {
                graficoGastos.resize();
            }

            if (graficoMensual !== null) {
                graficoMensual.resize();
            }

            actualizarResumen();

        });

    }

}


// Conectamos cada botón con su sección.
botonesNav.forEach(function (boton) {

    boton.addEventListener("click", function () {

        mostrarSeccion(boton.dataset.seccion);

    });

});

// ==============================
// FORMATO DE IMPORTES
// ==============================

function formatearImporte(importe) {

    return new Intl.NumberFormat("es-ES", {
        style: "currency",
        currency: "EUR",
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
        useGrouping: "always"
    }).format(importe);

}

// ==============================
// FORMATO VISUAL DE FECHAS
// ==============================

function formatearFechaVisual(fecha) {

    if (!fecha) {
        return "Sin fecha";
    }

    const partes = fecha.split("-");

    const fechaLocal = new Date(
        Number(partes[0]),
        Number(partes[1]) - 1,
        Number(partes[2])
    );

    return new Intl.DateTimeFormat("es-ES", {
        day: "numeric",
        month: "short",
        year: "numeric"
    }).format(fechaLocal);

}

// Recupera el estilo visual de una categoría.

function obtenerEstiloCategoria(categoria) {

    return estilosCategorias[categoria]
        || estilosCategorias["Sin categoría"];

}


// ==============================
// ICONOS SVG DE LAS CATEGORÍAS
// ==============================

function obtenerIconoSVG(nombreIcono) {

    const iconos = {

        "pencil": `
        <path d="m16 3 5 5"/>
        <path d="M4 20l4-1 13-13-5-5L3 14z"/>
    `,

        "trash-2": `
        <path d="M3 6h18"/>
        <path d="M8 6V3h8v3"/>
        <path d="M5 6l1 15h12l1-15"/>
        <path d="M10 10v7M14 10v7"/>
    `,

        "house": `
            <path d="m3 10 9-7 9 7"/>
            <path d="M5 9v12h14V9"/>
            <path d="M9 21v-8h6v8"/>
        `,

        "shopping-cart": `
            <circle cx="9" cy="21" r="1"/>
            <circle cx="20" cy="21" r="1"/>
            <path d="M1 1h4l4 15h11l3-11H6"/>
        `,

        "bus": `
            <rect x="4" y="3" width="16" height="16" rx="3"/>
            <path d="M4 11h16M7 19v2M17 19v2"/>
            <path d="M8 15h1M15 15h1"/>
        `,

        "utensils": `
            <path d="M4 3v7a3 3 0 0 0 6 0V3"/>
            <path d="M7 3v18"/>
            <path d="M20 3v18M20 3c-5 3-5 8 0 10"/>
        `,

        "zap": `
            <path d="m13 2-9 12h7l-1 8 10-12h-7z"/>
        `,

        "heart-pulse": `
            <path d="M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8z"/>
            <path d="M3 12h5l2-4 3 8 2-4h6"/>
        `,

        "gamepad-2": `
            <rect x="3" y="6" width="18" height="12" rx="5"/>
            <path d="M7 12h6M10 9v6"/>
            <path d="M16 10h.01M18 14h.01"/>
        `,

        "shirt": `
            <path d="m8 3-5 3 2 5 3-1v11h8V10l3 1 2-5-5-3a4 4 0 0 1-8 0z"/>
        `,

        "repeat": `
            <path d="m17 2 4 4-4 4"/>
            <path d="M3 11V9a3 3 0 0 1 3-3h15"/>
            <path d="m7 22-4-4 4-4"/>
            <path d="M21 13v2a3 3 0 0 1-3 3H3"/>
        `,

        "wallet": `
            <rect x="3" y="5" width="18" height="15" rx="3"/>
            <path d="M3 9h18M16 15h2"/>
        `,

        "briefcase-business": `
            <rect x="3" y="7" width="18" height="14" rx="2"/>
            <path d="M8 7V3h8v4M3 13h18"/>
        `,

        "laptop": `
            <rect x="5" y="3" width="14" height="13" rx="2"/>
            <path d="m5 16-3 5h20l-3-5"/>
        `,

        "building-2": `
            <rect x="5" y="3" width="14" height="18" rx="1"/>
            <path d="M9 7h1M14 7h1M9 11h1M14 11h1M9 15h1M14 15h1M10 21v-3h4v3"/>
        `,

        "trending-up": `
            <path d="m3 17 6-6 4 4 8-9"/>
            <path d="M15 6h6v6"/>
        `,

        "circle-plus": `
            <circle cx="12" cy="12" r="9"/>
            <path d="M12 8v8M8 12h8"/>
        `

    };

    const dibujo = iconos[nombreIcono] || iconos["wallet"];

    return `
        <svg viewBox="0 0 24 24"
             width="22" height="22"
             fill="none"
             stroke="currentColor"
             stroke-width="1.8"
             stroke-linecap="round"
             stroke-linejoin="round"
             aria-hidden="true">

            ${dibujo}

        </svg>
    `;

}


// ==============================
// RESUMEN FINANCIERO MENSUAL
// ==============================

function calcularResumenMensual(lista, mes) {

    let ingresos = 0;
    let gastos = 0;

    for (const movimiento of lista) {

        const mesMovimiento =
            obtenerMesMovimiento(movimiento.fecha);

        if (mesMovimiento !== mes) {
            continue;
        }

        if (movimiento.tipo === "ingreso") {

            ingresos += Number(movimiento.importe);

        } else if (movimiento.tipo === "gasto") {

            gastos += Number(movimiento.importe);

        }

    }

    return {
        ingresos: ingresos,
        gastos: gastos,
        balance: ingresos - gastos
    };

}


function crearResumenMensual(lista, mes) {

    const resumen = calcularResumenMensual(lista, mes);

    const tarjeta = document.createElement("li");

    tarjeta.className = "resumen-mensual-historial";

    const claseBalance = resumen.balance >= 0
        ? "importe-ingreso"
        : "importe-gasto";

    const signoBalance = resumen.balance > 0 ? "+" : "";

    tarjeta.innerHTML = `

        <div class="indicador-mensual">

            <span>Ingresos</span>

            <strong class="importe-ingreso">
                ${formatearImporte(resumen.ingresos)}
            </strong>

        </div>

        <div class="indicador-mensual">

            <span>Gastos</span>

            <strong class="importe-gasto">
                ${formatearImporte(resumen.gastos)}
            </strong>

        </div>

        <div class="indicador-mensual">

            <span>Balance</span>

            <strong class="${claseBalance}">
                ${signoBalance}${formatearImporte(resumen.balance)}
            </strong>

        </div>

    `;

    return tarjeta;

}


// ==============================
// GESTIÓN DEL MODO OSCURO
// ==============================

const selectorTema = document.getElementById("selectorTema");


// ==============================
// ADAPTACIÓN VISUAL DE GRÁFICOS
// ==============================

function actualizarTemaGraficos() {

    const esOscuro = document.body.classList.contains(
        "modo-oscuro"
    );

    const colorTexto = esOscuro
        ? "#cbd5e1"
        : "#64748b";

    const colorBorde = esOscuro
        ? "#334155"
        : "#e2e8f0";

    const colorSuperficie = esOscuro
        ? "#1e293b"
        : "#ffffff";

    const colorIngreso = esOscuro
        ? "#4ade80"
        : "#16a34a";

    const colorGasto = esOscuro
        ? "#f87171"
        : "#dc2626";

    // Adaptamos el gráfico circular.

    if (graficoGastos !== null) {

        graficoGastos.options.plugins.legend.labels.color =
            colorTexto;

        graficoGastos.data.datasets[0].borderColor =
            colorSuperficie;

        graficoGastos.update();

    }

    // Adaptamos el gráfico mensual.

    if (graficoMensual !== null) {

        graficoMensual.options.plugins.legend.labels.color =
            colorTexto;

        graficoMensual.options.scales.x.ticks.color =
            colorTexto;

        graficoMensual.options.scales.y.ticks.color =
            colorTexto;

        graficoMensual.options.scales.x.grid.color =
            colorBorde;

        graficoMensual.options.scales.y.grid.color =
            colorBorde;

        graficoMensual.options.scales.x.border.color =
            colorBorde;

        graficoMensual.options.scales.y.border.color =
            colorBorde;

        graficoMensual.data.datasets[0].backgroundColor =
            colorIngreso;

        graficoMensual.data.datasets[1].backgroundColor =
            colorGasto;

        graficoMensual.update();

    }

}


// Aplica el tema seleccionado.


function aplicarTema(tema) {

    const esOscuro = tema === "oscuro";

    document.body.classList.toggle(
        "modo-oscuro",
        esOscuro
    );

    selectorTema.checked = esOscuro;

    // Actualizamos el resumen financiero.
    actualizarResumen();

    // Adaptamos los colores de los gráficos.
    actualizarTemaGraficos();

}


// Guarda la preferencia del usuario.

function guardarTema(tema) {

    localStorage.setItem("temaFinanzas", tema);

}

// Recupera la preferencia guardada.

function cargarTema() {

    const temaGuardado =
        localStorage.getItem("temaFinanzas") || "claro";

    aplicarTema(temaGuardado);

}

// Detecta los cambios del interruptor.

selectorTema.addEventListener("change", function () {

    const tema = selectorTema.checked
        ? "oscuro"
        : "claro";

    aplicarTema(tema);

    guardarTema(tema);

});

// Aplica el tema al iniciar la aplicación.

cargarTema();


// ==============================
// COPIAS DE SEGURIDAD
// ==============================

const botonBackup = document.getElementById("boton-backup");

const mensajeBackup = document.getElementById("mensaje-backup");



async function crearCopiaSeguridad() {

    try {

        // Creamos un objeto con los datos de la aplicación.

        const copia = {
            aplicacion: "Mis finanzas personales",
            version: 1,
            fechaCreacion: new Date().toISOString(),
            movimientos: movimientos,
            presupuestos: presupuestos,
            preferencias: {
                tema: localStorage.getItem("temaFinanzas") || "claro"
            }
        };

        // Convertimos los datos a formato JSON.

        const contenidoJSON = JSON.stringify(copia, null, 2);

        // Generamos el nombre del archivo.

        const fecha = new Date();

        const anio = fecha.getFullYear();

        const mes = String(fecha.getMonth() + 1).padStart(2, "0");

        const dia = String(fecha.getDate()).padStart(2, "0");

        const nombreArchivo =
            `mis-finanzas-backup-${anio}-${mes}-${dia}.json`;

        // Creamos el archivo de copia de seguridad.

        const archivo = new File(
            [contenidoJSON],
            nombreArchivo,
            { type: "application/json" }
        );

        // Detectamos dispositivos móviles de Apple.

        const esDispositivoApple =
            /iPhone|iPad|iPod/.test(navigator.userAgent) ||
            (
                navigator.platform === "MacIntel" &&
                navigator.maxTouchPoints > 1
            );

        // Comprobamos si podemos compartir archivos.

        const puedeCompartir =
            esDispositivoApple &&
            typeof navigator.share === "function" &&
            typeof navigator.canShare === "function" &&
            navigator.canShare({ files: [archivo] });

        // En iPhone o iPad abrimos el menú nativo.

        if (puedeCompartir) {

            try {

                await navigator.share({
                    files: [archivo]
                });

                mensajeBackup.textContent =
                    "Archivo compartido correctamente. Verificá dónde lo guardaste.";

                mensajeBackup.className = "mensaje-backup-exito";

                mostrarToast(
                    "Copia de seguridad generada",
                    "Verificá que el archivo esté en la ubicación elegida.",
                    "exito"
                );

                return;

            } catch (error) {

                if (error.name === "AbortError") {

                    mensajeBackup.textContent =
                        "Se canceló la operación o no se seleccionó un destino.";

                    mensajeBackup.className = "";

                    mostrarToast(
                        "Operación cancelada",
                        "Tus datos permanecen intactos.",
                        "info"
                    );

                    return;

                }

                // Si no se puede compartir, intentamos descargar.

                console.warn(
                    "No se pudo compartir el archivo.",
                    error
                );

            }

        }

        // Descarga tradicional para Windows y otros dispositivos.

        const url = URL.createObjectURL(archivo);

        const enlace = document.createElement("a");

        enlace.href = url;

        enlace.download = nombreArchivo;

        document.body.appendChild(enlace);

        enlace.click();

        enlace.remove();

        setTimeout(function () {
            URL.revokeObjectURL(url);
        }, 1000);

        mensajeBackup.textContent =
            "Descarga iniciada. Verificá que el archivo se haya guardado.";

        mensajeBackup.className = "mensaje-backup-exito";

        mostrarToast(
            "Copia de seguridad generada",
            "Se inició la descarga de tu archivo JSON.",
            "exito"
        );

    } catch (error) {

        console.error(
            "Error al crear la copia de seguridad.",
            error
        );

        mensajeBackup.textContent =
            "No se pudo generar la copia de seguridad.";

        mensajeBackup.className = "mensaje-backup-error";

        mostrarToast(
            "Error en la copia de seguridad",
            "No se pudo generar el archivo. Intentá nuevamente.",
            "error"
        );

    }

}


// Detectamos el clic del usuario.

botonBackup.addEventListener("click", crearCopiaSeguridad);

// ==============================
// RESTAURACIÓN DE DATOS
// ==============================

const botonRestaurar =
    document.getElementById("boton-restaurar");

const archivoRestaurar =
    document.getElementById("archivo-restaurar");

const mensajeRestauracion =
    document.getElementById("mensaje-restauracion");

const accionesRestauracion =
document.getElementById("acciones-restauracion");

const botonConfirmarRestauracion =
document.getElementById("boton-confirmar-restauracion");

const botonCancelarRestauracion =
document.getElementById("boton-cancelar-restauracion");

// Guardamos temporalmente la copia validada.

let copiaPendiente = null;


// Abrimos el selector de archivos.

botonRestaurar.addEventListener("click", function () {

    archivoRestaurar.value = "";

    archivoRestaurar.click();

});



function validarCopiaSeguridad(copia) {

    // Validamos la estructura general.

    if (
        !copia ||
        typeof copia !== "object" ||
        copia.aplicacion !== "Mis finanzas personales" ||
        copia.version !== 1 ||
        !Array.isArray(copia.movimientos) ||
        !Array.isArray(copia.presupuestos)
    ) {
        return false;
    }

    // Comprobamos que las fechas sean reales.

    function fechaValida(fecha) {

        if (fecha === null) {
            return true;
        }

        if (
            typeof fecha !== "string" ||
            !/^\d{4}-\d{2}-\d{2}$/.test(fecha)
        ) {
            return false;
        }

        const fechaConvertida = new Date(fecha);

        return (
            !Number.isNaN(fechaConvertida.getTime()) &&
            fechaConvertida.toISOString().slice(0, 10) === fecha
        );

    }

    // Validamos los movimientos.

    const movimientosValidos = copia.movimientos.every(
        movimiento =>

            movimiento !== null &&
            typeof movimiento === "object" &&
            typeof movimiento.id === "string" &&
            movimiento.id.trim() !== "" &&
            typeof movimiento.descripcion === "string" &&
            movimiento.descripcion.trim() !== "" &&
            typeof movimiento.categoria === "string" &&
            movimiento.categoria.trim() !== "" &&
            Number.isFinite(movimiento.importe) &&
            movimiento.importe > 0 &&
            (
                movimiento.tipo === "ingreso" ||
                movimiento.tipo === "gasto"
            ) &&
            fechaValida(movimiento.fecha)

    );

    if (!movimientosValidos) {
        return false;
    }

    // Evitamos identificadores duplicados.

    const ids = copia.movimientos.map(
        movimiento => movimiento.id
    );

    if (new Set(ids).size !== ids.length) {
        return false;
    }

    // Validamos los presupuestos.

    const presupuestosValidos = copia.presupuestos.every(
        presupuesto =>

            presupuesto !== null &&
            typeof presupuesto === "object" &&
            typeof presupuesto.mes === "string" &&
            /^\d{4}-(0[1-9]|1[0-2])$/.test(presupuesto.mes) &&
            typeof presupuesto.categoria === "string" &&
            presupuesto.categoria.trim() !== "" &&
            Number.isFinite(presupuesto.importe) &&
            presupuesto.importe > 0

    );

    if (!presupuestosValidos) {
        return false;
    }

    // Evitamos presupuestos duplicados.

    const clavesPresupuestos = copia.presupuestos.map(
        presupuesto => JSON.stringify([
            presupuesto.mes,
            presupuesto.categoria
        ])
    );

    if (
        new Set(clavesPresupuestos).size !==
        clavesPresupuestos.length
    ) {
        return false;
    }

    // Validamos la apariencia.

    return Boolean(
        copia.preferencias &&
        (
            copia.preferencias.tema === "claro" ||
            copia.preferencias.tema === "oscuro"
        )
    );

}


// Detectamos el archivo seleccionado.



archivoRestaurar.addEventListener("change", async function () {

    const archivo = archivoRestaurar.files[0];

    // Reiniciamos cualquier restauración anterior.

    copiaPendiente = null;

    accionesRestauracion.hidden = true;

    mensajeRestauracion.textContent = "";

    mensajeRestauracion.className = "";

    if (!archivo) {
        return;
    }

    try {

        // Leemos el archivo seleccionado.

        const contenido = await archivo.text();

        // Convertimos el JSON en un objeto.

        const copia = JSON.parse(contenido);

        // Validamos su contenido.

        if (!validarCopiaSeguridad(copia)) {

            mensajeRestauracion.textContent =
                "El archivo no es una copia de seguridad compatible.";

            mensajeRestauracion.className =
                "mensaje-restauracion-error";

            mostrarToast(
                "Archivo no válido",
                "El archivo no es una copia de seguridad compatible.",
                "error"
            );

            return;

        }

        // Guardamos temporalmente la copia válida.

        copiaPendiente = copia;

        // Mostramos el resumen de los datos.

        mensajeRestauracion.textContent =
            "Copia de seguridad válida.\n\n" +
            "Movimientos: " + copia.movimientos.length + "\n" +
            "Presupuestos: " + copia.presupuestos.length + "\n" +
            "Apariencia: " + copia.preferencias.tema + "\n" +
            "Versión: " + copia.version;

        mensajeRestauracion.className =
            "mensaje-restauracion-exito";

        // Mostramos los botones de confirmación.

        accionesRestauracion.hidden = false;

        // Mostramos la notificación informativa.

        mostrarToast(
            "Copia de seguridad válida",
            "Revisá los datos y confirmá la restauración.",
            "info"
        );

    } catch (error) {

        copiaPendiente = null;

        accionesRestauracion.hidden = true;

        mensajeRestauracion.textContent =
            "No se pudo leer o interpretar el archivo JSON.";

        mensajeRestauracion.className =
            "mensaje-restauracion-error";

        mostrarToast(
            "Error de lectura",
            "No se pudo leer o interpretar el archivo seleccionado.",
            "error"
        );

        console.error(error);

    }

});


// Cancelamos la restauración pendiente.


function cancelarRestauracion() {

    copiaPendiente = null;

    archivoRestaurar.value = "";

    accionesRestauracion.hidden = true;

    mensajeRestauracion.className = "";

    mensajeRestauracion.textContent =
        "Restauración cancelada. Tus datos no se han modificado.";

    mostrarToast(
        "Restauración cancelada",
        "Tus datos permanecen intactos.",
        "info"
    );

}

botonCancelarRestauracion.addEventListener(
    "click",
    cancelarRestauracion
);


// Solicitamos confirmación antes de restaurar.



botonConfirmarRestauracion.addEventListener("click", async function () {

    if (!copiaPendiente) {
        return;
    }

    // Conservamos la copia seleccionada.

    const copiaSeleccionada = copiaPendiente;

    // Solicitamos confirmación mediante nuestro modal.

    const confirmado = await mostrarConfirmacion(

        "Restaurar copia de seguridad",

        "Esta acción reemplazará todos tus movimientos, " +
        "presupuestos y preferencias actuales. " +
        "Te recomendamos crear una copia de seguridad " +
        "de tus datos actuales antes de continuar.",

        "Restaurar",

        "!"

    );

    if (!confirmado) {
        return;
    }

    // Comprobamos que la copia seleccionada no haya cambiado.

    if (copiaPendiente !== copiaSeleccionada) {

        mostrarToast(
            "Restauración interrumpida",
            "Volvé a seleccionar la copia de seguridad.",
            "advertencia"
        );

        return;

    }

    // Restauramos los datos.

    restaurarCopiaSeguridad(copiaSeleccionada);

});



// ==============================
// RESTAURACIÓN EFECTIVA
// ==============================


function restaurarCopiaSeguridad(copia) {

    // Validamos nuevamente antes de guardar.

    if (!validarCopiaSeguridad(copia)) {

        mensajeRestauracion.textContent =
            "La copia de seguridad no es válida.";

        mensajeRestauracion.className =
            "mensaje-restauracion-error";

        mostrarToast(
            "Copia de seguridad no válida",
            "Seleccioná un archivo compatible con la aplicación.",
            "error"
        );

        return;

    }

    // Conservamos los datos anteriores por seguridad.

    let respaldoAnterior;

    try {

        respaldoAnterior = {

            movimientos: localStorage.getItem("movimientos"),

            presupuestos: localStorage.getItem("presupuestos"),

            temaFinanzas: localStorage.getItem("temaFinanzas")

        };

    } catch (error) {

        console.error(error);

        mensajeRestauracion.textContent =
            "No se pudo acceder a los datos actuales.";

        mensajeRestauracion.className =
            "mensaje-restauracion-error";

        mostrarToast(
            "Error de almacenamiento",
            "No se pudo acceder a los datos actuales.",
            "error"
        );

        return;

    }

    try {

        // Restauramos los movimientos.

        localStorage.setItem(
            "movimientos",
            JSON.stringify(copia.movimientos)
        );

        // Restauramos los presupuestos.

        localStorage.setItem(
            "presupuestos",
            JSON.stringify(copia.presupuestos)
        );

        // Restauramos la apariencia.

        localStorage.setItem(
            "temaFinanzas",
            copia.preferencias.tema
        );

    } catch (error) {

        // Intentamos recuperar los datos anteriores.

        let recuperacionCorrecta = true;

        for (const clave of Object.keys(respaldoAnterior)) {

            try {

                if (respaldoAnterior[clave] === null) {

                    localStorage.removeItem(clave);

                } else {

                    localStorage.setItem(
                        clave,
                        respaldoAnterior[clave]
                    );

                }

            } catch (errorRecuperacion) {

                recuperacionCorrecta = false;

                console.error(errorRecuperacion);

            }

        }

        mensajeRestauracion.textContent =
            recuperacionCorrecta
                ? "No se pudieron restaurar los datos. Se conservaron los anteriores."
                : "Error de almacenamiento. Utilizá tu copia de seguridad externa.";

        mensajeRestauracion.className =
            "mensaje-restauracion-error";

        mostrarToast(
            "Error de restauración",
            mensajeRestauracion.textContent,
            "error"
        );

        console.error(error);

        return;

    }

    // Informamos el resultado.

    const cantidadMovimientos = copia.movimientos.length;

    const cantidadPresupuestos = copia.presupuestos.length;

    copiaPendiente = null;

    archivoRestaurar.value = "";

    accionesRestauracion.hidden = true;

    mensajeRestauracion.textContent =
        "Datos restaurados correctamente.";

    mensajeRestauracion.className =
        "mensaje-restauracion-exito";

    // Preparamos la notificación para después de la recarga.

    const aviso = {

        titulo: "Datos restaurados",

        mensaje:
            cantidadMovimientos + " movimientos y " +
            cantidadPresupuestos + " presupuestos recuperados.",

        tipo: "exito"

    };

    try {

        sessionStorage.setItem(
            "avisoRestauracion",
            JSON.stringify(aviso)
        );

    } catch (error) {

        console.error(error);

        alert(
            aviso.titulo + "\n\n" + aviso.mensaje
        );

    }

    // Recargamos la aplicación con los datos restaurados.

    window.location.reload();

}


// ==============================
// NOTIFICACIONES TOAST
// ==============================

function mostrarToast(titulo, mensaje, tipo = "exito") {

    const contenedor =
        document.getElementById("contenedor-toast");

    const iconos = {

        exito: "✓",

        error: "!",

        info: "ⓘ",

        advertencia: "⚠"

    };

    if (!Object.hasOwn(iconos, tipo)) {
        tipo = "info";
    }

    // Creamos la notificación.

    const toast = document.createElement("div");

    toast.className = "toast toast-" + tipo;

    // Creamos el icono.

    const icono = document.createElement("div");

    icono.className = "toast-icono";

    icono.textContent = iconos[tipo];

    icono.style.fontSize = "24px";

    icono.setAttribute("aria-hidden", "true");

    // Creamos el contenido.

    const contenido = document.createElement("div");

    contenido.className = "toast-contenido";

    const elementoTitulo = document.createElement("span");

    elementoTitulo.className = "toast-titulo";

    elementoTitulo.textContent = titulo;

    const elementoMensaje = document.createElement("span");

    elementoMensaje.className = "toast-mensaje";

    elementoMensaje.textContent = mensaje;

    contenido.appendChild(elementoTitulo);

    contenido.appendChild(elementoMensaje);

    // Creamos el botón de cierre.

    const cerrar = document.createElement("button");

    cerrar.type = "button";

    cerrar.className = "toast-cerrar";

    cerrar.textContent = "×";

    cerrar.setAttribute(
        "aria-label",
        "Cerrar notificación"
    );

    cerrar.addEventListener("click", function () {

        toast.remove();

    });

    // Agrupamos los elementos.

    toast.appendChild(icono);

    toast.appendChild(contenido);

    toast.appendChild(cerrar);

    // Incorporamos la notificación.

    contenedor.appendChild(toast);

    // Eliminamos la notificación después de 4 segundos.

    setTimeout(function () {

        toast.remove();

    }, 4000);

}


// ==============================
// NOTIFICACIÓN DESPUÉS DE RESTAURAR
// ==============================

window.addEventListener("load", function () {

    try {

        const avisoGuardado =
            sessionStorage.getItem("avisoRestauracion");

        if (!avisoGuardado) {
            return;
        }

        // Eliminamos el aviso para mostrarlo una sola vez.

        sessionStorage.removeItem("avisoRestauracion");

        const aviso = JSON.parse(avisoGuardado);

        mostrarToast(
            aviso.titulo,
            aviso.mensaje,
            aviso.tipo
        );

    } catch (error) {

        console.error(
            "Error al recuperar la notificación.",
            error
        );

    }

});


// ==============================
// MODAL DE CONFIRMACIÓN
// ==============================

function mostrarConfirmacion(
    titulo,
    mensaje,
    textoConfirmar = "Confirmar",
    icono = "!"
) {

    return new Promise(function (resolve) {

        const modal =
            document.getElementById("modal-confirmacion");

        const botonCancelar =
            document.getElementById("modal-cancelar");

        const botonConfirmar =
            document.getElementById("modal-confirmar");

        // Evitamos abrir dos confirmaciones simultáneas.

        if (modal.open) {

            resolve(false);

            return;

        }

        // Personalizamos el contenido del modal.

        document.getElementById("modal-titulo").textContent =
            titulo;

        document.getElementById("modal-mensaje").textContent =
            mensaje;

        document.getElementById("modal-icono").textContent =
            icono;

        botonConfirmar.textContent =
            textoConfirmar;

        // Configuramos las acciones de los botones.

        botonCancelar.onclick = function () {

            modal.close("cancelar");

        };

        botonConfirmar.onclick = function () {

            modal.close("confirmar");

        };

        // Reiniciamos el resultado anterior.

        modal.returnValue = "cancelar";

        // Obtenemos el resultado cuando se cierra.

        modal.addEventListener("close", function () {

            botonCancelar.onclick = null;

            botonConfirmar.onclick = null;

            resolve(
                modal.returnValue === "confirmar"
            );

        }, { once: true });

        // Abrimos el modal.

        modal.showModal();

    });

}



// ==============================
// REGISTRO DEL SERVICE WORKER
// ==============================

if (
    "serviceWorker" in navigator &&
    window.location.protocol !== "file:"
) {

    window.addEventListener("load", function () {

        navigator.serviceWorker.register("./sw.js")

            .then(function (registro) {

                console.log(
                    "Service Worker registrado correctamente:",
                    registro.scope
                );

            })

            .catch(function (error) {

                console.error(
                    "Error al registrar el Service Worker:",
                    error
                );

            });

    });

}
