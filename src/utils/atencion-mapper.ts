import { Atencion } from '../dto/atencion';
import { AtencionApi } from '../dto/atencion-api';

// clase para transformar los datos de la api y calcular el copago
export class AtencionMapper {
  toAtencion(atencionApi: AtencionApi): Atencion {
    const atencion = new Atencion();

    atencion.id = atencionApi.id;
    atencion.paciente = `${atencionApi.pacienteNombre.charAt(0)}. ${atencionApi.pacienteApellido}`;
    atencion.medico = `${atencionApi.medicoNombre.charAt(0)}. ${atencionApi.medicoApellido}`;
    atencion.especialidad = atencionApi.especialidad.toLowerCase();
    atencion.fechaHora = atencionApi.fechaHora;
    atencion.prevision = atencionApi.prevision;
    atencion.estado = atencionApi.estado;

    switch (atencionApi.prevision) {
      case 'FONASA':
        atencion.copago = atencionApi.valorConsulta * 0.2;
        break;
      case 'ISAPRE':
        atencion.copago = atencionApi.valorConsulta * 0.3;
        break;
      case 'PARTICULAR':
        atencion.copago = atencionApi.valorConsulta;
        break;
      default:
        throw new Error('Previsión no soportada');
    }

    return atencion;
  }
}
