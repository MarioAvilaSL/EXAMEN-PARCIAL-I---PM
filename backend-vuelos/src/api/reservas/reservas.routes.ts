// Reemplaza el contenido de src/api/reservas/reservas.routes.ts
import { Router } from 'express';
import { crearReserva, getMisReservas, cancelarReserva } from './reservas.controller';

const router = Router();

router.post('/', crearReserva);
router.get('/:id_usuario', getMisReservas); // <-- NUEVA RUTA
router.post('/:id_reserva/cancel', cancelarReserva);

export default router;