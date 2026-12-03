"use client";
import { useCallback, useEffect, useState } from "react";

class SinDatosError extends Error { }

async function leerJson(url, signal) {
    const r = await fetch(url, { signal });
    if (!r.ok) throw new Error(`Error ${r.status} al leer ${url}`);
    return r.json();
}

// union: { geometria: "id_prov", datos: "id_provincia", campos?: ["canton"] }
function unirDatos(entidades, filas, union) {
    const porClave = new Map(filas.map((f) => [String(f[union.datos]), f]));
    return entidades.map((e) => {
        const fila = porClave.get(String(e.properties?.[union.geometria]));
        if (!fila) return e;
        const extra = union.campos ? Object.fromEntries(union.campos.map((c) => [c, fila[c]])) : fila;
        return { ...e, properties: { ...e.properties, ...extra } };
    });
}

async function cargarCapa(capa, signal) {
    const geojson = await leerJson(capa.geometria, signal);
    let entidades = Array.isArray(geojson.features) ? geojson.features : [];
    if (entidades.length === 0) throw new SinDatosError();
    if (capa.datos) {
        const respuesta = await leerJson(capa.datos.url, signal);
        const filas = respuesta?.[capa.datos.campoRespuesta || "data"];
        if (!Array.isArray(filas)) throw new Error("Respuesta inválida");
        if (filas.length === 0) throw new SinDatosError();
        entidades = unirDatos(entidades, filas, capa.datos.union);
    }
    return entidades;
}

export default function useDatosCapas(capas) {
    const [intento, setIntento] = useState(0);
    const [resultado, setResultado] = useState({ estado: "cargando", datos: {} });

    useEffect(() => {
        const control = new AbortController();
        Promise.all(capas.map((c) => cargarCapa(c, control.signal).then((e) => [c.id, e])))
            .then((pares) => setResultado({ estado: "listo", datos: Object.fromEntries(pares) }))
            .catch((error) => {
                if (control.signal.aborted) return;
                setResultado({ estado: error instanceof SinDatosError ? "vacio" : "error", datos: {} });
            });
        return () => control.abort();
    }, [capas, intento]);

    const reintentar = useCallback(() => {
        setResultado({ estado: "cargando", datos: {} });
        setIntento((n) => n + 1);
    }, []);

    return { ...resultado, reintentar };
}