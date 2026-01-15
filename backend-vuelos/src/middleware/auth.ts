import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

interface JwtPayload {
  user: { id: number; email: string };
}

export const authenticateToken = (req: Request, res: Response, next: NextFunction) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ message: 'Token no proporcionado' });

  jwt.verify(token, 'miSecretoSuperSecreto', (err, payload) => {
    if (err) return res.status(401).json({ message: 'Token inválido' });
    // attach user info to request
    (req as any).user = (payload as JwtPayload).user;
    next();
  });
};

export default authenticateToken;
