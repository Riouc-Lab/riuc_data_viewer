import test from "node:test";
import assert from "node:assert/strict";
import {
    SIN_DATO, aplicarFiltros, cumpleFiltro, describirFiltros, escribirFiltros, leerFiltros,
    opcionesDeFiltros, opcionesFiltro, seleccionValida,
} from "./filtros.js";

const e = (props) => ({ type: "Feature", properties: props, geometry: null });

const empresas = [
    e({ id_empresa: 1, canton: "Azogues" }),
    e({ id_empresa: 2, canton: "Azogues" }),
    e({ id_empresa: 3, canton: "Biblián" }),
    e({ id_empresa: 4, canton: "La Troncal" }),
    e({ id_empresa: 5, canton: null }),
    e({ id_empresa: 6 }),
];

const cuadras = [e({ id_cuadra: 1, color: 2 }), e({ id_cuadra: 2, color: 2 }), e({ id_cuadra: 3, color: 5 }), e({ id_cuadra: 4, color: "" })];

const config = {
    capas: [
        { id: "empresas", tipo: "puntos" },
        {
            id: "cuadras", tipo: "poligonos",
            clasificacion: {
                tipo: "categorias", campo: "color",
                categorias: [1, 2, 3, 4, 5].map((n) => ({ valor: n, etiqueta: `Nivel ${n}`, color: "#000" })),
                sinDatos: { etiqueta: "Datos inconclusos", color: "#999" },
            },
        },
        { id: "provincias", tipo: "poligonos" },
    ],
    filtros: [
        { id: "canton", etiqueta: "Cantón", capa: "empresas", campo: "canton" },
        { id: "nivel", etiqueta: "Nivel", capa: "cuadras", campo: "color" },
    ],
};
const [filtroCanton, filtroNivel] = config.filtros;
const datos = { empresas, cuadras, provincias: [e({ id_prov: 1 })] };

test("opcionesFiltro: valores de los datos en orden alfabético, con cantidad y 'Sin datos'", () => {
    assert.deepEqual(opcionesFiltro(filtroCanton, config.capas[0], empresas), [
        { valor: "Azogues", etiqueta: "Azogues", cantidad: 2 },
        { valor: "Biblián", etiqueta: "Biblián", cantidad: 1 },
        { valor: "La Troncal", etiqueta: "La Troncal", cantidad: 1 },
        { valor: SIN_DATO, etiqueta: "Sin datos", cantidad: 2 },
    ]);
});

test("opcionesFiltro: usa las categorías de la leyenda si la capa colorea ese campo", () => {
    const opciones = opcionesFiltro(filtroNivel, config.capas[1], cuadras);
    assert.deepEqual(opciones.map((o) => o.etiqueta), ["Nivel 1", "Nivel 2", "Nivel 3", "Nivel 4", "Nivel 5", "Datos inconclusos"]);
    assert.deepEqual(opciones.map((o) => o.cantidad), [0, 2, 0, 0, 1, 1]);
});

test("opcionesFiltro: sin vacíos no ofrece 'Sin datos'; sin datos no falla", () => {
    assert.ok(!opcionesFiltro(filtroCanton, config.capas[0], empresas.slice(0, 4)).some((o) => o.valor === SIN_DATO));
    assert.deepEqual(opcionesFiltro(filtroCanton, config.capas[0], undefined), []);
});

test("cumpleFiltro: compara como texto y SIN_DATO elige los vacíos", () => {
    assert.ok(cumpleFiltro(cuadras[0], "color", "2"));
    assert.ok(!cumpleFiltro(cuadras[0], "color", "5"));
    assert.ok(cumpleFiltro(empresas[4], "canton", SIN_DATO));
    assert.ok(cumpleFiltro(empresas[5], "canton", SIN_DATO));
    assert.ok(!cumpleFiltro(empresas[0], "canton", SIN_DATO));
});

test("aplicarFiltros: filtra solo la capa del filtro y no cambia los datos originales", () => {
    const filtrados = aplicarFiltros(datos, config.filtros, { canton: "Azogues" });
    assert.deepEqual(filtrados.empresas.map((x) => x.properties.id_empresa), [1, 2]);
    assert.equal(filtrados.cuadras, cuadras);
    assert.equal(filtrados.provincias, datos.provincias);
    assert.equal(datos.empresas.length, 6);
});

test("aplicarFiltros: dos filtros a la vez y ninguno elegido", () => {
    const filtrados = aplicarFiltros(datos, config.filtros, { canton: "Biblián", nivel: "2" });
    assert.equal(filtrados.empresas.length, 1);
    assert.equal(filtrados.cuadras.length, 2);
    assert.deepEqual(aplicarFiltros(datos, config.filtros, {}), datos);
});

test("seleccionValida: descarta valores que no existen y filtros desconocidos", () => {
    const opciones = opcionesDeFiltros(config, datos);
    assert.deepEqual(seleccionValida(config.filtros, { canton: "Azogues", nivel: "9", otro: "x" }, opciones), { canton: "Azogues" });
    assert.deepEqual(seleccionValida(config.filtros, { canton: "<script>" }, opciones), {});
});

test("describirFiltros: texto con la etiqueta de la opción, por capa si se pide", () => {
    const opciones = opcionesDeFiltros(config, datos);
    const seleccion = { canton: "Azogues", nivel: SIN_DATO };
    assert.deepEqual(describirFiltros(config.filtros, seleccion, opciones), ["Cantón: Azogues", "Nivel: Datos inconclusos"]);
    assert.deepEqual(describirFiltros(config.filtros, seleccion, opciones, "cuadras"), ["Nivel: Datos inconclusos"]);
    assert.deepEqual(describirFiltros(config.filtros, {}, opciones), []);
});

test("leerFiltros y escribirFiltros: ida y vuelta, sin tocar los parámetros de la vista", () => {
    const texto = escribirFiltros(new URLSearchParams("z=12&capa=a,b"), config.filtros, { canton: "La Troncal", nivel: "" });
    assert.equal(texto, "z=12&capa=a,b&canton=La+Troncal");
    assert.deepEqual(leerFiltros(new URLSearchParams(texto), config.filtros), { canton: "La Troncal" });
    assert.equal(escribirFiltros(new URLSearchParams(texto), config.filtros, {}), "z=12&capa=a,b");
});

test("leerFiltros: ignora textos muy largos y filtros con nombre reservado", () => {
    assert.deepEqual(leerFiltros(new URLSearchParams(`canton=${"x".repeat(101)}`), config.filtros), {});
    const reservado = [{ id: "z", etiqueta: "Mal", capa: "empresas", campo: "canton" }];
    assert.deepEqual(leerFiltros(new URLSearchParams("z=Azogues"), reservado), {});
    assert.equal(escribirFiltros(new URLSearchParams("z=12"), reservado, { z: "Azogues" }), "z=12");
});
