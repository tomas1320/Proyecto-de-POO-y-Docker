export class Turbina {
  constructor(private numTurbinas: number) {}
  public ToString() {
    return `${this.numTurbinas} Turbina/s`;
  }
  public get value() {
    return this.numTurbinas;
  }
}

export class Helice {
  constructor(private numHelices: number) {}
  public ToString() {
    return `${this.numHelices} hélice/s`;
  }
  public get value() {
    return this.numHelices;
  }
}

export class TrendeAterrizaje {
  constructor(
    private numNeumaticos: number,
    private numAmortiguadores: number,
    private fijoRetractil: boolean,
  ) {}

  public ToString() {
    let mensaje = "Tren de Aterrizaje compuesto por: ";
    if (this.fijoRetractil) {
      mensaje += " con Retractil fijo, ";
    }
    mensaje += `${this.numNeumaticos} neumáticos, ${this.numAmortiguadores} amoriguadores `;
    return mensaje;
  }

  public get neumaticos() {
    return this.numNeumaticos;
  }
  public get amortiguadores() {
    return this.numAmortiguadores;
  }
  public get retractilFijo() {
    return this.fijoRetractil;
  }
}

export class Cubierta {
  constructor(
    private cabinaTripulacion: boolean,
    private cabinaVuelo: boolean,
    private sistemaEmergencia: boolean,
    private numTanquesCombustible: number,
    private numPuertasSalidas: number,
  ) {}

  public ToString() {
    let mensaje = "Cubierta compuesta de: ";
    if (this.cabinaVuelo) mensaje += " Cubierta de Vuelo, ";
    if (this.cabinaTripulacion) mensaje += " Cubierta de Tripulación, ";
    if (this.sistemaEmergencia) mensaje += " Sistema de Emergencia, ";
    mensaje += `${this.numTanquesCombustible} Tanques de Combustible, `;
    mensaje += `${this.numPuertasSalidas} Puertas de Salida.`;
    return mensaje;
  }

  public toPrimitives() {
    return {
      cabinaTripulacion: this.cabinaTripulacion,
      cabinaVuelo: this.cabinaVuelo,
      sistemaEmergencia: this.sistemaEmergencia,
      numTanquesCombustible: this.numTanquesCombustible,
      numPuertasSalidas: this.numPuertasSalidas,
    };
  }
}

export class Alas {
  constructor(
    private numAlasFrente: number,
    private numAlasCola: number,
  ) {}

  public ToString() {
    return `Alas Frontales: ${this.numAlasFrente} Alas Posteriore: ${this.numAlasCola}`;
  }

  public toPrimitives() {
    return {
      numAlasFrente: this.numAlasFrente,
      numAlasCola: this.numAlasCola,
    };
  }
}

/**
 * Aeroplano:
 * - COMPOSICIÓN: Helice y TrendeAterrizaje (se crean y viven dentro del Aeroplano)
 * - AGREGACIÓN: Alas y Cubierta (se referencian por id en persistencia)
 */
export class Aeroplano {
  // composición
  private helice: Helice;
  private trenAterrizaje: TrendeAterrizaje;

  // agregación (en memoria se pasan instancias, en DB se guardan por id)
  private alas: Alas;
  private cubierta: Cubierta;

  constructor(params: {
    helice: Helice;
    trenAterrizaje: TrendeAterrizaje;
    alas: Alas;
    cubierta: Cubierta;
  }) {
    this.helice = new Helice(params.helice.value); // fuerza composición (no comparte referencia)
    this.trenAterrizaje = new TrendeAterrizaje(
      params.trenAterrizaje.neumaticos,
      params.trenAterrizaje.amortiguadores,
      params.trenAterrizaje.retractilFijo,
    );
    this.alas = params.alas;
    this.cubierta = params.cubierta;
  }

  public ToString() {
    let mensaje = "Aeroplano compuesto por: ";
    mensaje += this.helice.ToString();
    mensaje += this.alas.ToString();
    mensaje += this.trenAterrizaje.ToString();
    mensaje += this.cubierta.ToString();
    return mensaje;
  }

  public get composed() {
    return {
      heliceNumHelices: this.helice.value,
      trenNumNeumaticos: this.trenAterrizaje.neumaticos,
      trenNumAmortiguadores: this.trenAterrizaje.amortiguadores,
      trenFijoRetractil: this.trenAterrizaje.retractilFijo,
    };
  }
}

