import { Request, Response } from 'express';
import pool from '../../config/db';

/**
 * @description Crea una nueva reserva para un usuario con los asientos seleccionados.
 * @route POST /api/reservas
 */
export const crearReserva = async (req: Request, res: Response) => {
  const { id_usuario, asientos } = req.body;

  if (!id_usuario || !asientos || !Array.isArray(asientos) || asientos.length === 0) {
    return res.status(400).json({ message: 'Se requiere id_usuario y un array de asientos' });
  }

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const idsAsientos = asientos.map(a => a.id_asiento);
    const checkAsientosQuery = `
      SELECT id_asiento FROM Asientos WHERE id_asiento = ANY($1::int[]) AND disponible = FALSE FOR UPDATE;
    `;
    const asientosNoDisponibles = await client.query(checkAsientosQuery, [idsAsientos]);

    if (asientosNoDisponibles.rows.length > 0) {
      throw new Error(`Los asientos con ID ${asientosNoDisponibles.rows.map(r => r.id_asiento).join(', ')} ya no están disponibles.`);
    }

    const insertReservaQuery = `
      INSERT INTO Reservas (id_usuario, estado) VALUES ($1, 'Pendiente') RETURNING id_reserva;
    `;
    const nuevaReserva = await client.query(insertReservaQuery, [id_usuario]);
    const id_reserva = nuevaReserva.rows[0].id_reserva;

    for (const asiento of asientos) {
      const insertDetalleQuery = `
        INSERT INTO Detalles_Reserva (id_reserva, id_asiento, nombre_pasajero) VALUES ($1, $2, $3);
      `;
      await client.query(insertDetalleQuery, [id_reserva, asiento.id_asiento, asiento.nombre_pasajero]);

      const updateAsientoQuery = `UPDATE Asientos SET disponible = FALSE WHERE id_asiento = $1;`;
      await client.query(updateAsientoQuery, [asiento.id_asiento]);
    }

    await client.query('COMMIT');

    res.status(201).json({
      message: 'Reserva creada exitosamente',
      id_reserva: id_reserva,
    });

  } catch (error: any) {
    await client.query('ROLLBACK');
    console.error('Error en la transacción de reserva:', error);
    res.status(500).json({ message: 'Error al crear la reserva', error: error.message });
  } finally {
    client.release();
  }
};

/**
 * @description Obtiene todas las reservas de un usuario específico.
 * @route GET /api/reservas/:id_usuario
 */
export const getMisReservas = async (req: Request, res: Response) => {
  const { id_usuario } = req.params;

  try {
    const query = `
      SELECT 
        r.id_reserva, 
        r.estado, 
        r.fecha_creacion,
        (SELECT SUM(a.precio) FROM Detalles_Reserva dr JOIN Asientos a ON dr.id_asiento = a.id_asiento WHERE dr.id_reserva = r.id_reserva) as monto_total,
        json_agg(json_build_object('numero_vuelo', v.numero_vuelo, 'origen', ao.ciudad, 'destino', ad.ciudad)) as vuelos
      FROM Reservas r
      JOIN Detalles_Reserva dr ON r.id_reserva = dr.id_reserva
      JOIN Asientos a ON dr.id_asiento = a.id_asiento
      JOIN Vuelos v ON a.id_vuelo = v.id_vuelo
      JOIN Aeropuertos ao ON v.id_aeropuerto_origen = ao.id_aeropuerto
      JOIN Aeropuertos ad ON v.id_aeropuerto_destino = ad.id_aeropuerto
      WHERE r.id_usuario = $1
      GROUP BY r.id_reserva
      ORDER BY r.fecha_creacion DESC;
    `;
    const result = await pool.query(query, [id_usuario]);
    res.status(200).json(result.rows);
  } catch (error) {
    console.error("Error al obtener reservas:", error);
    res.status(500).json({ message: "Error interno del servidor" });
  }
};

/**
 * @description Cancela una reserva en estado 'Pendiente' y libera los asientos asociados.
 * @route POST /api/reservas/:id_reserva/cancel
 */
export const cancelarReserva = async (req: Request, res: Response) => {
  const { id_reserva } = req.params;
  const { id_usuario } = req.body;

  if (!id_reserva || !id_usuario) {
    return res.status(400).json({ message: 'Se requiere id_reserva y id_usuario' });
  }

  const client = await pool.connect();
  try {
    await client.query('BEGIN');

    // Verificar que la reserva exista, pertenezca al usuario y esté en estado Pendiente
    const checkQuery = `SELECT * FROM Reservas WHERE id_reserva = $1 AND id_usuario = $2 AND estado = 'Pendiente' FOR UPDATE;`;
    const checkRes = await client.query(checkQuery, [id_reserva, id_usuario]);
    if (checkRes.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(400).json({ message: 'La reserva no existe, no pertenece al usuario o no está en estado Pendiente' });
    }

    // Obtener los asientos asociados a la reserva
    const detallesRes = await client.query('SELECT id_asiento FROM Detalles_Reserva WHERE id_reserva = $1', [id_reserva]);

    // Liberar los asientos
    for (const row of detallesRes.rows) {
      await client.query('UPDATE Asientos SET disponible = TRUE WHERE id_asiento = $1', [row.id_asiento]);
    }

    // Actualizar estado de la reserva
    await client.query("UPDATE Reservas SET estado = 'Cancelada' WHERE id_reserva = $1", [id_reserva]);

    await client.query('COMMIT');
    res.status(200).json({ message: 'Reserva cancelada y asientos liberados' });
  } catch (error: any) {
    await client.query('ROLLBACK');
    console.error('Error al cancelar reserva:', error.message);
    res.status(500).json({ message: 'Error al cancelar la reserva', error: error.message });
  } finally {
    client.release();
  }
};