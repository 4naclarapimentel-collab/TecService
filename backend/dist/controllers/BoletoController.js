"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.BoletoController = void 0;
const prisma_1 = require("../prisma");
const INCLUDE_BOLETO_COMPLETO = {
    cliente: {
        select: {
            id_cliente: true,
            nome: true,
            documento: true,
            email: true,
            telefone: true,
        },
    },
    pagamento: {
        include: {
            venda: true,
            servico: true,
        },
    },
};
class BoletoController {
    // GET /boletos -> Lista boletos (com filtros opcionais por cliente ou vencidos=true)
    async listar(req, res) {
        try {
            const { id_cliente, vencidos } = req.query;
            const hoje = new Date();
            hoje.setHours(0, 0, 0, 0);
            const boletos = await prisma_1.prisma.boleto.findMany({
                where: {
                    ...(id_cliente && !isNaN(Number(id_cliente))
                        ? { id_cliente: Number(id_cliente) }
                        : {}),
                    ...(vencidos === 'true'
                        ? {
                            vencimento: { lt: hoje },
                            pagamento: { status: 'PENDENTE' },
                        }
                        : {}),
                },
                include: INCLUDE_BOLETO_COMPLETO,
                orderBy: {
                    vencimento: 'asc',
                },
            });
            return res.json(boletos);
        }
        catch (error) {
            console.error('Erro ao listar boletos:', error);
            return res.status(500).json({ error: 'Erro interno ao buscar boletos.' });
        }
    }
    // GET /boletos/:id -> Busca um boleto específico pelo ID
    async buscarPorId(req, res) {
        try {
            const id_boleto = Number(req.params.id);
            if (isNaN(id_boleto)) {
                return res.status(400).json({ error: 'ID de boleto inválido.' });
            }
            const boleto = await prisma_1.prisma.boleto.findUnique({
                where: { id_boleto },
                include: INCLUDE_BOLETO_COMPLETO,
            });
            if (!boleto) {
                return res.status(404).json({ error: 'Boleto não encontrado.' });
            }
            return res.json(boleto);
        }
        catch (error) {
            console.error('Erro ao buscar boleto:', error);
            return res.status(500).json({ error: 'Erro interno ao buscar boleto.' });
        }
    }
    // POST /boletos -> Emite um boleto para um pagamento existente com forma BOLETO
    async criar(req, res) {
        try {
            const { vencimento, linha_digitavel, codigo_barras, id_cliente, id_pagamento } = req.body;
            if (!vencimento || !id_pagamento) {
                return res.status(400).json({
                    error: 'Campos obrigatórios: vencimento e id_pagamento.',
                });
            }
            const pagamentoIdNum = Number(id_pagamento);
            const vencimentoDate = new Date(vencimento);
            if (isNaN(pagamentoIdNum)) {
                return res.status(400).json({ error: 'id_pagamento inválido.' });
            }
            if (isNaN(vencimentoDate.getTime())) {
                return res.status(400).json({ error: 'Data de vencimento inválida.' });
            }
            const pagamento = await prisma_1.prisma.pagamento.findUnique({
                where: { id_pagamento: pagamentoIdNum },
                include: {
                    boleto: true,
                    venda: true,
                    servico: true,
                },
            });
            if (!pagamento) {
                return res.status(404).json({ error: 'Pagamento não encontrado.' });
            }
            if (pagamento.forma !== 'BOLETO') {
                return res.status(400).json({
                    error: 'Só é possível emitir boleto para pagamentos cuja forma seja BOLETO.',
                });
            }
            if (pagamento.boleto) {
                return res.status(400).json({
                    error: 'Este pagamento já possui um boleto vinculado.',
                });
            }
            // Usa id_cliente enviado ou infere automaticamente da venda/serviço do pagamento
            const clienteIdFinal = id_cliente !== undefined
                ? Number(id_cliente)
                : pagamento.venda?.id_cliente ?? pagamento.servico?.id_cliente;
            if (!clienteIdFinal || isNaN(clienteIdFinal)) {
                return res.status(400).json({ error: 'id_cliente inválido ou não identificado.' });
            }
            const clienteExiste = await prisma_1.prisma.cliente.findUnique({
                where: { id_cliente: clienteIdFinal },
            });
            if (!clienteExiste) {
                return res.status(404).json({ error: 'Cliente não encontrado.' });
            }
            if (codigo_barras) {
                const duplicado = await prisma_1.prisma.boleto.findFirst({
                    where: { codigo_barras: String(codigo_barras) },
                });
                if (duplicado) {
                    return res.status(400).json({
                        error: 'Já existe um boleto cadastrado com este código de barras.',
                    });
                }
            }
            const novoBoleto = await prisma_1.prisma.boleto.create({
                data: {
                    vencimento: vencimentoDate,
                    ...(linha_digitavel !== undefined && { linha_digitavel: linha_digitavel || null }),
                    ...(codigo_barras !== undefined && { codigo_barras: codigo_barras || null }),
                    id_cliente: clienteIdFinal,
                    id_pagamento: pagamentoIdNum,
                },
                include: INCLUDE_BOLETO_COMPLETO,
            });
            return res.status(201).json(novoBoleto);
        }
        catch (error) {
            console.error('Erro ao criar boleto:', error);
            return res.status(500).json({ error: 'Erro interno ao criar boleto.' });
        }
    }
    // PUT /boletos/:id -> Atualiza vencimento, linha digitável ou código de barras
    async atualizar(req, res) {
        try {
            const id_boleto = Number(req.params.id);
            const { vencimento, linha_digitavel, codigo_barras } = req.body;
            if (isNaN(id_boleto)) {
                return res.status(400).json({ error: 'ID de boleto inválido.' });
            }
            const boletoExistente = await prisma_1.prisma.boleto.findUnique({
                where: { id_boleto },
            });
            if (!boletoExistente) {
                return res.status(404).json({ error: 'Boleto não encontrado.' });
            }
            if (vencimento !== undefined && isNaN(new Date(vencimento).getTime())) {
                return res.status(400).json({ error: 'Data de vencimento inválida.' });
            }
            const boletoAtualizado = await prisma_1.prisma.boleto.update({
                where: { id_boleto },
                data: {
                    ...(vencimento !== undefined && { vencimento: new Date(vencimento) }),
                    ...(linha_digitavel !== undefined && { linha_digitavel: linha_digitavel || null }),
                    ...(codigo_barras !== undefined && { codigo_barras: codigo_barras || null }),
                },
                include: INCLUDE_BOLETO_COMPLETO,
            });
            return res.json(boletoAtualizado);
        }
        catch (error) {
            console.error('Erro ao atualizar boleto:', error);
            return res.status(500).json({ error: 'Erro interno ao atualizar boleto.' });
        }
    }
    // DELETE /boletos/:id -> Remove um boleto (se o pagamento vinculado não estiver confirmado)
    async deletar(req, res) {
        try {
            const id_boleto = Number(req.params.id);
            if (isNaN(id_boleto)) {
                return res.status(400).json({ error: 'ID de boleto inválido.' });
            }
            const boleto = await prisma_1.prisma.boleto.findUnique({
                where: { id_boleto },
                include: { pagamento: true },
            });
            if (!boleto) {
                return res.status(404).json({ error: 'Boleto não encontrado.' });
            }
            if (boleto.pagamento.status === 'CONFIRMADO') {
                return res.status(400).json({
                    error: 'Não é possível excluir um boleto cujo pagamento já foi confirmado.',
                });
            }
            await prisma_1.prisma.boleto.delete({
                where: { id_boleto },
            });
            return res.json({ message: 'Boleto removido com sucesso.' });
        }
        catch (error) {
            console.error('Erro ao deletar boleto:', error);
            return res.status(500).json({ error: 'Erro interno ao remover boleto.' });
        }
    }
}
exports.BoletoController = BoletoController;
