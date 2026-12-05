import test from "node:test";
import assert from "node:assert/strict";
import { escribirVista, leerVista, visiblesIniciales } from "./vistaUrl.js";

const config = {
    vistaInicial: { centro: [-2.6, -79.0], zoom: 8 },
    capas: [
        { id: "provincias", visiblePorDefecto: true },
        { id: "cuadras" },
        { id: "calor-1", grupo: "calor", visiblePorDefecto: true },
        { id: "calor-2", grupo: "calor" },
    ],
};

const p = (texto) => new URLSearchParams(texto);
const INICIAL = { provincias: true, cuadras: false, "calor-1": true, "calor-2": false };

test("visiblesIniciales: visiblePorDefecto y una sola capa por grupo", () => {
    const capas = [...config.capas, { id: "calor-3", grupo: "calor", visiblePorDefecto: true }];
    assert.deepEqual(visiblesIniciales(capas), { ...INICIAL, "calor-3": false });
});

test("leerVista: sin parámetros abre la vista inicial", () => {
    assert.deepEqual(leerVista(p(""), config), { visibles: INICIAL, zoom: 8, centro: [-2.6, -79.0] });
    assert.deepEqual(leerVista(null, config), { visibles: INICIAL, zoom: 8, centro: [-2.6, -79.0] });
});

test("leerVista: lee capas, zoom y centro válidos", () => {
    const vista = leerVista(p("capa=cuadras,calor-2&z=12&lat=-2.90123&lng=-79.00456"), config);
    assert.deepEqual(vista.visibles, { provincias: false, cuadras: true, "calor-1": false, "calor-2": true });
    assert.equal(vista.zoom, 12);
    assert.deepEqual(vista.centro, [-2.90123, -79.00456]);
});

test("leerVista: 'capa=' vacío apaga todas las capas", () => {
    assert.ok(Object.values(leerVista(p("capa="), config).visibles).every((v) => v === false));
});

test("leerVista: un parámetro inválido usa el valor inicial, sin error", () => {
    const invalidos = [
        "capa=no-existe", "capa=provincias,no-existe", "capa=calor-1,calor-2", "capa=<script>",
        "z=abc", "z=0", "z=25", "z=", "z=1e3", "z=0x10",
        "lat=-91&lng=0", "lat=abc&lng=-79", "lat=-2.9", "lng=-79",
    ];
    for (const texto of invalidos) {
        const vista = leerVista(p(texto), config);
        assert.equal(vista.zoom, 8, texto);
        assert.deepEqual(vista.centro, [-2.6, -79.0], texto);
        assert.deepEqual(vista.visibles, INICIAL, texto);
    }
    assert.equal(leerVista(p(`capa=${"provincias,".repeat(60)}`), config).visibles.cuadras, false, "texto muy largo");
});

test("leerVista: cada parámetro válido se usa aunque otro sea inválido", () => {
    const vista = leerVista(p("capa=nada&z=10"), config);
    assert.equal(vista.zoom, 10);
    assert.deepEqual(vista.visibles, INICIAL);
});

test("leerVista: el zoom se redondea a entero, como hace el mapa", () => {
    assert.equal(leerVista(p("z=10.6"), config).zoom, 11);
    assert.equal(leerVista(p(""), { ...config, vistaInicial: { centro: [0, 0], zoom: 6.5 } }).zoom, 7);
});

test("escribirVista: la vista inicial no agrega parámetros", () => {
    assert.equal(escribirVista(p(""), { visibles: INICIAL, zoom: 8, centro: [-2.6, -79.0] }, config), "");
    // El mapa devuelve el centro con decimales de más.
    assert.equal(escribirVista(p(""), { visibles: INICIAL, zoom: 8, centro: [-2.6000000001, -78.9999999999] }, config), "");
});

test("escribirVista: escribe solo lo que cambió, con comas legibles", () => {
    const visibles = { ...INICIAL, cuadras: true };
    assert.equal(escribirVista(p(""), { visibles, zoom: 8, centro: [-2.6, -79.0] }, config), "capa=provincias,cuadras,calor-1");
    assert.equal(escribirVista(p(""), { visibles: INICIAL, zoom: 12, centro: [-2.9, -79.012345678] }, config),
        "z=12&lat=-2.90000&lng=-79.01235");
});

test("escribirVista: todas las capas apagadas se escriben como 'capa='", () => {
    const ninguna = Object.fromEntries(Object.keys(INICIAL).map((id) => [id, false]));
    const texto = escribirVista(p(""), { visibles: ninguna, zoom: 8, centro: [-2.6, -79.0] }, config);
    assert.equal(texto, "capa=");
    assert.deepEqual(leerVista(p(texto), config).visibles, ninguna);
});

test("escribirVista: conserva otros parámetros y quita los que volvieron a la vista inicial", () => {
    const texto = escribirVista(p("filtro=azogues&z=12"), { visibles: INICIAL, zoom: 8, centro: [-2.6, -79.0] }, config);
    assert.equal(texto, "filtro=azogues");
});

test("ida y vuelta: lo que se escribe se lee igual", () => {
    const vista = { visibles: { ...INICIAL, provincias: false, "calor-1": false, "calor-2": true }, zoom: 14, centro: [-2.88512, -79.01234] };
    assert.deepEqual(leerVista(p(escribirVista(p(""), vista, config)), config), vista);
});
