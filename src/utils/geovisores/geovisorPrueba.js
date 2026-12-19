// Ficha de prueba de la plantilla: solo datos, sin código.
export const geovisorPrueba = {
    nombre: "geovisor-prueba",
    titulo: "Geovisor de prueba de la plantilla",
    descripcion: "Geovisor para comprobar todas las funciones de la plantilla común.",
    observatorio: "Observatorio de Fenómenos Socioeconómicos",
    vistaInicial: { centro: [-2.6, -79.0], zoom: 8, fondoPorDefecto: "OpenStreetMap" },

    grupos: { "empresas-canar": "Empresas de Cañar", calor: "Mapas de calor de Bellavista" },

    capas: [
        {
            id: "provincias",
            nombre: "Población por provincia",
            tipo: "poligonos",
            visiblePorDefecto: true,
            geometria: "/data/provincias.geojson",
            datos: { url: "/api/poblacion", union: { geometria: "id_prov", datos: "id_provincia" } },
            clasificacion: {
                tipo: "rangos",
                campo: "poblacion_prov",
                rangos: [
                    { min: 0, max: 200000, etiqueta: "Menos de 200 000", color: "#fef0d9" },
                    { min: 200000, max: 500000, etiqueta: "200 000 a 500 000", color: "#fdcc8a" },
                    { min: 500000, max: 1000000, etiqueta: "500 000 a 1 millón", color: "#fc8d59" },
                    { min: 1000000, max: 3000000, etiqueta: "1 a 3 millones", color: "#e34a33" },
                    { min: 3000000, max: 10000000, etiqueta: "Más de 3 millones", color: "#b30000" },
                ],
                sinDatos: { etiqueta: "Sin datos", color: "#9ca3af" },
            },
            popup: [
                { campo: "dpa_despro", etiqueta: "Provincia" },
                { campo: "poblacion_prov", etiqueta: "Habitantes", formato: "numero" },
            ],
        },
        {
            id: "cuadras",
            nombre: "Cuadras de Bellavista",
            tipo: "poligonos",
            geometria: "/data/cuadras_bellavista.geojson",
            etiqueta: "id_cuadra",
            clasificacion: {
                tipo: "categorias",
                campo: "color",
                categorias: [
                    { valor: 1, etiqueta: "Nivel 1 (bajo)", color: "#d73027" },
                    { valor: 2, etiqueta: "Nivel 2 (medio-bajo)", color: "#fc8d59" },
                    { valor: 3, etiqueta: "Nivel 3 (medio)", color: "#fee08b" },
                    { valor: 4, etiqueta: "Nivel 4 (medio-alto)", color: "#91cf60" },
                    { valor: 5, etiqueta: "Nivel 5 (alto)", color: "#1a9850" },
                ],
                sinDatos: { etiqueta: "Datos inconclusos", color: "#9ca3af" },
            },
            popup: [
                { campo: "nombre", etiqueta: "Cuadra" },
                { campo: "descripcion", etiqueta: "Descripción", tipo: "lista" },
            ],
        },
        {
            id: "empresas-circulos",
            nombre: "Círculos de 300 m",
            tipo: "puntos",
            grupo: "empresas-canar",
            visiblePorDefecto: true,
            geometria: "/data/empresas_canar.geojson",
            datos: {
                url: "/api/canarencuesta",
                union: { geometria: "id_empresa", datos: "id_empresa", campos: ["canton", "parroquia"] },
            },
            estilo: { forma: "circulo", radio: 300, color: "#dc2626" },
            popup: [
                { campo: "nombre", etiqueta: "Organización" },
                { campo: "actividad", etiqueta: "Actividad" },
                { campo: "canton", etiqueta: "Cantón" },
            ],
        },
        {
            id: "empresas-marcadores",
            nombre: "Marcadores con ícono",
            tipo: "puntos",
            grupo: "empresas-canar",
            geometria: "/data/empresas_canar.geojson",
            etiqueta: "nombre",
            estilo: { forma: "marcador", icono: { url: "/img/l-ucacue-favicon.png", tamano: [28, 28] } },
            popup: [{ campo: "nombre", etiqueta: "Organización" }],
        },
        ...["PUNTOS_BELLAVISTA", "PUNTOS_BELLAVISTA2", "PUNTOS_BELLAVISTA3"].map((archivo, i) => ({
            id: `calor-${i + 1}`,
            nombre: `Mapa de calor ${i + 1}`,
            tipo: "calor",
            grupo: "calor",
            geometria: `/data/${archivo}.geojson`,
            intensidad: { campo: "nivel", min: 1, max: 5 },
            gradiente: { 0: "#d73027", 0.25: "#fc8d59", 0.5: "#fee08b", 0.75: "#91cf60", 1: "#1a9850" },
        })),
    ],

    resumen: [
        { titulo: "Población total", capa: "provincias", tipo: "total", campoValor: "poblacion_prov", formato: "numero" },
        { titulo: "Zona no delimitada", capa: "provincias", tipo: "total", campoValor: "poblacion_prov", filtro: { campo: "id_prov", valor: 25 }, formato: "numero" },
        { titulo: "Población por provincia", capa: "provincias", tipo: "lista", campoEtiqueta: "dpa_despro", campoValor: "poblacion_prov", columnas: ["Provincia", "Habitantes"] },
        { titulo: "Empresas por cantón", capa: "empresas-circulos", tipo: "conteo", agruparPor: "canton", columnas: ["Cantón", "Empresas"] },
    ],

    // Filtros por territorio (paso 4): los mismos que tendrán Cañar y Bellavista.
    filtros: [
        { id: "canton", etiqueta: "Cantón", capa: "empresas-circulos", campo: "canton" },
        { id: "nivel", etiqueta: "Nivel de ingreso", capa: "cuadras", campo: "color" },
    ],

    // Prueba de descargas con textos que tienen tildes y "ñ" (cantones de Cañar).
    descarga: {
        capa: "empresas-circulos",
        formatos: ["csv", "geojson"],
        nombreArchivo: "prueba_empresas_canar",
        campos: [
            { campo: "id_empresa", etiqueta: "Código", descripcion: "Número de la organización" },
            { campo: "nombre", etiqueta: "Organización", descripcion: "Nombre de la organización productiva" },
            { campo: "actividad", etiqueta: "Actividad", descripcion: "Actividad principal" },
            { campo: "canton", etiqueta: "Cantón", descripcion: "Cantón donde se ubica" },
            { campo: "parroquia", etiqueta: "Parroquia", descripcion: "Parroquia donde se ubica" },
        ],
    },
};