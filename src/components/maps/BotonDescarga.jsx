"use client";
import { generarCsv, generarGeoJson, nombreArchivo } from "./descargas";

const FORMATOS = {
    csv: { texto: "Descargar CSV", extension: "csv", tipo: "text/csv;charset=utf-8", generar: generarCsv },
    geojson: { texto: "Descargar GeoJSON", extension: "geojson", tipo: "application/geo+json", generar: generarGeoJson },
};

// Crea el archivo en el navegador y lo descarga: no usa el servidor.
function guardar(contenido, tipo, nombre) {
    const url = URL.createObjectURL(new Blob([contenido], { type: tipo }));
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = nombre;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(url), 0);
}

// Botones de descarga de la capa indicada en config.descarga. "entidades" ya viene filtrada;
// "filtros" son los textos del filtro activo ("Cantón: Azogues"), que van en el archivo y su nombre.
export default function BotonDescarga({ config, entidades, filtros = [] }) {
    const descarga = config.descarga;
    const formatos = (descarga.formatos || ["csv"]).filter((f) => FORMATOS[f]);
    const sinDatos = entidades.length === 0;
    // "poblacion_ecuador_2020" o, con filtro, "prueba_empresas_canar_canton_azogues".
    const base = [descarga.nombreArchivo || config.nombre, ...filtros].join("_");

    return (
        <section aria-labelledby="titulo-descarga">
            <h2 id="titulo-descarga" className="mb-2 text-lg font-semibold">Descargar datos</h2>
            <p className="mb-3 text-sm text-gray-400">
                {sinDatos ? "No hay datos para descargar." : `${entidades.length} registros, con su fuente y el significado de cada campo.`}
                {!sinDatos && filtros.length > 0 && ` Solo con el filtro: ${filtros.join("; ")}.`}
            </p>
            <div className="flex flex-wrap gap-2">
                {formatos.map((f) => {
                    const { texto, extension, tipo, generar } = FORMATOS[f];
                    return (
                        <button key={f} type="button" disabled={sinDatos}
                            onClick={() => guardar(generar(config, entidades, { filtros }), tipo, nombreArchivo(base, extension))}
                            className="rounded bg-red-600 px-3 py-2 text-sm font-medium hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-300">
                            {texto}
                        </button>
                    );
                })}
            </div>
        </section>
    );
}
