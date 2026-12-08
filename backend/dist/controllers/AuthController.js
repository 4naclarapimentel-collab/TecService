"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AuthController = void 0;
const prisma_1 = require("../prisma");
const bcrypt_1 = __importDefault(require("bcrypt"));
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
class AuthController {
    async login(req, res) {
        try {
            const { email, senha } = req.body;
            if (!email || !senha) {
                return res.status(400).json({ error: 'E-mail e senha são obrigatórios.' });
            }
            const usuario = await prisma_1.prisma.usuario.findUnique({
                where: { email },
                include: {
                    cliente: {
                        select: {
                            id_cliente: true,
                            tipo: true,
                            documento: true,
                        },
                    },
                },
            });
            if (!usuario) {
                return res.status(401).json({ error: 'Credenciais inválidas.' });
            }
            if (!usuario.ativo) {
                return res.status(403).json({ error: 'Usuário desativado. Entre em contato com o proprietário.' });
            }
            // Compara a senha digitada com o hash salvo no banco
            const senhaValida = await bcrypt_1.default.compare(senha, usuario.senha);
            if (!senhaValida) {
                return res.status(401).json({ error: 'Credenciais inválidas.' });
            }
            const token = jsonwebtoken_1.default.sign({ id: usuario.id_usuario, perfil: usuario.perfil }, process.env.JWT_SECRET, { expiresIn: '1d' });
            // Remove a senha antes de devolver o objeto do usuário
            const { senha: _, ...usuarioSemSenha } = usuario;
            return res.json({
                usuario: usuarioSemSenha,
                token,
            });
        }
        catch (error) {
            console.error('Erro interno no login:', error);
            return res.status(500).json({ error: 'Erro interno no servidor.' });
        }
    }
    async resetPassword(req, res) {
        try {
            const { email, novaSenha } = req.body;
            if (!email || !novaSenha) {
                return res.status(400).json({ error: 'E-mail e nova senha são obrigatórios.' });
            }
            const usuario = await prisma_1.prisma.usuario.findUnique({
                where: { email },
            });
            if (!usuario) {
                return res.status(404).json({ error: 'Usuário não encontrado.' });
            }
            // Gera o hash da nova senha antes de salvar
            const hashNovaSenha = await bcrypt_1.default.hash(novaSenha, 10);
            await prisma_1.prisma.usuario.update({
                where: { email },
                data: { senha: hashNovaSenha },
            });
            return res.json({ message: 'Senha alterada com sucesso!' });
        }
        catch (error) {
            console.error('Erro ao redefinir senha:', error);
            return res.status(500).json({ error: 'Erro interno ao alterar senha.' });
        }
    }
}
exports.AuthController = AuthController;
