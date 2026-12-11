"use client";
import { useState } from "react";
import Leyenda from "./Leyenda";

// onMover (opcional): avisa la vista común para que el enlace de la vista la siga (paso 3).
// datos llega ya filtrado; filtrosPorCapa y clavesCapas son los del filtro por territorio (paso 4).
export default function ComparadorCapas({
    MapaBase, vista, capaA, capaB, datos, estado, onMover, filtrosPorCapa = {}, clavesCapas = {},
}) {
    const [vistaSincronizada, setVistaSincronizada] = useState(null);

    const manejarCambioVista = (origen, centro, zoom) => {
        setVistaSincronizada({ origen, centro, zoom });
        onMover?.(centro, zoom);
    };

    const paneles = [
        { id: "izq", capa: capaA },
        { id: "der", capa: capaB },
    ];

    return (
        <div className="flex h-full w-full flex-col">
            <p role="status" className="bg-gray-800 px-3 py-1.5 text-center text-xs text-gray-200 md:hidden">
                En pantallas pequeñas los mapas se muestran uno debajo del otro con el zoom sincronizado.
            </p>
            <div className="grid flex-1 grid-cols-1 gap-1 bg-gray-800 md:grid-cols-2">
                {paneles.map(({ id, capa }) => (
                    <div key={id} className="relative min-h-[300px] overflow-hidden md:min-h-0">
                        {capa && (
                            <div className="pointer-events-none absolute left-12 top-2 z-[1000] max-w-[70%] truncate rounded bg-gray-900/85 px-2.5 py-1 text-xs font-semibold text-white shadow">
                                {capa.nombre}
                            </div>
                        )}
                        <MapaBase
                            idMapa={id}
                            vista={vista}
                            capas={estado === "listo" && capa ? [capa] : []}
                            datos={datos}
                            vistaSincronizada={vistaSincronizada}
                            alCambiarVista={manejarCambioVista}
                            clavesCapas={clavesCapas}
                        />
                        {estado === "listo" && capa && datos[capa.id] && (
                            <div className="absolute bottom-8 left-2 z-[1000]">
                                <Leyenda capas={[capa]} datos={datos} filtrosPorCapa={filtrosPorCapa} />
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}
