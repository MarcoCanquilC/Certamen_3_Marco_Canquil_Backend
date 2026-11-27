import { InternalServerErrorException, NotFoundException } from '@nestjs/common';
import axios from 'axios';
import { AtencionesService } from './atenciones.service';

describe('AtencionesService', () => {
  const service = new AtencionesService();

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('retorna los datos del listado sin transformarlos', async () => {
    const data = [{ id: 'AT-101', pacienteNombre: 'Constanza' }];
    const get = jest.spyOn(axios, 'get').mockResolvedValue({ data });

    await expect(service.getAtenciones()).resolves.toBe(data);
    expect(get).toHaveBeenCalledWith('http://localhost:3001/api/atenciones');
  });

  it('consulta el detalle usando el id como parte de la ruta', async () => {
    const data = { id: 'AT-101', pacienteNombre: 'Constanza' };
    const get = jest.spyOn(axios, 'get').mockResolvedValue({ data });

    await expect(service.getAtencionById('AT-101')).resolves.toBe(data);
    expect(get).toHaveBeenCalledWith('http://localhost:3001/api/atenciones/AT-101');
  });

  it('convierte un 404 del detalle en una excepción de nestjs', async () => {
    jest.spyOn(axios, 'get').mockRejectedValue({
      isAxiosError: true,
      response: { status: 404 },
    });

    await expect(service.getAtencionById('AT-999')).rejects.toBeInstanceOf(NotFoundException);
  });

  it.each([
    ['servicio caído', new Error('ECONNREFUSED')],
    ['error interno', { isAxiosError: true, response: { status: 500 } }],
  ])('responde con error controlado ante %s en ambas consultas', async (_caso, error) => {
    jest.spyOn(axios, 'get').mockRejectedValue(error);

    await expect(service.getAtenciones()).rejects.toBeInstanceOf(InternalServerErrorException);
    await expect(service.getAtencionById('AT-101')).rejects.toBeInstanceOf(InternalServerErrorException);
  });
});
