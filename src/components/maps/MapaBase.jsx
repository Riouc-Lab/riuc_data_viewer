"use client";
import "leaflet/dist/leaflet.css";
import "leaflet.fullscreen";
import "leaflet.fullscreen/dist/Control.FullScreen.css";
import L from "leaflet";
import dynamic from "next/dynamic";
import { MapContainer, LayersControl, TileLayer, ScaleControl, useMapEvents } from "react-leaflet";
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

// clavesCapas: un texto por capa que cambia cuando cambia su filtro. Se usa en la key para
// volver a dibujar la capa, porque GeoJSON de react-leaflet no se actualiza solo con data nueva.
export default function MapaBase({ vista, capas, datos, onMover, clavesCapas = {} }) {
    const fondo = vista.fondoPorDefecto || "OpenStreetMap";
    return (
        <MapContainer center={vista.centro} zoom={vista.zoom} scrollWheelZoom fullscreenControl className="h-full w-full">
            {onMover && <SeguirVista onMover={onMover} />}
            <LayersControl position="topright">
                {FONDOS.map((f) => (
                    <LayersControl.BaseLayer key={f.nombre} name={f.nombre} checked={f.nombre === fondo}>
                        <TileLayer url={f.url} attribution={f.atribucion} />
                    </LayersControl.BaseLayer>
                ))}
            </LayersControl>
            <ScaleControl imperial={false} />
            {capas.map((capa) => {
                const Componente = COMPONENTES[capa.tipo];
                return Componente ? <Componente key={`${capa.id}|${clavesCapas[capa.id] || ""}`} capa={capa} entidades={datos[capa.id] || []} /> : null;
            })}
        </MapContainer>
    );
}