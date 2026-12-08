"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.VendaController = void 0;
const prisma_1 = require("../prisma");
const INCLUDE_VENDA_COMPLETA = {
    cliente: true,
    funcionario: {
        select: {
            id_usuario: true,
            nome: true,
            email: true,
            perfil: true,
        },
    },
    itens: {
        include: {
            produto: true,
        },
    },
    pagamentos: true,
};
class VendaController {
    // GET /vendas -> Lista todas as vendas (com filtros opcionais por cliente ou funcionário)
    async listar(req, res) {
        try {
            const { id_cliente, id_funcionario } = req.query;
            const vendas = await prisma_1.prisma.venda.findMany({
                where: {
                    ...(id_cliente && !isNaN(Number(id_cliente))
                        ? { id_cliente: Number(id_cliente) }
                        : {}),
                    ...(id_funcionario && !isNaN(Number(id_funcionario))
                        ? { id_funcionario: Number(id_funcionario) }
                        : {}),
                },
                include: INCLUDE_VENDA_COMPLETA,
                orderBy: {
                    id_venda: 'desc',
                },
            });
            return res.json(vendas);
        }
        catch (error) {
            console.error('Erro ao buscar vendas:', error);
            return res.status(500).json({ error: 'Erro ao buscar vendas.' });
        }
    }
    // GET /vendas/:id -> Busca uma venda específica pelo ID
    async buscarPorId(req, res) {
        try {
            const id_venda = Number(req.params.id);
            if (isNaN(id_venda)) {
                return res.status(400).json({ error: 'ID de venda inválido.' });
            }
            const venda = await prisma_1.prisma.venda.findUnique({
                where: { id_venda },
                include: INCLUDE_VENDA_COMPLETA,
            });
            if (!venda) {
                return res.status(404).json({ error: 'Venda não encontrada.' });
            }
            return res.json(venda);
        }
        catch (error) {
            console.error('Erro ao buscar venda:', error);
            return res.status(500).json({ error: 'Erro interno ao buscar venda.' });
        }
    }
    // POST /vendas -> Registra uma venda com itens, valida saldo e atualiza o estoque
    async criar(req, res) {
        try {
            const { id_cliente, id_funcionario, id_usuario, valor_total, total, data_venda, itens } = req.body;
            if (!id_cliente || !Array.isArray(itens) || itens.length === 0) {
                return res.status(400).json({
                    error: 'Campos obrigatórios: id_cliente e uma lista não vazia de itens.',
                });
            }
            const clienteIdNumero = Number(id_cliente);
            if (isNaN(clienteIdNumero)) {
                return res.status(400).json({ error: 'id_cliente inválido.' });
            }
            // Verifica se o cliente existe
            const cliente = await prisma_1.prisma.cliente.findUnique({
                where: { id_cliente: clienteIdNumero },
            });
            if (!cliente) {
                return res.status(404).json({ error: 'Cliente não encontrado.' });
            }
            // Determina o funcionário responsável (aceita id_funcionario, id_usuario ou req.user)
            const funcionarioRaw = id_funcionario ?? id_usuario ?? req.user?.id;
            let funcionarioIdNumero = undefined;
            if (funcionarioRaw !== undefined && funcionarioRaw !== null && funcionarioRaw !== '') {
                funcionarioIdNumero = Number(funcionarioRaw);
                if (isNaN(funcionarioIdNumero)) {
                    return res.status(400).json({ error: 'id_funcionario inválido.' });
                }
                const funcionario = await prisma_1.prisma.usuario.findUnique({
                    where: { id_usuario: funcionarioIdNumero },
                });
                if (!funcionario || !funcionario.ativo) {
                    return res.status(404).json({
                        error: 'Funcionário responsável não encontrado ou inativo.',
                    });
                }
                if (funcionario.perfil === 'CLIENTE') {
                    return res.status(400).json({
                        error: 'Um usuário com perfil CLIENTE não pode ser registrado como vendedor.',
                    });
                }
            }
            // Agrupa itens caso o mesmo produto tenha sido enviado mais de uma vez (@@unique([id_venda, id_produto]))
            const itensAgrupados = new Map();
            for (const item of itens) {
                const prodId = Number(item.id_produto);
                const qtd = Math.floor(Number(item.quantidade));
                const valorInformado = item.valor_unitario !== undefined
                    ? Number(item.valor_unitario)
                    : item.preco_unitario !== undefined
                        ? Number(item.preco_unitario)
                        : undefined;
                if (isNaN(prodId) || isNaN(qtd) || qtd <= 0) {
                    return res.status(400).json({
                        error: 'Cada item deve possuir id_produto válido e quantidade maior que zero.',
                    });
                }
                if (valorInformado !== undefined && (isNaN(valorInformado) || valorInformado < 0)) {
                    return res.status(400).json({ error: 'valor_unitario inválido em um dos itens.' });
                }
                const existente = itensAgrupados.get(prodId);
                if (existente) {
                    existente.quantidade += qtd;
                    if (valorInformado !== undefined) {
                        existente.valor_unitario = valorInformado;
                    }
                }
                else {
                    itensAgrupados.set(prodId, {
                        id_produto: prodId,
                        quantidade: qtd,
                        valor_unitario: valorInformado,
                    });
                }
            }
            // Valida produtos, estoque disponível e prepara os valores finais
            const itensPreparados = [];
            let somaCalculada = 0;
            for (const item of itensAgrupados.values()) {
                const produto = await prisma_1.prisma.produto.findUnique({
                    where: { id_produto: item.id_produto },
                });
                if (!produto) {
                    return res.status(404).json({
                        error: `Produto ID ${item.id_produto} não encontrado.`,
                    });
                }
                if (produto.quantidade_estoque < item.quantidade) {
                    return res.status(400).json({
                        error: `Estoque insuficiente para "${produto.nome}". Disponível: ${produto.quantidade_estoque}, solicitado: ${item.quantidade}.`,
                    });
                }
                const valorUnitarioFinal = item.valor_unitario !== undefined ? item.valor_unitario : Number(produto.preco_venda);
                somaCalculada += valorUnitarioFinal * item.quantidade;
                itensPreparados.push({
                    id_produto: item.id_produto,
                    quantidade: item.quantidade,
                    valor_unitario: valorUnitarioFinal,
                });
            }
            // Usa valor_total (ou total) se informado, senão usa a soma calculada dos itens
            const totalInformado = valor_total ?? total;
            const valorTotalFinal = totalInformado !== undefined && !isNaN(Number(totalInformado))
                ? Number(totalInformado)
                : Number(somaCalculada.toFixed(2));
            const dataVendaFinal = data_venda ? new Date(data_venda) : undefined;
            if (dataVendaFinal && isNaN(dataVendaFinal.getTime())) {
                return res.status(400).json({ error: 'data_venda inválida.' });
            }
            const vendaCriada = await prisma_1.prisma.$transaction(async (tx) => {
                // 1. Cria a venda vinculando cliente, funcionário e itens
                const venda = await tx.venda.create({
                    data: {
                        ...(dataVendaFinal && { data_venda: dataVendaFinal }),
                        valor_total: valorTotalFinal,
                        id_cliente: clienteIdNumero,
                        ...(funcionarioIdNumero !== undefined && { id_funcionario: funcionarioIdNumero }),
                        itens: {
                            create: itensPreparados,
                        },
                    },
                    include: INCLUDE_VENDA_COMPLETA,
                });
                // 2. Atualiza o estoque e registra movimentações de saída
                for (const item of itensPreparados) {
                    await tx.produto.update({
                        where: { id_produto: item.id_produto },
                        data: {
                            quantidade_estoque: {
                                decrement: item.quantidade,
                            },
                        },
                    });
                    await tx.movimentacaoEstoque.create({
                        data: {
                            id_produto: item.id_produto,
                            quantidade: item.quantidade,
                            tipo: 'SAIDA',
                            observacao: `Venda #${venda.id_venda}`,
                            ...(funcionarioIdNumero !== undefined && { id_usuario: funcionarioIdNumero }),
                        },
                    });
                }
                return venda;
            });
            return res.status(201).json(vendaCriada);
        }
        catch (error) {
            console.error('Erro ao registrar venda:', error);
            return res.status(500).json({
                error: 'Erro ao registrar a venda. Verifique os dados enviados.',
            });
        }
    }
    // DELETE /vendas/:id -> Exclui uma venda e devolve os itens ao estoque (se não houver pagamento confirmado)
    async deletar(req, res) {
        try {
            const id_venda = Number(req.params.id);
            if (isNaN(id_venda)) {
                return res.status(400).json({ error: 'ID de venda inválido.' });
            }
            const venda = await prisma_1.prisma.venda.findUnique({
                where: { id_venda },
                include: {
                    itens: true,
                    pagamentos: true,
                },
            });
            if (!venda) {
                return res.status(404).json({ error: 'Venda não encontrada.' });
            }
            const possuiPagamentoConfirmado = venda.pagamentos.some((pag) => pag.status === 'CONFIRMADO');
            if (possuiPagamentoConfirmado) {
                return res.status(400).json({
                    error: 'Não é possível excluir uma venda que já possui pagamento confirmado.',
                });
            }
            if (venda.pagamentos.length > 0) {
                return res.status(400).json({
                    error: 'Remova os pagamentos pendentes/cancelados vinculados antes de excluir a venda.',
                });
            }
            await prisma_1.prisma.$transaction(async (tx) => {
                // Devolve cada item ao estoque e registra movimentação de entrada por estorno
                for (const item of venda.itens) {
                    await tx.produto.update({
                        where: { id_produto: item.id_produto },
                        data: {
                            quantidade_estoque: {
                                increment: item.quantidade,
                            },
                        },
                    });
                    await tx.movimentacaoEstoque.create({
                        data: {
                            id_produto: item.id_produto,
                            quantidade: item.quantidade,
                            tipo: 'ENTRADA',
                            observacao: `Estorno da Venda #${venda.id_venda}`,
                            ...(req.user?.id !== undefined && { id_usuario: req.user.id }),
                        },
                    });
                }
                await tx.itemVenda.deleteMany({ where: { id_venda } });
                await tx.venda.delete({ where: { id_venda } });
            });
            return res.json({ message: 'Venda excluída e estoque estornado com sucesso.' });
        }
        catch (error) {
            console.error('Erro ao deletar venda:', error);
            return res.status(500).json({ error: 'Erro interno ao remover venda.' });
        }
    }
}
exports.VendaController = VendaController;
