import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AlgoController } from './algo/algo.controller';
import { AlgoService } from './algo/algo.service';

@Module({
  imports: [],
  controllers: [AppController, AlgoController],
  providers: [AppService, AlgoService],
})
export class AppModule {}
