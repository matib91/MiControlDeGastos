
# Mi Control de Gastos

Aplicación web progresiva (PWA) de finanzas personales diseñada para gestionar ingresos, gastos, presupuestos y ahorros de manera sencilla, visual e intuitiva.

![Version](https://img.shields.io/badge/version-1.0-blue)
![HTML5](https://img.shields.io/badge/HTML5-E34F26)
![CSS3](https://img.shields.io/badge/CSS3-1572B6)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E)
![PWA](https://img.shields.io/badge/PWA-Ready-5A0FC8)

## Demo

Accedé a la aplicación desde cualquier dispositivo:

https://matib91.github.io/MiControlDeGastos/

## Objetivo del proyecto

Desarrollar una herramienta de gestión financiera personal que permita registrar movimientos económicos, controlar presupuestos y analizar la evolución del ahorro.

El proyecto también tiene como objetivo aplicar conocimientos de desarrollo web, análisis de datos, experiencia de usuario y gestión de productos digitales.

## Funcionalidades

### Dashboard financiero

- Saldo disponible.
- Ingresos y gastos totales.
- Tasa de ahorro.
- Distribución de gastos por categoría.
- Evolución financiera mensual.
- Filtros por año y mes.

### Gestión de movimientos

- Registro de ingresos y gastos.
- Clasificación por categorías.
- Edición y eliminación de movimientos.
- Buscador de movimientos.
- Filtros por tipo, categoría y fechas.
- Historial agrupado por mes.
- Resumen financiero mensual.

### Presupuestos

- Creación de presupuestos mensuales por categoría.
- Seguimiento del gasto acumulado.
- Indicadores visuales de consumo.
- Control de límites presupuestarios.
- Edición y eliminación de presupuestos.

### Personalización y experiencia de usuario

- Modo claro y oscuro.
- Diseño responsive.
- Navegación optimizada para dispositivos móviles.
- Notificaciones visuales personalizadas.
- Ventanas de confirmación para acciones importantes.

### Gestión de datos

- Persistencia mediante LocalStorage.
- Exportación de movimientos en CSV.
- Generación de copias de seguridad en JSON.
- Validación y restauración de copias de seguridad.

### Progressive Web App (PWA)

- Instalación desde el navegador.
- Compatibilidad con iPhone.
- Funcionamiento sin conexión a Internet.
- Gestión de caché mediante Service Worker.
- Publicación mediante GitHub Pages.

## Tecnologías utilizadas

| Tecnología | Aplicación |
|---|---|
| HTML5 | Estructura de la aplicación |
| CSS3 | Diseño visual y responsive |
| JavaScript | Lógica de negocio e interactividad |
| Chart.js | Visualización de datos financieros |
| LocalStorage | Persistencia local de datos |
| Service Worker | Caché y funcionamiento offline |
| Web App Manifest | Configuración de la PWA |
| GitHub | Control de versiones |
| GitHub Pages | Publicación y alojamiento |

## Estructura del proyecto

```text
MiControlDeGastos/
├── index.html
├── style.css
├── script.js
├── manifest.json
├── sw.js
├── README.md
├── icons/
│   ├── apple-touch-icon.png
│   ├── icon-192.png
│   └── icon-512.png
└── libs/
    └── chart.umd.min.js
```

## Instalación en iPhone

1. Abrir la aplicación desde Safari.
2. Pulsar el botón Compartir.
3. Seleccionar Añadir a pantalla de inicio.
4. Confirmar la instalación.
5. Abrir la aplicación desde su icono.

No es necesario descargar la aplicación desde App Store.

## Ejecución en entorno local

Clonar el repositorio:

```bash
git clone https://github.com/matib91/MiControlDeGastos.git
```

Acceder al directorio del proyecto:

```bash
cd MiControlDeGastos
```

Iniciar un servidor local con Python:

```bash
python -m http.server 8000
```

Abrir en el navegador:

http://localhost:8000

## Privacidad y almacenamiento

En la versión 1.0, los datos financieros se almacenan localmente en el navegador mediante LocalStorage.

La aplicación no dispone de una base de datos remota ni envía los movimientos financieros a un servidor propio.

Los datos no se sincronizan automáticamente entre dispositivos.

Se recomienda generar copias de seguridad periódicamente para evitar la pérdida de información.

## Roadmap

### Versión 1.0 - Completada

- [x] Gestión de ingresos y gastos.
- [x] Dashboard financiero.
- [x] Gestión de presupuestos.
- [x] Visualización de datos.
- [x] Modo oscuro.
- [x] Exportación CSV.
- [x] Copias de seguridad y restauración.
- [x] Implementación PWA.
- [x] Funcionamiento offline.
- [x] Publicación en GitHub Pages.
- [x] Instalación y pruebas en iPhone.

### Versión 2.0 - Planificada

- [ ] Integración con Supabase.
- [ ] Base de datos PostgreSQL.
- [ ] Registro y autenticación de usuarios.
- [ ] Inicio y cierre de sesión.
- [ ] Recuperación de contraseña.
- [ ] Seguridad mediante Row Level Security (RLS).
- [ ] Migración de datos locales a la nube.
- [ ] Sincronización entre dispositivos.
- [ ] Gestión de perfiles.
- [ ] Sincronización de operaciones offline.
- [ ] Estrategia de respaldo y recuperación de datos.

### Versión 3.0 - Evolución futura

- [ ] Movimientos recurrentes.
- [ ] Objetivos de ahorro.
- [ ] Comparativas financieras.
- [ ] Análisis avanzado de gastos.
- [ ] Automatizaciones.
- [ ] Informes financieros personalizados.

## Autor

**Matías Blotta**

Proyecto personal de desarrollo web, gestión de productos digitales y análisis de datos aplicado a las finanzas personales.

GitHub: https://github.com/matib91
