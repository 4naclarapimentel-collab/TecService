"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ClienteController = void 0;
const prisma_1 = require("../prisma");
const TIPOS_VALIDOS = ['PESSOA_FISICA', 'PESSOA_JURIDICA'];
class ClienteController {
    // GET /clientes -> Lista todos os clientes
    async listar(req, res) {
        try {
            const { tipo } = req.query;
            const clientes = await prisma_1.prisma.cliente.findMany({
                where: {
                    ...(tipo && TIPOS_VALIDOS.includes(tipo)
                        ? { tipo: tipo }
                        : {}),
                },
                include: {
                    usuario: {
                        select: {
                            id_usuario: true,
                            nome: true,
                            email: true,
                            perfil: true,
                            ativo: true,
                        },
                    },
                    servicos: true,
                    vendas: true,
                    boletos: true,
                },
                orderBy: {
                    nome: 'asc',
                },
            });
            return res.json(clientes);
        }
        catch (error) {
            console.error('Erro ao buscar clientes:', error);
            return res.status(500).json({ error: 'Erro ao buscar clientes.' });
        }
    }
    // GET /clientes/:id -> Busca um cliente específico pelo ID
    async buscarPorId(req, res) {
        try {
            const id_cliente = Number(req.params.id);
            if (isNaN(id_cliente)) {
                return res.status(400).json({ error: 'ID de cliente inválido.' });
            }
            const cliente = await prisma_1.prisma.cliente.findUnique({
                where: { id_cliente },
                include: {
                    usuario: {
                        select: {
                            id_usuario: true,
                            nome: true,
                            email: true,
                            perfil: true,
                            ativo: true,
                        },
                    },
                    servicos: true,
                    vendas: true,
                    boletos: true,
                },
            });
            if (!cliente) {
                return res.status(404).json({ error: 'Cliente não encontrado.' });
            }
            return res.json(cliente);
        }
        catch (error) {
            console.error('Erro ao buscar cliente:', error);
            return res.status(500).json({ error: 'Erro interno ao buscar cliente.' });
        }
    }
    // POST /clientes -> Cria um novo cliente
    async criar(req, res) {
        try {
            const { nome, email, telefone, documento, tipo, endereco, id_usuario } = req.body;
            if (!nome || !email || !telefone || !documento || !endereco) {
                return res.status(400).json({
                    error: 'Campos obrigatórios: nome, email, telefone, documento e endereco.',
                });
            }
            const tipoCliente = tipo || 'PESSOA_FISICA';
            if (!TIPOS_VALIDOS.includes(tipoCliente)) {
                return res.status(400).json({
                    error: 'Tipo inválido. Valores permitidos: PESSOA_FISICA ou PESSOA_JURIDICA.',
                });
            }
            // Verifica se já existe cliente com mesmo e-mail ou documento (CPF/CNPJ)
            const clienteExistente = await prisma_1.prisma.cliente.findFirst({
                where: {
                    OR: [{ email }, { documento }],
                },
            });
            if (clienteExistente) {
                return res.status(400).json({
                    error: 'Já existe um cliente cadastrado com este e-mail ou documento.',
                });
            }
            // Se id_usuario for informado, valida se o usuário existe e se ainda não está vinculado
            let usuarioIdFormatado = undefined;
            if (id_usuario !== undefined && id_usuario !== null && id_usuario !== '') {
                usuarioIdFormatado = Number(id_usuario);
                if (isNaN(usuarioIdFormatado)) {
                    return res.status(400).json({ error: 'id_usuario inválido.' });
                }
                const usuario = await prisma_1.prisma.usuario.findUnique({
                    where: { id_usuario: usuarioIdFormatado },
                    include: { cliente: true },
                });
                if (!usuario) {
                    return res.status(404).json({ error: 'Usuário informado não encontrado.' });
                }
                if (usuario.cliente) {
                    return res.status(400).json({
                        error: 'Este usuário já está vinculado a outro cadastro de cliente.',
                    });
                }
            }
            const novoCliente = await prisma_1.prisma.cliente.create({
                data: {
                    nome,
                    email,
                    telefone,
                    documento,
                    tipo: tipoCliente,
                    endereco,
                    ...(usuarioIdFormatado !== undefined && { id_usuario: usuarioIdFormatado }),
                },
                include: {
                    usuario: {
                        select: {
                            id_usuario: true,
                            nome: true,
                            email: true,
                            perfil: true,
                            ativo: true,
                        },
                    },
                },
            });
            return res.status(201).json(novoCliente);
        }
        catch (error) {
            console.error('Erro ao criar cliente:', error);
            return res.status(500).json({
                error: 'Erro ao criar cliente. Verifique se o documento/email já existe.',
            });
        }
    }
    // PUT /clientes/:id -> Atualiza dados do cliente
    async atualizar(req, res) {
        try {
            const id_cliente = Number(req.params.id);
            const { nome, email, telefone, documento, tipo, endereco, id_usuario } = req.body;
            if (isNaN(id_cliente)) {
                return res.status(400).json({ error: 'ID de cliente inválido.' });
            }
            const clienteExistente = await prisma_1.prisma.cliente.findUnique({
                where: { id_cliente },
            });
            if (!clienteExistente) {
                return res.status(404).json({ error: 'Cliente não encontrado.' });
            }
            if (tipo && !TIPOS_VALIDOS.includes(tipo)) {
                return res.status(400).json({
                    error: 'Tipo inválido. Valores permitidos: PESSOA_FISICA ou PESSOA_JURIDICA.',
                });
            }
            // Verifica duplicidade de e-mail ou documento em outro cliente
            if (email || documento) {
                const duplicado = await prisma_1.prisma.cliente.findFirst({
                    where: {
                        AND: [
                            { id_cliente: { not: id_cliente } },
                            {
                                OR: [
                                    ...(email ? [{ email }] : []),
                                    ...(documento ? [{ documento }] : []),
                                ],
                            },
                        ],
                    },
                });
                if (duplicado) {
                    return res.status(400).json({
                        error: 'E-mail ou documento já estão em uso por outro cliente.',
                    });
                }
            }
            // Trata vinculação ou desvinculação de id_usuario
            let campoUsuario = {};
            if (id_usuario !== undefined) {
                if (id_usuario === null || id_usuario === '') {
                    campoUsuario.id_usuario = null;
                }
                else {
                    const usuarioIdNum = Number(id_usuario);
                    if (isNaN(usuarioIdNum)) {
                        return res.status(400).json({ error: 'id_usuario inválido.' });
                    }
                    const usuario = await prisma_1.prisma.usuario.findUnique({
                        where: { id_usuario: usuarioIdNum },
                        include: { cliente: true },
                    });
                    if (!usuario) {
                        return res.status(404).json({ error: 'Usuário informado não encontrado.' });
                    }
                    if (usuario.cliente && usuario.cliente.id_cliente !== id_cliente) {
                        return res.status(400).json({
                            error: 'Este usuário já está vinculado a outro cliente.',
                        });
                    }
                    campoUsuario.id_usuario = usuarioIdNum;
                }
            }
            const clienteAtualizado = await prisma_1.prisma.cliente.update({
                where: { id_cliente },
                data: {
                    ...(nome !== undefined && { nome }),
                    ...(email !== undefined && { email }),
                    ...(telefone !== undefined && { telefone }),
                    ...(documento !== undefined && { documento }),
                    ...(tipo !== undefined && { tipo }),
                    ...(endereco !== undefined && { endereco }),
                    ...campoUsuario,
                },
                include: {
                    usuario: {
                        select: {
                            id_usuario: true,
                            nome: true,
                            email: true,
                            perfil: true,
                            ativo: true,
                        },
                    },
                },
            });
            return res.json(clienteAtualizado);
        }
        catch (error) {
            console.error('Erro ao atualizar cliente:', error);
            return res.status(500).json({ error: 'Erro interno ao atualizar cliente.' });
        }
    }
    // DELETE /clientes/:id -> Remove um cliente (se não tiver histórico vinculado)
    async deletar(req, res) {
        try {
            const id_cliente = Number(req.params.id);
            if (isNaN(id_cliente)) {
                return res.status(400).json({ error: 'ID de cliente inválido.' });
            }
            const cliente = await prisma_1.prisma.cliente.findUnique({
                where: { id_cliente },
                include: {
                    vendas: true,
                    servicos: true,
                    boletos: true,
                },
            });
            if (!cliente) {
                return res.status(404).json({ error: 'Cliente não encontrado.' });
            }
            if (cliente.vendas.length > 0 ||
                cliente.servicos.length > 0 ||
                cliente.boletos.length > 0) {
                return res.status(400).json({
                    error: 'Não é possível excluir um cliente que possui vendas, serviços ou boletos registrados.',
                });
            }
            await prisma_1.prisma.cliente.delete({
                where: { id_cliente },
            });
            return res.json({ message: 'Cliente removido com sucesso.' });
        }
        catch (error) {
            console.error('Erro ao deletar cliente:', error);
            return res.status(500).json({ error: 'Erro interno ao remover cliente.' });
        }
    }
}
exports.ClienteController = ClienteController;
