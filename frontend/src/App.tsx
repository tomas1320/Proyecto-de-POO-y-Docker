import { useEffect, useMemo, useState } from "react";
import "./App.css";
import {
  createAeroplano,
  createAlas,
  createCubierta,
  deleteAeroplano,
  getAeroplanos,
  getAlas,
  getCubiertas,
  updateAeroplano,
  type AeroplanoRow,
  type AlasRow,
  type CubiertaRow,
} from "./api";

const emptyAeroplanoDraft = {
  nombre: "",
  heliceNumHelices: 3,
  trenNumNeumaticos: 2,
  trenNumAmortiguadores: 3,
  trenFijoRetractil: true,
  alasId: "",
  cubiertaId: "",
};

function App() {
  const [aeroplanos, setAeroplanos] = useState<AeroplanoRow[]>([]);
  const [alas, setAlas] = useState<AlasRow[]>([]);
  const [cubiertas, setCubiertas] = useState<CubiertaRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [draft, setDraft] = useState({ ...emptyAeroplanoDraft });
  const [editingId, setEditingId] = useState<string | null>(null);

  const [newAlas, setNewAlas] = useState({ numAlasFrente: 2, numAlasCola: 3 });
  const [newCubierta, setNewCubierta] = useState({
    cabinaTripulacion: true,
    cabinaVuelo: true,
    sistemaEmergencia: true,
    numTanquesCombustible: 4,
    numPuertasSalidas: 4,
  });

  async function refreshAll() {
    setLoading(true);
    setError(null);
    try {
      const [a, al, cu] = await Promise.all([getAeroplanos(), getAlas(), getCubiertas()]);
      setAeroplanos(a);
      setAlas(al);
      setCubiertas(cu);
      setDraft((d) => ({
        ...d,
        alasId: d.alasId || al[0]?.id || "",
        cubiertaId: d.cubiertaId || cu[0]?.id || "",
      }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void refreshAll();
  }, []);

  const canSubmit = useMemo(() => {
    return (
      draft.nombre.trim().length > 0 &&
      draft.alasId.trim().length > 0 &&
      draft.cubiertaId.trim().length > 0
    );
  }, [draft]);

  async function onSubmitAeroplano(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      if (editingId) {
        await updateAeroplano(editingId, {
          nombre: draft.nombre,
          helice: { numHelices: draft.heliceNumHelices },
          trenAterrizaje: {
            numNeumaticos: draft.trenNumNeumaticos,
            numAmortiguadores: draft.trenNumAmortiguadores,
            fijoRetractil: draft.trenFijoRetractil,
          },
          alasId: draft.alasId,
          cubiertaId: draft.cubiertaId,
        });
      } else {
        await createAeroplano({
          nombre: draft.nombre,
          helice: { numHelices: draft.heliceNumHelices },
          trenAterrizaje: {
            numNeumaticos: draft.trenNumNeumaticos,
            numAmortiguadores: draft.trenNumAmortiguadores,
            fijoRetractil: draft.trenFijoRetractil,
          },
          alasId: draft.alasId,
          cubiertaId: draft.cubiertaId,
        });
      }
      setDraft({ ...emptyAeroplanoDraft, alasId: draft.alasId, cubiertaId: draft.cubiertaId });
      setEditingId(null);
      await refreshAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido");
    }
  }

  function beginEdit(row: AeroplanoRow) {
    setEditingId(row.id);
    setDraft({
      nombre: row.nombre,
      heliceNumHelices: row.heliceNumHelices,
      trenNumNeumaticos: row.trenNumNeumaticos,
      trenNumAmortiguadores: row.trenNumAmortiguadores,
      trenFijoRetractil: row.trenFijoRetractil,
      alasId: row.alasId,
      cubiertaId: row.cubiertaId,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function remove(id: string) {
    setError(null);
    try {
      await deleteAeroplano(id);
      await refreshAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido");
    }
  }

  async function createAlasAndSelect() {
    setError(null);
    try {
      const created = await createAlas(newAlas);
      setDraft((d) => ({ ...d, alasId: created.id }));
      await refreshAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido");
    }
  }

  async function createCubiertaAndSelect() {
    setError(null);
    try {
      const created = await createCubierta(newCubierta);
      setDraft((d) => ({ ...d, cubiertaId: created.id }));
      await refreshAll();
    } catch (e) {
      setError(e instanceof Error ? e.message : "Error desconocido");
    }
  }

  return (
    <div className="page">
      <header className="header">
        <div>
          <h1>AeroPlano CRUD</h1>
          <p className="muted">
            Backend: composición (<b>Hélice</b>, <b>Tren de Aterrizaje</b>) y agregación (
            <b>Alas</b>, <b>Cubierta</b>).
          </p>
        </div>
        <button className="btn" onClick={() => void refreshAll()} disabled={loading}>
          Recargar
        </button>
      </header>

      {error && <div className="alert">{error}</div>}

      <section className="grid2">
        <div className="card">
          <h2>{editingId ? "Editar Aeroplano" : "Crear Aeroplano"}</h2>
          <form onSubmit={onSubmitAeroplano} className="form">
            <label>
              Nombre
              <input
                value={draft.nombre}
                onChange={(e) => setDraft((d) => ({ ...d, nombre: e.target.value }))}
                placeholder="Ej: Aeroplano 1"
              />
            </label>

            <div className="row2">
              <label>
                Hélice (nº)
                <input
                  type="number"
                  value={draft.heliceNumHelices}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, heliceNumHelices: Number(e.target.value) }))
                  }
                />
              </label>
              <label>
                Retráctil fijo
                <select
                  value={String(draft.trenFijoRetractil)}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, trenFijoRetractil: e.target.value === "true" }))
                  }
                >
                  <option value="true">Sí</option>
                  <option value="false">No</option>
                </select>
              </label>
            </div>

            <div className="row2">
              <label>
                Tren: neumáticos
                <input
                  type="number"
                  value={draft.trenNumNeumaticos}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, trenNumNeumaticos: Number(e.target.value) }))
                  }
                />
              </label>
              <label>
                Tren: amortiguadores
                <input
                  type="number"
                  value={draft.trenNumAmortiguadores}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, trenNumAmortiguadores: Number(e.target.value) }))
                  }
                />
              </label>
            </div>

            <label>
              Alas (agregación)
              <select
                value={draft.alasId}
                onChange={(e) => setDraft((d) => ({ ...d, alasId: e.target.value }))}
              >
                {alas.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.id.slice(0, 6)} — Frente {x.numAlasFrente}, Cola {x.numAlasCola}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Cubierta (agregación)
              <select
                value={draft.cubiertaId}
                onChange={(e) => setDraft((d) => ({ ...d, cubiertaId: e.target.value }))}
              >
                {cubiertas.map((x) => (
                  <option key={x.id} value={x.id}>
                    {x.id.slice(0, 6)} — Tanques {x.numTanquesCombustible}, Puertas {x.numPuertasSalidas}
                  </option>
                ))}
              </select>
            </label>

            <div className="actions">
              <button className="btn primary" type="submit" disabled={!canSubmit}>
                {editingId ? "Guardar" : "Crear"}
              </button>
              {editingId && (
                <button
                  className="btn"
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setDraft({ ...emptyAeroplanoDraft, alasId: draft.alasId, cubiertaId: draft.cubiertaId });
                  }}
                >
                  Cancelar
                </button>
              )}
            </div>
          </form>
        </div>

        <div className="card">
          <h2>Crear agregados</h2>
          <div className="subcard">
            <h3>Alas</h3>
            <div className="row2">
              <label>
                Frente
                <input
                  type="number"
                  value={newAlas.numAlasFrente}
                  onChange={(e) => setNewAlas((x) => ({ ...x, numAlasFrente: Number(e.target.value) }))}
                />
              </label>
              <label>
                Cola
                <input
                  type="number"
                  value={newAlas.numAlasCola}
                  onChange={(e) => setNewAlas((x) => ({ ...x, numAlasCola: Number(e.target.value) }))}
                />
              </label>
            </div>
            <button className="btn" onClick={() => void createAlasAndSelect()}>
              Crear y seleccionar
            </button>
          </div>

          <div className="subcard">
            <h3>Cubierta</h3>
            <div className="row2">
              <label>
                Tanques
                <input
                  type="number"
                  value={newCubierta.numTanquesCombustible}
                  onChange={(e) =>
                    setNewCubierta((x) => ({ ...x, numTanquesCombustible: Number(e.target.value) }))
                  }
                />
              </label>
              <label>
                Puertas
                <input
                  type="number"
                  value={newCubierta.numPuertasSalidas}
                  onChange={(e) =>
                    setNewCubierta((x) => ({ ...x, numPuertasSalidas: Number(e.target.value) }))
                  }
                />
              </label>
            </div>
            <div className="row3">
              <label className="check">
                <input
                  type="checkbox"
                  checked={newCubierta.cabinaVuelo}
                  onChange={(e) => setNewCubierta((x) => ({ ...x, cabinaVuelo: e.target.checked }))}
                />
                Cabina vuelo
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  checked={newCubierta.cabinaTripulacion}
                  onChange={(e) =>
                    setNewCubierta((x) => ({ ...x, cabinaTripulacion: e.target.checked }))
                  }
                />
                Cabina tripulación
              </label>
              <label className="check">
                <input
                  type="checkbox"
                  checked={newCubierta.sistemaEmergencia}
                  onChange={(e) =>
                    setNewCubierta((x) => ({ ...x, sistemaEmergencia: e.target.checked }))
                  }
                />
                Emergencia
              </label>
            </div>
            <button className="btn" onClick={() => void createCubiertaAndSelect()}>
              Crear y seleccionar
            </button>
          </div>
        </div>
      </section>

      <section className="card">
        <h2>Listado</h2>
        {loading ? (
          <p className="muted">Cargando…</p>
        ) : aeroplanos.length === 0 ? (
          <p className="muted">No hay aeroplanos todavía.</p>
        ) : (
          <div className="table">
            <div className="thead">
              <div>Nombre</div>
              <div>Hélice</div>
              <div>Tren</div>
              <div>Alas</div>
              <div>Cubierta</div>
              <div></div>
            </div>
            {aeroplanos.map((x) => (
              <div key={x.id} className="trow">
                <div>
                  <div className="strong">{x.nombre}</div>
                  <div className="muted mono">{x.id}</div>
                </div>
                <div>{x.heliceNumHelices}</div>
                <div className="muted">
                  Neumáticos {x.trenNumNeumaticos}, amortiguadores {x.trenNumAmortiguadores},{" "}
                  {x.trenFijoRetractil ? "retractil fijo" : "no retractil"}
                </div>
                <div className="muted">
                  {x.alas.numAlasFrente}/{x.alas.numAlasCola}
                </div>
                <div className="muted">
                  Tanques {x.cubierta.numTanquesCombustible}, puertas {x.cubierta.numPuertasSalidas}
                </div>
                <div className="rowActions">
                  <button className="btn small" onClick={() => beginEdit(x)}>
                    Editar
                  </button>
                  <button className="btn danger small" onClick={() => void remove(x.id)}>
                    Borrar
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

export default App;
