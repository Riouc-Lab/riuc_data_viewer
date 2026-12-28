import { formatearValor } from "./utilidadesGeovisor";

const filtrar = (entidades, filtro) =>
    filtro ? entidades.filter((e) => String(e.properties?.[filtro.campo]) === String(filtro.valor)) : entidades;

function calcularTotal(resumen, entidades) {
    const valores = filtrar(entidades, resumen.filtro)
        .map((e) => Number(e.properties?.[resumen.campoValor]))
        .filter(Number.isFinite);
    return valores.length ? valores.reduce((a, b) => a + b, 0) : null;
}

function calcularFilas(resumen, entidades) {
    const lista = filtrar(entidades, resumen.filtro);
    if (resumen.tipo === "lista") {
        // campos: varias columnas de texto (ej. nombre, cantón y parroquia); si no, etiqueta y valor.
        const campos = resumen.campos || [resumen.campoEtiqueta, resumen.campoValor];
        return lista.map((e) => campos.map((c) => e.properties?.[c]));
    }
    const grupos = new Map();
    lista.forEach((e) => {
        const clave = e.properties?.[resumen.agruparPor] ?? "Sin datos";
        const v = resumen.tipo === "suma" ? Number(e.properties?.[resumen.campoValor]) : 1;
        grupos.set(clave, (grupos.get(clave) || 0) + (Number.isFinite(v) ? v : 0));
    });
    return [...grupos.entries()];
}

// "entidades" ya viene filtrada; "filtros" son los textos del filtro activo de su capa.
export default function TablaResumen({ resumen, entidades, filtros = [] }) {
    return (
        <details className="rounded border border-gray-600">
            <summary className="cursor-pointer rounded bg-red-600 px-3 py-2 font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-300">
                {resumen.titulo}
            </summary>
            <div className="p-3 text-sm">
                {filtros.length > 0 && <p className="mb-2 text-xs italic text-gray-400">Filtro: {filtros.join("; ")}</p>}
                {resumen.tipo === "total" ? (
                    <p className="text-lg font-semibold">{formatearValor(calcularTotal(resumen, entidades), resumen.formato)}</p>
                ) : (
                    <table className="w-full text-left">
                        {resumen.campos ? (
                            <>
                                <thead>
                                    <tr>
                                        {resumen.campos.map((c, j) => (
                                            <th key={c} scope="col" className="pb-1 pr-2">{resumen.columnas?.[j] || c}</th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {calcularFilas(resumen, entidades).map((fila, i) => (
                                        <tr key={i} className="border-t border-gray-700">
                                            {fila.map((v, j) => <td key={j} className="py-1 pr-2">{formatearValor(v)}</td>)}
                                        </tr>
                                    ))}
                                </tbody>
                            </>
                        ) : (
                            <>
                                <thead>
                                    <tr>
                                        <th scope="col" className="pb-1">{resumen.columnas?.[0] || "Nombre"}</th>
                                        <th scope="col" className="pb-1 text-right">{resumen.columnas?.[1] || "Valor"}</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {calcularFilas(resumen, entidades).map(([etiqueta, valor], i) => (
                                        <tr key={i} className="border-t border-gray-700">
                                            <td className="py-1">{etiqueta ?? "Sin datos"}</td>
                                            <td className="py-1 text-right">{formatearValor(valor, resumen.formato || "numero")}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </>
                        )}
                    </table>
                )}
            </div>
        </details>
    );
}