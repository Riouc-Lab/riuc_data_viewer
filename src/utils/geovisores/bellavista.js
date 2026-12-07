// Ficha del geovisor de ingresos de Bellavista (/proyectos/saludbucal): solo datos, sin código.
const CALOR = {
    tipo: "calor",
    grupo: "vista",
    intensidad: { campo: "nivel", min: 1, max: 5 },
    gradiente: { 0: "#d73027", 0.25: "#fc8d59", 0.5: "#fee08b", 0.75: "#91cf60", 1: "#1a9850" },
};

export const bellavista = {
    nombre: "saludbucal",
    titulo: "Geovisor Interactivo de Ingresos - Parroquia de Bellavista",
    descripcion:
        "Este geovisor interactivo permite visualizar información del ingreso promedio, en dólares (USD), en la parroquia de Bellavista. Los datos se mostrarán divididos por cuadras y categorizados en 5 clases correspondientes a distintos grupos de ingresos.",
    observatorio: "Observatorio de Salud Pública",
    vistaInicial: { centro: [-2.891565, -79.005958], zoom: 15, fondoPorDefecto: "OpenStreetMap" },

    grupos: { vista: "Ingresos de Bellavista" },

    // Textos de ejemplo (sección 8 del informe de tareas). El responsable entregará los definitivos.
    fichaMetodologica: {
        objetivo: "Mostrar el nivel de ingreso promedio por cuadra en la parroquia Bellavista de Cuenca.",
        fuente: "Ejemplo: levantamiento del Observatorio por cuadra, relacionado con la encuesta de barreras de acceso a la salud bucal.",
        periodo: "Ejemplo: 2024–2025.",
        cobertura: "Ejemplo: 155 cuadras de la parroquia Bellavista.",
        unidad: "Ejemplo: ingreso promedio mensual por cuadra, en dólares.",
        clasificacion: "Ejemplo: 5 niveles (bajo a alto) y \"Datos inconclusos\".",
        limitaciones: "Ejemplo: 31 cuadras sin dato completo; valores declarados por los encuestados.",
        ultimaActualizacion: "Ejemplo: noviembre de 2026.",
        comoCitar: "Ejemplo: RIOUC (2026). Geovisor de ingresos de Bellavista. Universidad Católica de Cuenca.",
        contacto: "Ejemplo: correo del observatorio.",
    },

    capas: [
        {
            id: "parroquias",
            nombre: "Límites de parroquias",
            tipo: "poligonos",
            visiblePorDefecto: true,
            geometria: "/data/parroquias_geojson.geojson",
            estilo: { borde: "gray", grosor: 1, opacidad: 0, alFondo: true },
        },
        {
            id: "cuadras",
            nombre: "Cuadras por nivel de ingreso",
            tipo: "poligonos",
            grupo: "vista",
            geometria: "/data/cuadras_bellavista.geojson",
            etiqueta: "id_cuadra",
            estilo: { colorEn: "ambos", grosor: 2, opacidad: 0.6, opacidadEtiqueta: 1, etiquetaSinFondo: true },
            clasificacion: {
                tipo: "categorias",
                campo: "color",
                categorias: [
                    { valor: 1, etiqueta: "Bajo", color: "#FF0000" },
                    { valor: 2, etiqueta: "Medio-bajo", color: "#FF8000" },
                    { valor: 3, etiqueta: "Medio", color: "#FFFF00" },
                    { valor: 4, etiqueta: "Medio-alto", color: "#80FF00" },
                    { valor: 5, etiqueta: "Alto", color: "#00CC00" },
                ],
                sinDatos: { etiqueta: "Datos inconclusos", color: "#999999" },
            },
            popup: [
                { campo: "nombre", etiqueta: "Cuadra" },
                { campo: "descripcion", etiqueta: "Descripción", tipo: "lista" },
            ],
        },
        {
            id: "ucacue-poligonos",
            nombre: "UCACUE",
            tipo: "poligonos",
            acompana: "cuadras",
            geometria: "/data/ucacue_bellavista_poligonos.geojson",
            estilo: { colorEn: "ambos", color: "#FBFCF8", grosor: 2, opacidad: 0.2 },
            popup: [
                { campo: "nombre", etiqueta: "Lugar" },
                { campo: "descripcion", etiqueta: "Descripción" },
            ],
        },
        {
            id: "ucacue-puntos",
            nombre: "UCACUE (marcadores)",
            tipo: "puntos",
            acompana: "cuadras",
            geometria: "/data/ucacue_bellavista_puntos.geojson",
            etiqueta: "nombre",
            estilo: { forma: "marcador", icono: { url: "/img/l-ucacue-favicon.png", tamano: [30, 30] } },
            popup: [
                { campo: "nombre", etiqueta: "Lugar" },
                { campo: "descripcion", etiqueta: "Descripción" },
            ],
        },
        { ...CALOR, id: "calor-1", nombre: "Mapa de calor", geometria: "/data/PUNTOS_BELLAVISTA.geojson" },
        {
            ...CALOR, id: "calor-2", nombre: "Mapa de calor según la variable \"indpond\"",
            geometria: "/data/PUNTOS_BELLAVISTA2.geojson", estilo: { desenfoque: 13 },
        },
        {
            ...CALOR, id: "calor-3", nombre: "Mapa de calor según la variable \"indmult\"",
            geometria: "/data/PUNTOS_BELLAVISTA3.geojson", estilo: { desenfoque: 13 },
        },
    ],
};
