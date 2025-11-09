import {
  describe,
  it,
  expect,
  beforeAll,
  beforeEach,
  afterEach,
  jest,
} from '@jest/globals';

const prismaMock = {
  producto: {
    findMany: jest.fn(),
    findUnique: jest.fn(),
    create: jest.fn(),
    update: jest.fn(),
    delete: jest.fn(),
  },
};

// mockear prisma ANTES de importar product.service
jest.unstable_mockModule('../server/config/prisma.js', () => ({ default: prismaMock }));

let productService;
let NotFoundError;
let InternalServerError;
let consoleErrorSpy; // declaración añadida para evitar ReferenceError

beforeAll(async () => {
  // importar dinámicamente DESPUÉS de haber registrado el mock
  ({ NotFoundError, InternalServerError } = await import('../server/utils/errors.js'));
  ({ default: productService } = await import('../server/services/product.service.js'));
});

beforeEach(() => {
  // silenciar console.error durante los tests
  consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
  consoleErrorSpy.mockRestore();
  jest.clearAllMocks();
});

describe('productService.getAllProducts', () => {
  it('devuelve productos cuando no se proporciona filtro de categoría', async () => {
    const products = [{ id: 1 }, { id: 2 }];
    prismaMock.producto.findMany.mockResolvedValue(products);

    const result = await productService.getAllProducts();

    expect(prismaMock.producto.findMany).toHaveBeenCalledWith({ where: {} });
    expect(result).toEqual(products);
  });

  it('aplica el filtro de categoría cuando se proporciona', async () => {
    const products = [{ id: 1 }];
    prismaMock.producto.findMany.mockResolvedValue(products);

    const result = await productService.getAllProducts('bebidas');

    expect(prismaMock.producto.findMany).toHaveBeenCalledWith({
      where: {
        categoria: { equals: 'bebidas', mode: 'insensitive' },
      },
    });
    expect(result).toEqual(products);
  });

  it('lanza NotFoundError cuando no se encuentran productos', async () => {
    prismaMock.producto.findMany.mockResolvedValue([]);

    await expect(productService.getAllProducts()).rejects.toBeInstanceOf(NotFoundError);
    expect(prismaMock.producto.findMany).toHaveBeenCalledWith({ where: {} });
  });

  it('envuelve errores inesperados en InternalServerError', async () => {
    prismaMock.producto.findMany.mockRejectedValue(new Error('db failure'));

    await expect(productService.getAllProducts()).rejects.toBeInstanceOf(InternalServerError);
  });
});

describe('productService.getProductById', () => {
  it('devuelve el producto cuando existe', async () => {
    const product = { id: 5 };
    prismaMock.producto.findUnique.mockResolvedValue(product);

    const result = await productService.getProductById(5);

    expect(prismaMock.producto.findUnique).toHaveBeenCalledWith({ where: { id: 5 } });
    expect(result).toEqual(product);
  });

  it('lanza NotFoundError cuando el producto no existe', async () => {
    prismaMock.producto.findUnique.mockResolvedValue(null);

    await expect(productService.getProductById(10)).rejects.toBeInstanceOf(NotFoundError);
    expect(prismaMock.producto.findUnique).toHaveBeenCalledWith({ where: { id: 10 } });
  });

  it('envuelve errores inesperados en InternalServerError', async () => {
    prismaMock.producto.findUnique.mockRejectedValue(new Error('db failure'));

    await expect(productService.getProductById(1)).rejects.toBeInstanceOf(InternalServerError);
  });
});

describe('productService.createProduct', () => {
  it('crea un producto con los datos proporcionados', async () => {
    const payload = {
      nombre: 'Nuevo',
      descripcion: 'Desc',
      precio: 100,
      categoria: 'Cat',
      imagenUrl: 'img',
    };
    const created = { id: 1, ...payload };
    prismaMock.producto.create.mockResolvedValue(created);

    const result = await productService.createProduct(payload);

    expect(prismaMock.producto.create).toHaveBeenCalledWith({ data: payload });
    expect(result).toEqual(created);
  });

  it('envuelve errores inesperados en InternalServerError al crear', async () => {
    const payload = {
      nombre: 'Nuevo',
      descripcion: 'Desc',
      precio: 100,
      categoria: 'Cat',
      imagenUrl: 'img',
    };
    prismaMock.producto.create.mockRejectedValue(new Error('db failure'));

    await expect(productService.createProduct(payload)).rejects.toBeInstanceOf(InternalServerError);
  });
});

describe('productService.updateProduct', () => {
  it('actualiza el producto cuando existe', async () => {
    const payload = {
      nombre: 'Actualizado',
      descripcion: 'Nueva desc',
      precio: 150,
      categoria: 'Cat',
      imagenUrl: 'img2',
    };
    const updated = { id: 1, ...payload };
    prismaMock.producto.findUnique.mockResolvedValue({ id: 1 });
    prismaMock.producto.update.mockResolvedValue(updated);

    const result = await productService.updateProduct('1', payload);

    expect(prismaMock.producto.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
    expect(prismaMock.producto.update).toHaveBeenCalledWith({
      where: { id: 1 },
      data: payload,
    });
    expect(result).toEqual(updated);
  });

  it('lanza NotFoundError cuando el producto no existe', async () => {
    const payload = {
      nombre: 'Actualizado',
      descripcion: 'Nueva desc',
      precio: 150,
      categoria: 'Cat',
      imagenUrl: 'img2',
    };
    prismaMock.producto.findUnique.mockResolvedValue(null);

    await expect(productService.updateProduct(2, payload)).rejects.toBeInstanceOf(NotFoundError);
    expect(prismaMock.producto.update).not.toHaveBeenCalled();
  });

  it('envuelve errores inesperados en InternalServerError al actualizar', async () => {
    const payload = {
      nombre: 'Actualizado',
      descripcion: 'Nueva desc',
      precio: 150,
      categoria: 'Cat',
      imagenUrl: 'img2',
    };
    prismaMock.producto.findUnique.mockResolvedValue({ id: 3 });
    prismaMock.producto.update.mockRejectedValue(new Error('db failure'));

    await expect(productService.updateProduct(3, payload)).rejects.toBeInstanceOf(InternalServerError);
  });
});

describe('productService.deleteProduct', () => {
  it('elimina el producto cuando existe', async () => {
    prismaMock.producto.findUnique.mockResolvedValue({ id: 4 });
    prismaMock.producto.delete.mockResolvedValue(undefined);

    const result = await productService.deleteProduct(4);

    expect(prismaMock.producto.findUnique).toHaveBeenCalledWith({ where: { id: 4 } });
    expect(prismaMock.producto.delete).toHaveBeenCalledWith({ where: { id: 4 } });
    expect(result).toEqual({ message: 'Producto eliminado exitosamente' });
  });

  it('lanza NotFoundError cuando el producto no existe', async () => {
    prismaMock.producto.findUnique.mockResolvedValue(null);

    await expect(productService.deleteProduct(5)).rejects.toBeInstanceOf(NotFoundError);
    expect(prismaMock.producto.delete).not.toHaveBeenCalled();
  });

  it('envuelve errores inesperados en InternalServerError al eliminar', async () => {
    prismaMock.producto.findUnique.mockResolvedValue({ id: 6 });
    prismaMock.producto.delete.mockRejectedValue(new Error('db failure'));

    await expect(productService.deleteProduct(6)).rejects.toBeInstanceOf(InternalServerError);
  });
});