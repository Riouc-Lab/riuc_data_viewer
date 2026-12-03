"use client";
// Carga la geometría y los datos de cada capa de la ficha y los une.
// Cada capa carga por su cuenta: si una falla, las demás se siguen mostrando.
// Estados: "cargando" | "listo" | "error" | "vacio". Nunca rellena con ceros.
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

const INICIAL = { estado: "cargando", datos: {}, fallidas: [] };

export default function useDatosCapas(capas) {
    const [intento, setIntento] = useState(0);
    const [resultado, setResultado] = useState(INICIAL);

    useEffect(() => {
        const control = new AbortController();
        Promise.allSettled(capas.map((c) => cargarCapa(c, control.signal))).then((resultados) => {
            if (control.signal.aborted) return;
            const datos = {};
            const fallidas = [];
            resultados.forEach((r, i) => {
                const capa = capas[i];
                if (r.status === "fulfilled") datos[capa.id] = r.value;
                else fallidas.push({ id: capa.id, nombre: capa.nombre, sinDatos: r.reason instanceof SinDatosError });
            });

            let estado = "listo";
            if (fallidas.length === capas.length) {
                // Fallaron todas: aviso grande. "vacio" solo si todas fallaron por no tener datos.
                estado = fallidas.every((f) => f.sinDatos) ? "vacio" : "error";
            }
            setResultado({ estado, datos, fallidas });
        });
        return () => control.abort();
    }, [capas, intento]);

    const reintentar = useCallback(() => {
        setResultado(INICIAL);
        setIntento((n) => n + 1);
    }, []);

    return { ...resultado, reintentar };
}