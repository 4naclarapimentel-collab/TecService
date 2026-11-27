import { Request, Response, NextFunction } from 'express';
import { Perfil } from '@prisma/client';
import jwt from 'jsonwebtoken';

interface TokenPayload {
  id: number;
  perfil: Perfil;
  iat: number;
  exp: number;
}

// Estende a interface Request do Express para incluir o usuário autenticado
declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        perfil: Perfil;
      };
    }
  }
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ error: 'Token não fornecido.' });
  }

  const parts = authHeader.split(' ');

  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ error: 'Formato de token inválido.' });
  }

  const [, token] = parts;

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'secret'
    ) as TokenPayload;

    req.user = {
      id: decoded.id,
      perfil: decoded.perfil,
    };

    return next();
  } catch (err) {
    return res.status(401).json({ error: 'Token inválido ou expirado.' });
  }
}

// Middleware opcional para restringir rotas por nível de acesso (PROPRIETARIO, FUNCIONARIO, CLIENTE)
export function autorizarPerfis(...perfisPermitidos: Perfil[]) {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Usuário não autenticado.' });
    }

    if (!perfisPermitidos.includes(req.user.perfil)) {
      return res.status(403).json({ error: 'Acesso negado para o seu perfil.' });
    }

    return next();
  };
}