import { Router } from 'express';
import { comprarBillete } from './billetes.controller';

const router = Router();

// Ruta para procesar la compra de un billete
router.post('/', comprarBillete);

export default router;