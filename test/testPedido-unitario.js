import {
  describe,
  it,
  expect,
  beforeAll,
  beforeEach,
  jest,
} from '@jest/globals';

const prismaMock = {
  mesa: {
    findUnique: jest.fn(),
  },
  pedido: {
    create: jest.fn(),
    findUnique: jest.fn(),
    update: jest.fn(),
    findMany: jest.fn(),
  },
};

// mockear prisma ANTES de importar order.service
jest.unstable_mockModule('../server/config/prisma.js', () => ({ default: prismaMock }));

let orderService;

beforeAll(async () => {
  // importar el módulo como namespace (tiene exports nombrados)
  orderService = await import('../server/services/order.service.js');
});

beforeEach(() => {
  jest.clearAllMocks();
});

describe('order.service', () => {
  describe('createPedido', () => {
    it('crea un pedido cuando la mesa existe y los datos son válidos', async () => {
      prismaMock.mesa.findUnique.mockResolvedValue({ id: 1 });
      const payload = {
        idMesa: 1,
        nombre: 'Cliente',
        email: 'c@ex.com',
        estado: 'PENDIENTE',
        fechaHora: new Date().toISOString(),
      };
      const created = { id: 10, ...payload };
      prismaMock.pedido.create.mockResolvedValue(created);

      const res = await orderService.createPedido(payload);

      expect(prismaMock.mesa.findUnique).toHaveBeenCalledWith({ where: { id: 1 } });
      expect(prismaMock.pedido.create).toHaveBeenCalledWith({ data: payload });
      expect(res).toEqual(created);
    });

    it('lanza error cuando la mesa no existe', async () => {
      prismaMock.mesa.findUnique.mockResolvedValue(null);
      const payload = {
        idMesa: 2,
        nombre: 'Cliente',
        email: 'c@ex.com',
        estado: 'PENDIENTE',
        fechaHora: new Date().toISOString(),
      };

      await expect(orderService.createPedido(payload)).rejects.toMatchObject({
        message: expect.stringContaining('La mesa con id 2 no existe'),
      });
    });
  });

  describe('updateEstadoPedido', () => {
    it('actualiza el estado cuando el pedido existe', async () => {
      prismaMock.pedido.findUnique.mockResolvedValue({ id: 3 });
      const updated = { id: 3, estado: 'ENTREGADO' };
      prismaMock.pedido.update.mockResolvedValue(updated);

      const res = await orderService.updateEstadoPedido(3, 'ENTREGADO');

      expect(prismaMock.pedido.findUnique).toHaveBeenCalledWith({ where: { id: 3 } });
      expect(prismaMock.pedido.update).toHaveBeenCalledWith({
        where: { id: 3 },
        data: { estado: 'ENTREGADO' },
      }); 
      expect(res).toEqual(updated);
    });

    it('lanza error cuando el pedido no existe', async () => {
      prismaMock.pedido.findUnique.mockResolvedValue(null);

      await expect(orderService.updateEstadoPedido(99, 'CANCELADO')).rejects.toMatchObject({
        message: expect.stringContaining('no existe'),
      });
    });
  });

  describe('getPedidosPorEstado', () => {
    it('pasa el filtro de estado en mayúsculas al query', async () => {
      const lista = [{ id: 1, estado: 'PENDIENTE' }];
      prismaMock.pedido.findMany.mockResolvedValue(lista);

      const res = await orderService.getPedidosPorEstado('pendiente');

      expect(prismaMock.pedido.findMany).toHaveBeenCalled();
      const calledArg = prismaMock.pedido.findMany.mock.calls[0][0];
      expect(calledArg.where).toEqual({ estado: 'PENDIENTE' });
      expect(res).toEqual(lista);
    });
  });

  describe('validatePedido', () => {
    it('lanza error de validación si idMesa no es válido', async () => {
      await expect(orderService.validatePedido({
        idMesa: 'no-num',
        nombre: 'X',
        email: 'a@b.com',
        estado: 'PENDIENTE',
        fechaHora: new Date().toISOString(),
      })).rejects.toMatchObject({
        message: expect.stringContaining('id de la mesa'),
      });
    });
  });
});