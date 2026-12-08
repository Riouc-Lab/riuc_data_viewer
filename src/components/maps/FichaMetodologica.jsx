"use client";
import { useState } from "react";
import { filasFicha } from "./utilidadesFicha";

// Ficha metodológica del geovisor: explica de dónde salen los datos y cómo citarlos.
// Los textos vienen de config.fichaMetodologica (ver docs/arquitectura.md, sección 5.5).
export default function FichaMetodologica({ ficha, observatorio }) {
    const [abierta, setAbierta] = useState(false);
    const filas = filasFicha(ficha, observatorio);
    if (filas.length === 0) return null;

    return (
        <section aria-labelledby="titulo-ficha" className="mt-3">
            <h2 id="titulo-ficha" className="sr-only">Ficha metodológica</h2>
            <button type="button" aria-expanded={abierta} aria-controls="ficha-metodologica"
                onClick={() => setAbierta(!abierta)}
                className="rounded border border-gray-500 px-3 py-1 text-sm hover:bg-gray-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-300">
                {abierta ? "Ocultar ficha metodológica" : "Ver ficha metodológica"}
            </button>
            {abierta && (
                <dl id="ficha-metodologica" className="mt-2 space-y-2 rounded bg-gray-800 p-3 text-sm">
                    {filas.map((fila) => (
                        <div key={fila.campo}>
                            <dt className="font-semibold text-gray-300">{fila.etiqueta}</dt>
                            <dd className={`text-gray-100 ${fila.campo === "comoCitar" ? "italic" : ""}`}>{fila.texto}</dd>
                        </div>
                    ))}
                </dl>
            )}
        </section>
    );
}
