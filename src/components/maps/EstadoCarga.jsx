const MENSAJES = {
    cargando: "Cargando datos...",
    error: "No se pudieron cargar los datos del geovisor.",
    vacio: "No hay datos disponibles para este geovisor.",
};

export default function EstadoCarga({ estado, mensaje, onReintentar }) {
    if (estado === "listo") return null;
    const esError = estado === "error";
    return (
        <div className="absolute inset-0 z-[1100] flex items-center justify-center bg-gray-900/60 p-4">
            <div
                role={esError ? "alert" : "status"}
                className="flex max-w-xs flex-col items-center gap-3 rounded-lg bg-white p-5 text-center text-gray-800 shadow-lg"
            >
                {estado === "cargando" && (
                    <span aria-hidden="true" className="h-8 w-8 animate-spin rounded-full border-4 border-gray-300 border-t-red-600" />
                )}
                <p className="text-sm font-medium">{mensaje || MENSAJES[estado]}</p>
                {estado !== "cargando" && onReintentar && (
                    <button
                        type="button"
                        onClick={onReintentar}
                        className="rounded bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                    >
                        Reintentar
                    </button>
                )}
            </div>
        </div>
    );
}