// Campos de la ficha metodológica de un geovisor, en el orden en que se muestran.
// Los nombres son los de la convención (docs/arquitectura.md, sección 5.5).
export const CAMPOS_FICHA = [
    { campo: "observatorio", etiqueta: "Observatorio" },
    { campo: "objetivo", etiqueta: "Objetivo" },
    { campo: "fuente", etiqueta: "Fuente de los datos" },
    { campo: "periodo", etiqueta: "Año o período" },
    { campo: "cobertura", etiqueta: "Cobertura" },
    { campo: "unidad", etiqueta: "Unidad" },
    { campo: "metodo", etiqueta: "Método" },
    { campo: "clasificacion", etiqueta: "Clasificación" },
    { campo: "limitaciones", etiqueta: "Limitaciones" },
    { campo: "ultimaActualizacion", etiqueta: "Última actualización" },
    { campo: "comoCitar", etiqueta: "Cómo citar" },
    { campo: "contacto", etiqueta: "Contacto" },
];

// Devuelve las filas de la ficha que tienen texto, en el orden de CAMPOS_FICHA.
// Si la ficha no trae observatorio, se usa el del geovisor.
export function filasFicha(ficha, observatorioGeovisor) {
    if (!ficha) return [];
    const datos = { observatorio: observatorioGeovisor, ...ficha };
    return CAMPOS_FICHA
        .map(({ campo, etiqueta }) => ({ campo, etiqueta, texto: String(datos[campo] ?? "").trim() }))
        .filter((fila) => fila.texto !== "");
}
