-- CreateTable
CREATE TABLE "Alas" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "numAlasFrente" INTEGER NOT NULL,
    "numAlasCola" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Cubierta" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "cabinaTripulacion" BOOLEAN NOT NULL,
    "cabinaVuelo" BOOLEAN NOT NULL,
    "sistemaEmergencia" BOOLEAN NOT NULL,
    "numTanquesCombustible" INTEGER NOT NULL,
    "numPuertasSalidas" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Turbina" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "numTurbinas" INTEGER NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "Aeroplano" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "nombre" TEXT NOT NULL,
    "heliceNumHelices" INTEGER NOT NULL,
    "trenNumNeumaticos" INTEGER NOT NULL,
    "trenNumAmortiguadores" INTEGER NOT NULL,
    "trenFijoRetractil" BOOLEAN NOT NULL,
    "alasId" TEXT NOT NULL,
    "cubiertaId" TEXT NOT NULL,
    "createdAt" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" DATETIME NOT NULL,
    CONSTRAINT "Aeroplano_alasId_fkey" FOREIGN KEY ("alasId") REFERENCES "Alas" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "Aeroplano_cubiertaId_fkey" FOREIGN KEY ("cubiertaId") REFERENCES "Cubierta" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateIndex
CREATE INDEX "Aeroplano_alasId_idx" ON "Aeroplano"("alasId");

-- CreateIndex
CREATE INDEX "Aeroplano_cubiertaId_idx" ON "Aeroplano"("cubiertaId");
