"use client";

function agruparPorGrupo(capas) {
    const grupos = new Map();
    capas.forEach((c) => {
        if (!c.grupo) return;
        if (!grupos.has(c.grupo)) grupos.set(c.grupo, []);
        grupos.get(c.grupo).push(c);
    });
    return [...grupos.entries()];
}

export default function PanelCapas({ capas, titulosGrupos = {}, visibles, onAlternar, onElegirEnGrupo }) {
    const sueltas = capas.filter((c) => !c.grupo);

    return (
        <section aria-labelledby="titulo-capas">
            <h2 id="titulo-capas" className="mb-3 text-lg font-semibold">Capas</h2>
            <ul className="space-y-3">
                {sueltas.map((capa) => (
                    <li key={capa.id}>
                        <label className="flex cursor-pointer items-center gap-3">
                            <input type="checkbox" role="switch" className="peer sr-only"
                                checked={Boolean(visibles[capa.id])} onChange={() => onAlternar(capa.id)} />
                            <span aria-hidden="true"
                                className="relative h-6 w-10 shrink-0 rounded-full bg-gray-500 transition-colors after:absolute after:left-1 after:top-1 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition-transform peer-checked:bg-green-500 peer-checked:after:translate-x-4 peer-focus-visible:ring-2 peer-focus-visible:ring-yellow-300 peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-gray-900" />
                            <span>{capa.nombre}</span>
                        </label>
                    </li>
                ))}
            </ul>

            {agruparPorGrupo(capas).map(([grupo, lista]) => {
                const elegida = lista.find((c) => visibles[c.id])?.id ?? "";
                return (
                    <fieldset key={grupo} className="mt-4">
                        <legend className="mb-2 font-medium">{titulosGrupos[grupo] || grupo}</legend>
                        {[{ id: "", nombre: "Ninguna" }, ...lista].map((op) => (
                            <label key={op.id || "ninguna"} className="flex cursor-pointer items-center gap-3 py-1">
                                <input type="radio" name={`grupo-${grupo}`} value={op.id}
                                    checked={elegida === op.id} onChange={() => onElegirEnGrupo(grupo, op.id || null)}
                                    className="h-4 w-4 accent-green-500 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-yellow-300" />
                                <span>{op.nombre}</span>
                            </label>
                        ))}
                    </fieldset>
                );
            })}
        </section>
    );
}