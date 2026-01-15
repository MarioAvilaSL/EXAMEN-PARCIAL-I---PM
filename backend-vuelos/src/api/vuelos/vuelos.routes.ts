import { Router } from 'express';
// Importamos las funciones que creamos en el controlador
import { buscarVuelos, getVueloPorId, listarVuelos } from './vuelos.controller';

const router = Router();

/**
 * @route   GET /api/vuelos
 * @desc    Busca vuelos por origen, destino y fecha.
 * @access  Public
 */
router.get('/', buscarVuelos);

/**
 * @route   GET /api/vuelos/lista
 * @desc    Lista todos los vuelos disponibles.
 * @access  Public
 */
router.get('/lista', listarVuelos);

/**
 * @route   GET /api/vuelos/:id
 * @desc    Obtiene el detalle de un vuelo específico por su ID.
 * @access  Public
 */
router.get('/:id', getVueloPorId);

export default router;