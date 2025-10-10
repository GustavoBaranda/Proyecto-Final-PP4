import prisma from '../config/prisma.js';

export async function createPago({ idPedido, metodo, estado, monto }) {
  return await prisma.pago.create({
    data: { idPedido, metodo, estado, monto },
  });
}
