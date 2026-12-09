// Ficha del geovisor de Población del Ecuador 2020 (/proyectos/modelogeovisor): solo datos, sin código.
// Rangos fijos y con cifras redondas: el mismo color significa siempre lo mismo aunque se actualicen los datos.
const RANGOS = [
    { min: 0, max: 150000, etiqueta: "Menos de 150 000", color: "#ffffb2" },
    { min: 150000, max: 300000, etiqueta: "De 150 000 a 299 999", color: "#fecc5c" },
    { min: 300000, max: 600000, etiqueta: "De 300 000 a 599 999", color: "#fd8d3c" },
    { min: 600000, max: 1000000, etiqueta: "De 600 000 a 999 999", color: "#f03b20" },
    { min: 1000000, max: Infinity, etiqueta: "1 000 000 o más", color: "#bd0026" },
];

export const poblacion = {
    nombre: "modelogeovisor",
    titulo: "GeoVisor Población del Ecuador año 2020",
    descripcion:
        "Este proyecto consiste en una herramienta interactiva y visualmente impactante que tiene como objetivo principal proporcionar una perspectiva detallada y accesible sobre los datos relacionados con la población en el país de Ecuador. Este geovisor aprovecha las capacidades de la tecnología geoespacial y la visualización de datos para ofrecer a los usuarios una comprensión profunda de la demografía ecuatoriana en el año 2020.",
    observatorio: "Observatorio de Fenómenos Socioeconómicos",
    vistaInicial: { centro: [-1.598653, -78.180479], zoom: 6.5, fondoPorDefecto: "OpenStreetMap" },

    // Textos de ejemplo (sección 8 del informe de tareas). El responsable entregará los definitivos.
    fichaMetodologica: {
        objetivo: "Mostrar cómo se distribuye la población del Ecuador entre sus provincias.",
        fuente: "Ejemplo: proyecciones de población del INEC.",
        periodo: "Ejemplo: 2020.",
        cobertura: "Ejemplo: 24 provincias y zona no delimitada.",
        unidad: "Ejemplo: habitantes por provincia.",
        clasificacion: "Ejemplo: 5 rangos por cuantiles.",
        limitaciones: "Ejemplo: son proyecciones, no datos de censo.",
        ultimaActualizacion: "Ejemplo: noviembre de 2026.",
        comoCitar: "Ejemplo: RIOUC (2026). Geovisor Población del Ecuador 2020. Universidad Católica de Cuenca.",
        contacto: "Ejemplo: correo del observatorio.",
    },

    capas: [
        {
            id: "provincias",
            nombre: "Habitantes por provincia",
            tipo: "poligonos",
            visiblePorDefecto: true,
            geometria: "/data/provincias.geojson",
            datos: { url: "/api/poblacion", union: { geometria: "id_prov", datos: "id_provincia", campos: ["poblacion_prov"] } },
            estilo: { borde: "gray", grosor: 0.6, opacidad: 0.75 },
            clasificacion: {
                tipo: "rangos",
                campo: "poblacion_prov",
                rangos: RANGOS,
                sinDatos: { etiqueta: "Sin datos", color: "#9ca3af" },
            },
            popup: [
                { campo: "dpa_despro", etiqueta: "Provincia" },
                { campo: "poblacion_prov", etiqueta: "Población", formato: "numero" },
            ],
        },
    ],

    resumen: [
        { titulo: "Población total del Ecuador", capa: "provincias", tipo: "total", campoValor: "poblacion_prov", formato: "numero" },
        {
            titulo: "Zona no delimitada", capa: "provincias", tipo: "total", campoValor: "poblacion_prov",
            filtro: { campo: "id_prov", valor: 25 }, formato: "numero",
        },
        {
            titulo: "Población por cada provincia", capa: "provincias", tipo: "lista",
            campoEtiqueta: "dpa_despro", campoValor: "poblacion_prov", columnas: ["Provincia", "Habitantes"],
        },
    ],

    // Solo los campos que muestra el geovisor. provincias.geojson trae además datos de otros años
    // (censo 2010) que no se descargan para no mezclar fuentes.
    descarga: {
        capa: "provincias",
        formatos: ["csv", "geojson"],
        nombreArchivo: "poblacion_ecuador_2020",
        campos: [
            { campo: "id_prov", etiqueta: "Código", descripcion: "Código de la provincia (1 a 24; 25 es la zona no delimitada)" },
            { campo: "dpa_despro", etiqueta: "Provincia", descripcion: "Nombre de la provincia" },
            { campo: "poblacion_prov", etiqueta: "Habitantes", descripcion: "Habitantes de la provincia en 2020" },
        ],
    },
};
