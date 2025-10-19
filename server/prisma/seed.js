import { PrismaClient } from '@prisma/client';
import { hashPassword } from '../utils/hashPassword.js';

const prisma = new PrismaClient();

async function main() {
  // Seed de productos
  const products = [
    // Comidas
    {
      nombre: 'Hamburguesa Clásica',
      descripcion: 'Pan, carne, lechuga, tomate y queso',
      precio: 1200,
      categoria: 'Comida',
    },
    {
      nombre: 'Pizza Margarita',
      descripcion: 'Masa, tomate, mozzarella y albahaca',
      precio: 1500,
      categoria: 'Comida',
    },
    {
      nombre: 'Ensalada César',
      descripcion: 'Lechuga, pollo, queso parmesano y aderezo César',
      precio: 1000,
      categoria: 'Comida',
    },
    {
      nombre: 'Papas Fritas',
      descripcion: 'Papas fritas crujientes con sal',
      precio: 500,
      categoria: 'Comida',
    },
    {
      nombre: 'Sándwich de Pollo',
      descripcion: 'Pan, pollo a la plancha, lechuga y mayonesa',
      precio: 1100,
      categoria: 'Comida',
    },

    // Bebidas
    {
      nombre: 'Coca-Cola 500ml',
      descripcion: 'Bebida gaseosa clásica',
      precio: 300,
      categoria: 'Bebida',
    },
    {
      nombre: 'Agua Mineral 500ml',
      descripcion: 'Agua mineral sin gas',
      precio: 200,
      categoria: 'Bebida',
    },
    {
      nombre: 'Jugo de Naranja Natural',
      descripcion: 'Jugo exprimido al momento',
      precio: 400,
      categoria: 'Bebida',
    },
    {
      nombre: 'Cerveza Rubia 330ml',
      descripcion: 'Cerveza artesanal ligera',
      precio: 350,
      categoria: 'Bebida',
    },
    {
      nombre: 'Café Espresso',
      descripcion: 'Café intenso y aromático',
      precio: 250,
      categoria: 'Bebida',
    },
  ];

  await prisma.producto.createMany({
    data: products,
    skipDuplicates: true,
  });

  console.log('✅ Seed de productos de restaurante ejecutado con éxito');

  const mesas = [
    { codigoQR: 'mesa_1' },
    { codigoQR: 'mesa_2' },
    { codigoQR: 'mesa_3' },
    { codigoQR: 'mesa_4' },
    { codigoQR: 'mesa_5' },
  ];

  await prisma.mesa.createMany({
    data: mesas,
    skipDuplicates: true,
  });
  console.log('✅ Seed de mesas ejecutado con éxito');

  // Seed de usuario ADMIN
  const adminPassword = await hashPassword('admin123');
  const adminUser = {
    email: 'admin@restaurant.com',
    name: 'Administrador',
    password: adminPassword,
    role: 'ADMIN',
  };

  await prisma.user.upsert({
    where: { email: adminUser.email },
    update: adminUser,
    create: adminUser,
  });

  console.log('✅ Seed de usuario ADMIN ejecutado con éxito');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
