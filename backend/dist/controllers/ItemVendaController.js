"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ItemVendaController = void 0;
const prisma_1 = require("../prisma");
// Função auxiliar para recalcular e atualizar o valor_total da venda com base nos itens atuais
async function recalcularTotalVenda(tx, id_venda) {
    const itens = await tx.itemVenda.findMany({
        where: { id_venda },
    });
    const novoTotal = itens.reduce((acc, item) => acc + item.quantidade * Number(item.valor_unitario), 0);
    await tx.venda.update({
        where: { id_venda },
        data: { valor_total: Number(novoTotal.toFixed(2)) },
    });
    return Number(novoTotal.toFixed(2));
}
class ItemVendaController {
    // GET /itens-venda -> Lista itens (com filtro opcional por id_venda)
    async listar(req, res) {
        try {
            const { id_venda } = req.query;
            const itens = await prisma_1.prisma.itemVenda.findMany({
                where: {
                    ...(id_venda && !isNaN(Number(id_venda))
                        ? { id_venda: Number(id_venda) }
                        : {}),
                },
                include: {
                    produto: true,
                    venda: {
                        select: {
                            id_venda: true,
                            data_venda: true,
                            valor_total: true,
                            id_cliente: true,
                        },
                    },
                },
                orderBy: {
                    id_item_venda: 'asc',
                },
            });
            return res.json(itens);
        }
        catch (error) {
            console.error('Erro ao listar itens da venda:', error);
            return res.status(500).json({ error: 'Erro interno ao listar itens da venda.' });
        }
    }
    // GET /itens-venda/:id -> Busca um item de venda específico pelo ID
    async buscarPorId(req, res) {
        try {
            const id_item_venda = Number(req.params.id);
            if (isNaN(id_item_venda)) {
                return res.status(400).json({ error: 'ID do item de venda inválido.' });
            }
            const item = await prisma_1.prisma.itemVenda.findUnique({
                where: { id_item_venda },
                include: {
                    produto: true,
                    venda: true,
                },
            });
            if (!item) {
                return res.status(404).json({ error: 'Item de venda não encontrado.' });
            }
            return res.json(item);
        }
        catch (error) {
            console.error('Erro ao buscar item de venda:', error);
            return res.status(500).json({ error: 'Erro interno ao buscar item de venda.' });
        }
    }
    // POST /itens-venda -> Adiciona um produto a uma venda existente (ou soma se já existir na venda)
    async adicionar(req, res) {
        try {
            const { id_venda, id_produto, quantidade, valor_unitario } = req.body;
            if (!id_venda || !id_produto || quantidade === undefined) {
                return res.status(400).json({
                    error: 'Campos obrigatórios: id_venda, id_produto e quantidade.',
                });
            }
            const vendaIdNum = Number(id_venda);
            const produtoIdNum = Number(id_produto);
            const qtdNum = Math.floor(Number(quantidade));
            if (isNaN(vendaIdNum) || isNaN(produtoIdNum) || isNaN(qtdNum) || qtdNum <= 0) {
                return res.status(400).json({
                    error: 'id_venda, id_produto e quantidade (> 0) devem ser números válidos.',
                });
            }
            const [venda, produto] = await Promise.all([
                prisma_1.prisma.venda.findUnique({
                    where: { id_venda: vendaIdNum },
                    include: { pagamentos: true },
                }),
                prisma_1.prisma.produto.findUnique({
                    where: { id_produto: produtoIdNum },
                }),
            ]);
            if (!venda) {
                return res.status(404).json({ error: 'Venda não encontrada.' });
            }
            if (venda.pagamentos.some((p) => p.status === 'CONFIRMADO')) {
                return res.status(400).json({
                    error: 'Não é possível adicionar itens a uma venda que já possui pagamento confirmado.',
                });
            }
            if (!produto) {
                return res.status(404).json({ error: 'Produto não encontrado.' });
            }
            if (produto.quantidade_estoque < qtdNum) {
                return res.status(400).json({
                    error: `Estoque insuficiente para "${produto.nome}". Disponível: ${produto.quantidade_estoque}.`,
                });
            }
            const valorUnitarioFinal = valor_unitario !== undefined ? Number(valor_unitario) : Number(produto.preco_venda);
            if (isNaN(valorUnitarioFinal) || valorUnitarioFinal < 0) {
                return res.status(400).json({ error: 'valor_unitario inválido.' });
            }
            const resultado = await prisma_1.prisma.$transaction(async (tx) => {
                // Verifica se o produto já existe nessa venda (respeitando @@unique([id_venda, id_produto]))
                const itemExistente = await tx.itemVenda.findUnique({
                    where: {
                        id_venda_id_produto: {
                            id_venda: vendaIdNum,
                            id_produto: produtoIdNum,
                        },
                    },
                });
                let itemSalvo;
                if (itemExistente) {
                    itemSalvo = await tx.itemVenda.update({
                        where: { id_item_venda: itemExistente.id_item_venda },
                        data: {
                            quantidade: itemExistente.quantidade + qtdNum,
                            valor_unitario: valorUnitarioFinal,
                        },
                        include: { produto: true },
                    });
                }
                else {
                    itemSalvo = await tx.itemVenda.create({
                        data: {
                            id_venda: vendaIdNum,
                            id_produto: produtoIdNum,
                            quantidade: qtdNum,
                            valor_unitario: valorUnitarioFinal,
                        },
                        include: { produto: true },
                    });
                }
                // Baixa no estoque e registra movimentação
                await tx.produto.update({
                    where: { id_produto: produtoIdNum },
                    data: {
                        quantidade_estoque: { decrement: qtdNum },
                    },
                });
                await tx.movimentacaoEstoque.create({
                    data: {
                        id_produto: produtoIdNum,
                        quantidade: qtdNum,
                        tipo: 'SAIDA',
                        observacao: `Adição de item na Venda #${vendaIdNum}`,
                        ...(req.user?.id !== undefined && { id_usuario: req.user.id }),
                    },
                });
                const valor_total_venda = await recalcularTotalVenda(tx, vendaIdNum);
                return { item: itemSalvo, valor_total_venda };
            });
            return res.status(201).json(resultado);
        }
        catch (error) {
            console.error('Erro ao adicionar item à venda:', error);
            return res.status(500).json({ error: 'Erro interno ao adicionar item à venda.' });
        }
    }
    // PUT /itens-venda/:id -> Atualiza quantidade ou valor unitário de um item da venda
    async atualizar(req, res) {
        try {
            const id_item_venda = Number(req.params.id);
            const { quantidade, valor_unitario } = req.body;
            if (isNaN(id_item_venda)) {
                return res.status(400).json({ error: 'ID do item de venda inválido.' });
            }
            const itemAtual = await prisma_1.prisma.itemVenda.findUnique({
                where: { id_item_venda },
                include: {
                    produto: true,
                    venda: { include: { pagamentos: true } },
                },
            });
            if (!itemAtual) {
                return res.status(404).json({ error: 'Item de venda não encontrado.' });
            }
            if (itemAtual.venda.pagamentos.some((p) => p.status === 'CONFIRMADO')) {
                return res.status(400).json({
                    error: 'Não é possível alterar itens de uma venda que já possui pagamento confirmado.',
                });
            }
            const novaQtd = quantidade !== undefined ? Math.floor(Number(quantidade)) : itemAtual.quantidade;
            const novoValorUnitario = valor_unitario !== undefined ? Number(valor_unitario) : Number(itemAtual.valor_unitario);
            if (isNaN(novaQtd) || novaQtd <= 0) {
                return res.status(400).json({ error: 'quantidade deve ser maior que zero.' });
            }
            if (isNaN(novoValorUnitario) || novoValorUnitario < 0) {
                return res.status(400).json({ error: 'valor_unitario inválido.' });
            }
            const diferencaQtd = novaQtd - itemAtual.quantidade;
            if (diferencaQtd > 0 && itemAtual.produto.quantidade_estoque < diferencaQtd) {
                return res.status(400).json({
                    error: `Estoque insuficiente para aumentar a quantidade de "${itemAtual.produto.nome}". Disponível: ${itemAtual.produto.quantidade_estoque}.`,
                });
            }
            const resultado = await prisma_1.prisma.$transaction(async (tx) => {
                const itemAtualizado = await tx.itemVenda.update({
                    where: { id_item_venda },
                    data: {
                        quantidade: novaQtd,
                        valor_unitario: novoValorUnitario,
                    },
                    include: { produto: true },
                });
                // Ajusta estoque se a quantidade mudou
                if (diferencaQtd !== 0) {
                    await tx.produto.update({
                        where: { id_produto: itemAtual.id_produto },
                        data: {
                            quantidade_estoque: diferencaQtd > 0
                                ? { decrement: diferencaQtd }
                                : { increment: Math.abs(diferencaQtd) },
                        },
                    });
                    await tx.movimentacaoEstoque.create({
                        data: {
                            id_produto: itemAtual.id_produto,
                            quantidade: Math.abs(diferencaQtd),
                            tipo: diferencaQtd > 0 ? 'SAIDA' : 'ENTRADA',
                            observacao: `Ajuste de item na Venda #${itemAtual.id_venda}`,
                            ...(req.user?.id !== undefined && { id_usuario: req.user.id }),
                        },
                    });
                }
                const valor_total_venda = await recalcularTotalVenda(tx, itemAtual.id_venda);
                return { item: itemAtualizado, valor_total_venda };
            });
            return res.json(resultado);
        }
        catch (error) {
            console.error('Erro ao atualizar item da venda:', error);
            return res.status(500).json({ error: 'Erro interno ao atualizar item da venda.' });
        }
    }
    // DELETE /itens-venda/:id -> Remove um item da venda, devolve ao estoque e recalcula o total
    async remover(req, res) {
        try {
            const id_item_venda = Number(req.params.id);
            if (isNaN(id_item_venda)) {
                return res.status(400).json({ error: 'ID do item de venda inválido.' });
            }
            const item = await prisma_1.prisma.itemVenda.findUnique({
                where: { id_item_venda },
                include: {
                    venda: { include: { pagamentos: true } },
                },
            });
            if (!item) {
                return res.status(404).json({ error: 'Item de venda não encontrado.' });
            }
            if (item.venda.pagamentos.some((p) => p.status === 'CONFIRMADO')) {
                return res.status(400).json({
                    error: 'Não é possível remover itens de uma venda que já possui pagamento confirmado.',
                });
            }
            const valor_total_venda = await prisma_1.prisma.$transaction(async (tx) => {
                await tx.itemVenda.delete({
                    where: { id_item_venda },
                });
                await tx.produto.update({
                    where: { id_produto: item.id_produto },
                    data: {
                        quantidade_estoque: { increment: item.quantidade },
                    },
                });
                await tx.movimentacaoEstoque.create({
                    data: {
                        id_produto: item.id_produto,
                        quantidade: item.quantidade,
                        tipo: 'ENTRADA',
                        observacao: `Remoção de item da Venda #${item.id_venda}`,
                        ...(req.user?.id !== undefined && { id_usuario: req.user.id }),
                    },
                });
                return recalcularTotalVenda(tx, item.id_venda);
            });
            return res.json({
                message: 'Item removido da venda e estoque atualizado com sucesso.',
                valor_total_venda,
            });
        }
        catch (error) {
            console.error('Erro ao remover item da venda:', error);
            return res.status(500).json({ error: 'Erro interno ao remover item da venda.' });
        }
    }
}
exports.ItemVendaController = ItemVendaController;
