import { Router } from 'express';
import { AuthController } from './controllers/AuthController';
import { UsuarioController } from './controllers/UsuarioController';

const routes = Router();
const authController = new AuthController();
const usuarioController = new UsuarioController();

// Rotas de Autenticação / Login
routes.post('/login', authController.login);
routes.post('/reset-password', authController.resetPassword);

// Rotas de Usuário
routes.post('/usuarios', usuarioController.criar);
routes.get('/usuarios', usuarioController.listar);

export { routes };