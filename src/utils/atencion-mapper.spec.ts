import { Atencion } from '../dto/atencion';
import { AtencionApi } from '../dto/atencion-api';
import { AtencionMapper } from './atencion-mapper';

describe('AtencionMapper', () => {
  const mapper = new AtencionMapper();
  const atencionApi = {
    id: 'AT-101',
    pacienteRut: '19876543-2',
    pacienteNombre: 'Constanza',
    pacienteApellido: 'Valenzuela',
    medicoNombre: 'Roberto',
    medicoApellido: 'Munoz',
    especialidad: 'CARDIOLOGIA',
    fechaHora: '2026-12-01T09:30:00Z',
    prevision: 'FONASA',
    valorConsulta: 45000,
    estado: 'CONFIRMADA',
    boxAtencion: 'Box 304 - Piso 3',
    observacionesInternas: 'Paciente con antecedentes de hipertensión arterial',
    sucursal: 'Clínica Viña del Mar',
    codigoArancelario: 'CARD-01-FON',
  } satisfies AtencionApi;

  it('transforma los nombres y la especialidad y expone solo los campos del cliente', () => {
    const original = { ...atencionApi };
    const atencion = mapper.toAtencion(atencionApi);

    expect(atencion).toBeInstanceOf(Atencion);
    expect(JSON.parse(JSON.stringify(atencion))).toEqual({
      id: 'AT-101',
      paciente: 'C. Valenzuela',
      medico: 'R. Munoz',
      especialidad: 'cardiologia',
      fechaHora: '2026-12-01T09:30:00Z',
      prevision: 'FONASA',
      copago: 9000,
      estado: 'CONFIRMADA',
    });
    expect(atencionApi).toEqual(original);
  });

  it.each([
    ['FONASA', 45000, 9000],
    ['ISAPRE', 60000, 18000],
    ['PARTICULAR', 50000, 50000],
  ])('calcula el copago de %s', (prevision, valorConsulta, copago) => {
    const atencion = mapper.toAtencion({ ...atencionApi, prevision, valorConsulta });

    expect(atencion.copago).toBe(copago);
  });

  it('no asigna un copago arbitrario a una previsión desconocida', () => {
    expect(() => mapper.toAtencion({ ...atencionApi, prevision: 'OTRA' }))
      .toThrow('Previsión no soportada');
  });
});
