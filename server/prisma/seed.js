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
      imagenUrl:
        'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500',
    },
    {
      nombre: 'Pizza Margarita',
      descripcion: 'Masa, tomate, mozzarella y albahaca',
      precio: 1500,
      categoria: 'Comida',
      imagenUrl:
        'https://images.unsplash.com/photo-1574071318508-1cdbab80d002?w=500',
    },
    {
      nombre: 'Ensalada César',
      descripcion: 'Lechuga, pollo, queso parmesano y aderezo César',
      precio: 1000,
      categoria: 'Comida',
      imagenUrl: 'https://images.unsplash.com/photo-1546793665-c74683f339c1?w=500',
    },
    {
      nombre: 'Papas Fritas',
      descripcion: 'Papas fritas crujientes con sal',
      precio: 500,
      categoria: 'Comida',
      imagenUrl:
        'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500',
    },
    {
      nombre: 'Sándwich de Pollo',
      descripcion: 'Pan, pollo a la plancha, lechuga y mayonesa',
      precio: 1100,
      categoria: 'Comida',
      imagenUrl:
        'https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500',
    },

    // Bebidas
    {
      nombre: 'Coca-Cola 500ml',
      descripcion: 'Bebida gaseosa clásica',
      precio: 300,
      categoria: 'Bebida',
      imagenUrl: 'https://images.unsplash.com/photo-1554866585-cd94860890b7?w=500',
    },
    {
      nombre: 'Agua Mineral 500ml',
      descripcion: 'Agua mineral sin gas',
      precio: 200,
      categoria: 'Bebida',
      imagenUrl:
        'https://images.unsplash.com/photo-1523362628745-0c100150b504?w=500',
    },
    {
      nombre: 'Jugo de Naranja Natural',
      descripcion: 'Jugo exprimido al momento',
      precio: 400,
      categoria: 'Bebida',
      imagenUrl:
        'https://images.unsplash.com/photo-1600271886742-f049cd451bba?w=500',
    },
    {
      nombre: 'Cerveza Rubia 330ml',
      descripcion: 'Cerveza artesanal ligera',
      precio: 350,
      categoria: 'Bebida',
      imagenUrl:
        'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=500',
    },
    {
      nombre: 'Café Espresso',
      descripcion: 'Café intenso y aromático',
      precio: 250,
      categoria: 'Bebida',
      imagenUrl:
        'https://images.unsplash.com/photo-1510591509098-f4fdc6d0ff04?w=500',
    },
  ];

  await prisma.producto.createMany({
    data: products,
    skipDuplicates: true,
  });

  console.log('✅ Seed de productos de restaurante ejecutado con éxito');

  const mesas = [
    { numero: 1, locacion: 'Interior', estado: 'HABILITADO' },
    { numero: 2, locacion: 'Interior', estado: 'HABILITADO' },
    { numero: 3, locacion: 'Terraza', estado: 'HABILITADO' },
    { numero: 4, locacion: 'Terraza', estado: 'HABILITADO' },
    { numero: 5, locacion: 'Interior', estado: 'HABILITADO' },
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
