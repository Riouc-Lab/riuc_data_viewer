"use client";
import { useState } from "react";

// Copia el enlace de la vista actual (la URL ya tiene ?capa=…&z=…). Si el navegador no deja
// copiar (por ejemplo, fuera de https), muestra el enlace seleccionado para copiarlo a mano.
export default function CompartirVista() {
    const [estado, setEstado] = useState(null);
    const [enlace, setEnlace] = useState("");

    const copiar = async () => {
        const url = window.location.href;
        setEnlace(url);
        try {
            await navigator.clipboard.writeText(url);
            setEstado("copiado");
        } catch {
            setEstado("manual");
        }
    };

    return (
        <section aria-labelledby="titulo-compartir">
            <h2 id="titulo-compartir" className="mb-2 text-lg font-semibold">Compartir esta vista</h2>
            <p className="mb-2 text-sm text-gray-400">El enlace abre el mapa con las mismas capas, zoom y posición.</p>
            <button type="button" onClick={copiar}
                className="rounded bg-red-600 px-3 py-2 text-sm font-medium hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-300">
                Copiar enlace
            </button>
            <p role="status" className="mt-2 text-sm text-gray-300">
                {estado === "copiado" && "Enlace copiado."}
                {estado === "manual" && "No se pudo copiar. Copie el enlace:"}
            </p>
            {estado === "manual" && (
                <input type="text" readOnly value={enlace} aria-label="Enlace de esta vista"
                    onFocus={(e) => e.target.select()} autoFocus
                    className="mt-1 w-full rounded border border-gray-500 bg-gray-800 px-2 py-1 text-sm" />
            )}
        </section>
    );
}
