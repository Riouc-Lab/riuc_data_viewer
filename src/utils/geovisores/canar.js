// Ficha del geovisor de empresas de Cañar (/proyectos/canar): solo datos, sin código.
// Cantón y parroquia de cada empresa vienen de la encuesta (ver docs/datos-geovisores.md).
export const canar = {
    nombre: "canar",
    titulo: "Geovisor Interactivo Empresarial de la Provincia de Cañar",
    descripcion:
        "Este geovisor interactivo de la provincia de Cañar permite visualizar información geográfica y estadística detallada sobre diversas empresas presentes en la región. La herramienta ofrece datos precisos sobre sectores clave como agricultura, comercio, mano de obra, agropecuaria, biocombustibles, y producción forestal, entre otros. Este recurso es ideal para investigadores, planificadores y tomadores de decisiones que buscan comprender mejor el panorama económico y empresarial de la provincia.",
    observatorio: "Observatorio de Fenómenos Socioeconómicos",
    vistaInicial: { centro: [-2.506314, -79.024609], zoom: 12.5, fondoPorDefecto: "OpenStreetMap" },

    // Textos de ejemplo (sección 8 del informe de tareas). El responsable entregará los definitivos.
    fichaMetodologica: {
        objetivo: "Ubicar las organizaciones productivas encuestadas en la provincia de Cañar y su actividad.",
        fuente: "Ejemplo: encuesta del Observatorio a organizaciones productivas de Cañar.",
        periodo: "Ejemplo: 2024.",
        cobertura: "Ejemplo: 42 organizaciones en 4 cantones.",
        unidad: "Ejemplo: organización (un punto por organización).",
        clasificacion: "Ejemplo: color por tipo de actividad.",
        limitaciones: "Ejemplo: incluye solo las organizaciones encuestadas.",
        ultimaActualizacion: "Ejemplo: noviembre de 2026.",
        comoCitar: "Ejemplo: RIOUC (2026). Geovisor Empresas en Cañar. Universidad Católica de Cuenca.",
        contacto: "Ejemplo: correo del observatorio.",
    },

    capas: [
        {
            id: "provincias",
            nombre: "Provincias",
            tipo: "poligonos",
            visiblePorDefecto: true,
            geometria: "/data/provincias.geojson",
            estilo: { colorEn: "ambos", grosor: 1, opacidad: 0.5, alFondo: true },
            clasificacion: {
                tipo: "categorias",
                campo: "id_prov",
                categorias: [{ valor: 3, etiqueta: "Cañar", color: "indigo" }],
                sinDatos: { etiqueta: "Otras provincias", color: "#cccccc" },
            },
            popup: [{ campo: "nombre", etiqueta: "Provincia" }],
        },
        {
            id: "empresas",
            nombre: "Empresas",
            tipo: "puntos",
            visiblePorDefecto: true,
            geometria: "/data/empresas_canar.geojson",
            estilo: { forma: "circulo", radio: 300, borde: "#50C878", relleno: "#72FE9F", opacidad: 0.2, grosor: 3 },
            popup: [
                { campo: "nombre", etiqueta: "Organización" },
                { campo: "actividad", etiqueta: "Actividad" },
            ],
        },
    ],

    // Filtro por territorio (Tarea 6, paso 4). Los cantones son los de la encuesta.
    filtros: [{ id: "canton", etiqueta: "Cantón", capa: "empresas", campo: "canton" }],

    resumen: [
        { titulo: "Empresas por cantón", capa: "empresas", tipo: "conteo", agruparPor: "canton", columnas: ["Cantón", "Total"] },
        { titulo: "Empresas por parroquia", capa: "empresas", tipo: "conteo", agruparPor: "parroquia", columnas: ["Parroquia", "Total"] },
        {
            titulo: "Tabla de datos", capa: "empresas", tipo: "lista",
            campos: ["nombre", "canton", "parroquia"], columnas: ["Nombre", "Cantón", "Parroquia"],
        },
    ],
};
