## Aeroplano CRUD (Front + Back) Dockerizado

### Arquitectura
- **Backend**: Node + Express + TypeScript + Prisma + SQLite
- **Frontend**: React + Vite + TypeScript (servido por Nginx en Docker)
- **CRUD principal**: `Aeroplano`

### Composición / Agregación (en el backend)
- **Composición**: `Helice`, `TrendeAterrizaje` (se guardan embebidos en `Aeroplano`)
- **Agregación**: `Alas`, `Cubierta` (tablas propias y `Aeroplano` las referencia por id)

### Endpoints
- `GET /health`
- `GET/POST /alas`
- `GET/POST /cubiertas`
- `GET/POST /aeroplanos`
- `GET/PUT/DELETE /aeroplanos/:id`

### Levantar con Docker

Desde la raíz:

```bash
docker compose up --build
```

Abrir:
- **Frontend**: `http://localhost:3000`
- **Backend**: `http://localhost:3001/health`

### Levantar sin Docker (modo dev)

Backend:

```bash
cd backend
npx prisma generate
npx prisma migrate dev
npm run dev
```

Frontend:

```bash
cd frontend
npm install
npm run dev
```

