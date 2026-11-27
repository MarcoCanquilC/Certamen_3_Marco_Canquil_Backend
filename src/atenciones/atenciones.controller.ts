import { Controller, Get, Param } from '@nestjs/common';
import { Atencion } from '../dto/atencion';
import { AtencionMapper } from '../utils/atencion-mapper';
import { AtencionesService } from './atenciones.service';

// clase para responder las consultas con los datos reducidos de las atenciones
@Controller('atenciones')
export class AtencionesController {
  constructor(private readonly atencionesService: AtencionesService) {}

  @Get()
  async getAtenciones(): Promise<Atencion[]> {
    const atencionesApi = await this.atencionesService.getAtenciones();
    const mapper = new AtencionMapper();

    return atencionesApi.map((atencionApi) => mapper.toAtencion(atencionApi));
  }

  @Get(':id')
  async getAtencionById(@Param('id') id: string): Promise<Atencion> {
    const atencionApi = await this.atencionesService.getAtencionById(id);
    const mapper = new AtencionMapper();

    return mapper.toAtencion(atencionApi);
  }
}
