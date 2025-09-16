import express from 'express';
import indexRoutes from './index.js';

const router = express.Router();

// Configurar rutas principales
router.use('/', indexRoutes);

export default router;