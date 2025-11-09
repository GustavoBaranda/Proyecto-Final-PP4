import { describe, it, expect, beforeAll, beforeEach, jest } from '@jest/globals';

// Mock de prisma (simula la capa de persistencia)
const prismaMock = {
  pago: {
    create: jest.fn(),
    findMany: jest.fn(),
  },
  pedido: {
    findUnique: jest.fn(), // por si en algún futuro la lógica la requiere
  },
};

// Registrar el mock de prisma ANTES de importar el servicio
jest.unstable_mockModule('../server/config/prisma.js', () => ({ default: prismaMock }));

let paymentService;

beforeAll(async () => {
  // importar dinámicamente después de mockear prisma
  paymentService = await import('../server/services/payment.service.js');
});

beforeEach(() => {
  jest.clearAllMocks();
});

describe('payment.service (integración simulada)', () => {
  it('createPago debe llamar a prisma.pago.create con los datos correctos y devolver el pago creado', async () => {
    const payload = { idPedido: 1, metodo: 'Efectivo', estado: 'PENDIENTE', monto: 250 };
    const created = { id: 10, ...payload };
    prismaMock.pago.create.mockResolvedValue(created);

    const res = await paymentService.createPago(payload);

    expect(prismaMock.pago.create).toHaveBeenCalledWith({ data: payload });
    expect(res).toEqual(created);
  });

  it('getTodayTotal debe solicitar los pagos confirmados del día y sumar correctamente los montos', async () => {
    // pagos con distintos formatos de monto y uno sin monto
    const pagos = [
      { monto: '100' },
      { monto: 50 },
      { monto: null },   // debe contarse como 0
      { monto: '25.5' },
    ];
    prismaMock.pago.findMany.mockResolvedValue(pagos);

    const total = await paymentService.getTodayTotal();

    // verificar que se llamó con el filtro esperado (estado CONFIRMADO y rango de fecha)
    expect(prismaMock.pago.findMany).toHaveBeenCalled();
    const calledArg = prismaMock.pago.findMany.mock.calls[0][0];
    expect(calledArg.where.estado).toBe('CONFIRMADO');
    // las fechas deben ser instancias de Date
    expect(calledArg.where.pedido.fechaHora.gte).toEqual(expect.any(Date));
    expect(calledArg.where.pedido.fechaHora.lte).toEqual(expect.any(Date));
    // validar suma (100 + 50 + 0 + 25.5 = 175.5)
    expect(total).toBeCloseTo(175.5);
  });

  it('getTodayTotal devuelve 0 cuando no hay pagos', async () => {
    prismaMock.pago.findMany.mockResolvedValue([]);
    const total = await paymentService.getTodayTotal();
    expect(total).toBe(0);
  });
});