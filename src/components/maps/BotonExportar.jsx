"use client";
import { useState } from "react";

export default function BotonExportar({ contenedorRef, config, capasVisibles, comparando = false }) {
    const [exportando, setExportando] = useState(false);
    const [error, setError] = useState("");

    const manejarExportar = async () => {
        setError("");
        setExportando(true);
        try {
            const { exportarMapaAPng } = await import("./exportarMapaPng");
            await exportarMapaAPng({
                contenedor: contenedorRef.current,
                config,
                capasVisibles,
                comparando,
            });
        } catch (err) {
            setError(err?.message || "No se pudo exportar la imagen.");
        } finally {
            setExportando(false);
        }
    };

    return (
        <div>
            <button
                type="button"
                disabled={exportando}
                onClick={manejarExportar}
                className="rounded border border-gray-500 px-3 py-1.5 text-sm font-medium text-white hover:border-gray-300 disabled:opacity-60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-300"
            >
                {exportando ? "Exportando imagen..." : "Exportar imagen (PNG)"}
            </button>
            {error && (
                <p role="alert" className="mt-1 text-xs text-red-400">
                    {error}
                </p>
            )}
        </div>
    );
}
