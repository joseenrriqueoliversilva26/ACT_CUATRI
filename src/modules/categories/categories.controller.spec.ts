import { Test, TestingModule } from '@nestjs/testing';
import { CategoriesController } from './categories.controller';
import { CategoriesService } from './categories.service';

describe('CategoriesController (Prueba Unitaria)', () => {
  let controller: CategoriesController;
  let service: CategoriesService;

  const mockCategory = {
    id: 1,
    name: 'Electrónica',
    description: 'Categoría de productos electrónicos',
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CategoriesController],
      providers: [
        {
          provide: CategoriesService,
          useValue: {
            findAll: jest.fn().mockResolvedValue([mockCategory]),
            findOne: jest.fn().mockResolvedValue(mockCategory),
            create: jest.fn().mockResolvedValue(mockCategory),
          },
        },
      ],
    }).compile();

    controller = module.get<CategoriesController>(CategoriesController);
    service = module.get<CategoriesService>(CategoriesService);
  });

  it('debe estar definido el controlador de categorías', () => {
    expect(controller).toBeDefined();
  });

  it('debe retornar la lista de categorías en findAll()', async () => {
    const result = await controller.findAll();
    expect(result).toEqual([mockCategory]);
    expect(service.findAll).toHaveBeenCalled();
  });

  it('debe retornar una categoría por ID en findOne()', async () => {
    const result = await controller.findOne(1 as any);
    expect(result).toEqual(mockCategory);
    expect(service.findOne).toHaveBeenCalledWith(1);
  });
});