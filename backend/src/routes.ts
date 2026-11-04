import { Router } from 'express';
import { AuthController } from './controllers/AuthController';
import { authMiddleware } from './middlewares/authMiddleware';

const routes = Router();
const authController = new AuthController();

// Rota Pública
routes.post('/login', authController.login);

// Rota Protegida (Exige token JWT)
routes.get('/me', authMiddleware, authController.me);

export { routes };