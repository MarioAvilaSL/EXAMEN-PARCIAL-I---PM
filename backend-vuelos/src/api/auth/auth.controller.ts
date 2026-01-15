import { Request, Response } from 'express';
import pool from '../../config/db';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

// Helper: valida número de tarjeta (algoritmo Luhn simple)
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

/**
 * @description Registra un nuevo usuario en la base de datos.
 * @route POST /api/auth/register
 */
export const registerUser = async (req: Request, res: Response) => {
  const { nombre_completo, email, password, numero_tarjeta } = req.body;

  if (!nombre_completo || !email || !password) {
    return res.status(400).json({ message: 'Todos los campos son obligatorios' });
  }

  try {
    const userExists = await pool.query('SELECT * FROM Usuarios WHERE email = $1', [email]);
    if (userExists.rows.length > 0) {
      return res.status(409).json({ message: 'El correo electrónico ya está registrado' });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    // Si se envía número de tarjeta, validar con Luhn y guardarlo en token_tarjeta_credito
    let token_tarjeta_credito: string | null = null;
    if (numero_tarjeta) {
      if (!luhnCheck(numero_tarjeta)) {
        return res.status(400).json({ message: 'Número de tarjeta inválido' });
      }
      // Para este ejercicio guardamos el número (simulado). En producción, no guardar números en claro.
      token_tarjeta_credito = numero_tarjeta.replace(/\s+/g, '');
    }

    const newUser = await pool.query(
      'INSERT INTO Usuarios (nombre_completo, email, password_hash, token_tarjeta_credito) VALUES ($1, $2, $3, $4) RETURNING id_usuario, email',
      [nombre_completo, email, password_hash, token_tarjeta_credito]
    );

    res.status(201).json({
      message: 'Usuario registrado exitosamente',
      user: newUser.rows[0],
    });

  } catch (error) {
    console.error('Error en el registro:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

/**
 * @description Autentica a un usuario y le devuelve un token JWT.
 * @route POST /api/auth/login
 */
export const loginUser = async (req: Request, res: Response) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ message: 'Email y contraseña son obligatorios' });
  }

  try {
    // 1. Buscar al usuario por su correo electrónico
    const userResult = await pool.query('SELECT * FROM Usuarios WHERE email = $1', [email]);
    if (userResult.rows.length === 0) {
      return res.status(401).json({ message: 'Credenciales inválidas' }); // Usar un mensaje genérico por seguridad
    }
    const user = userResult.rows[0];

    // 2. Comparar la contraseña proporcionada con la guardada en la base de datos
    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ message: 'Credenciales inválidas' });
    }

    // 3. Si las credenciales son correctas, crear el "payload" del token
    const payload = {
      user: {
        id: user.id_usuario,
        email: user.email,
      },
    };

    // 4. Firmar el token con una clave secreta y establecer una expiración
    jwt.sign(
      payload,
      'miSecretoSuperSecreto', // IMPORTANTE: En una aplicación real, esto debe estar en un archivo .env
      { expiresIn: '1h' }, // El token será válido por 1 hora
      (err, token) => {
        if (err) throw err;
        res.status(200).json({ token }); // Devolver el token al cliente
      }
    );

  } catch (error) {
    console.error('Error en el login:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

/**
 * @description Devuelve los datos del usuario autenticado (sin password_hash)
 * @route GET /api/auth/me
 */
export const getMyProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) return res.status(401).json({ message: 'Usuario no autenticado' });

    const result = await pool.query('SELECT id_usuario, nombre_completo, email, token_tarjeta_credito FROM Usuarios WHERE id_usuario = $1', [userId]);
    if (result.rows.length === 0) return res.status(404).json({ message: 'Usuario no encontrado' });
    // No enviar token_tarjeta_credito completo: devolver versión enmascarada (solo últimos 4)
    const user = result.rows[0];
    const card = user.token_tarjeta_credito;
    const masked = card ? `**** **** **** ${card.slice(-4)}` : null;
    res.status(200).json({ id_usuario: user.id_usuario, nombre_completo: user.nombre_completo, email: user.email, tarjeta: masked });
  } catch (error) {
    console.error('Error al obtener perfil:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

/**
 * @description Actualiza los datos del usuario autenticado
 * @route PUT /api/auth/me
 */
export const updateMyProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) return res.status(401).json({ message: 'Usuario no autenticado' });

    const { nombre_completo, email, password, numero_tarjeta, save_card } = req.body;

    // Armar query dinámico
    const updates: string[] = [];
    const values: any[] = [];
    let idx = 1;

    if (nombre_completo) { updates.push(`nombre_completo = $${idx++}`); values.push(nombre_completo); }
    if (email) { updates.push(`email = $${idx++}`); values.push(email); }
    if (password) { const salt = await bcrypt.genSalt(10); const password_hash = await bcrypt.hash(password, salt); updates.push(`password_hash = $${idx++}`); values.push(password_hash); }
    if (numero_tarjeta) {
      if (!luhnCheck(numero_tarjeta)) return res.status(400).json({ message: 'Número de tarjeta inválido' });
      // guardar solo si save_card es true
      if (save_card) { updates.push(`token_tarjeta_credito = $${idx++}`); values.push(numero_tarjeta.replace(/\s+/g, '')); }
    }

    if (updates.length === 0) return res.status(400).json({ message: 'No hay campos para actualizar' });

    const query = `UPDATE Usuarios SET ${updates.join(', ')} WHERE id_usuario = $${idx} RETURNING id_usuario, nombre_completo, email, token_tarjeta_credito`;
    values.push(userId);
    const result = await pool.query(query, values);
    const user = result.rows[0];
    const masked = user.token_tarjeta_credito ? `**** **** **** ${user.token_tarjeta_credito.slice(-4)}` : null;
    res.status(200).json({ id_usuario: user.id_usuario, nombre_completo: user.nombre_completo, email: user.email, tarjeta: masked });
  } catch (error: any) {
    console.error('Error al actualizar perfil:', error.message);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};

/**
 * @description Elimina (cancela) el registro del usuario autenticado
 * @route DELETE /api/auth/me
 */
export const deleteMyProfile = async (req: Request, res: Response) => {
  try {
    const userId = (req as any).user?.id;
    if (!userId) return res.status(401).json({ message: 'Usuario no autenticado' });

    await pool.query('DELETE FROM Usuarios WHERE id_usuario = $1', [userId]);
    res.status(200).json({ message: 'Cuenta eliminada correctamente' });
  } catch (error) {
    console.error('Error al eliminar perfil:', error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
};