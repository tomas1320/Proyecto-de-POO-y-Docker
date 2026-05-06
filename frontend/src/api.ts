import axios from "axios";

export type AlasRow = {
  id: string;
  numAlasFrente: number;
  numAlasCola: number;
};

export type CubiertaRow = {
  id: string;
  cabinaTripulacion: boolean;
  cabinaVuelo: boolean;
  sistemaEmergencia: boolean;
  numTanquesCombustible: number;
  numPuertasSalidas: number;
};

export type AeroplanoRow = {
  id: string;
  nombre: string;
  heliceNumHelices: number;
  trenNumNeumaticos: number;
  trenNumAmortiguadores: number;
  trenFijoRetractil: boolean;
  alasId: string;
  cubiertaId: string;
  alas: AlasRow;
  cubierta: CubiertaRow;
};

const API_URL = (import.meta.env.VITE_API_URL as string | undefined) || "http://localhost:3001";

const http = axios.create({
  baseURL: API_URL,
});

export async function getAlas() {
  const { data } = await http.get<AlasRow[]>("/alas");
  return data;
}

export async function createAlas(payload: Omit<AlasRow, "id">) {
  const { data } = await http.post<AlasRow>("/alas", payload);
  return data;
}

export async function getCubiertas() {
  const { data } = await http.get<CubiertaRow[]>("/cubiertas");
  return data;
}

export async function createCubierta(payload: Omit<CubiertaRow, "id">) {
  const { data } = await http.post<CubiertaRow>("/cubiertas", payload);
  return data;
}

export type AeroplanoCreate = {
  nombre: string;
  helice: { numHelices: number };
  trenAterrizaje: { numNeumaticos: number; numAmortiguadores: number; fijoRetractil: boolean };
  alasId: string;
  cubiertaId: string;
};

export type AeroplanoUpdate = Partial<AeroplanoCreate>;

export async function getAeroplanos() {
  const { data } = await http.get<AeroplanoRow[]>("/aeroplanos");
  return data;
}

export async function createAeroplano(payload: AeroplanoCreate) {
  const { data } = await http.post<AeroplanoRow & { descripcion?: string }>("/aeroplanos", payload);
  return data;
}

export async function updateAeroplano(id: string, payload: AeroplanoUpdate) {
  const { data } = await http.put<AeroplanoRow>(`/aeroplanos/${id}`, payload);
  return data;
}

export async function deleteAeroplano(id: string) {
  await http.delete(`/aeroplanos/${id}`);
}

