export class Turbina {
    numTurbinas;
    constructor(numTurbinas) {
        this.numTurbinas = numTurbinas;
    }
    ToString() {
        return `${this.numTurbinas} Turbina/s`;
    }
    get value() {
        return this.numTurbinas;
    }
}
export class Helice {
    numHelices;
    constructor(numHelices) {
        this.numHelices = numHelices;
    }
    ToString() {
        return `${this.numHelices} hélice/s`;
    }
    get value() {
        return this.numHelices;
    }
}
export class TrendeAterrizaje {
    numNeumaticos;
    numAmortiguadores;
    fijoRetractil;
    constructor(numNeumaticos, numAmortiguadores, fijoRetractil) {
        this.numNeumaticos = numNeumaticos;
        this.numAmortiguadores = numAmortiguadores;
        this.fijoRetractil = fijoRetractil;
    }
    ToString() {
        let mensaje = "Tren de Aterrizaje compuesto por: ";
        if (this.fijoRetractil) {
            mensaje += " con Retractil fijo, ";
        }
        mensaje += `${this.numNeumaticos} neumáticos, ${this.numAmortiguadores} amoriguadores `;
        return mensaje;
    }
    get neumaticos() {
        return this.numNeumaticos;
    }
    get amortiguadores() {
        return this.numAmortiguadores;
    }
    get retractilFijo() {
        return this.fijoRetractil;
    }
}
export class Cubierta {
    cabinaTripulacion;
    cabinaVuelo;
    sistemaEmergencia;
    numTanquesCombustible;
    numPuertasSalidas;
    constructor(cabinaTripulacion, cabinaVuelo, sistemaEmergencia, numTanquesCombustible, numPuertasSalidas) {
        this.cabinaTripulacion = cabinaTripulacion;
        this.cabinaVuelo = cabinaVuelo;
        this.sistemaEmergencia = sistemaEmergencia;
        this.numTanquesCombustible = numTanquesCombustible;
        this.numPuertasSalidas = numPuertasSalidas;
    }
    ToString() {
        let mensaje = "Cubierta compuesta de: ";
        if (this.cabinaVuelo)
            mensaje += " Cubierta de Vuelo, ";
        if (this.cabinaTripulacion)
            mensaje += " Cubierta de Tripulación, ";
        if (this.sistemaEmergencia)
            mensaje += " Sistema de Emergencia, ";
        mensaje += `${this.numTanquesCombustible} Tanques de Combustible, `;
        mensaje += `${this.numPuertasSalidas} Puertas de Salida.`;
        return mensaje;
    }
    toPrimitives() {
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
    numAlasFrente;
    numAlasCola;
    constructor(numAlasFrente, numAlasCola) {
        this.numAlasFrente = numAlasFrente;
        this.numAlasCola = numAlasCola;
    }
    ToString() {
        return `Alas Frontales: ${this.numAlasFrente} Alas Posteriore: ${this.numAlasCola}`;
    }
    toPrimitives() {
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
    helice;
    trenAterrizaje;
    // agregación (en memoria se pasan instancias, en DB se guardan por id)
    alas;
    cubierta;
    constructor(params) {
        this.helice = new Helice(params.helice.value); // fuerza composición (no comparte referencia)
        this.trenAterrizaje = new TrendeAterrizaje(params.trenAterrizaje.neumaticos, params.trenAterrizaje.amortiguadores, params.trenAterrizaje.retractilFijo);
        this.alas = params.alas;
        this.cubierta = params.cubierta;
    }
    ToString() {
        let mensaje = "Aeroplano compuesto por: ";
        mensaje += this.helice.ToString();
        mensaje += this.alas.ToString();
        mensaje += this.trenAterrizaje.ToString();
        mensaje += this.cubierta.ToString();
        return mensaje;
    }
    get composed() {
        return {
            heliceNumHelices: this.helice.value,
            trenNumNeumaticos: this.trenAterrizaje.neumaticos,
            trenNumAmortiguadores: this.trenAterrizaje.amortiguadores,
            trenFijoRetractil: this.trenAterrizaje.retractilFijo,
        };
    }
}
