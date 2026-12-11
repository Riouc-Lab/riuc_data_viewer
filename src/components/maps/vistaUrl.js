// Enlaces que conservan la vista (Tarea 6, paso 3). Funciones puras para probarlas con node --test.
//
// Parámetros de la URL (todos opcionales):
//   capa=provincias,empresas-circulos   capas visibles, separadas por coma ("capa=" = ninguna)
//   z=8                                 zoom (entero de 1 a 19)
//   lat=-2.60000&lng=-79.00000          centro del mapa
// Un parámetro inválido se ignora y se usa el valor inicial de la ficha, sin mostrar error.

const ZOOM_MIN = 1;
const ZOOM_MAX = 19;
const DECIMALES = 5;
const LARGO_MAX = 500;
const NUMERO = /^-?\d{1,3}(\.\d+)?$/;

// Capas visibles al abrir el geovisor: las de visiblePorDefecto, y solo una por grupo.
export function visiblesIniciales(capas) {
    const visibles = {};
    const gruposUsados = new Set();
    capas.forEach((c) => {
        let visible = Boolean(c.visiblePorDefecto);
        if (visible && c.grupo) {
            if (gruposUsados.has(c.grupo)) visible = false;
            else gruposUsados.add(c.grupo);
        }
        visibles[c.id] = visible;
    });
    return visibles;
}

// Leaflet redondea el zoom a enteros (zoomSnap 1): 6.5 se muestra como 7.
const zoomInicial = (vista) => Math.round(vista.zoom);
const redondear = (n) => Number(n.toFixed(DECIMALES));

function leerNumero(texto, min, max) {
    if (typeof texto !== "string" || !NUMERO.test(texto)) return null;
    const n = Number(texto);
    return n >= min && n <= max ? n : null;
}

// "capa=a,b": todas deben existir y no puede haber dos del mismo grupo; si no, null.
function leerCapas(texto, capas) {
    if (typeof texto !== "string" || texto.length > LARGO_MAX) return null;
    const ids = texto === "" ? [] : texto.split(",");
    const porId = new Map(capas.map((c) => [c.id, c]));
    const grupos = new Set();
    for (const id of ids) {
        const capa = porId.get(id);
        if (!capa) return null;
        if (capa.grupo) {
            if (grupos.has(capa.grupo)) return null;
            grupos.add(capa.grupo);
        }
    }
    return Object.fromEntries(capas.map((c) => [c.id, ids.includes(c.id)]));
}

// Vista que pide la URL. "parametros" es un URLSearchParams (o null: vista inicial).
export function leerVista(parametros, config) {
    const vista = config.vistaInicial;
    const leer = (nombre) => parametros?.get(nombre) ?? null;

    const visibles = leerCapas(leer("capa"), config.capas) || visiblesIniciales(config.capas);
    const z = leerNumero(leer("z"), ZOOM_MIN, ZOOM_MAX);
    const lat = leerNumero(leer("lat"), -90, 90);
    const lng = leerNumero(leer("lng"), -180, 180);

    return {
        visibles,
        zoom: z === null ? zoomInicial(vista) : Math.round(z),
        // El centro solo vale si vienen lat y lng, los dos válidos.
        centro: lat === null || lng === null ? vista.centro : [lat, lng],
    };
}

// Escribe la vista en los parámetros. Lo que es igual a la vista inicial no se escribe,
// así el enlace del geovisor sin cambios queda limpio. Los demás parámetros se conservan.
export function escribirVista(parametros, { visibles, centro, zoom }, config) {
    const resultado = new URLSearchParams(parametros);
    const vista = config.vistaInicial;
    const iniciales = visiblesIniciales(config.capas);
    const ponerOQuitar = (nombre, valor, esInicial) => {
        if (esInicial) resultado.delete(nombre);
        else resultado.set(nombre, valor);
    };

    const ids = config.capas.filter((c) => visibles[c.id]).map((c) => c.id);
    ponerOQuitar("capa", ids.join(","), config.capas.every((c) => Boolean(visibles[c.id]) === iniciales[c.id]));
    ponerOQuitar("z", String(Math.round(zoom)), Math.round(zoom) === zoomInicial(vista));

    const [lat, lng] = centro.map(redondear);
    const centroInicial = lat === redondear(vista.centro[0]) && lng === redondear(vista.centro[1]);
    ponerOQuitar("lat", lat.toFixed(DECIMALES), centroInicial);
    ponerOQuitar("lng", lng.toFixed(DECIMALES), centroInicial);

    // Las comas se pueden dejar sin codificar en la URL y se leen mejor.
    return resultado.toString().replace(/%2C/gi, ",");
}
