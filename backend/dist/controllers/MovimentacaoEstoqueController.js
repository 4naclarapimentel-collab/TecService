"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.MovimentacaoEstoqueController = void 0;
const prisma_1 = require("../prisma");
const TIPOS_VALIDOS = ['ENTRADA', 'SAIDA'];
class MovimentacaoEstoqueController {
    // GET /movimentacoes-estoque -> Lista movimentações (com filtros opcionais por produto ou tipo)
    async listar(req, res) {
        try {
            const { id_produto, tipo } = req.query;
            const movimentacoes = await prisma_1.prisma.movimentacaoEstoque.findMany({
                where: {
                    ...(id_produto && !isNaN(Number(id_produto))
                        ? { id_produto: Number(id_produto) }
                        : {}),
                    ...(tipo && TIPOS_VALIDOS.includes(tipo)
                        ? { tipo: tipo }
                        : {}),
                },
                include: {
                    produto: {
                        select: {
                            id_produto: true,
                            nome: true,
                            quantidade_estoque: true,
                            estoque_minimo: true,
                        },
                    },
                    usuario: {
                        select: {
                            id_usuario: true,
                            nome: true,
                            perfil: true,
                        },
                    },
                },
                orderBy: {
                    data: 'desc',
                },
            });
            return res.json(movimentacoes);
        }
        catch (error) {
            console.error('Erro ao listar movimentações de estoque:', error);
            return res.status(500).json({ error: 'Erro interno ao buscar movimentações de estoque.' });
        }
    }
    // GET /movimentacoes-estoque/:id -> Busca uma movimentação específica pelo ID
    async buscarPorId(req, res) {
        try {
            const id_movimentacao = Number(req.params.id);
            if (isNaN(id_movimentacao)) {
                return res.status(400).json({ error: 'ID de movimentação inválido.' });
            }
            const movimentacao = await prisma_1.prisma.movimentacaoEstoque.findUnique({
                where: { id_movimentacao },
                include: {
                    produto: true,
                    usuario: {
                        select: {
                            id_usuario: true,
                            nome: true,
                            email: true,
                            perfil: true,
                        },
                    },
                },
            });
            if (!movimentacao) {
                return res.status(404).json({ error: 'Movimentação não encontrada.' });
            }
            return res.json(movimentacao);
        }
        catch (error) {
            console.error('Erro ao buscar movimentação:', error);
            return res.status(500).json({ error: 'Erro interno ao buscar movimentação.' });
        }
    }
    // POST /movimentacoes-estoque -> Registra entrada ou saída e atualiza o estoque do produto
    async criar(req, res) {
        try {
            const { tipo, quantidade, observacao, id_produto, id_usuario } = req.body;
            if (!tipo || quantidade === undefined || !id_produto) {
                return res.status(400).json({
                    error: 'Campos obrigatórios: tipo (ENTRADA ou SAIDA), quantidade e id_produto.',
                });
            }
            if (!TIPOS_VALIDOS.includes(tipo)) {
                return res.status(400).json({
                    error: 'Tipo inválido. Valores permitidos: ENTRADA ou SAIDA.',
                });
            }
            const qtdNumero = Math.floor(Number(quantidade));
            const produtoIdNumero = Number(id_produto);
            if (isNaN(qtdNumero) || qtdNumero <= 0) {
                return res.status(400).json({ error: 'A quantidade deve ser um número inteiro maior que zero.' });
            }
            if (isNaN(produtoIdNumero)) {
                return res.status(400).json({ error: 'id_produto inválido.' });
            }
            const produto = await prisma_1.prisma.produto.findUnique({
                where: { id_produto: produtoIdNumero },
            });
            if (!produto) {
                return res.status(404).json({ error: 'Produto não encontrado.' });
            }
            if (tipo === 'SAIDA' && produto.quantidade_estoque < qtdNumero) {
                return res.status(400).json({
                    error: `Estoque insuficiente para saída. Estoque atual de "${produto.nome}": ${produto.quantidade_estoque}.`,
                });
            }
            // Usa o usuário autenticado (req.user) ou o id_usuario informado no corpo
            const usuarioFinal = req.user?.id ?? (id_usuario ? Number(id_usuario) : undefined);
            if (usuarioFinal !== undefined) {
                if (isNaN(usuarioFinal)) {
                    return res.status(400).json({ error: 'id_usuario inválido.' });
                }
                const usuarioExiste = await prisma_1.prisma.usuario.findUnique({
                    where: { id_usuario: usuarioFinal },
                });
                if (!usuarioExiste) {
                    return res.status(404).json({ error: 'Usuário responsável não encontrado.' });
                }
            }
            const novoEstoque = tipo === 'ENTRADA'
                ? produto.quantidade_estoque + qtdNumero
                : produto.quantidade_estoque - qtdNumero;
            // Executa criação da movimentação e atualização do saldo do produto juntas
            const [movimentacaoCriada] = await prisma_1.prisma.$transaction([
                prisma_1.prisma.movimentacaoEstoque.create({
                    data: {
                        tipo,
                        quantidade: qtdNumero,
                        ...(observacao !== undefined && { observacao: observacao || null }),
                        id_produto: produtoIdNumero,
                        ...(usuarioFinal !== undefined && { id_usuario: usuarioFinal }),
                    },
                    include: {
                        produto: {
                            select: {
                                id_produto: true,
                                nome: true,
                                quantidade_estoque: true,
                                estoque_minimo: true,
                            },
                        },
                        usuario: {
                            select: {
                                id_usuario: true,
                                nome: true,
                                perfil: true,
                            },
                        },
                    },
                }),
                prisma_1.prisma.produto.update({
                    where: { id_produto: produtoIdNumero },
                    data: { quantidade_estoque: novoEstoque },
                }),
            ]);
            return res.status(201).json({
                ...movimentacaoCriada,
                estoque_atualizado: novoEstoque,
            });
        }
        catch (error) {
            console.error('Erro ao registrar movimentação de estoque:', error);
            return res.status(500).json({ error: 'Erro interno ao registrar movimentação de estoque.' });
        }
    }
    // DELETE /movimentacoes-estoque/:id -> Remove uma movimentação e estorna o saldo no estoque
    async deletar(req, res) {
        try {
            const id_movimentacao = Number(req.params.id);
            if (isNaN(id_movimentacao)) {
                return res.status(400).json({ error: 'ID de movimentação inválido.' });
            }
            const movimentacao = await prisma_1.prisma.movimentacaoEstoque.findUnique({
                where: { id_movimentacao },
                include: { produto: true },
            });
            if (!movimentacao) {
                return res.status(404).json({ error: 'Movimentação não encontrada.' });
            }
            // Calcula o saldo estornado
            const estoqueEstornado = movimentacao.tipo === 'ENTRADA'
                ? movimentacao.produto.quantidade_estoque - movimentacao.quantidade
                : movimentacao.produto.quantidade_estoque + movimentacao.quantidade;
            if (estoqueEstornado < 0) {
                return res.status(400).json({
                    error: 'Não é possível excluir esta entrada pois parte dos itens já saiu do estoque.',
                });
            }
            await prisma_1.prisma.$transaction([
                prisma_1.prisma.movimentacaoEstoque.delete({
                    where: { id_movimentacao },
                }),
                prisma_1.prisma.produto.update({
                    where: { id_produto: movimentacao.id_produto },
                    data: { quantidade_estoque: estoqueEstornado },
                }),
            ]);
            return res.json({
                message: 'Movimentação removida e estoque estornado com sucesso.',
                estoque_atualizado: estoqueEstornado,
            });
        }
        catch (error) {
            console.error('Erro ao deletar movimentação de estoque:', error);
            return res.status(500).json({ error: 'Erro interno ao remover movimentação.' });
        }
    }
}
exports.MovimentacaoEstoqueController = MovimentacaoEstoqueController;
