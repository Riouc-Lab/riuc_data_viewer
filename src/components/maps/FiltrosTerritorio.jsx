"use client";

// Un selector por cada filtro de la ficha. "Todos" quita el filtro.
export default function FiltrosTerritorio({ filtros, opciones, seleccion, totales, onCambiar, onLimpiar }) {
    if (!filtros?.length) return null;
    const hayFiltro = filtros.some((f) => seleccion[f.id]);

    return (
        <section aria-labelledby="titulo-filtros">
            <h2 id="titulo-filtros" className="mb-2 text-lg font-semibold">Filtrar</h2>
            <div className="space-y-3">
                {filtros.map((f) => (
                    <div key={f.id}>
                        <label htmlFor={`filtro-${f.id}`} className="mb-1 block text-sm font-medium">{f.etiqueta}</label>
                        <select id={`filtro-${f.id}`} value={seleccion[f.id] || ""} onChange={(e) => onCambiar(f.id, e.target.value)}
                            className="w-full rounded border border-gray-500 bg-gray-800 px-2 py-2 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-300">
                            <option value="">Todos</option>
                            {(opciones[f.id] || []).map((o) => (
                                <option key={o.valor} value={o.valor} disabled={o.cantidad === 0}>
                                    {o.etiqueta} ({o.cantidad})
                                </option>
                            ))}
                        </select>
                        {seleccion[f.id] && totales[f.id] && (
                            <p className="mt-1 text-xs text-gray-400">
                                Se muestran {totales[f.id].filtradas} de {totales[f.id].todas}.
                            </p>
                        )}
                    </div>
                ))}
            </div>
            {hayFiltro && (
                <button type="button" onClick={onLimpiar}
                    className="mt-3 rounded border border-gray-500 px-3 py-1 text-sm hover:border-red-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-300">
                    Quitar filtros
                </button>
            )}
            <p role="status" className="sr-only">
                {filtros.filter((f) => seleccion[f.id] && totales[f.id]).map((f) => `${f.etiqueta}: ${totales[f.id].filtradas} resultados.`).join(" ")}
            </p>
        </section>
    );
}
