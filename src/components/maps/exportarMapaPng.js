// Exporta el mapa visible (uno o dos en modo comparación) junto con título, leyenda y fuente a PNG.
// Este módulo se carga de forma diferida (dynamic import) solo al pulsar el botón.
import { elementosLeyenda } from "./utilidadesGeovisor";

function cargarImagen(src, conCors = false) {
    return new Promise((resolve) => {
        const img = new Image();
        if (conCors) img.crossOrigin = "anonymous";
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
    });
}

function dibujarCajaTexto(ctx, texto, x, y, maxAncho, altoLinea) {
    const palabras = String(texto || "").split(/\s+/);
    let linea = "";
    let cursorY = y;
    for (const palabra of palabras) {
        const prueba = linea ? `${linea} ${palabra}` : palabra;
        if (ctx.measureText(prueba).width > maxAncho && linea) {
            ctx.fillText(linea, x, cursorY);
            linea = palabra;
            cursorY += altoLinea;
        } else {
            linea = prueba;
        }
    }
    if (linea) {
        ctx.fillText(linea, x, cursorY);
        cursorY += altoLinea;
    }
    return cursorY;
}

function obtenerPosicionRelativa(el, baseRect) {
    const rect = el.getBoundingClientRect();
    return {
        x: rect.left - baseRect.left,
        y: rect.top - baseRect.top,
        w: rect.width,
        h: rect.height,
    };
}

async function dibujarMosaicos(ctx, leafletEl, baseRect, offsetX, offsetY) {
    const tiles = Array.from(leafletEl.querySelectorAll(".leaflet-tile-pane img"));
    await Promise.all(
        tiles.map(async (tile) => {
            if (!tile.src || tile.style.display === "none") return;
            const pos = obtenerPosicionRelativa(tile, baseRect);
            if (pos.w <= 0 || pos.h <= 0) return;
            const imgCors = await cargarImagen(tile.src, true);
            if (imgCors) {
                try {
                    ctx.drawImage(imgCors, pos.x + offsetX, pos.y + offsetY, pos.w, pos.h);
                } catch {
                    // Ignora mosaicos cuyo servidor no permita lectura en canvas
                }
            }
        })
    );
}

async function dibujarSvgs(ctx, leafletEl, baseRect, offsetX, offsetY) {
    const svgs = Array.from(leafletEl.querySelectorAll(".leaflet-overlay-pane svg"));
    const serializador = new XMLSerializer();
    for (const svg of svgs) {
        const pos = obtenerPosicionRelativa(svg, baseRect);
        if (pos.w <= 0 || pos.h <= 0) continue;
        const clon = svg.cloneNode(true);
        clon.removeAttribute("style");
        clon.setAttribute("xmlns", "http://www.w3.org/2000/svg");
        clon.setAttribute("width", String(pos.w));
        clon.setAttribute("height", String(pos.h));
        const xml = serializador.serializeToString(clon);
        const url = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(xml)}`;
        const img = await cargarImagen(url, false);
        if (img) ctx.drawImage(img, pos.x + offsetX, pos.y + offsetY, pos.w, pos.h);
    }
}

function dibujarCapasCanvas(ctx, leafletEl, baseRect, offsetX, offsetY) {
    const canvases = Array.from(leafletEl.querySelectorAll(".leaflet-overlay-pane canvas"));
    for (const c of canvases) {
        const pos = obtenerPosicionRelativa(c, baseRect);
        if (pos.w <= 0 || pos.h <= 0) continue;
        try {
            ctx.drawImage(c, pos.x + offsetX, pos.y + offsetY, pos.w, pos.h);
        } catch {
            // Ignora canvas protegido
        }
    }
}

async function dibujarMarcadores(ctx, leafletEl, baseRect, offsetX, offsetY) {
    const imgs = Array.from(leafletEl.querySelectorAll(".leaflet-marker-pane img"));
    for (const marker of imgs) {
        if (!marker.src) continue;
        const pos = obtenerPosicionRelativa(marker, baseRect);
        if (pos.w <= 0 || pos.h <= 0) continue;
        const img = await cargarImagen(marker.src, true);
        if (img) ctx.drawImage(img, pos.x + offsetX, pos.y + offsetY, pos.w, pos.h);
    }
}

function dibujarLeyenda(ctx, capas, x, yMax) {
    const colorFijo = (c) => c.estilo?.relleno || c.estilo?.color;
    const conLeyenda = capas.filter((c) => c && (c.clasificacion || c.gradiente || colorFijo(c)));
    if (conLeyenda.length === 0) return;

    const anchoCaja = 220;
    const padding = 10;
    const items = [];
    for (const capa of conLeyenda) {
        items.push({ tipo: "titulo", texto: capa.nombre });
        if (capa.gradiente) {
            items.push({ tipo: "gradiente", gradiente: capa.gradiente });
        } else {
            const lista = capa.clasificacion
                ? elementosLeyenda(capa.clasificacion)
                : [{ etiqueta: capa.nombre, color: colorFijo(capa), borde: capa.estilo?.borde }];
            for (const el of lista) items.push({ tipo: "item", ...el });
        }
    }

    const altoCaja = padding * 2 + 18 + items.length * 16;
    const y = Math.max(8, yMax - altoCaja - 12);

    ctx.fillStyle = "rgba(255, 255, 255, 0.94)";
    ctx.fillRect(x, y, anchoCaja, altoCaja);
    ctx.strokeStyle = "#d1d5db";
    ctx.strokeRect(x, y, anchoCaja, altoCaja);

    ctx.fillStyle = "#111827";
    ctx.font = "bold 12px sans-serif";
    ctx.fillText("Leyenda", x + padding, y + padding + 10);

    let cursorY = y + padding + 26;
    for (const it of items) {
        if (it.tipo === "titulo") {
            ctx.fillStyle = "#111827";
            ctx.font = "600 11px sans-serif";
            ctx.fillText(it.texto.slice(0, 30), x + padding, cursorY);
        } else if (it.tipo === "gradiente") {
            const grad = ctx.createLinearGradient(x + padding, 0, x + anchoCaja - padding, 0);
            Object.entries(it.gradiente)
                .sort((a, b) => Number(a[0]) - Number(b[0]))
                .forEach(([p, c]) => grad.addColorStop(Number(p), c));
            ctx.fillStyle = grad;
            ctx.fillRect(x + padding, cursorY - 9, anchoCaja - padding * 2, 10);
        } else {
            ctx.fillStyle = it.color || "#9ca3af";
            ctx.fillRect(x + padding, cursorY - 9, 10, 10);
            ctx.strokeStyle = it.borde || "#9ca3af";
            ctx.strokeRect(x + padding, cursorY - 9, 10, 10);
            ctx.fillStyle = "#374151";
            ctx.font = "11px sans-serif";
            ctx.fillText(String(it.etiqueta || "").slice(0, 26), x + padding + 16, cursorY);
        }
        cursorY += 16;
    }
}

function textoFuente(config) {
    const raw = (config.fichaMetodologica?.fuente || "").replace(/^Ejemplo:\s*/i, "").trim();
    return raw || config.observatorio || "RIOUC · Universidad Católica de Cuenca";
}

export async function exportarMapaAPng({ contenedor, config, capasVisibles, comparando = false }) {
    const mapas = Array.from(contenedor?.querySelectorAll(".leaflet-container") || []);
    if (mapas.length === 0) throw new Error("No se encontró el mapa para exportar.");

    const contRect = contenedor.getBoundingClientRect();
    const ancho = Math.max(Math.round(contRect.width), 320);
    const altoMapa = Math.max(Math.round(contRect.height), 240);
    const altoHeader = 64;
    const altoFooter = 54;

    const canvas = document.createElement("canvas");
    canvas.width = ancho;
    canvas.height = altoHeader + altoMapa + altoFooter;
    const ctx = canvas.getContext("2d");

    // Encabezado con título
    ctx.fillStyle = "#111827";
    ctx.fillRect(0, 0, ancho, altoHeader);
    ctx.fillStyle = "#dc2626";
    ctx.fillRect(0, altoHeader - 3, ancho, 3);
    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px sans-serif";
    ctx.fillText(config.titulo || "Geovisor RIOUC", 16, 26, ancho - 32);
    if (config.observatorio) {
        ctx.fillStyle = "#d1d5db";
        ctx.font = "12px sans-serif";
        ctx.fillText(config.observatorio, 16, 46, ancho - 32);
    }

    // Fondo del área de mapas
    ctx.fillStyle = "#e5e7eb";
    ctx.fillRect(0, altoHeader, ancho, altoMapa);

    for (let i = 0; i < mapas.length; i += 1) {
        const leafletEl = mapas[i];
        const mapRect = leafletEl.getBoundingClientRect();
        const rel = obtenerPosicionRelativa(leafletEl, contRect);
        const offsetX = rel.x;
        const offsetY = altoHeader + rel.y;

        ctx.save();
        ctx.beginPath();
        ctx.rect(offsetX, offsetY, mapRect.width, mapRect.height);
        ctx.clip();

        await dibujarMosaicos(ctx, leafletEl, mapRect, offsetX, offsetY);
        await dibujarSvgs(ctx, leafletEl, mapRect, offsetX, offsetY);
        dibujarCapasCanvas(ctx, leafletEl, mapRect, offsetX, offsetY);
        await dibujarMarcadores(ctx, leafletEl, mapRect, offsetX, offsetY);

        const capasPanel = comparando ? [capasVisibles[i]].filter(Boolean) : capasVisibles;
        if (comparando && capasPanel[0]?.nombre) {
            ctx.fillStyle = "rgba(17, 24, 39, 0.85)";
            ctx.fillRect(offsetX + 12, offsetY + 10, Math.min(260, mapRect.width - 24), 22);
            ctx.fillStyle = "#ffffff";
            ctx.font = "bold 11px sans-serif";
            ctx.fillText(capasPanel[0].nombre.slice(0, 36), offsetX + 20, offsetY + 25);
        }
        dibujarLeyenda(ctx, capasPanel, offsetX + 12, offsetY + mapRect.height);
        ctx.restore();
    }

    // Pie con fuente
    const yFooter = altoHeader + altoMapa;
    ctx.fillStyle = "#111827";
    ctx.fillRect(0, yFooter, ancho, altoFooter);
    ctx.fillStyle = "#e5e7eb";
    ctx.font = "11px sans-serif";
    dibujarCajaTexto(ctx, `Fuente: ${textoFuente(config)} · RIOUC - UCACUE`, 16, yFooter + 20, ancho - 32, 15);

    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) throw new Error("No se pudo generar la imagen PNG.");

    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = `${config.nombre || "geovisor"}-riouc.png`;
    document.body.appendChild(enlace);
    enlace.click();
    enlace.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
