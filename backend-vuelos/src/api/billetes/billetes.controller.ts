import { Request, Response } from 'express';
import pool from '../../config/db';

// Valida número de tarjeta con Luhn (simulación)
const luhnCheck = (cardNumber: string) => {
  const sanitized = cardNumber.replace(/\D/g, '');
  let sum = 0;
  let shouldDouble = false;
  for (let i = sanitized.length - 1; i >= 0; i--) {
    let digit = parseInt(sanitized.charAt(i), 10);
    if (shouldDouble) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
    shouldDouble = !shouldDouble;
  }
  return sanitized.length >= 12 && sum % 10 === 0;
};

export const comprarBillete = async (req: Request, res: Response) => {
  const { id_reserva, id_usuario, token_tarjeta_credito, numero_tarjeta } = req.body;

  // --- LÍNEAS DE DEPURACIÓN ---
  console.log('\n--- [COMPRA] Nueva Petición Recibida ---');
  console.log('Body de la petición:', req.body);
  // -----------------------------

  if (!id_reserva || !id_usuario) {
    return res.status(400).json({ message: 'Se requiere id_reserva e id_usuario' });
  }

  // Si no recibimos token_tarjeta_credito, podemos aceptar numero_tarjeta aquí o comprobar si el usuario tiene una tarjeta guardada
  let paymentToken = token_tarjeta_credito || null;

  if (!paymentToken && numero_tarjeta) {
    // validar numero
    if (!luhnCheck(numero_tarjeta)) {
      return res.status(400).json({ message: 'Número de tarjeta inválido' });
    }
    paymentToken = numero_tarjeta.replace(/\s+/g, '');
  }

  // Si aún no hay token, intentar obtener tarjeta guardada del usuario
  if (!paymentToken) {
    const userRes = await pool.query('SELECT token_tarjeta_credito FROM Usuarios WHERE id_usuario = $1', [id_usuario]);
    if (userRes.rows.length > 0 && userRes.rows[0].token_tarjeta_credito) {
      paymentToken = userRes.rows[0].token_tarjeta_credito;
    }
  }

  if (!paymentToken) {
    return res.status(400).json({ message: 'Se requiere una tarjeta válida para procesar la compra (proporcionar numero_tarjeta o tener tarjeta guardada)' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const checkReservaQuery = `
      SELECT * FROM Reservas WHERE id_reserva = $1 AND id_usuario = $2 AND estado = 'Pendiente' FOR UPDATE;
    `;

    // --- LÍNEAS DE DEPURACIÓN ---
    console.log(`[COMPRA] Buscando reserva con ID: ${id_reserva} para usuario ID: ${id_usuario} y estado 'Pendiente'`);
    // -----------------------------

    const resultadoReserva = await client.query(checkReservaQuery, [id_reserva, id_usuario]);

    // --- LÍNEAS DE DEPURACIÓN ---
    console.log('[COMPRA] Resultado de la búsqueda:', resultadoReserva.rows);
    // -----------------------------

    if (resultadoReserva.rows.length === 0) {
      throw new Error('La reserva no es válida, no pertenece al usuario o ya ha sido procesada.');
    }

    const calcularMontoQuery = `
      SELECT SUM(a.precio) as monto_total
      FROM Detalles_Reserva dr
      JOIN Asientos a ON dr.id_asiento = a.id_asiento
      WHERE dr.id_reserva = $1;
    `;
    const resultadoMonto = await client.query(calcularMontoQuery, [id_reserva]);
    const monto_total = resultadoMonto.rows[0].monto_total;

    if (!monto_total || monto_total <= 0) {
      throw new Error('No se pudo calcular el monto total de la reserva.');
    }

  console.log(`[COMPRA] Procesando pago simulado por ${monto_total}... (token: ${paymentToken ? 'PROVIDED' : 'NONE'})`);

    const insertBilleteQuery = `
      INSERT INTO Billetes (id_reserva, monto_total) VALUES ($1, $2) RETURNING id_billete, fecha_compra;
    `;
    const nuevoBillete = await client.query(insertBilleteQuery, [id_reserva, monto_total]);

    const updateReservaQuery = `UPDATE Reservas SET estado = 'Confirmada' WHERE id_reserva = $1;`;
    await client.query(updateReservaQuery, [id_reserva]);

    await client.query('COMMIT');

    console.log('[COMPRA] Transacción completada exitosamente.');
    res.status(201).json({
      message: 'Compra realizada exitosamente',
      billete: nuevoBillete.rows[0],
    });

  } catch (error: any) {
    await client.query('ROLLBACK');
    console.error('[COMPRA] Error en la transacción, haciendo ROLLBACK:', error.message);
    res.status(500).json({ message: 'Error al procesar la compra', error: error.message });
  } finally {
    client.release();
  }
};