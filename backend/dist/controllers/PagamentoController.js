"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PagamentoController = void 0;
const prisma_1 = require("../prisma");
const FORMAS_VALIDAS = [
    'DINHEIRO',
    'PIX',
    'CARTAO_CREDITO',
    'CARTAO_DEBITO',
    'BOLETO',
];
const STATUS_VALIDOS = [
    'PENDENTE',
    'CONFIRMADO',
    'CANCELADO',
];
const INCLUDE_PAGAMENTO_COMPLETO = {
    venda: {
        include: {
            cliente: {
                select: {
                    id_cliente: true,
                    nome: true,
                    documento: true,
                    email: true,
                },
            },
        },
    },
    servico: {
        include: {
            cliente: {
                select: {
                    id_cliente: true,
                    nome: true,
                    documento: true,
                    email: true,
                },
            },
        },
    },
    boleto: true,
};
class PagamentoController {
    // GET /pagamentos -> Lista pagamentos (com filtros opcionais por status, forma, venda ou serviço)
    async listar(req, res) {
        try {
            const { status, forma, forma_pagamento, id_venda, id_servico } = req.query;
            const formaFiltro = (forma ?? forma_pagamento);
            const pagamentos = await prisma_1.prisma.pagamento.findMany({
                where: {
                    ...(status && STATUS_VALIDOS.includes(status)
                        ? { status: status }
                        : {}),
                    ...(formaFiltro && FORMAS_VALIDAS.includes(formaFiltro)
                        ? { forma: formaFiltro }
                        : {}),
                    ...(id_venda && !isNaN(Number(id_venda))
                        ? { id_venda: Number(id_venda) }
                        : {}),
                    ...(id_servico && !isNaN(Number(id_servico))
                        ? { id_servico: Number(id_servico) }
                        : {}),
                },
                include: INCLUDE_PAGAMENTO_COMPLETO,
                orderBy: {
                    id_pagamento: 'desc',
                },
            });
            return res.json(pagamentos);
        }
        catch (error) {
            console.error('Erro ao listar pagamentos:', error);
            return res.status(500).json({ error: 'Erro interno ao buscar pagamentos.' });
        }
    }
    // GET /pagamentos/:id -> Busca um pagamento específico pelo ID
    async buscarPorId(req, res) {
        try {
            const id_pagamento = Number(req.params.id);
            if (isNaN(id_pagamento)) {
                return res.status(400).json({ error: 'ID de pagamento inválido.' });
            }
            const pagamento = await prisma_1.prisma.pagamento.findUnique({
                where: { id_pagamento },
                include: INCLUDE_PAGAMENTO_COMPLETO,
            });
            if (!pagamento) {
                return res.status(404).json({ error: 'Pagamento não encontrado.' });
            }
            return res.json(pagamento);
        }
        catch (error) {
            console.error('Erro ao buscar pagamento:', error);
            return res.status(500).json({ error: 'Erro interno ao buscar pagamento.' });
        }
    }
    // POST /pagamentos -> Registra um pagamento para uma Venda ou Serviço
    async criar(req, res) {
        try {
            const { forma, forma_pagamento, valor, status, data_pagamento, observacao, id_venda, id_servico, vencimento, data_vencimento, linha_digitavel, codigo_barras, } = req.body;
            const formaFinal = forma ?? forma_pagamento;
            if (!formaFinal || valor === undefined) {
                return res.status(400).json({
                    error: 'Campos obrigatórios: forma (ou forma_pagamento) e valor.',
                });
            }
            if (!FORMAS_VALIDAS.includes(formaFinal)) {
                return res.status(400).json({
                    error: 'forma inválida. Valores permitidos: DINHEIRO, PIX, CARTAO_CREDITO, CARTAO_DEBITO ou BOLETO.',
                });
            }
            const valorNumero = Number(valor);
            if (isNaN(valorNumero) || valorNumero <= 0) {
                return res.status(400).json({ error: 'valor deve ser maior que zero.' });
            }
            // Garante que foi informado exatamente um vínculo: id_venda OU id_servico
            const temVenda = id_venda !== undefined && id_venda !== null && id_venda !== '';
            const temServico = id_servico !== undefined && id_servico !== null && id_servico !== '';
            if ((temVenda && temServico) || (!temVenda && !temServico)) {
                return res.status(400).json({
                    error: 'Informe exatamente um vínculo: id_venda OU id_servico.',
                });
            }
            const statusFinal = status || (formaFinal === 'BOLETO' ? 'PENDENTE' : 'CONFIRMADO');
            if (!STATUS_VALIDOS.includes(statusFinal)) {
                return res.status(400).json({
                    error: 'status inválido. Valores permitidos: PENDENTE, CONFIRMADO ou CANCELADO.',
                });
            }
            let idClienteDestino;
            let valorTotalReferencia;
            let pagamentosAnteriores = [];
            if (temVenda) {
                const vendaIdNum = Number(id_venda);
                if (isNaN(vendaIdNum)) {
                    return res.status(400).json({ error: 'id_venda inválido.' });
                }
                const venda = await prisma_1.prisma.venda.findUnique({
                    where: { id_venda: vendaIdNum },
                    include: { pagamentos: true },
                });
                if (!venda) {
                    return res.status(404).json({ error: 'Venda não encontrada.' });
                }
                idClienteDestino = venda.id_cliente;
                valorTotalReferencia = Number(venda.valor_total);
                pagamentosAnteriores = venda.pagamentos;
            }
            else {
                const servicoIdNum = Number(id_servico);
                if (isNaN(servicoIdNum)) {
                    return res.status(400).json({ error: 'id_servico inválido.' });
                }
                const servico = await prisma_1.prisma.servico.findUnique({
                    where: { id_servico: servicoIdNum },
                    include: { pagamentos: true },
                });
                if (!servico) {
                    return res.status(404).json({ error: 'Serviço não encontrado.' });
                }
                idClienteDestino = servico.id_cliente;
                valorTotalReferencia = Number(servico.valor);
                pagamentosAnteriores = servico.pagamentos;
            }
            // Verifica se o novo pagamento não ultrapassa o valor restante
            const totalJaLancado = pagamentosAnteriores
                .filter((p) => p.status !== 'CANCELADO')
                .reduce((acc, p) => acc + Number(p.valor), 0);
            const saldoRestante = Number((valorTotalReferencia - totalJaLancado).toFixed(2));
            if (valorNumero > saldoRestante + 0.01) {
                return res.status(400).json({
                    error: `O valor informado (R$ ${valorNumero.toFixed(2)}) excede o saldo restante de R$ ${saldoRestante.toFixed(2)}.`,
                });
            }
            // Valida data_pagamento caso enviada
            let dataPagamentoDate = undefined;
            if (data_pagamento) {
                dataPagamentoDate = new Date(data_pagamento);
                if (isNaN(dataPagamentoDate.getTime())) {
                    return res.status(400).json({ error: 'data_pagamento inválida.' });
                }
            }
            else if (statusFinal === 'CONFIRMADO') {
                dataPagamentoDate = new Date();
            }
            // Valida dados opcionais de boleto caso vencimento seja enviado junto
            const vencimentoRaw = vencimento ?? data_vencimento;
            let vencimentoDate = undefined;
            if (formaFinal === 'BOLETO' && vencimentoRaw) {
                vencimentoDate = new Date(vencimentoRaw);
                if (isNaN(vencimentoDate.getTime())) {
                    return res.status(400).json({ error: 'vencimento inválido.' });
                }
                if (codigo_barras) {
                    const boletoDuplicado = await prisma_1.prisma.boleto.findFirst({
                        where: { codigo_barras: String(codigo_barras) },
                    });
                    if (boletoDuplicado) {
                        return res.status(400).json({
                            error: 'Já existe um boleto cadastrado com este código de barras.',
                        });
                    }
                }
            }
            const pagamentoCriado = await prisma_1.prisma.pagamento.create({
                data: {
                    forma: formaFinal,
                    valor: valorNumero,
                    status: statusFinal,
                    ...(observacao !== undefined && { observacao: observacao || null }),
                    ...(dataPagamentoDate && { data_pagamento: dataPagamentoDate }),
                    ...(temVenda && { id_venda: Number(id_venda) }),
                    ...(temServico && { id_servico: Number(id_servico) }),
                    ...(vencimentoDate && {
                        boleto: {
                            create: {
                                vencimento: vencimentoDate,
                                ...(linha_digitavel !== undefined && {
                                    linha_digitavel: linha_digitavel || null,
                                }),
                                ...(codigo_barras !== undefined && {
                                    codigo_barras: codigo_barras || null,
                                }),
                                id_cliente: idClienteDestino,
                            },
                        },
                    }),
                },
                include: INCLUDE_PAGAMENTO_COMPLETO,
            });
            return res.status(201).json(pagamentoCriado);
        }
        catch (error) {
            console.error('Erro ao registrar pagamento:', error);
            return res.status(500).json({ error: 'Erro interno ao registrar pagamento.' });
        }
    }
    // PATCH /pagamentos/:id/status -> Atualiza o status do pagamento
    async atualizarStatus(req, res) {
        try {
            const id_pagamento = Number(req.params.id);
            const { status, data_pagamento, observacao } = req.body;
            if (isNaN(id_pagamento)) {
                return res.status(400).json({ error: 'ID de pagamento inválido.' });
            }
            if (!status || !STATUS_VALIDOS.includes(status)) {
                return res.status(400).json({
                    error: 'status inválido. Valores permitidos: PENDENTE, CONFIRMADO ou CANCELADO.',
                });
            }
            const pagamentoExistente = await prisma_1.prisma.pagamento.findUnique({
                where: { id_pagamento },
            });
            if (!pagamentoExistente) {
                return res.status(404).json({ error: 'Pagamento não encontrado.' });
            }
            const novaDataPagamento = status === 'CONFIRMADO'
                ? data_pagamento
                    ? new Date(data_pagamento)
                    : pagamentoExistente.data_pagamento || new Date()
                : pagamentoExistente.data_pagamento;
            const pagamentoAtualizado = await prisma_1.prisma.pagamento.update({
                where: { id_pagamento },
                data: {
                    status,
                    data_pagamento: novaDataPagamento,
                    ...(observacao !== undefined && { observacao: observacao || null }),
                },
                include: INCLUDE_PAGAMENTO_COMPLETO,
            });
            return res.json(pagamentoAtualizado);
        }
        catch (error) {
            console.error('Erro ao atualizar status do pagamento:', error);
            return res.status(500).json({ error: 'Erro interno ao atualizar status do pagamento.' });
        }
    }
    // DELETE /pagamentos/:id -> Remove um pagamento (se não estiver confirmado e sem boleto vinculado)
    async deletar(req, res) {
        try {
            const id_pagamento = Number(req.params.id);
            if (isNaN(id_pagamento)) {
                return res.status(400).json({ error: 'ID de pagamento inválido.' });
            }
            const pagamento = await prisma_1.prisma.pagamento.findUnique({
                where: { id_pagamento },
                include: { boleto: true },
            });
            if (!pagamento) {
                return res.status(404).json({ error: 'Pagamento não encontrado.' });
            }
            if (pagamento.status === 'CONFIRMADO') {
                return res.status(400).json({
                    error: 'Não é possível excluir um pagamento já confirmado. Altere o status para CANCELADO.',
                });
            }
            if (pagamento.boleto) {
                return res.status(400).json({
                    error: 'Exclua o boleto vinculado antes de remover este pagamento.',
                });
            }
            await prisma_1.prisma.pagamento.delete({
                where: { id_pagamento },
            });
            return res.json({ message: 'Pagamento removido com sucesso.' });
        }
        catch (error) {
            console.error('Erro ao deletar pagamento:', error);
            return res.status(500).json({ error: 'Erro interno ao remover pagamento.' });
        }
    }
}
exports.PagamentoController = PagamentoController;
