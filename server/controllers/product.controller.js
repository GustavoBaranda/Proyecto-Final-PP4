import prisma from '../config/prisma.js';
import { createAppError } from '../utils/createAppError.js';

export const createProduct = async (req, res, next) => {
  try {
    const errors = validateProducto(req.body);
    if (errors.length > 0) {
      throw createAppError(400, 'Error de validación', 'validation', errors);
    }

    const { nombre, descripcion, precio, categoria } = req.body;

    const newProduct = await prisma.producto.create({
      data: { nombre, descripcion, precio, categoria },
    });
    res.status(201).json({
      success: true,
      message: 'Producto creado exitosamente',
      product: newProduct,
    });
  } catch (error) {
    next(error);
  }
};

export const getProducts = async (req, res, next) => {
  try {
    const { categoria } = req.query;

    const where = {};
    if (categoria) {
      where.categoria = {
        equals: categoria,
        mode: 'insensitive',
      };
    }
    const products = await prisma.producto.findMany({ where });

    if (!products || products.length === 0) {
      throw createAppError(404, 'No se encontraron productos', 'not_found');
    }

    res.status(200).json({
      success: true,
      count: products.length,
      products,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const { id } = req.params;

    // validar id
    if (isNaN(id)) {
      throw createAppError(400, 'El id debe ser un número válido', 'validation');
    }

    const errors = validateProducto(req.body);
    if (errors.length > 0) {
      throw createAppError(400, 'Error de validación', 'validation', errors);
    }

    const { nombre, descripcion, precio, categoria } = req.body;

    // verificar si existe
    const product = await prisma.producto.findUnique({
      where: { id: parseInt(id) },
    });

    if (!product) {
      throw createAppError(404, 'Producto no encontrado', 'not_found');
    }

    // actualizar
    const updatedProduct = await prisma.producto.update({
      where: { id: parseInt(id) },
      data: { nombre, descripcion, precio, categoria },
    });

    res.status(200).json({
      success: true,
      message: 'Producto actualizado exitosamente',
      product: updatedProduct,
    });
  } catch (error) {
    next(error);
  }
};

function validateProducto(body) {
  const { nombre, descripcion, precio, categoria } = body;

  const errors = [];

  if (!nombre || typeof nombre !== 'string') {
    errors.push({
      field: 'nombre',
      message: 'El nombre es obligatorio y debe ser un string.',
    });
  }

  if (!descripcion || typeof descripcion !== 'string') {
    errors.push({
      field: 'descripcion',
      message: 'La descripción es obligatoria y debe ser un string.',
    });
  }

  if (precio === undefined || typeof precio !== 'number' || precio <= 0) {
    errors.push({
      field: 'precio',
      message: 'El precio es obligatorio y debe ser un número mayor que 0.',
    });
  }

  if (!categoria || typeof categoria !== 'string') {
    errors.push({
      field: 'categoria',
      message: 'La categoría es obligatoria y debe ser un string.',
    });
  }

  return errors;
}
