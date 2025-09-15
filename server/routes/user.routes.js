import express from 'express';
import userController from '../controllers/user.controller.js';

const router = express.Router();

// Rutas para usuarios
router.get('/', userController.getAllUsers);
router.get('/:id', userController.getUserById);

// Aquí puedes agregar más rutas según sea necesario
// router.post('/', userController.createUser);
// router.put('/:id', userController.updateUser);
// router.delete('/:id', userController.deleteUser);

export default router;