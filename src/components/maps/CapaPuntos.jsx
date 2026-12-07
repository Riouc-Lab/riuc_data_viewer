"use client";
import { useMemo } from "react";
import L from "leaflet";
import { Circle, Marker, Popup } from "react-leaflet";
import { obtenerClase, crearPopupHtml, hacerAccesible, nombreAccesible } from "./utilidadesGeovisor";

export default function CapaPuntos({ capa, entidades }) {
    const estilo = capa.estilo || {};

    const icono = useMemo(() => {
        if (estilo.forma !== "marcador" || !estilo.icono) return null;
        const [ancho, alto] = estilo.icono.tamano || [32, 32];
        return L.icon({ iconUrl: estilo.icono.url, iconSize: [ancho, alto], iconAnchor: [ancho / 2, alto], popupAnchor: [0, -alto] });
    }, [estilo.forma, estilo.icono]);

    const puntos = entidades.filter((e) => e.geometry?.type === "Point");

    return (
        <>
            {puntos.map((entidad, i) => {
                const [lon, lat] = entidad.geometry.coordinates;
                const props = entidad.properties || {};
                const clave = `${capa.id}-${i}`;
                // Teclado: el punto se alcanza con Tab y abre su popup con Enter.
                const eventos = capa.popup
                    ? { add: (e) => hacerAccesible(e.target, nombreAccesible(capa, props)) }
                    : undefined;
                const popup = capa.popup && (
                    <Popup>
                        <div dangerouslySetInnerHTML={{ __html: crearPopupHtml(props, capa.popup) }} />
                    </Popup>
                );

                if (estilo.forma === "marcador") {
                    return (
                        <Marker key={clave} position={[lat, lon]} {...(icono ? { icon: icono } : {})} eventHandlers={eventos}
                            title={capa.etiqueta ? String(props[capa.etiqueta] ?? "") : undefined}>
                            {popup}
                        </Marker>
                    );
                }

                const color = obtenerClase(props[capa.clasificacion?.campo], capa.clasificacion)?.color || estilo.color || "#dc2626";
                return (
                    <Circle key={clave} center={[lat, lon]} radius={estilo.radio || 300} eventHandlers={eventos}
                        pathOptions={{
                            color: estilo.borde || color,
                            fillColor: estilo.relleno || color,
                            fillOpacity: estilo.opacidad ?? 0.5,
                            weight: estilo.grosor ?? 1,
                        }}>
                        {popup}
                    </Circle>
                );
            })}
        </>
    );
}