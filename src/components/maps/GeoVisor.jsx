"use client";
import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import PanelCapas from "./PanelCapas";
import Leyenda from "./Leyenda";
import EstadoCarga from "./EstadoCarga";
import TablaResumen from "./TablaResumen";
import BotonDescarga from "./BotonDescarga";
import CompartirVista from "./CompartirVista";
import FiltrosTerritorio from "./FiltrosTerritorio";
import useDatosCapas from "./useDatosCapas";
import { escribirVista, leerVista } from "./vistaUrl";
import {
    aplicarFiltros, describirFiltros, escribirFiltros, leerFiltros, opcionesDeFiltros, seleccionValida,
} from "./filtros";

const MapaBase = dynamic(() => import("./MapaBase"), {
    ssr: false,
    loading: () => <EstadoCarga estado="cargando" mensaje="Cargando mapa..." />,
});

// Las páginas de los geovisores son estáticas: en Next 16, leer la URL con useSearchParams
// necesita un Suspense. Mientras tanto (y en el HTML del servidor) se ve la vista inicial.
export default function GeoVisor({ config }) {
    return (
        <Suspense fallback={<GeoVisorContenido config={config} parametros={null} />}>
            <GeoVisorConUrl config={config} />
        </Suspense>
    );
}

function GeoVisorConUrl({ config }) {
    const parametros = useSearchParams();
    return <GeoVisorContenido config={config} parametros={parametros} />;
}

function GeoVisorContenido({ config, parametros }) {
    // La vista de la URL se lee una sola vez, al abrir; después la URL sigue al mapa.
    const [inicio] = useState(() => leerVista(parametros, config));
    const { estado, datos, fallidas, reintentar } = useDatosCapas(config.capas);
    const [visibles, setVisibles] = useState(inicio.visibles);
    const [vistaMapa, setVistaMapa] = useState({ centro: inicio.centro, zoom: inicio.zoom });
    const [panelAbierto, setPanelAbierto] = useState(false);

    const [seleccion, setSeleccion] = useState(() => leerFiltros(parametros, config.filtros));

    const alMover = useCallback((centro, zoom) => setVistaMapa({ centro, zoom }), []);

    // Filtros (paso 4). Las opciones salen de los datos sin filtrar; un valor que no está entre
    // las opciones (por ejemplo, de un enlace viejo) se ignora.
    const listo = estado === "listo";
    const opciones = useMemo(() => (listo ? opcionesDeFiltros(config, datos) : {}), [listo, config, datos]);
    const filtroActivo = useMemo(() => seleccionValida(config.filtros, seleccion, opciones), [config.filtros, seleccion, opciones]);
    const datosFiltrados = useMemo(() => aplicarFiltros(datos, config.filtros, filtroActivo), [datos, config.filtros, filtroActivo]);
    const filtrosPorCapa = useMemo(() => Object.fromEntries(config.capas.map((c) => [c.id, describirFiltros(config.filtros, filtroActivo, opciones, c.id)])),
        [config.capas, config.filtros, filtroActivo, opciones]);
    const totales = Object.fromEntries((config.filtros || []).map((f) => [f.id, { filtradas: datosFiltrados[f.capa]?.length ?? 0, todas: datos[f.capa]?.length ?? 0 }]));

    const cambiarFiltro = (id, valor) => setSeleccion((prev) => ({ ...prev, [id]: valor }));

    // Actualiza la URL sin recargar ni agregar pasos al historial. Espera a que carguen los
    // datos, porque recién ahí se sabe si el filtro de la URL es válido. Lo inválido se quita.
    useEffect(() => {
        if (!parametros || !listo) return;
        const actual = window.location.search.replace(/^\?/, "");
        const conVista = escribirVista(new URLSearchParams(actual), { visibles, ...vistaMapa }, config);
        const nuevo = escribirFiltros(new URLSearchParams(conVista), config.filtros, filtroActivo);
        if (nuevo !== actual) {
            window.history.replaceState(null, "", `${window.location.pathname}${nuevo ? `?${nuevo}` : ""}${window.location.hash}`);
        }
    }, [parametros, listo, visibles, vistaMapa, filtroActivo, config]);
    const [descripcionVisible, setDescripcionVisible] = useState(false);

    const alternarCapa = (id) => setVisibles((prev) => ({ ...prev, [id]: !prev[id] }));
    const elegirEnGrupo = (grupo, id) =>
        setVisibles((prev) => {
            const siguiente = { ...prev };
            config.capas.forEach((c) => { if (c.grupo === grupo) siguiente[c.id] = c.id === id; });
            return siguiente;
        });

    // Una capa con "acompana" no sale en el panel: se ve cuando se ve la capa indicada.
    const capasVisibles = config.capas.filter((c) => visibles[c.acompana || c.id]);

    return (
        <div className="flex flex-col bg-gray-900 text-white lg:h-[calc(100vh-5rem)] lg:flex-row">
            {/* El panel va primero en el código para que el Tab siga el orden de la pantalla en computadora. */}
            <aside className="order-2 w-full overflow-y-auto p-4 lg:order-1 lg:h-full lg:w-[380px] lg:shrink-0">
                <Link href="/proyectos"
                    className="text-sm text-gray-400 hover:text-red-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-300">
                    ← Regresar
                </Link>
                <h1 className="mt-2 text-xl font-semibold">{config.titulo}</h1>
                {config.observatorio && <p className="text-sm text-gray-400">{config.observatorio}</p>}

                {config.descripcion && (
                    <>
                        <button type="button" aria-expanded={descripcionVisible} aria-controls="descripcion-geovisor"
                            onClick={() => setDescripcionVisible(!descripcionVisible)}
                            className="mt-3 rounded bg-red-600 px-3 py-1 text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-300">
                            {descripcionVisible ? "Ocultar descripción" : "Mostrar descripción"}
                        </button>
                        {descripcionVisible && (
                            <p id="descripcion-geovisor" className="mt-2 text-justify text-sm text-gray-200">{config.descripcion}</p>
                        )}
                    </>
                )}

                <button type="button" aria-expanded={panelAbierto} aria-controls="panel-geovisor"
                    onClick={() => setPanelAbierto(!panelAbierto)}
                    className="mt-4 w-full rounded border border-gray-500 px-3 py-2 text-left font-medium focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-300 lg:hidden">
                    {panelAbierto ? "Ocultar capas y datos ▴" : "Ver capas y datos ▾"}
                </button>

                <div id="panel-geovisor" className={`${panelAbierto ? "block" : "hidden"} mt-4 space-y-6 lg:block`}>
                    <PanelCapas capas={config.capas.filter((c) => !c.acompana)} titulosGrupos={config.grupos} visibles={visibles}
                        onAlternar={alternarCapa} onElegirEnGrupo={elegirEnGrupo} />
                    {listo && (
                        <FiltrosTerritorio filtros={config.filtros} opciones={opciones} seleccion={filtroActivo} totales={totales}
                            onCambiar={cambiarFiltro} onLimpiar={() => setSeleccion({})} />
                    )}
                    {listo && config.resumen?.length > 0 && (
                        <section aria-labelledby="titulo-resumen">
                            <h2 id="titulo-resumen" className="mb-2 text-lg font-semibold">Tablas</h2>
                            <div className="space-y-2">
                                {config.resumen.map((r) => (
                                    <TablaResumen key={r.titulo} resumen={r} entidades={datosFiltrados[r.capa] || []}
                                        filtros={filtrosPorCapa[r.capa]} />
                                ))}
                            </div>
                        </section>
                    )}
                    {listo && config.descarga && config.descarga.habilitada !== false && (
                        <BotonDescarga config={config} entidades={datosFiltrados[config.descarga.capa] || []}
                            filtros={filtrosPorCapa[config.descarga.capa]} />
                    )}
                    <CompartirVista />
                </div>

                <footer className="mt-6 border-t border-gray-700 pt-3 text-center text-xs text-gray-400">
                    RIOUC · Universidad Católica de Cuenca
                </footer>
            </aside>

            <section aria-label={`Mapa: ${config.titulo}`}
                className="relative isolate order-1 h-[60vh] min-h-[320px] lg:order-2 lg:h-full lg:flex-1">
                <MapaBase vista={{ ...config.vistaInicial, centro: inicio.centro, zoom: inicio.zoom }}
                    capas={listo ? capasVisibles : []} datos={datosFiltrados} onMover={parametros ? alMover : undefined}
                    clavesCapas={Object.fromEntries(Object.entries(filtrosPorCapa).map(([id, textos]) => [id, textos.join("|")]))} />
                <EstadoCarga estado={estado} onReintentar={reintentar} />
                {listo && fallidas.length > 0 && (
                    <div
                        role="alert"
                        className="absolute left-1/2 top-2 z-[1000] flex max-w-[90%] -translate-x-1/2 items-center gap-3 rounded bg-white px-3 py-2 text-sm text-gray-800 shadow"
                    >
                        <span>No se pudo cargar: {fallidas.map((f) => f.nombre).join(", ")}.</span>
                        <button
                            type="button"
                            onClick={reintentar}
                            className="shrink-0 rounded bg-red-600 px-2 py-1 text-xs font-semibold text-white hover:bg-red-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-600"
                        >
                            Reintentar
                        </button>
                    </div>
                )}

                {listo && (
                    <div className="absolute bottom-8 left-2 z-[1000]">
                        <Leyenda capas={capasVisibles.filter((c) => datos[c.id])} datos={datosFiltrados} filtrosPorCapa={filtrosPorCapa} />
                    </div>
                )}

            </section>
        </div>
    );
}