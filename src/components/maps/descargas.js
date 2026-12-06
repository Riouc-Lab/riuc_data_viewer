// Descargas de los geovisores (Tarea 6, paso 2). Funciones puras: no tocan el navegador,
// para probarlas con node --test. BotonDescarga.jsx las usa para crear el archivo.

// Separador del CSV. Excel en español suele usar ";" como separador de listas.
export const SEPARADOR_CSV = ";";
// BOM: hace que Excel lea el archivo como UTF-8 y muestre bien tildes y "ñ".
const BOM = "﻿";
const FIN_LINEA = "\r\n";

const esVacio = (v) => v === null || v === undefined || v === "";

// Evita que Excel ejecute como fórmula un texto que empieza con = + - @ (inyección CSV).
function neutralizarFormula(texto) {
    return /^[=+\-@\t\r]/.test(texto) ? `'${texto}` : texto;
}

// Convierte un valor en una celda de CSV, con comillas si hace falta.
export function celdaCsv(valor, separador = SEPARADOR_CSV) {
    if (esVacio(valor)) return "";
    let texto;
    if (Array.isArray(valor)) texto = valor.filter((v) => !esVacio(v)).join(" | ");
    else if (typeof valor === "number") return Number.isFinite(valor) ? String(valor) : "";
    else texto = String(valor);
    texto = neutralizarFormula(texto);
    if (texto.includes(separador) || /["\r\n]/.test(texto)) texto = `"${texto.replace(/"/g, '""')}"`;
    return texto;
}

// Fecha AAAA-MM-DD en la hora de quien descarga (toISOString usaría UTC y en Ecuador,
// después de las 19:00, ya marcaría el día siguiente).
function fechaLocal(fecha) {
    const dos = (n) => String(n).padStart(2, "0");
    return `${fecha.getFullYear()}-${dos(fecha.getMonth() + 1)}-${dos(fecha.getDate())}`;
}

const MESES = [
    "enero", "febrero", "marzo", "abril", "mayo", "junio",
    "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

// Fecha en texto ("4 de diciembre de 2026") para el CSV: Excel y WPS convierten
// "2026-12-04" en fecha y la muestran como 12/4/2026, que se confunde día con mes.
export function fechaEnTexto(fecha = new Date()) {
    return `${fecha.getDate()} de ${MESES[fecha.getMonth()]} de ${fecha.getFullYear()}`;
}

// Ordena las entidades por un campo: números de menor a mayor, textos en orden alfabético
// español con números naturales ("2" antes que "10"). Los vacíos van al final.
export function ordenarEntidades(entidades, campo) {
    if (!campo) return [...entidades];
    const comparar = (a, b) => {
        const va = a?.properties?.[campo];
        const vb = b?.properties?.[campo];
        if (esVacio(va) || esVacio(vb)) return esVacio(va) - esVacio(vb);
        if (typeof va === "number" && typeof vb === "number") return va - vb;
        return String(va).localeCompare(String(vb), "es", { numeric: true });
    };
    return [...entidades].sort(comparar);
}

// Campo por el que se ordenan las filas: el de la ficha o, si no lo dice, el primero.
function campoOrden({ ordenarPor, campos = [] } = {}) {
    return ordenarPor || campos[0]?.campo;
}

// Fuente, período y cita del geovisor, tomados de su ficha metodológica.
export function metadatosDescarga(config, fecha = new Date()) {
    const ficha = config.fichaMetodologica || {};
    return {
        geovisor: config.titulo || "",
        observatorio: ficha.observatorio || config.observatorio || "",
        fuente: ficha.fuente || "",
        periodo: ficha.periodo || "",
        comoCitar: ficha.comoCitar || "",
        descargado: fechaLocal(fecha),
    };
}

// Solo los campos que la ficha permite descargar, en su orden.
function propiedadesPermitidas(propiedades, campos) {
    return Object.fromEntries(campos.map(({ campo }) => [campo, esVacio(propiedades?.[campo]) ? null : propiedades[campo]]));
}

// CSV: metadatos, significado de cada campo y la tabla. Devuelve el texto con BOM.
export function generarCsv(config, entidades, { fecha, separador = SEPARADOR_CSV, filtros = [] } = {}) {
    const { campos = [] } = config.descarga || {};
    const meta = metadatosDescarga(config, fecha);
    const fila = (valores) => valores.map((v) => celdaCsv(v, separador)).join(separador);

    const lineas = [
        fila(["Geovisor", meta.geovisor]),
        fila(["Observatorio", meta.observatorio]),
        fila(["Fuente", meta.fuente || "Sin dato"]),
        fila(["Período", meta.periodo || "Sin dato"]),
        fila(["Cómo citar", meta.comoCitar || "Sin dato"]),
        fila(["Descargado", fechaEnTexto(fecha)]),
        // Solo si hay un filtro activo (paso 4), para que se sepa que el archivo no tiene todo.
        ...(filtros.length ? [fila(["Filtro", filtros.join("; ")])] : []),
        "",
        fila(["Campo", "Descripción"]),
        ...campos.map((c) => fila([c.etiqueta || c.campo, c.descripcion || ""])),
        "",
        fila(campos.map((c) => c.etiqueta || c.campo)),
        ...ordenarEntidades(entidades, campoOrden(config.descarga)).map((e) => fila(campos.map((c) => e.properties?.[c.campo]))),
    ];
    return BOM + lineas.join(FIN_LINEA) + FIN_LINEA;
}

// GeoJSON con los mismos campos y los metadatos en "metadatos".
export function generarGeoJson(config, entidades, { fecha, filtros = [] } = {}) {
    const { campos = [] } = config.descarga || {};
    const meta = metadatosDescarga(config, fecha);
    return JSON.stringify({
        type: "FeatureCollection",
        metadatos: {
            ...meta,
            ...(filtros.length ? { filtro: filtros.join("; ") } : {}),
            campos: campos.map(({ campo, etiqueta, descripcion }) => ({ campo, etiqueta: etiqueta || campo, descripcion: descripcion || "" })),
        },
        features: ordenarEntidades(entidades, campoOrden(config.descarga))
            .filter((e) => e?.geometry)
            .map((e) => ({ type: "Feature", properties: propiedadesPermitidas(e.properties, campos), geometry: e.geometry })),
    });
}

// Nombre de archivo seguro: minúsculas, sin tildes ni espacios.
export function nombreArchivo(base, extension) {
    const limpio = String(base || "datos")
        .normalize("NFD").replace(/[̀-ͯ]/g, "")
        .toLowerCase().replace(/[^a-z0-9_-]+/g, "_").replace(/^_+|_+$/g, "") || "datos";
    return `${limpio}.${extension}`;
}
