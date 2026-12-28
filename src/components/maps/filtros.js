// Filtros por territorio (Tarea 6, paso 4). Funciones puras para probarlas con node --test.
//
// Cada geovisor define sus filtros en la ficha:
//   filtros: [{ id: "canton", etiqueta: "Cantón", capa: "empresas-circulos", campo: "canton" }]
// El filtro deja en la capa solo las entidades con ese valor. El mapa, la leyenda, las tablas
// y la descarga usan los datos ya filtrados. En la URL va como ?canton=Azogues.

// Valor que elige las entidades sin dato en el campo.
export const SIN_DATO = "sin-datos";
// Nombres que ya usa la URL de la vista (paso 3): un filtro no puede llamarse así.
export const PARAMETROS_RESERVADOS = ["capa", "z", "lat", "lng"];
const LARGO_MAX = 100;

const esVacio = (v) => v === null || v === undefined || v === "";

// Opciones del filtro. Si la capa colorea por categorías ese mismo campo (por ejemplo, los
// niveles de Bellavista), se usan sus etiquetas; si no, los valores que hay en los datos.
// "Sin datos" aparece solo si alguna entidad no tiene el campo.
export function opcionesFiltro(filtro, capa, entidades = []) {
    const hayVacios = entidades.some((e) => esVacio(e.properties?.[filtro.campo]));
    const clasificacion = capa?.clasificacion;
    let opciones;
    if (clasificacion?.tipo === "categorias" && clasificacion.campo === filtro.campo) {
        opciones = (clasificacion.categorias || []).map((c) => ({ valor: String(c.valor), etiqueta: c.etiqueta }));
    } else {
        const valores = new Set(entidades.map((e) => e.properties?.[filtro.campo]).filter((v) => !esVacio(v)).map(String));
        opciones = [...valores]
            .sort((a, b) => a.localeCompare(b, "es", { numeric: true }))
            .map((v) => ({ valor: v, etiqueta: v }));
    }
    if (hayVacios) opciones.push({ valor: SIN_DATO, etiqueta: clasificacion?.sinDatos?.etiqueta || "Sin datos" });
    return opciones.map((o) => ({
        ...o,
        cantidad: entidades.filter((e) => cumpleFiltro(e, filtro.campo, o.valor)).length,
    }));
}

export function cumpleFiltro(entidad, campo, valor) {
    const v = entidad?.properties?.[campo];
    return valor === SIN_DATO ? esVacio(v) : !esVacio(v) && String(v) === valor;
}

// Opciones de cada filtro, calculadas con los datos sin filtrar.
export function opcionesDeFiltros(config, datos) {
    const capas = new Map((config.capas || []).map((c) => [c.id, c]));
    return Object.fromEntries((config.filtros || []).map((f) => [f.id, opcionesFiltro(f, capas.get(f.capa), datos[f.capa])]));
}

// Deja solo los valores elegidos que existen entre las opciones. Lo demás se descarta.
export function seleccionValida(filtros = [], seleccion = {}, opciones = {}) {
    const valida = {};
    filtros.forEach((f) => {
        const valor = seleccion[f.id];
        if (valor && (opciones[f.id] || []).some((o) => o.valor === valor)) valida[f.id] = valor;
    });
    return valida;
}

// Devuelve los datos con los filtros aplicados; las capas sin filtro quedan igual.
export function aplicarFiltros(datos, filtros = [], seleccion = {}) {
    const resultado = { ...datos };
    filtros.forEach((f) => {
        const valor = seleccion[f.id];
        if (valor && resultado[f.capa]) resultado[f.capa] = resultado[f.capa].filter((e) => cumpleFiltro(e, f.campo, valor));
    });
    return resultado;
}

// Textos como "Cantón: Azogues" para mostrar el filtro activo y ponerlo en la descarga.
export function describirFiltros(filtros = [], seleccion = {}, opciones = {}, capa) {
    return filtros
        .filter((f) => seleccion[f.id] && (!capa || f.capa === capa))
        .map((f) => {
            const opcion = (opciones[f.id] || []).find((o) => o.valor === seleccion[f.id]);
            return `${f.etiqueta}: ${opcion?.etiqueta ?? seleccion[f.id]}`;
        });
}

// Valores de los filtros que trae la URL, sin validar (las opciones dependen de los datos).
export function leerFiltros(parametros, filtros = []) {
    const seleccion = {};
    filtros.forEach((f) => {
        if (PARAMETROS_RESERVADOS.includes(f.id)) return;
        const valor = parametros?.get(f.id);
        if (valor && valor.length <= LARGO_MAX) seleccion[f.id] = valor;
    });
    return seleccion;
}

// Escribe los filtros en los parámetros; los que no están elegidos se quitan.
export function escribirFiltros(parametros, filtros = [], seleccion = {}) {
    const resultado = new URLSearchParams(parametros);
    filtros.forEach((f) => {
        if (PARAMETROS_RESERVADOS.includes(f.id)) return;
        if (seleccion[f.id]) resultado.set(f.id, seleccion[f.id]);
        else resultado.delete(f.id);
    });
    return resultado.toString().replace(/%2C/gi, ",");
}
