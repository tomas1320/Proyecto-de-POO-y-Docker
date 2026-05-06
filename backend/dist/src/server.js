import "dotenv/config";
import cors from "cors";
import express from "express";
import { z } from "zod";
import { prisma } from "./prisma.js";
import { Aeroplano, Alas, Cubierta, Helice, TrendeAterrizaje } from "./domain/aeroplano.js";
const app = express();
app.use(cors());
app.use(express.json());
app.get("/health", (_req, res) => res.json({ ok: true }));
async function ensureDefaults() {
    const [alasCount, cubiertaCount] = await Promise.all([
        prisma.alas.count(),
        prisma.cubierta.count(),
    ]);
    if (alasCount === 0) {
        await prisma.alas.create({ data: { numAlasFrente: 2, numAlasCola: 3 } });
    }
    if (cubiertaCount === 0) {
        await prisma.cubierta.create({
            data: {
                cabinaTripulacion: true,
                cabinaVuelo: true,
                sistemaEmergencia: true,
                numTanquesCombustible: 4,
                numPuertasSalidas: 4,
            },
        });
    }
}
const alasCreateSchema = z.object({
    numAlasFrente: z.number().int().min(0),
    numAlasCola: z.number().int().min(0),
});
const cubiertaCreateSchema = z.object({
    cabinaTripulacion: z.boolean(),
    cabinaVuelo: z.boolean(),
    sistemaEmergencia: z.boolean(),
    numTanquesCombustible: z.number().int().min(0),
    numPuertasSalidas: z.number().int().min(0),
});
const aeroplanoCreateSchema = z.object({
    nombre: z.string().min(1),
    helice: z.object({ numHelices: z.number().int().min(0) }),
    trenAterrizaje: z.object({
        numNeumaticos: z.number().int().min(0),
        numAmortiguadores: z.number().int().min(0),
        fijoRetractil: z.boolean(),
    }),
    alasId: z.string().min(1),
    cubiertaId: z.string().min(1),
});
const aeroplanoUpdateSchema = aeroplanoCreateSchema.partial().extend({
    nombre: z.string().min(1).optional(),
});
app.get("/alas", async (_req, res) => {
    const items = await prisma.alas.findMany({ orderBy: { createdAt: "desc" } });
    res.json(items);
});
app.post("/alas", async (req, res) => {
    const body = alasCreateSchema.safeParse(req.body);
    if (!body.success)
        return res.status(400).json(body.error);
    const item = await prisma.alas.create({ data: body.data });
    res.status(201).json(item);
});
app.get("/cubiertas", async (_req, res) => {
    const items = await prisma.cubierta.findMany({ orderBy: { createdAt: "desc" } });
    res.json(items);
});
app.post("/cubiertas", async (req, res) => {
    const body = cubiertaCreateSchema.safeParse(req.body);
    if (!body.success)
        return res.status(400).json(body.error);
    const item = await prisma.cubierta.create({ data: body.data });
    res.status(201).json(item);
});
app.get("/aeroplanos", async (_req, res) => {
    const items = await prisma.aeroplano.findMany({
        include: { alas: true, cubierta: true },
        orderBy: { createdAt: "desc" },
    });
    res.json(items);
});
app.get("/aeroplanos/:id", async (req, res) => {
    const item = await prisma.aeroplano.findUnique({
        where: { id: req.params.id },
        include: { alas: true, cubierta: true },
    });
    if (!item)
        return res.status(404).json({ message: "Aeroplano no encontrado" });
    res.json(item);
});
app.post("/aeroplanos", async (req, res) => {
    const body = aeroplanoCreateSchema.safeParse(req.body);
    if (!body.success)
        return res.status(400).json(body.error);
    const alasRow = await prisma.alas.findUnique({ where: { id: body.data.alasId } });
    if (!alasRow)
        return res.status(400).json({ message: "alasId inválido" });
    const cubiertaRow = await prisma.cubierta.findUnique({ where: { id: body.data.cubiertaId } });
    if (!cubiertaRow)
        return res.status(400).json({ message: "cubiertaId inválido" });
    // Modelo OO (para cumplir consigna y ToString)
    const domain = new Aeroplano({
        helice: new Helice(body.data.helice.numHelices),
        trenAterrizaje: new TrendeAterrizaje(body.data.trenAterrizaje.numNeumaticos, body.data.trenAterrizaje.numAmortiguadores, body.data.trenAterrizaje.fijoRetractil),
        alas: new Alas(alasRow.numAlasFrente, alasRow.numAlasCola),
        cubierta: new Cubierta(cubiertaRow.cabinaTripulacion, cubiertaRow.cabinaVuelo, cubiertaRow.sistemaEmergencia, cubiertaRow.numTanquesCombustible, cubiertaRow.numPuertasSalidas),
    });
    const created = await prisma.aeroplano.create({
        data: {
            nombre: body.data.nombre,
            ...domain.composed,
            alasId: body.data.alasId,
            cubiertaId: body.data.cubiertaId,
        },
        include: { alas: true, cubierta: true },
    });
    res.status(201).json({ ...created, descripcion: domain.ToString() });
});
app.put("/aeroplanos/:id", async (req, res) => {
    const body = aeroplanoUpdateSchema.safeParse(req.body);
    if (!body.success)
        return res.status(400).json(body.error);
    const current = await prisma.aeroplano.findUnique({ where: { id: req.params.id } });
    if (!current)
        return res.status(404).json({ message: "Aeroplano no encontrado" });
    if (body.data.alasId) {
        const exists = await prisma.alas.findUnique({ where: { id: body.data.alasId } });
        if (!exists)
            return res.status(400).json({ message: "alasId inválido" });
    }
    if (body.data.cubiertaId) {
        const exists = await prisma.cubierta.findUnique({ where: { id: body.data.cubiertaId } });
        if (!exists)
            return res.status(400).json({ message: "cubiertaId inválido" });
    }
    const updated = await prisma.aeroplano.update({
        where: { id: req.params.id },
        data: {
            ...(body.data.nombre ? { nombre: body.data.nombre } : {}),
            ...(body.data.helice ? { heliceNumHelices: body.data.helice.numHelices } : {}),
            ...(body.data.trenAterrizaje
                ? {
                    trenNumNeumaticos: body.data.trenAterrizaje.numNeumaticos,
                    trenNumAmortiguadores: body.data.trenAterrizaje.numAmortiguadores,
                    trenFijoRetractil: body.data.trenAterrizaje.fijoRetractil,
                }
                : {}),
            ...(body.data.alasId ? { alasId: body.data.alasId } : {}),
            ...(body.data.cubiertaId ? { cubiertaId: body.data.cubiertaId } : {}),
        },
        include: { alas: true, cubierta: true },
    });
    res.json(updated);
});
app.delete("/aeroplanos/:id", async (req, res) => {
    const current = await prisma.aeroplano.findUnique({ where: { id: req.params.id } });
    if (!current)
        return res.status(404).json({ message: "Aeroplano no encontrado" });
    await prisma.aeroplano.delete({ where: { id: req.params.id } });
    res.status(204).send();
});
const PORT = Number(process.env.PORT || 3001);
ensureDefaults()
    .catch((e) => {
    console.error("Error en bootstrap", e);
    process.exitCode = 1;
})
    .then(() => {
    app.listen(PORT, () => {
        console.log(`API escuchando en http://localhost:${PORT}`);
    });
});
