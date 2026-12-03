"use client";
import { useEffect } from "react";
import { useMap } from "react-leaflet";
import L from "leaflet";

export default function CapaCalor({ capa, entidades }) {
    const map = useMap();

    useEffect(() => {
        let capaLeaflet = null;
        let cancelado = false;

        import("leaflet.heat").then(() => {
            if (cancelado) return;
            const { campo, min = 0, max = 1 } = capa.intensidad || {};
            const puntos = entidades
                .filter((e) => e.geometry?.type === "Point")
                .map((e) => {
                    const [lon, lat] = e.geometry.coordinates;
                    const v = campo ? Number(e.properties?.[campo]) : max;
                    const intensidad = Number.isFinite(v) && max > min ? Math.min(1, Math.max(0, (v - min) / (max - min))) : 1;
                    return [lat, lon, intensidad];
                });
            capaLeaflet = L.heatLayer(puntos, {
                radius: capa.estilo?.radio ?? 18,
                blur: capa.estilo?.desenfoque ?? 14,
                minOpacity: 0.4,
                gradient: capa.gradiente,
            }).addTo(map);
        });

        return () => {
            cancelado = true;
            if (capaLeaflet) map.removeLayer(capaLeaflet);
        };
    }, [map, capa, entidades]);

    return null;
}