const GRIS = "#9ca3af";
export const SIN_DATOS = { etiqueta: "Sin datos", color: GRIS };
const esVacio = (v) => v === null || v === undefined || v === "";

export function obtenerClase(valor, clasificacion) {
    if (!clasificacion) return null;
    const sinDatos = clasificacion.sinDatos || SIN_DATOS;
    if (esVacio(valor)) return sinDatos;
    if (clasificacion.tipo === "categorias") {
        return (clasificacion.categorias || []).find((c) => String(c.valor) === String(valor)) || sinDatos;
    }
    const n = Number(valor);
    if (!Number.isFinite(n)) return sinDatos;
    const rangos = clasificacion.rangos || [];
    const ultimo = rangos.length - 1;
    return rangos.find((r, i) => n >= r.min && (n < r.max || (i === ultimo && n <= r.max))) || sinDatos;
}

export function elementosLeyenda(clasificacion) {
    const lista = clasificacion.tipo === "categorias" ? clasificacion.categorias : clasificacion.rangos;
    return [...(lista || []), clasificacion.sinDatos || SIN_DATOS];
}

export function formatearValor(valor, formato) {
    if (esVacio(valor)) return "Sin datos";
    const n = Number(valor);
    if (formato === "numero" && Number.isFinite(n)) return n.toLocaleString("es-EC");
    if (formato === "moneda" && Number.isFinite(n)) return n.toLocaleString("es-EC", { style: "currency", currency: "USD" });
    return String(valor);
}

const escapar = (t) => String(t).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

export function crearPopupHtml(props, campos) {
    const filas = (campos || []).map(({ campo, etiqueta, formato, tipo }) => {
        const valor = props?.[campo];
        if (tipo === "lista") {
            const items = Array.isArray(valor) ? valor : esVacio(valor) ? [] : [valor];
            const li = items.length ? items.map((i) => `<li>${escapar(i)}</li>`).join("") : "<li>Sin datos</li>";
            return `<div>${etiqueta ? `<strong>${escapar(etiqueta)}</strong>` : ""}<ul style="margin:4px 0 0 16px;list-style:disc">${li}</ul></div>`;
        }
        return `<div><strong>${escapar(etiqueta)}:</strong> ${escapar(formatearValor(valor, formato))}</div>`;
    });
    return `<div style="font-size:13px;line-height:1.4">${filas.join("")}</div>`;
}