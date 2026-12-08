"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.UsuarioController = void 0;
const prisma_1 = require("../prisma");
const bcrypt_1 = __importDefault(require("bcrypt"));
const PERFIS_VALIDOS = ['PROPRIETARIO', 'FUNCIONARIO', 'CLIENTE'];
class UsuarioController {
    // Criar novo usuário (Cadastro com hash de senha)
    async criar(req, res) {
        try {
            const { nome, email, senha, telefone, cpf, perfil } = req.body;
            if (!nome || !email || !senha || !telefone || !cpf || !perfil) {
                return res.status(400).json({ error: 'Todos os campos obrigatórios devem ser preenchidos.' });
            }
            if (!PERFIS_VALIDOS.includes(perfil)) {
                return res.status(400).json({
                    error: 'Perfil inválido. Valores permitidos: PROPRIETARIO, FUNCIONARIO ou CLIENTE.',
                });
            }
            // Verifica se o e-mail ou CPF já existem
            const usuarioExistente = await prisma_1.prisma.usuario.findFirst({
                where: {
                    OR: [{ email }, { cpf }],
                },
            });
            if (usuarioExistente) {
                return res.status(400).json({ error: 'E-mail ou CPF já cadastrados.' });
            }
            // Gera o hash da senha
            const hashSenha = await bcrypt_1.default.hash(senha, 10);
            const novoUsuario = await prisma_1.prisma.usuario.create({
                data: {
                    nome,
                    email,
                    senha: hashSenha,
                    telefone,
                    cpf,
                    perfil,
                },
                select: {
                    id_usuario: true,
                    nome: true,
                    email: true,
                    telefone: true,
                    cpf: true,
                    perfil: true,
                    ativo: true,
                },
            });
            return res.status(201).json(novoUsuario);
        }
        catch (error) {
            console.error('Erro ao criar usuário:', error);
            return res.status(500).json({ error: 'Erro interno ao criar usuário.' });
        }
    }
    // Listar todos os usuários
    async listar(req, res) {
        try {
            const { perfil, ativo } = req.query;
            const usuarios = await prisma_1.prisma.usuario.findMany({
                where: {
                    ...(perfil && PERFIS_VALIDOS.includes(perfil)
                        ? { perfil: perfil }
                        : {}),
                    ...(ativo !== undefined ? { ativo: ativo === 'true' } : {}),
                },
                select: {
                    id_usuario: true,
                    nome: true,
                    email: true,
                    telefone: true,
                    cpf: true,
                    perfil: true,
                    ativo: true,
                    cliente: {
                        select: {
                            id_cliente: true,
                            tipo: true,
                            documento: true,
                        },
                    },
                },
                orderBy: {
                    nome: 'asc',
                },
            });
            return res.json(usuarios);
        }
        catch (error) {
            console.error('Erro ao listar usuários:', error);
            return res.status(500).json({ error: 'Erro interno ao buscar usuários.' });
        }
    }
    // Buscar usuário por ID
    async buscarPorId(req, res) {
        try {
            const id_usuario = Number(req.params.id);
            if (isNaN(id_usuario)) {
                return res.status(400).json({ error: 'ID de usuário inválido.' });
            }
            const usuario = await prisma_1.prisma.usuario.findUnique({
                where: { id_usuario },
                select: {
                    id_usuario: true,
                    nome: true,
                    email: true,
                    telefone: true,
                    cpf: true,
                    perfil: true,
                    ativo: true,
                    cliente: true,
                },
            });
            if (!usuario) {
                return res.status(404).json({ error: 'Usuário não encontrado.' });
            }
            return res.json(usuario);
        }
        catch (error) {
            console.error('Erro ao buscar usuário:', error);
            return res.status(500).json({ error: 'Erro interno ao buscar usuário.' });
        }
    }
    // Atualizar dados do usuário
    async atualizar(req, res) {
        try {
            const id_usuario = Number(req.params.id);
            const { nome, email, senha, telefone, cpf, perfil, ativo } = req.body;
            if (isNaN(id_usuario)) {
                return res.status(400).json({ error: 'ID de usuário inválido.' });
            }
            const usuarioExistente = await prisma_1.prisma.usuario.findUnique({
                where: { id_usuario },
            });
            if (!usuarioExistente) {
                return res.status(404).json({ error: 'Usuário não encontrado.' });
            }
            if (perfil && !PERFIS_VALIDOS.includes(perfil)) {
                return res.status(400).json({
                    error: 'Perfil inválido. Valores permitidos: PROPRIETARIO, FUNCIONARIO ou CLIENTE.',
                });
            }
            // Verifica duplicidade de e-mail ou CPF em outro usuário
            if (email || cpf) {
                const duplicado = await prisma_1.prisma.usuario.findFirst({
                    where: {
                        AND: [
                            { id_usuario: { not: id_usuario } },
                            {
                                OR: [
                                    ...(email ? [{ email }] : []),
                                    ...(cpf ? [{ cpf }] : []),
                                ],
                            },
                        ],
                    },
                });
                if (duplicado) {
                    return res.status(400).json({ error: 'E-mail ou CPF já estão em uso por outro usuário.' });
                }
            }
            const dadosAtualizacao = {
                ...(nome !== undefined && { nome }),
                ...(email !== undefined && { email }),
                ...(telefone !== undefined && { telefone }),
                ...(cpf !== undefined && { cpf }),
                ...(perfil !== undefined && { perfil }),
                ...(ativo !== undefined && { ativo: Boolean(ativo) }),
            };
            if (senha) {
                dadosAtualizacao.senha = await bcrypt_1.default.hash(senha, 10);
            }
            const usuarioAtualizado = await prisma_1.prisma.usuario.update({
                where: { id_usuario },
                data: dadosAtualizacao,
                select: {
                    id_usuario: true,
                    nome: true,
                    email: true,
                    telefone: true,
                    cpf: true,
                    perfil: true,
                    ativo: true,
                },
            });
            return res.json(usuarioAtualizado);
        }
        catch (error) {
            console.error('Erro ao atualizar usuário:', error);
            return res.status(500).json({ error: 'Erro interno ao atualizar usuário.' });
        }
    }
    // Ativar ou desativar usuário (evita quebra de histórico no banco)
    async alterarStatus(req, res) {
        try {
            const id_usuario = Number(req.params.id);
            const { ativo } = req.body;
            if (isNaN(id_usuario) || typeof ativo !== 'boolean') {
                return res.status(400).json({ error: 'ID inválido ou campo "ativo" (boolean) ausente.' });
            }
            const usuarioExistente = await prisma_1.prisma.usuario.findUnique({
                where: { id_usuario },
            });
            if (!usuarioExistente) {
                return res.status(404).json({ error: 'Usuário não encontrado.' });
            }
            const usuarioAtualizado = await prisma_1.prisma.usuario.update({
                where: { id_usuario },
                data: { ativo },
                select: {
                    id_usuario: true,
                    nome: true,
                    email: true,
                    perfil: true,
                    ativo: true,
                },
            });
            return res.json(usuarioAtualizado);
        }
        catch (error) {
            console.error('Erro ao alterar status do usuário:', error);
            return res.status(500).json({ error: 'Erro interno ao alterar status do usuário.' });
        }
    }
}
exports.UsuarioController = UsuarioController;
