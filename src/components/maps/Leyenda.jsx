"use client";
import { useState } from "react";
import { elementosLeyenda, obtenerClase } from "./utilidadesGeovisor";

// Color de una capa sin clasificación: relleno (círculos de Cañar) o color.
const colorFijo = (c) => c.estilo?.relleno || c.estilo?.color;

// Con un filtro activo, la leyenda muestra solo las clases que quedan en el mapa.
function elementosVisibles(capa, entidades, filtrada) {
    if (!capa.clasificacion) return [{ etiqueta: capa.nombre, color: colorFijo(capa), borde: capa.estilo?.borde }];
    const todos = elementosLeyenda(capa.clasificacion);
    if (!filtrada) return todos;
    const presentes = new Set((entidades || []).map((e) => obtenerClase(e.properties?.[capa.clasificacion.campo], capa.clasificacion)?.etiqueta));
    return todos.filter((e) => presentes.has(e.etiqueta));
}

function Gradiente({ gradiente }) {
    const paradas = Object.entries(gradiente)
        .sort((a, b) => Number(a[0]) - Number(b[0]))
        .map(([p, c]) => `${c} ${Number(p) * 100}%`)
        .join(", ");
    return (
        <div>
            <div aria-hidden="true" className="h-3 w-full rounded" style={{ background: `linear-gradient(to right, ${paradas})` }} />
            <div className="flex justify-between"><span>Menor</span><span>Mayor</span></div>
        </div>
    );
}

export default function Leyenda({ capas, datos = {}, filtrosPorCapa = {} }) {
    // En pantallas pequeñas empieza cerrada para no tapar el mapa.
    const [abierta, setAbierta] = useState(() => typeof window === "undefined" || window.matchMedia("(min-width: 1024px)").matches);
    const conLeyenda = capas.filter((c) => c.clasificacion || c.gradiente || colorFijo(c));
    if (conLeyenda.length === 0) return null;

    return (
        <div className="max-h-[45vh] max-w-[230px] overflow-y-auto rounded bg-white/95 p-2 text-xs text-gray-800 shadow lg:max-h-[60vh]">
            <button type="button" aria-expanded={abierta} onClick={() => setAbierta(!abierta)}
                className="w-full text-left font-semibold focus-visible:outline focus-visible:outline-2 focus-visible:outline-red-600">
                Leyenda {abierta ? "▾" : "▸"}
            </button>
            {abierta && conLeyenda.map((capa) => (
                <div key={capa.id} className="mt-2">
                    <p className="mb-1 font-medium">{capa.nombre}</p>
                    {filtrosPorCapa[capa.id]?.length > 0 && (
                        <p className="mb-1 italic text-gray-600">Filtro: {filtrosPorCapa[capa.id].join("; ")}</p>
                    )}
                    {capa.gradiente ? (
                        <Gradiente gradiente={capa.gradiente} />
                    ) : (
                        <ul className="space-y-1">
                            {elementosVisibles(capa, datos[capa.id], filtrosPorCapa[capa.id]?.length > 0).map((e) => (
                                <li key={e.etiqueta} className="flex items-center gap-2">
                                    <span aria-hidden="true" className="inline-block h-3 w-3 shrink-0 border border-gray-400"
                                        style={{ backgroundColor: e.color, ...(e.borde ? { borderColor: e.borde, borderWidth: 2 } : {}) }} />
                                    {e.etiqueta}
                                </li>
                            ))}
                        </ul>
                    )}
                </div>
            ))}
        </div>
    );
}