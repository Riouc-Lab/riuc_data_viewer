# Convención de Arquitectura - RIOUC Data Viewer

Este documento define las convenciones para los componentes, estructura y estilos que se creen o modifiquen en el proyecto.

## 1. Estructura y nomenclatura de componentes

- **Ubicación:** Todos los componentes reutilizables deben ubicarse dentro de `src/components/`, agrupados en subcarpetas según su tipo o función (por ejemplo: `common/`, `cards/`, `layout/`, `maps/`).
- **Nomenclatura:** Nombrar tanto los archivos como los componentes exportados en **PascalCase** (ejemplo: `SearchInput.jsx`, `PaginationBar.jsx`, `PaginatedList.jsx`).
- **Extensión única:** Utilizar únicamente la extensión **`.jsx`** para todos los archivos de componentes de interfaz, unificando las extensiones mixtas actuales.

## 2. Estilos

- Usar **Tailwind CSS** como framework de estilos por defecto para todos los componentes nuevos o migrados.
- Mantener los estilos mediante clases de utilidad directamente en el componente, evitando crear nuevos archivos `.css` o `.scss` salvo casos estrictamente necesarios.

## 3. Componentes comunes y comportamiento estándar

Los listados del portal (`/Novedades`, `/articulos`, `/proyectos`, `/boletin`, `/vdos` y `/laboratorios`) utilizarán componentes comunes configurables mediante props:

- **Buscador:** Al realizar una búsqueda, la paginación debe reiniciarse automáticamente a la **página 1**. Si no existen coincidencias, se debe mostrar un mensaje claro al usuario.
- **Paginación:** El cálculo del total de páginas debe realizarse siempre sobre los **resultados filtrados** actuales y no sobre la lista completa.
- **Rutas:** Se mantienen intactas todas las URLs públicas actuales del portal para no romper enlaces existentes.

## 4. Cuadrículas y layouts responsivos

Las listas y cuadrículas de tarjetas utilizarán una distribución responsiva estándar con clases de Tailwind (`grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8`):

| Dispositivo | Columnas |
|---|---:|
| Móvil | 1 |
| Tablet | 2 |
| Escritorio | 3 |

- Utilizar `gap-8` como espaciado uniforme entre elementos.

## 5. Geovisores

Los geovisores del portal utilizarán una plantilla común basada en Leaflet y `react-leaflet`, evitando duplicar código de mapas, controles, paneles laterales o estados de carga en cada página.

### 5.1. Arquitectura de componentes

Todos los componentes de mapas se ubicarán en `src/components/maps/` respetando la nomenclatura en **PascalCase** y extensión **`.jsx`**:

- `GeoVisor.jsx`: Contenedor principal que recibe la ficha de configuración y orquesta el mapa, el panel de capas, la leyenda y la ficha metodológica.
- `MapaBase.jsx`: Mapa base de Leaflet con fondos seleccionables de uno en uno (`OpenStreetMap` por defecto y capas de Esri), control de zoom, escala y pantalla completa.
- `CapaPoligonos.jsx`: Renderizado de geometrías poligonales con estilos por rangos o categorías y ventanas emergentes (*popups*).
- `CapaPuntos.jsx`: Renderizado de marcadores puntuales con *popups* informativos.
- `CapaCalor.jsx`: Renderizado unificado de mapas de calor (`leaflet.heat`), cargado únicamente en los geovisores que lo requieran.
- `PanelCapas.jsx`: Panel lateral de control de capas y filtros, plegable en dispositivos móviles.
- `Leyenda.jsx`: Leyenda dinámica generada a partir de los colores y rangos definidos en la ficha.
- `EstadoCarga.jsx`: Avisos visuales para los estados de carga, sin datos o error de red con opción de reintento.

### 5.2. Ubicación de las fichas de configuración

- Cada geovisor se definirá mediante una ficha de configuración en **`src/utils/geovisores/<nombre>.js`**.
- Las fichas contienen únicamente datos estructurados (textos, coordenadas, rangos, colores, rutas de archivos o endpoints), sin código JSX ni lógica de renderizado.
- La página correspondiente en `src/app/proyectos/<nombre>/page.js` debe limitarse a importar su ficha y renderizar `<GeoVisor config={...} />` (menos de 30–50 líneas), conservando intactas las URLs públicas actuales.

### 5.3. Tipos de capa soportados

| Tipo (`tipo`) | Componente | Uso principal |
|---|---|---|
| `poligonos` | `CapaPoligonos.jsx` | Divisiones territoriales (provincias, cantones, parroquias o cuadras) coloreadas por rangos o categorías. |
| `puntos` | `CapaPuntos.jsx` | Ubicación georreferenciada de organizaciones, establecimientos o puntos de muestreo. |
| `calor` | `CapaCalor.jsx` | Densidad o intensidad espacial de variables continuas sobre un área. |

### 5.4. Formato y almacenamiento de datos

- **Ubicación:** Todos los archivos geográficos estáticos deben alojarse en `public/data/` y consumirse mediante rutas relativas (`/data/<archivo>.geojson`), nunca embebidos dentro de archivos `.js` o `.jsx`.
- **Formato y proyección:** Formato **GeoJSON** en sistema de coordenadas geográficas **WGS84 (`EPSG:4326`)**.
- **Precisión y peso:** Coordenadas redondeadas a **5 decimales** (precisión aproximada de ~1 m). Ningún archivo de mapa debe superar **1 MB** de tamaño.
- **Privacidad y fuentes:** Solo se publican datos agregados (nunca microdatos por persona). Las consultas a APIs internas (`/api/...`) deben devolver columnas explícitas en formato JSON.

### 5.5. Ejemplo completo de ficha de configuración

```js
// src/utils/geovisores/indicadorAzuay.js
export const indicadorAzuayConfig = {
  nombre: "indicador-azuay",
  titulo: "Indicador de ejemplo por cantón del Azuay",
  descripcion:
    "Muestra la distribución territorial de un indicador socioeconómico por cantón en la provincia del Azuay.",
  observatorio: "Observatorio de Fenómenos Socioeconómicos",
  vistaInicial: {
    centro: [-2.9, -79.0],
    zoom: 9,
    fondoPorDefecto: "OpenStreetMap",
  },
  capas: [
    {
      id: "cantones-indicador",
      nombre: "Indicador cantonal",
      tipo: "poligonos",
      visiblePorDefecto: true,
      geometria: "/data/cantones_azuay.geojson",
      fuenteDatos: {
        tipo: "geojson", // "geojson" | "api"
        url: "/data/cantones_azuay.geojson",
        campoUnion: "codigo_canton",
        campoValor: "valor",
      },
      clasificacion: {
        metodo: "cuantiles",
        rangos: [
          { min: 0, max: 20, etiqueta: "0 – 20 (Muy bajo)", color: "#fef0d9" },
          { min: 21, max: 40, etiqueta: "21 – 40 (Bajo)", color: "#fdcc8a" },
          { min: 41, max: 60, etiqueta: "41 – 60 (Medio)", color: "#fc8d59" },
          { min: 61, max: 80, etiqueta: "61 – 80 (Alto)", color: "#e34a33" },
          { min: 81, max: 100, etiqueta: "81 – 100 (Muy alto)", color: "#b30000" },
        ],
        sinDatos: { etiqueta: "Sin datos", color: "#9ca3af" },
      },
      popup: [
        { campo: "nombre_canton", etiqueta: "Cantón" },
        { campo: "valor", etiqueta: "Valor del indicador" },
      ],
    },
  ],
  filtros: [
    {
      id: "canton",
      etiqueta: "Cantón",
      campo: "nombre_canton",
    },
  ],
  descarga: {
    capa: "cantones-indicador",
    formatos: ["csv", "geojson"],
    nombreArchivo: "indicador_cantonal_azuay",
    campos: [
      { campo: "codigo_canton", etiqueta: "Código", descripcion: "Código del cantón" },
      { campo: "nombre_canton", etiqueta: "Cantón", descripcion: "Nombre del cantón" },
      { campo: "valor", etiqueta: "Valor", descripcion: "Valor del indicador (0 a 100)" },
    ],
  },
  fichaMetodologica: {
    observatorio: "Observatorio de Fenómenos Socioeconómicos",
    objetivo: "Presentar el comportamiento espacial del indicador por cantón en Azuay.",
    fuente: "Encuesta institucional del Observatorio.",
    periodo: "2026",
    cobertura: "15 cantones de la provincia del Azuay.",
    unidad: "Índice porcentual (0 a 100).",
    metodo: "Promedio del indicador por cantón, unido a su límite cantonal.",
    clasificacion: "5 rangos por cuantiles.",
    limitaciones: "Datos agregados a nivel cantonal.",
    ultimaActualizacion: "Noviembre de 2026",
    comoCitar:
      "RIOUC (2026). Geovisor Indicador por cantón del Azuay. Universidad Católica de Cuenca.",
    contacto: "observatorios@ucacue.edu.ec",
  },
};
```

La plantilla muestra `fichaMetodologica` con el botón "Ver ficha metodológica" (`FichaMetodologica.jsx`). Solo aparecen los campos con texto, en este orden: observatorio, objetivo, fuente, periodo, cobertura, unidad, metodo, clasificacion, limitaciones, ultimaActualizacion, comoCitar y contacto. Si la ficha no trae `observatorio`, se usa el del geovisor.

### 5.6. Opciones extra de la ficha

Estas opciones salieron de revisar los 3 geovisores actuales con el Pasante 5 (PR #22). Sin ellas no se pueden migrar sin perder contenido.

#### Unir la API con el mapa

Cuando los datos vienen de una API, hay que decir qué campo del GeoJSON corresponde a qué campo de la API, porque no siempre se llaman igual. En Población, el GeoJSON usa `id_prov` y la API usa `id_provincia`:

```js
datos: {
  url: "/api/poblacion",
  union: { geometria: "id_prov", datos: "id_provincia" },
},
```

Si solo se necesitan algunas columnas de la API, se ponen en `campos`. Así no se pisan los datos del GeoJSON que tienen el mismo nombre (por ejemplo `nombre` en Cañar):

```js
union: { geometria: "id_empresa", datos: "id_empresa", campos: ["canton", "parroquia"] },
```

#### Colorear por rangos o por categorías

- **Rangos:** para números continuos, como habitantes. El `min` entra en el rango y el `max` no, salvo en el último rango.
- **Categorías:** para valores fijos, como los niveles 1 a 5 de Bellavista.

Lo que no tiene dato (`null`) o no cae en ninguna clase se pinta con `sinDatos`. Nunca se muestra como 0.

```js
clasificacion: {
  tipo: "categorias",
  campo: "color",
  categorias: [
    { valor: 1, etiqueta: "Nivel 1 (bajo)", color: "#d73027" },
    // ... niveles 2 a 5
  ],
  sinDatos: { etiqueta: "Datos inconclusos", color: "#9ca3af" },
},
```

#### Puntos: círculo o marcador

- Círculo con radio en metros (empresas de Cañar): `estilo: { forma: "circulo", radio: 300 }`
- Marcador con ícono (UCACUE en Bellavista): `estilo: { forma: "marcador", icono: { url: "/img/...", tamano: [28, 28] } }`

En los círculos, `borde` y `relleno` dan colores distintos al contorno y al interior (si faltan, se usa `color`). `opacidad` y `grosor` cambian la transparencia del relleno (0,5 por defecto) y el ancho del contorno (1 por defecto). Así quedan los de Cañar, iguales al geovisor anterior:

```js
estilo: { forma: "circulo", radio: 300, borde: "#50C878", relleno: "#72FE9F", opacidad: 0.2, grosor: 3 },
```

#### Color de la clase en el borde o en el relleno

En los polígonos, `estilo.colorEn` dice dónde va el color de la clase:

- `"relleno"` (por defecto): el interior lleva el color de la clase y el contorno es `estilo.borde`.
- `"borde"`: el contorno lleva el color de la clase y el interior es `estilo.relleno` (o el mismo color, si falta).
- `"ambos"`: contorno e interior con el color de la clase. Es como se ven la provincia en Cañar y las cuadras de Bellavista.

#### Capa siempre al fondo

Al prender una capa, queda encima de las que ya estaban y les tapa el clic. Con `estilo.alFondo: true` queda siempre debajo. Se usa en las provincias de Cañar y las parroquias de Bellavista.

#### Texto fijo sobre cada polígono

Para mostrar siempre el número de cada cuadra, sin hacer clic: `etiqueta: "id_cuadra"`. Con `estilo.opacidadEtiqueta` se hace más transparente (0,85 por defecto). Con `estilo.etiquetaSinFondo: true` se muestra solo el texto, sin el recuadro blanco, para que no tape el color.

#### Popup con lista

Si un campo es un arreglo de textos, como la `descripcion` de las cuadras, se muestra como viñetas:

```js
popup: [
  { campo: "nombre", etiqueta: "Cuadra" },
  { campo: "descripcion", etiqueta: "Descripción", tipo: "lista" },
],
```

Para números se puede usar `formato: "numero"` (17.510.643) o `formato: "moneda"` (USD).

#### Capas que no se pueden ver juntas

Las capas con el mismo `grupo` se excluyen: al prender una se apagan las otras. Sirve para los 3 mapas de calor de Bellavista. El título del grupo en el panel se pone en `grupos`:

```js
grupos: { calor: "Mapas de calor de Bellavista" },
capas: [
  { id: "calor-1", tipo: "calor", grupo: "calor", /* ... */ },
  { id: "calor-2", tipo: "calor", grupo: "calor", /* ... */ },
],
```

#### Capas que acompañan a otra

Con `acompana` una capa no sale en el panel y se ve solo cuando se ve la capa indicada. En Bellavista, los polígonos y marcadores de UCACUE salen junto con las cuadras: `acompana: "cuadras"`.

#### Tablas en el panel

Las tablas que antes se escribían a mano (totales de Población y de Cañar) ahora se calculan con los datos de una capa. Hay cuatro tipos:

- `total`: un solo número. Ej.: población total.
- `lista`: una fila por elemento. Ej.: habitantes de cada provincia. Con `campos` se muestran varias columnas de texto, con sus títulos en `columnas`. Ej.: `campos: ["nombre", "canton", "parroquia"]`.
- `conteo`: cuántos hay por grupo. Ej.: empresas por cantón.
- `suma`: suma de un campo por grupo.

Con `filtro` se toma solo una parte, por ejemplo la zona no delimitada:

```js
resumen: [
  { titulo: "Empresas por cantón", capa: "empresas", tipo: "conteo", agruparPor: "canton" },
  { titulo: "Zona no delimitada", capa: "provincias", tipo: "total",
    campoValor: "poblacion_prov", filtro: { campo: "id_prov", valor: 25 } },
],
```

#### Mapas de calor

`intensidad` dice qué campo usar y entre qué valores va (se pasa a una escala de 0 a 1). `gradiente` define los colores de menor a mayor:

```js
intensidad: { campo: "nivel", min: 1, max: 5 },
gradiente: { 0: "#d73027", 0.5: "#fee08b", 1: "#1a9850" },
```

#### Descargas

`descarga` agrega al panel los botones "Descargar CSV" y "Descargar GeoJSON". El archivo se arma en el navegador con los datos ya cargados de la capa `capa`, sin pasar por el servidor (`src/components/maps/descargas.js`).

- **Solo se descargan los datos aprobados por el responsable.** Si un geovisor no tiene `descarga`, o tiene `habilitada: false`, no muestra botones.
- `campos` dice qué columnas se descargan, en qué orden, y qué significa cada una (`descripcion`). Los demás campos del GeoJSON no se descargan.
- Las filas salen ordenadas por el primer campo de `campos` (por ejemplo, el código). Para ordenar por otro, poner `ordenarPor: "nombre_del_campo"` en `descarga`.
- La fecha de descarga va en texto ("4 de diciembre de 2026") para que Excel no la cambie a 12/4/2026; en el GeoJSON va como `AAAA-MM-DD`.
- El CSV está en UTF-8 con BOM (Excel muestra bien tildes y "ñ") y separado por `;`. Empieza con el geovisor, el observatorio, la fuente, el período y cómo citar (de `fichaMetodologica`), sigue con el significado de cada campo y termina con la tabla.
- El GeoJSON lleva los mismos campos y, en `metadatos`, la fuente y el significado de cada campo.
- Un texto que empieza con `=`, `+`, `-` o `@` se guarda con `'` delante, para que Excel no lo ejecute como fórmula.

#### Enlaces que conservan la vista

La URL del geovisor sigue al mapa (`src/components/maps/vistaUrl.js`), sin cambiar la ruta ni agregar pasos al historial. Copiar la URL, o pulsar "Copiar enlace", abre la misma vista en otra ventana.

| Parámetro | Ejemplo | Qué guarda |
|---|---|---|
| `capa` | `capa=provincias,cuadras` | Capas visibles, separadas por coma. `capa=` (vacío) = ninguna. |
| `z` | `z=12` | Zoom, entero de 1 a 19. |
| `lat`, `lng` | `lat=-2.88512&lng=-79.01234` | Centro del mapa, con 5 decimales. Se usan solo si vienen los dos. |

- Lo que es igual a la vista inicial de la ficha no se escribe: el geovisor sin cambios tiene la URL limpia.
- **Un parámetro inválido** (capa que no existe, dos capas del mismo grupo, zoom fuera de rango, texto en lugar de número) **se ignora** y se usa el valor de `vistaInicial`, sin error. Al moverse el mapa, la URL se corrige.
- Los demás parámetros de la URL se conservan (por ejemplo, los filtros del paso 4).
- Las páginas son estáticas: `GeoVisor` lee la URL con `useSearchParams` dentro de un `Suspense`. El HTML del servidor muestra la vista inicial.

#### Filtros por territorio

`filtros` en la ficha agrega al panel un selector por filtro (`src/components/maps/filtros.js` y `FiltrosTerritorio.jsx`):

```js
filtros: [
  { id: "canton", etiqueta: "Cantón", capa: "empresas-circulos", campo: "canton" },   // Cañar
  { id: "nivel", etiqueta: "Nivel de ingreso", capa: "cuadras", campo: "color" },     // Bellavista
],
```

- El filtro deja en la capa `capa` solo las entidades cuyo `campo` tiene el valor elegido. **El mapa, la leyenda, las tablas y la descarga** usan los datos filtrados y dicen qué filtro está activo. El CSV agrega la fila "Filtro" y el nombre del archivo lleva el filtro (`…_canton_azogues.csv`).
- Las opciones salen de los datos, con su cantidad. Si la capa colorea por categorías ese mismo campo, se usan las etiquetas de la leyenda (por ejemplo, "Nivel 2 (medio-bajo)"). Si alguna entidad no tiene el dato, aparece "Sin datos" (o la etiqueta de `sinDatos`, como "Datos inconclusos").
- En la URL el filtro va con su `id`: `?canton=Azogues`, `?nivel=3`, `?nivel=sin-datos`. Un valor que no existe se ignora y se quita de la URL. El `id` no puede ser `capa`, `z`, `lat` ni `lng`.

#### Componentes viejos

`Map.jsx`, `DynamicMap.jsx` y los tres `HeatMapBellavista` se borraron al terminar de migrar los 3 geovisores (paso 7).
