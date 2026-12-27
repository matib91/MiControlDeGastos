
// Nombre y versión de nuestra caché.

const NOMBRE_CACHE = "micontroldegastos-v3";


// Archivos necesarios para funcionar sin Internet.

const ARCHIVOS_CACHE = [
    "./",
    "./index.html",
    "./style.css",
    "./script.js",
    "./manifest.json",
    "./libs/chart.umd.min.js",
    "./icons/icon-192.png",
    "./icons/icon-512.png",
    "./icons/apple-touch-icon.png"
];


// Instalación del Service Worker.

self.addEventListener("install", function (evento) {

    evento.waitUntil(

        caches.open(NOMBRE_CACHE)
            .then(function (cache) {

                return cache.addAll(ARCHIVOS_CACHE);

            })

    );

});


// Activación y eliminación de cachés antiguas.

self.addEventListener("activate", function (evento) {

    evento.waitUntil(

        caches.keys()
            .then(function (nombres) {

                return Promise.all(

                    nombres
                        .filter(function (nombre) {

                            return nombre.startsWith(
                                "micontroldegastos-"
                            ) && nombre !== NOMBRE_CACHE;

                        })
                        .map(function (nombre) {

                            return caches.delete(nombre);

                        })

                );

            })
            .then(function () {

                return self.clients.claim();

            })

    );

});


// Gestión de las solicitudes de archivos.

self.addEventListener("fetch", function (evento) {

    // Solo gestionamos solicitudes GET.

    if (evento.request.method !== "GET") {
        return;
    }

    // Solo gestionamos archivos de nuestro servidor.

    if (new URL(evento.request.url).origin !== self.location.origin) {
        return;
    }

    evento.respondWith(

        caches.open(NOMBRE_CACHE)
            .then(async function (cache) {

                // Buscamos primero en la caché.

                const respuestaGuardada =
                    await cache.match(evento.request);

                if (respuestaGuardada) {
                    return respuestaGuardada;
                }

                // Si no está guardado, buscamos en Internet.

                try {

                    return await fetch(evento.request);

                } catch (error) {

                    // Recuperamos la página principal si estamos offline.

                    if (evento.request.mode === "navigate") {

                        const pagina =
                            await cache.match("./index.html");

                        if (pagina) {
                            return pagina;
                        }

                    }

                    return new Response(
                        "Recurso no disponible sin conexión.",
                        { status: 503 }
                    );

                }

            })

    );

});
