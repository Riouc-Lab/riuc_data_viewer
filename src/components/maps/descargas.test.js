import test from "node:test";
import assert from "node:assert/strict";
import {
    celdaCsv, fechaEnTexto, generarCsv, generarGeoJson, metadatosDescarga, nombreArchivo, ordenarEntidades,
} from "./descargas.js";

const FECHA = new Date("2026-12-04T12:00:00Z");

const config = {
    titulo: "Geovisor de prueba",
    observatorio: "Observatorio de prueba",
    fichaMetodologica: { fuente: "Fuente de prueba", periodo: "2020", comoCitar: "RIOUC (2026). Prueba." },
    descarga: {
        capa: "provincias",
        campos: [
            { campo: "id", etiqueta: "Código", descripcion: "Código de la provincia" },
            { campo: "nombre", etiqueta: "Provincia", descripcion: "Nombre de la provincia" },
        ],
    },
};

const entidades = [
    { properties: { id: 3, nombre: "CAÑAR", oculto: "no se descarga" }, geometry: { type: "Point", coordinates: [-78.9, -2.5] } },
    { properties: { id: 2, nombre: "BOLÍVAR" }, geometry: { type: "Point", coordinates: [-79.0, -1.6] } },
];

test("celdaCsv: números, vacíos y listas", () => {
    assert.equal(celdaCsv(881394), "881394");
    assert.equal(celdaCsv(6.7), "6.7");
    assert.equal(celdaCsv(null), "");
    assert.equal(celdaCsv(undefined), "");
    assert.equal(celdaCsv(Number.NaN), "");
    assert.equal(celdaCsv(["Uno", "Dos"]), "Uno | Dos");
});

test("celdaCsv: pone comillas si el texto tiene separador, comillas o saltos de línea", () => {
    assert.equal(celdaCsv("a;b"), '"a;b"');
    assert.equal(celdaCsv('dice "hola"'), '"dice ""hola"""');
    assert.equal(celdaCsv("línea 1\nlínea 2"), '"línea 1\nlínea 2"');
    assert.equal(celdaCsv("a,b"), "a,b");
});

test("celdaCsv: neutraliza fórmulas de Excel (inyección CSV)", () => {
    assert.equal(celdaCsv("=HYPERLINK(\"x\")"), "\"'=HYPERLINK(\"\"x\"\")\"");
    assert.equal(celdaCsv("+1"), "'+1");
    assert.equal(celdaCsv("-1"), "'-1");
    assert.equal(celdaCsv("@SUMA"), "'@SUMA");
    assert.equal(celdaCsv(-1), "-1");
});

test("generarCsv: BOM, metadatos, significado de campos y tabla con tildes y ñ", () => {
    const csv = generarCsv(config, entidades, { fecha: FECHA });
    assert.ok(csv.startsWith("﻿"), "empieza con BOM");
    const lineas = csv.slice(1).split("\r\n");
    assert.deepEqual(lineas, [
        "Geovisor;Geovisor de prueba",
        "Observatorio;Observatorio de prueba",
        "Fuente;Fuente de prueba",
        "Período;2020",
        "Cómo citar;RIOUC (2026). Prueba.",
        `Descargado;${fechaEnTexto(FECHA)}`,
        "",
        "Campo;Descripción",
        "Código;Código de la provincia",
        "Provincia;Nombre de la provincia",
        "",
        "Código;Provincia",
        "2;BOLÍVAR",
        "3;CAÑAR",
        "",
    ]);
});

test("generarCsv: sin ficha metodológica escribe 'Sin dato'", () => {
    const csv = generarCsv({ ...config, fichaMetodologica: undefined }, [], { fecha: FECHA });
    assert.match(csv, /Fuente;Sin dato\r\n/);
    assert.match(csv, /Período;Sin dato\r\n/);
});

test("generarGeoJson: solo los campos permitidos, con geometría y metadatos", () => {
    const geo = JSON.parse(generarGeoJson(config, [...entidades, { properties: { id: 9 } }], { fecha: FECHA }));
    assert.equal(geo.type, "FeatureCollection");
    assert.equal(geo.features.length, 2, "omite entidades sin geometría");
    assert.deepEqual(geo.features[1].properties, { id: 3, nombre: "CAÑAR" }, "sin el campo oculto");
    assert.deepEqual(geo.features[1].geometry, entidades[0].geometry);
    assert.deepEqual(geo.features.map((f) => f.properties.id), [2, 3], "ordenado por código");
    assert.equal(geo.metadatos.fuente, "Fuente de prueba");
    assert.equal(geo.metadatos.campos.length, 2);
});

test("metadatosDescarga: usa el observatorio de la ficha o, si falta, el del geovisor", () => {
    assert.equal(metadatosDescarga(config, FECHA).observatorio, "Observatorio de prueba");
    const conFicha = { ...config, fichaMetodologica: { observatorio: "Otro" } };
    assert.equal(metadatosDescarga(conFicha, FECHA).observatorio, "Otro");
});

test("metadatosDescarga: la fecha es la local, no la UTC", () => {
    // 23:30 del 4 de diciembre en la hora local, sea cual sea la zona horaria de la PC.
    assert.equal(metadatosDescarga(config, new Date(2026, 11, 4, 23, 30)).descargado, "2026-12-04");
});

test("fechaEnTexto: día, mes en palabras y año, para que Excel no la convierta", () => {
    assert.equal(fechaEnTexto(new Date(2026, 11, 4, 23, 30)), "4 de diciembre de 2026");
    assert.equal(fechaEnTexto(new Date(2027, 0, 15)), "15 de enero de 2027");
});

test("ordenarEntidades: números de menor a mayor, textos en orden natural, vacíos al final", () => {
    const e = (v) => ({ properties: { c: v } });
    const valores = (lista) => lista.map((x) => x.properties.c);
    assert.deepEqual(valores(ordenarEntidades([e(18), e(null), e(2), e(17)], "c")), [2, 17, 18, null]);
    assert.deepEqual(valores(ordenarEntidades([e("10"), e("2"), e("Ñ"), e("Á")], "c")), ["2", "10", "Á", "Ñ"]);
    const original = [e(2), e(1)];
    ordenarEntidades(original, "c");
    assert.deepEqual(valores(original), [2, 1], "no cambia la lista original");
});

test("generarCsv: ordenarPor de la ficha cambia el campo de orden", () => {
    const porNombre = { ...config, descarga: { ...config.descarga, ordenarPor: "nombre" } };
    const filas = generarCsv(porNombre, [...entidades].reverse(), { fecha: FECHA }).split("\r\n");
    assert.deepEqual(filas.slice(-3, -1), ["2;BOLÍVAR", "3;CAÑAR"]);
});

test("generarCsv y generarGeoJson: con filtro activo lo dicen en los metadatos", () => {
    const csv = generarCsv(config, entidades, { fecha: FECHA, filtros: ["Cantón: Azogues"] });
    assert.match(csv, /\r\nFiltro;Cantón: Azogues\r\n\r\nCampo;Descripción/);
    assert.doesNotMatch(generarCsv(config, entidades, { fecha: FECHA }), /Filtro;/);
    assert.equal(JSON.parse(generarGeoJson(config, entidades, { fecha: FECHA, filtros: ["Nivel: Nivel 2"] })).metadatos.filtro, "Nivel: Nivel 2");
    assert.equal(JSON.parse(generarGeoJson(config, entidades, { fecha: FECHA })).metadatos.filtro, undefined);
    assert.equal(nombreArchivo(["prueba_empresas_canar", "Cantón: La Troncal"].join("_"), "csv"), "prueba_empresas_canar_canton_la_troncal.csv");
});

test("nombreArchivo: sin tildes, espacios ni caracteres raros", () => {
    assert.equal(nombreArchivo("Población Ecuador 2020", "csv"), "poblacion_ecuador_2020.csv");
    assert.equal(nombreArchivo("../../x", "geojson"), "x.geojson");
    assert.equal(nombreArchivo("", "csv"), "datos.csv");
});
