// Pruebas de la ficha metodológica: node --test src/components/maps/utilidadesFicha.test.js
import { test } from "node:test";
import assert from "node:assert/strict";
import { filasFicha, CAMPOS_FICHA } from "./utilidadesFicha.js";
import { poblacion } from "../../utils/geovisores/poblacion.js";
import { canar } from "../../utils/geovisores/canar.js";
import { bellavista } from "../../utils/geovisores/bellavista.js";

test("sin ficha no hay filas", () => {
    assert.deepEqual(filasFicha(undefined, "Obs"), []);
    assert.deepEqual(filasFicha(null), []);
});

test("respeta el orden de los campos y quita los vacíos", () => {
    const filas = filasFicha({ comoCitar: "RIOUC (2026)", fuente: "INEC", unidad: "   ", periodo: "" });
    assert.deepEqual(filas.map((f) => f.campo), ["fuente", "comoCitar"]);
});

test("usa el observatorio del geovisor si la ficha no lo trae", () => {
    const filas = filasFicha({ fuente: "INEC" }, "Observatorio X");
    assert.equal(filas[0].etiqueta, "Observatorio");
    assert.equal(filas[0].texto, "Observatorio X");
});

test("los geovisores migrados tienen la ficha completa", () => {
    const obligatorios = ["objetivo", "fuente", "periodo", "cobertura", "unidad", "comoCitar"];
    for (const config of [poblacion, canar, bellavista]) {
        const campos = filasFicha(config.fichaMetodologica, config.observatorio).map((f) => f.campo);
        for (const campo of obligatorios) assert.ok(campos.includes(campo), `${config.nombre}: falta ${campo}`);
        assert.ok(campos.includes("observatorio"));
    }
});

test("todas las etiquetas son distintas", () => {
    assert.equal(new Set(CAMPOS_FICHA.map((c) => c.campo)).size, CAMPOS_FICHA.length);
});
