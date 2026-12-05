// Ficha del geovisor de Población del Ecuador 2020 (/proyectos/modelogeovisor): solo datos, sin código.
// Los colores por número de provincia son los de la página anterior; el paso 8 los cambia a rangos de habitantes.
const COLORES = [
    "blue", "green", "red", "yellow", "purple", "orange", "brown", "pink", "gray", "cyan", "magenta", "olive",
    "lime", "teal", "indigo", "maroon", "navy", "azure", "aquamarine", "beige", "bisque", "blanchedalmond",
    "blueviolet", "burlywood",
];
const PROVINCIAS = [
    "Azuay", "Bolívar", "Cañar", "Carchi", "Cotopaxi", "Chimborazo", "El Oro", "Esmeraldas", "Guayas", "Imbabura",
    "Loja", "Los Ríos", "Manabí", "Morona Santiago", "Napo", "Pastaza", "Pichincha", "Tungurahua",
    "Zamora Chinchipe", "Galápagos", "Sucumbíos", "Orellana", "Santo Domingo de los Tsáchilas", "Santa Elena",
];

export const poblacion = {
    nombre: "modelogeovisor",
    titulo: "GeoVisor Población del Ecuador año 2020",
    descripcion:
        "Este proyecto consiste en una herramienta interactiva y visualmente impactante que tiene como objetivo principal proporcionar una perspectiva detallada y accesible sobre los datos relacionados con la población en el país de Ecuador. Este geovisor aprovecha las capacidades de la tecnología geoespacial y la visualización de datos para ofrecer a los usuarios una comprensión profunda de la demografía ecuatoriana en el año 2020.",
    observatorio: "Observatorio de Fenómenos Socioeconómicos",
    vistaInicial: { centro: [-1.598653, -78.180479], zoom: 6.5, fondoPorDefecto: "OpenStreetMap" },

    capas: [
        {
            id: "provincias",
            nombre: "Provincias",
            tipo: "poligonos",
            visiblePorDefecto: true,
            geometria: "/data/provincias.geojson",
            datos: { url: "/api/poblacion", union: { geometria: "id_prov", datos: "id_provincia", campos: ["poblacion_prov"] } },
            estilo: { borde: "gray", grosor: 0.6, opacidad: 0.4 },
            clasificacion: {
                tipo: "categorias",
                campo: "id_prov",
                categorias: COLORES.map((color, i) => ({ valor: i + 1, etiqueta: PROVINCIAS[i], color })),
                sinDatos: { etiqueta: "Zona no delimitada", color: "gray" },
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
