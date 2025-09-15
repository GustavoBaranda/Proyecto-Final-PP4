import userService from '../services/user.service.js';

// Controlador para usuarios
const userController = {
  // Obtener todos los usuarios
  getAllUsers: async (req, res, next) => {
    try {
      const users = await userService.getAllUsers();

      return res.json({
        success: true,
        data: users,
      });
    } catch (error) {
      console.error('Error al obtener usuarios:', error);
      next(error);
    }
  },

  // Obtener un usuario por ID
  getUserById: async (req, res, next) => {
    try {
      const { id } = req.params;
      const user = await userService.getUserById(id);

      return res.json({
        success: true,
        data: user,
      });
    } catch (error) {
      console.error('Error al obtener usuario:', error);
      next(error);
    }
  },
};

export default userController;
