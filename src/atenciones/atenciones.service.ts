import { Injectable, InternalServerErrorException, NotFoundException } from '@nestjs/common';
import axios from 'axios';
import { AtencionApi } from '../dto/atencion-api';

// clase para consultar las atenciones en la api externa y manejar sus errores
@Injectable()
export class AtencionesService {
  async getAtenciones(): Promise<AtencionApi[]> {
    try {
      const response = await axios.get<AtencionApi[]>('http://localhost:3001/api/atenciones');

      return response.data;
    } catch {
      throw new InternalServerErrorException('No se pudieron obtener las atenciones');
    }
  }

  async getAtencionById(id: string): Promise<AtencionApi> {
    try {
      const response = await axios.get<AtencionApi>(
        `http://localhost:3001/api/atenciones/${encodeURIComponent(id)}`,
      );

      return response.data;
    } catch (error) {
      if (axios.isAxiosError(error) && error.response?.status === 404) {
        throw new NotFoundException('Atención médica no encontrada');
      }

      throw new InternalServerErrorException('No se pudo obtener la atención');
    }
  }
}
