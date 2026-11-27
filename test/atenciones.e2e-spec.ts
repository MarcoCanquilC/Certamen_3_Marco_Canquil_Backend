import { Test } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import axios from 'axios';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { AtencionApi } from '../src/dto/atencion-api';

describe('Atenciones (e2e)', () => {
  let app: INestApplication<App>;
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
  const atencion = {
    id: 'AT-101',
    paciente: 'C. Valenzuela',
    medico: 'R. Munoz',
    especialidad: 'cardiologia',
    fechaHora: '2026-12-01T09:30:00Z',
    prevision: 'FONASA',
    copago: 9000,
    estado: 'CONFIRMADA',
  };

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();

    app = module.createNestApplication();
    await app.init();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /atenciones entrega el listado transformado sin campos internos', async () => {
    jest.spyOn(axios, 'get').mockResolvedValue({ data: [atencionApi] });

    await request(app.getHttpServer()).get('/atenciones').expect(200).expect([atencion]);
  });

  it('GET /atenciones/:id entrega el detalle transformado', async () => {
    const get = jest.spyOn(axios, 'get').mockResolvedValue({ data: atencionApi });

    await request(app.getHttpServer()).get('/atenciones/AT-101').expect(200).expect(atencion);
    expect(get).toHaveBeenCalledWith('http://localhost:3001/api/atenciones/AT-101');
  });

  it('responde 404 cuando la atención no existe', async () => {
    jest.spyOn(axios, 'get').mockRejectedValue({
      isAxiosError: true,
      response: { status: 404, data: 'información interna del backend' },
    });

    await request(app.getHttpServer()).get('/atenciones/AT-999').expect(404).expect({
      statusCode: 404,
      message: 'Atención médica no encontrada',
      error: 'Not Found',
    });
  });

  it.each(['/atenciones', '/atenciones/AT-101'])(
    'responde 500 sin exponer trazas en %s cuando mockoon falla',
    async (ruta) => {
      jest.spyOn(axios, 'get').mockRejectedValue(new Error('ECONNREFUSED datos internos'));

      const response = await request(app.getHttpServer()).get(ruta).expect(500);

      expect(response.body).toEqual({
        statusCode: 500,
        message: ruta === '/atenciones'
          ? 'No se pudieron obtener las atenciones'
          : 'No se pudo obtener la atención',
        error: 'Internal Server Error',
      });
    },
  );
});
