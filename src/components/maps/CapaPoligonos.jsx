"use client";
import { useMemo } from "react";
import { GeoJSON } from "react-leaflet";
import { obtenerClase, crearPopupHtml } from "./utilidadesGeovisor";

export default function CapaPoligonos({ capa, entidades }) {
    const coleccion = useMemo(() => ({ type: "FeatureCollection", features: entidades }), [entidades]);
    const grosor = capa.estilo?.grosor ?? 1;

    const estilo = (entidad) => {
        const clase = obtenerClase(entidad.properties?.[capa.clasificacion?.campo], capa.clasificacion);
        return {
            color: capa.estilo?.borde || "#374151",
            weight: grosor,
            fillColor: clase?.color || capa.estilo?.color || "#3b82f6",
            fillOpacity: capa.estilo?.opacidad ?? 0.6,
        };
    };

    const alCrearEntidad = (entidad, capaLeaflet) => {
        if (capa.popup) capaLeaflet.bindPopup(crearPopupHtml(entidad.properties, capa.popup));
        if (capa.etiqueta) {
            capaLeaflet.bindTooltip(String(entidad.properties?.[capa.etiqueta] ?? ""), {
                permanent: true, direction: "center", opacity: 0.85,
            });
        }
        capaLeaflet.on({
            mouseover: (e) => e.target.setStyle({ weight: grosor + 2 }),
            mouseout: (e) => e.target.setStyle({ weight: grosor }),
        });
    };

    return <GeoJSON data={coleccion} style={estilo} onEachFeature={alCrearEntidad} />;
}