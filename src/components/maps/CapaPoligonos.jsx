"use client";
import { useMemo } from "react";
import { GeoJSON } from "react-leaflet";
import { obtenerClase, crearPopupHtml, hacerAccesible, nombreAccesible } from "./utilidadesGeovisor";

export default function CapaPoligonos({ capa, entidades }) {
    const coleccion = useMemo(() => ({ type: "FeatureCollection", features: entidades }), [entidades]);
    const grosor = capa.estilo?.grosor ?? 1;

    const estilo = (entidad) => {
        const clase = obtenerClase(entidad.properties?.[capa.clasificacion?.campo], capa.clasificacion);
        const colorClase = clase?.color || capa.estilo?.color || "#3b82f6";
        // colorEn: dónde se pinta el color de la clase: "relleno" (por defecto), "borde" o "ambos".
        const colorEn = capa.estilo?.colorEn || "relleno";
        const bordeFijo = capa.estilo?.borde || "#374151";
        return {
            color: colorEn === "relleno" ? bordeFijo : colorClase,
            weight: grosor,
            fillColor: colorEn === "borde" ? capa.estilo?.relleno || colorClase : colorClase,
            fillOpacity: capa.estilo?.opacidad ?? 0.6,
        };
    };

    const alCrearEntidad = (entidad, capaLeaflet) => {
        if (capa.popup) capaLeaflet.bindPopup(crearPopupHtml(entidad.properties, capa.popup));
        if (capa.etiqueta) {
            capaLeaflet.bindTooltip(String(entidad.properties?.[capa.etiqueta] ?? ""), {
                permanent: true, direction: "center", opacity: capa.estilo?.opacidadEtiqueta ?? 0.85,
                // etiquetaSinFondo: solo el texto, sin el recuadro blanco que tapa el color del polígono.
                ...(capa.estilo?.etiquetaSinFondo ? { className: "!border-0 !bg-transparent !p-0 !text-[10px] !font-semibold !text-black !shadow-none" } : {}),
            });
        }
        capaLeaflet.on({
            mouseover: (e) => e.target.setStyle({ weight: grosor + 2 }),
            mouseout: (e) => e.target.setStyle({ weight: grosor }),
        });
        // Teclado: si el polígono tiene popup, se alcanza con Tab y se abre con Enter.
        if (capa.popup) {
            capaLeaflet.on("add", () => hacerAccesible(capaLeaflet, nombreAccesible(capa, entidad.properties)));
        }
    };

    // alFondo: la capa queda debajo de las demás aunque se apague y se vuelva a prender, para no taparles el clic.
    const eventos = capa.estilo?.alFondo ? { add: (e) => e.target.bringToBack() } : undefined;

    return <GeoJSON data={coleccion} style={estilo} onEachFeature={alCrearEntidad} eventHandlers={eventos} />;
}