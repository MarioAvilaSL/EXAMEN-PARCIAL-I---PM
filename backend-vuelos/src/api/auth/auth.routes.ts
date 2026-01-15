import { Router } from 'express';
// Importar funciones del controlador
import { registerUser, loginUser, getMyProfile, updateMyProfile, deleteMyProfile } from './auth.controller';
import authenticateToken from '../../middleware/auth';

const router = Router();

// Ruta para registrar un nuevo usuario (opcional: numero_tarjeta)
router.post('/register', registerUser);

// Ruta para iniciar sesión y obtener un token
router.post('/login', loginUser);

// Rutas protegidas para que el usuario gestione su perfil
router.get('/me', authenticateToken, getMyProfile);
router.put('/me', authenticateToken, updateMyProfile);
router.delete('/me', authenticateToken, deleteMyProfile);

export default router;