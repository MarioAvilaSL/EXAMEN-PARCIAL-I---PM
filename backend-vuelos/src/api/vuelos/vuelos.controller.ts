import { Request, Response } from 'express';
import pool from '../../config/db';

/**
 * @description Lista todos los vuelos disponibles
 * @route GET /api/vuelos/lista
 */
export const listarVuelos = async (_req: Request, res: Response) => {
  try {
    const query = `
      SELECT
        v.id_vuelo,
        v.numero_vuelo,
        ao.ciudad as origen,
        ad.ciudad as destino,
        TO_CHAR(v.fecha_hora_salida, 'YYYY-MM-DD HH24:MI:SS') as fecha_hora_salida,
        TO_CHAR(v.fecha_hora_llegada, 'YYYY-MM-DD HH24:MI:SS') as fecha_hora_llegada,
        v.estado as estado,
        -- indica si el vuelo es para el día actual y si está en hora
        CASE WHEN DATE(v.fecha_hora_salida) = CURRENT_DATE AND v.estado = 'A tiempo' THEN TRUE ELSE FALSE END as esta_en_hora,
        al.nombre as aerolinea,
        (SELECT COUNT(*) FROM Asientos a WHERE a.id_vuelo = v.id_vuelo AND a.disponible = TRUE) as asientos_disponibles
      FROM Vuelos v
      JOIN Aeropuertos ao ON v.id_aeropuerto_origen = ao.id_aeropuerto
      JOIN Aeropuertos ad ON v.id_aeropuerto_destino = ad.id_aeropuerto
      JOIN Aerolineas al ON v.id_aerolinea = al.id_aerolinea
      ORDER BY v.fecha_hora_salida;
    `;

    const resultados = await pool.query(query);
    res.status(200).json(resultados.rows);
  } catch (error) {
    console.error('Error al listar vuelos:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

/**
 * @description Busca vuelos disponibles basados en origen, destino y fecha.
 * @route GET /api/vuelos
 */
export const buscarVuelos = async (req: Request, res: Response) => {
  // Parámetros: origen y destino obligatorios; otros opcionales
  const { origen, destino } = req.query;
  const fecha = req.query.fecha as string | undefined; // YYYY-MM-DD
  const hora_desde = req.query.hora_desde as string | undefined; // HH:MM
  const hora_hasta = req.query.hora_hasta as string | undefined; // HH:MM
  const categoria = req.query.categoria as string | undefined; // Turista, Ejecutiva, Clase Alta
  const aerolinea = req.query.aerolinea as string | undefined; // LATAM, Avianca, etc.
  const mode = (req.query.mode as string | undefined) || 'horario'; // 'horario' o 'tarifas'

  if (!origen || !destino) {
    return res.status(400).json({ message: 'Los parámetros origen y destino son obligatorios' });
  }

  try {
    // Construir cláusulas dinámicas
    const whereClauses: string[] = [];
    const params: any[] = [];
    let idx = 1;

    whereClauses.push(`ao.ciudad = $${idx++}`);
    params.push(origen);
    whereClauses.push(`ad.ciudad = $${idx++}`);
    params.push(destino);

    if (fecha) {
      whereClauses.push(`DATE(v.fecha_hora_salida) = $${idx++}`);
      params.push(fecha);
    }

    if (hora_desde && hora_hasta) {
      // Filtrar por hora de salida entre un rango
      whereClauses.push(`(TO_CHAR(v.fecha_hora_salida, 'HH24:MI') BETWEEN $${idx} AND $${idx + 1})`);
      params.push(hora_desde, hora_hasta);
      idx += 2;
    } else if (hora_desde) {
      whereClauses.push(`TO_CHAR(v.fecha_hora_salida, 'HH24:MI') >= $${idx++}`);
      params.push(hora_desde);
    } else if (hora_hasta) {
      whereClauses.push(`TO_CHAR(v.fecha_hora_salida, 'HH24:MI') <= $${idx++}`);
      params.push(hora_hasta);
    }

    if (aerolinea) {
      whereClauses.push(`al.nombre = $${idx++}`);
      params.push(aerolinea);
    }

    // Build base select; calculate min price possibly filtered by category
    const precioSubquery = categoria
      ? `(SELECT MIN(a.precio) FROM Asientos a WHERE a.id_vuelo = v.id_vuelo AND a.disponible = TRUE AND a.categoria = $${idx})`
      : `(SELECT MIN(a.precio) FROM Asientos a WHERE a.id_vuelo = v.id_vuelo AND a.disponible = TRUE)`;
    if (categoria) { params.push(categoria); idx++; }

    // If categoria provided, also compute available seats in that category, else overall
    const asientosCountSubquery = categoria
      ? `(SELECT COUNT(*) FROM Asientos a WHERE a.id_vuelo = v.id_vuelo AND a.disponible = TRUE AND a.categoria = $${idx})`
      : `(SELECT COUNT(*) FROM Asientos a WHERE a.id_vuelo = v.id_vuelo AND a.disponible = TRUE)`;
    if (categoria) { params.push(categoria); idx++; }

    // Build final WHERE string
    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    // Choose ORDER BY based on mode
    const orderBy = mode === 'tarifas' ? `ORDER BY ${precioSubquery} ASC NULLS LAST` : `ORDER BY v.fecha_hora_salida`;

    const query = `
      SELECT
        v.id_vuelo,
        v.numero_vuelo,
        ao.ciudad as origen,
        ad.ciudad as destino,
        TO_CHAR(v.fecha_hora_salida, 'YYYY-MM-DD HH24:MI:SS') as fecha_hora_salida,
        TO_CHAR(v.fecha_hora_llegada, 'YYYY-MM-DD HH24:MI:SS') as fecha_hora_llegada,
        v.estado as estado,
        CASE WHEN DATE(v.fecha_hora_salida) = CURRENT_DATE AND v.estado = 'A tiempo' THEN TRUE ELSE FALSE END as esta_en_hora,
        al.nombre as aerolinea,
        ${asientosCountSubquery} as asientos_disponibles,
        ${precioSubquery} as precio_minimo
      FROM Vuelos v
      JOIN Aeropuertos ao ON v.id_aeropuerto_origen = ao.id_aeropuerto
      JOIN Aeropuertos ad ON v.id_aeropuerto_destino = ad.id_aeropuerto
      JOIN Aerolineas al ON v.id_aerolinea = al.id_aerolinea
      ${whereSql}
      ${orderBy};
    `;

    const resultados = await pool.query(query, params);

    if (resultados.rows.length === 0) {
      return res.status(404).json({ message: 'No se encontraron vuelos para los criterios seleccionados' });
    }

    res.status(200).json(resultados.rows);

  } catch (error) {
    console.error('Error al buscar vuelos:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

/**
 * @description Obtiene el detalle completo de un vuelo específico, incluyendo sus asientos.
 * @route GET /api/vuelos/:id
 */
export const getVueloPorId = async (req: Request, res: Response) => {
  const { id } = req.params; // Obtenemos el ID de los parámetros de la URL

  try {
    // 1. Obtener la información principal del vuelo
    const vueloQuery = `
      SELECT
        v.id_vuelo,
        v.numero_vuelo,
        ao.ciudad as origen,
        ad.ciudad as destino,
        TO_CHAR(v.fecha_hora_salida, 'YYYY-MM-DD HH24:MI:SS') as fecha_hora_salida,
        TO_CHAR(v.fecha_hora_llegada, 'YYYY-MM-DD HH24:MI:SS') as fecha_hora_llegada,
  v.estado as estado,
  -- marca true si el vuelo sale el día actual y su estado es 'A tiempo'
  CASE WHEN DATE(v.fecha_hora_salida) = CURRENT_DATE AND v.estado = 'A tiempo' THEN TRUE ELSE FALSE END as esta_en_hora,
  al.nombre as aerolinea,
  (SELECT COUNT(*) FROM Asientos a WHERE a.id_vuelo = v.id_vuelo AND a.disponible = TRUE) as asientos_disponibles
      FROM Vuelos v
      JOIN Aeropuertos ao ON v.id_aeropuerto_origen = ao.id_aeropuerto
      JOIN Aeropuertos ad ON v.id_aeropuerto_destino = ad.id_aeropuerto
      JOIN Aerolineas al ON v.id_aerolinea = al.id_aerolinea
      WHERE v.id_vuelo = $1;
    `;
    const resultadoVuelo = await pool.query(vueloQuery, [id]);

    if (resultadoVuelo.rows.length === 0) {
      return res.status(404).json({ message: 'Vuelo no encontrado' });
    }

    // 2. Obtener todos los asientos para ese vuelo
    const asientosQuery = `
      SELECT id_asiento, numero_asiento, categoria, precio, disponible
      FROM Asientos
      WHERE id_vuelo = $1
      ORDER BY numero_asiento;
    `;
    const resultadoAsientos = await pool.query(asientosQuery, [id]);

    // 3. Combinar los resultados en una sola respuesta
    const vueloDetallado = {
      ...resultadoVuelo.rows[0],
      asientos: resultadoAsientos.rows,
    };

    res.status(200).json(vueloDetallado);

  } catch (error) {
    console.error('Error al obtener el detalle del vuelo:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};