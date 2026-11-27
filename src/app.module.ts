import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AtencionesController } from './atenciones/atenciones.controller';
import { AtencionesService } from './atenciones/atenciones.service';

@Module({
  imports: [],
  controllers: [AppController, AtencionesController],
  providers: [AppService, AtencionesService],
})
export class AppModule {}
