"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ProdutoController = void 0;
const prisma_1 = require("../prisma");
class ProdutoController {
    // GET /produtos -> Lista todos os produtos (com filtros opcionais por categoria ou estoque_baixo)
    async listar(req, res) {
        try {
            const { categoria, estoque_baixo } = req.query;
            const produtos = await prisma_1.prisma.produto.findMany({
                where: {
                    ...(categoria ? { categoria: String(categoria) } : {}),
                },
                include: {
                    movimentacoes: {
                        orderBy: {
                            data: 'desc',
                        },
                    },
                },
                orderBy: {
                    nome: 'asc',
                },
            });
            if (estoque_baixo === 'true') {
                const produtosEstoqueBaixo = produtos.filter((produto) => produto.quantidade_estoque <= produto.estoque_minimo);
                return res.json(produtosEstoqueBaixo);
            }
            return res.json(produtos);
        }
        catch (error) {
            console.error('Erro ao buscar produtos:', error);
            return res.status(500).json({ error: 'Erro ao buscar produtos.' });
        }
    }
    // GET /produtos/:id -> Busca um produto específico pelo ID
    async buscarPorId(req, res) {
        try {
            const id_produto = Number(req.params.id);
            if (isNaN(id_produto)) {
                return res.status(400).json({ error: 'ID de produto inválido.' });
            }
            const produto = await prisma_1.prisma.produto.findUnique({
                where: { id_produto },
                include: {
                    movimentacoes: {
                        include: {
                            usuario: {
                                select: {
                                    id_usuario: true,
                                    nome: true,
                                },
                            },
                        },
                        orderBy: {
                            data: 'desc',
                        },
                    },
                    itens_venda: true,
                },
            });
            if (!produto) {
                return res.status(404).json({ error: 'Produto não encontrado.' });
            }
            return res.json(produto);
        }
        catch (error) {
            console.error('Erro ao buscar produto:', error);
            return res.status(500).json({ error: 'Erro interno ao buscar produto.' });
        }
    }
    // POST /produtos -> Cria um novo produto
    async criar(req, res) {
        try {
            const { nome, descricao, categoria, imagem, preco_venda, quantidade_estoque, estoque_minimo, } = req.body;
            if (!nome || !descricao || preco_venda === undefined || preco_venda === null) {
                return res.status(400).json({
                    error: 'Campos obrigatórios: nome, descricao e preco_venda.',
                });
            }
            const precoNumero = Number(preco_venda);
            const estoqueNumero = quantidade_estoque !== undefined ? Number(quantidade_estoque) : 0;
            const estoqueMinimoNumero = estoque_minimo !== undefined ? Number(estoque_minimo) : 0;
            if (isNaN(precoNumero) || precoNumero < 0) {
                return res.status(400).json({ error: 'preco_venda deve ser um valor numérico válido.' });
            }
            if (isNaN(estoqueNumero) || estoqueNumero < 0 || isNaN(estoqueMinimoNumero) || estoqueMinimoNumero < 0) {
                return res.status(400).json({
                    error: 'quantidade_estoque e estoque_minimo devem ser números inteiros não negativos.',
                });
            }
            const novoProduto = await prisma_1.prisma.produto.create({
                data: {
                    nome,
                    descricao,
                    ...(categoria !== undefined && { categoria: categoria || null }),
                    ...(imagem !== undefined && { imagem: imagem || null }),
                    preco_venda: precoNumero,
                    quantidade_estoque: Math.floor(estoqueNumero),
                    estoque_minimo: Math.floor(estoqueMinimoNumero),
                },
            });
            return res.status(201).json(novoProduto);
        }
        catch (error) {
            console.error('Erro ao criar produto:', error);
            return res.status(400).json({ error: 'Erro ao criar produto.' });
        }
    }
    // PUT /produtos/:id -> Atualiza dados do produto
    async atualizar(req, res) {
        try {
            const id_produto = Number(req.params.id);
            const { nome, descricao, categoria, imagem, preco_venda, quantidade_estoque, estoque_minimo, } = req.body;
            if (isNaN(id_produto)) {
                return res.status(400).json({ error: 'ID de produto inválido.' });
            }
            const produtoExistente = await prisma_1.prisma.produto.findUnique({
                where: { id_produto },
            });
            if (!produtoExistente) {
                return res.status(404).json({ error: 'Produto não encontrado.' });
            }
            if (preco_venda !== undefined && (isNaN(Number(preco_venda)) || Number(preco_venda) < 0)) {
                return res.status(400).json({ error: 'preco_venda deve ser um valor numérico válido.' });
            }
            if (quantidade_estoque !== undefined &&
                (isNaN(Number(quantidade_estoque)) || Number(quantidade_estoque) < 0)) {
                return res.status(400).json({ error: 'quantidade_estoque inválido.' });
            }
            if (estoque_minimo !== undefined &&
                (isNaN(Number(estoque_minimo)) || Number(estoque_minimo) < 0)) {
                return res.status(400).json({ error: 'estoque_minimo inválido.' });
            }
            const produtoAtualizado = await prisma_1.prisma.produto.update({
                where: { id_produto },
                data: {
                    ...(nome !== undefined && { nome }),
                    ...(descricao !== undefined && { descricao }),
                    ...(categoria !== undefined && { categoria: categoria || null }),
                    ...(imagem !== undefined && { imagem: imagem || null }),
                    ...(preco_venda !== undefined && { preco_venda: Number(preco_venda) }),
                    ...(quantidade_estoque !== undefined && {
                        quantidade_estoque: Math.floor(Number(quantidade_estoque)),
                    }),
                    ...(estoque_minimo !== undefined && {
                        estoque_minimo: Math.floor(Number(estoque_minimo)),
                    }),
                },
            });
            return res.json(produtoAtualizado);
        }
        catch (error) {
            console.error('Erro ao atualizar produto:', error);
            return res.status(500).json({ error: 'Erro interno ao atualizar produto.' });
        }
    }
    // DELETE /produtos/:id -> Remove um produto (se não houver vendas ou movimentações vinculadas)
    async deletar(req, res) {
        try {
            const id_produto = Number(req.params.id);
            if (isNaN(id_produto)) {
                return res.status(400).json({ error: 'ID de produto inválido.' });
            }
            const produto = await prisma_1.prisma.produto.findUnique({
                where: { id_produto },
                include: {
                    itens_venda: true,
                    movimentacoes: true,
                },
            });
            if (!produto) {
                return res.status(404).json({ error: 'Produto não encontrado.' });
            }
            if (produto.itens_venda.length > 0 || produto.movimentacoes.length > 0) {
                return res.status(400).json({
                    error: 'Não é possível excluir um produto que já possui vendas ou movimentações de estoque.',
                });
            }
            await prisma_1.prisma.produto.delete({
                where: { id_produto },
            });
            return res.json({ message: 'Produto removido com sucesso.' });
        }
        catch (error) {
            console.error('Erro ao deletar produto:', error);
            return res.status(500).json({ error: 'Erro interno ao remover produto.' });
        }
    }
}
exports.ProdutoController = ProdutoController;
