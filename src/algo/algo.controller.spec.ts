import { Test, TestingModule } from '@nestjs/testing';
import { AlgoController } from './algo.controller';
import { AlgoService } from './algo.service';

describe('AlgoController', () => {
  let controller: AlgoController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AlgoController], providers: [AlgoService],
    }).compile();

    controller = module.get<AlgoController>(AlgoController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
