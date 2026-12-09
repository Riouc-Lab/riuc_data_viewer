"use client";
import "leaflet/dist/leaflet.css";
import "leaflet.fullscreen";
import "leaflet.fullscreen/dist/Control.FullScreen.css";
import { useEffect, useRef } from "react";
import L from "leaflet";
import dynamic from "next/dynamic";
import { MapContainer, LayersControl, TileLayer, ScaleControl, useMap, useMapEvents } from "react-leaflet";
import CapaPoligonos from "./CapaPoligonos";
import CapaPuntos from "./CapaPuntos";

const CapaCalor = dynamic(() => import("./CapaCalor"), { ssr: false });

delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: "/leaflet/images/marker-icon-2x.png",
    iconUrl: "/leaflet/images/marker-icon.png",
    shadowUrl: "/leaflet/images/marker-shadow.png",
});

const FONDOS = [
    {
        nombre: "OpenStreetMap",
        url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
        atribucion: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
    },
    {
        nombre: "Esri Satelital",
        url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
        atribucion: "Tiles &copy; Esri &mdash; Source: Esri, i-cubed, USDA, USGS, AEX, GeoEye, Getmapping, Aerogrid, IGN, IGP, UPR-EGP, and the GIS User Community",
    },
    {
        nombre: "Esri Callejero",
        url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",
        atribucion: "Tiles &copy; Esri &mdash; Source: Esri, DeLorme, NAVTEQ, USGS, Intermap, iPC, NRCAN, Esri Japan, METI, Esri China (Hong Kong), Esri (Thailand), TomTom, 2012",
    },
];

const COMPONENTES = { poligonos: CapaPoligonos, puntos: CapaPuntos, calor: CapaCalor };

// Avisa el centro y el zoom cada vez que el mapa termina de moverse (para el enlace de la vista).
function SeguirVista({ onMover }) {
    const mapa = useMapEvents({
        moveend: () => {
            const { lat, lng } = mapa.getCenter();
            onMover([lat, lng], mapa.getZoom());
        },
    });
    return null;
}

function SincronizadorVista({ idMapa, vistaSincronizada, alCambiarVista }) {
    const map = useMap();
    const ignorarEventoRef = useRef(false);

    useEffect(() => {
        if (!vistaSincronizada || vistaSincronizada.origen === idMapa) return;
        const actual = map.getCenter();
        const zoomActual = map.getZoom();
        const mismoCentro =
            Math.abs(actual.lat - vistaSincronizada.centro[0]) < 1e-6 &&
            Math.abs(actual.lng - vistaSincronizada.centro[1]) < 1e-6;
        if (mismoCentro && zoomActual === vistaSincronizada.zoom) return;

        ignorarEventoRef.current = true;
        map.setView(vistaSincronizada.centro, vistaSincronizada.zoom, { animate: false });
    }, [idMapa, map, vistaSincronizada]);

    useMapEvents({
        moveend() {
            if (!alCambiarVista) return;
            if (ignorarEventoRef.current) {
                ignorarEventoRef.current = false;
                return;
            }
            const c = map.getCenter();
            alCambiarVista(idMapa, [c.lat, c.lng], map.getZoom());
        },
        zoomend() {
            if (!alCambiarVista) return;
            if (ignorarEventoRef.current) {
                ignorarEventoRef.current = false;
                return;
            }
            const c = map.getCenter();
            alCambiarVista(idMapa, [c.lat, c.lng], map.getZoom());
        },
    });

    return null;
}

// Pone en español los nombres de los controles de Leaflet (los lee el lector de pantalla).
function TextosControles() {
    const map = useMap();
    useEffect(() => {
        const contenedor = map.getContainer();
        contenedor.setAttribute("aria-label", "Mapa. Usa las flechas para moverte y las teclas + y - para acercar o alejar.");
        // Los controles (+, -, pantalla completa, fondos) van antes que las capas en el orden del Tab.
        // Solo cambia el orden en el código: en pantalla siguen en las esquinas.
        const controles = contenedor.querySelector(".leaflet-control-container");
        if (controles && contenedor.firstChild !== controles) contenedor.insertBefore(controles, contenedor.firstChild);
        const textos = [
            [".leaflet-control-zoom-in", "Acercar"],
            [".leaflet-control-zoom-out", "Alejar"],
            [".leaflet-control-layers-toggle", "Elegir fondo de mapa"],
        ];
        textos.forEach(([selector, texto]) => {
            const boton = contenedor.querySelector(selector);
            if (boton) {
                boton.setAttribute("title", texto);
                boton.setAttribute("aria-label", texto);
            }
        });
    }, [map]);
    return null;
}

// clavesCapas: un texto por capa que cambia cuando cambia su filtro. Se usa en la key para
// volver a dibujar la capa, porque GeoJSON de react-leaflet no se actualiza solo con data nueva.
export default function MapaBase({
    vista, capas, datos, onMover, clavesCapas = {}, idMapa = "principal", vistaSincronizada = null, alCambiarVista = null,
}) {
    const fondo = vista.fondoPorDefecto || "OpenStreetMap";
    return (
        <MapContainer
            center={vista.centro}
            zoom={vista.zoom}
            scrollWheelZoom
            fullscreenControl
            fullscreenControlOptions={{ title: "Pantalla completa", titleCancel: "Salir de pantalla completa" }}
            className="h-full w-full"
        >
            {onMover && <SeguirVista onMover={onMover} />}
            <LayersControl position="topright">
                {FONDOS.map((f) => (
                    <LayersControl.BaseLayer key={f.nombre} name={f.nombre} checked={f.nombre === fondo}>
                        <TileLayer url={f.url} attribution={f.atribucion} />
                    </LayersControl.BaseLayer>
                ))}
            </LayersControl>
            <ScaleControl imperial={false} />
            {alCambiarVista && (
                <SincronizadorVista
                    idMapa={idMapa}
                    vistaSincronizada={vistaSincronizada}
                    alCambiarVista={alCambiarVista}
                />
            )}
            <TextosControles />
            {capas.map((capa) => {
                const Componente = COMPONENTES[capa.tipo];
                return Componente ? <Componente key={`${capa.id}|${clavesCapas[capa.id] || ""}`} capa={capa} entidades={datos[capa.id] || []} /> : null;
            })}
        </MapContainer>
    );
}
