"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DespesaController = void 0;
const prisma_1 = require("../prisma");
class DespesaController {
    // GET /despesas -> Lista despesas (com filtros opcionais por categoria e período)
    async listar(req, res) {
        try {
            const { categoria, data_inicio, data_fim } = req.query;
            const filtroData = {};
            if (data_inicio && !isNaN(new Date(String(data_inicio)).getTime())) {
                filtroData.gte = new Date(String(data_inicio));
            }
            if (data_fim && !isNaN(new Date(String(data_fim)).getTime())) {
                filtroData.lte = new Date(String(data_fim));
            }
            const despesas = await prisma_1.prisma.despesa.findMany({
                where: {
                    ...(categoria ? { categoria: String(categoria) } : {}),
                    ...(Object.keys(filtroData).length > 0 ? { data: filtroData } : {}),
                },
                orderBy: {
                    data: 'desc',
                },
            });
            const total_periodo = despesas.reduce((acc, despesa) => acc + Number(despesa.valor), 0);
            return res.json({
                despesas,
                total_periodo: Number(total_periodo.toFixed(2)),
            });
        }
        catch (error) {
            console.error('Erro ao listar despesas:', error);
            return res.status(500).json({ error: 'Erro interno ao buscar despesas.' });
        }
    }
    // GET /despesas/:id -> Busca uma despesa específica pelo ID
    async buscarPorId(req, res) {
        try {
            const id_despesa = Number(req.params.id);
            if (isNaN(id_despesa)) {
                return res.status(400).json({ error: 'ID de despesa inválido.' });
            }
            const despesa = await prisma_1.prisma.despesa.findUnique({
                where: { id_despesa },
            });
            if (!despesa) {
                return res.status(404).json({ error: 'Despesa não encontrada.' });
            }
            return res.json(despesa);
        }
        catch (error) {
            console.error('Erro ao buscar despesa:', error);
            return res.status(500).json({ error: 'Erro interno ao buscar despesa.' });
        }
    }
    // POST /despesas -> Registra uma nova despesa
    async criar(req, res) {
        try {
            const { descricao, categoria, valor, data } = req.body;
            if (!descricao || !categoria || valor === undefined || !data) {
                return res.status(400).json({
                    error: 'Campos obrigatórios: descricao, categoria, valor e data.',
                });
            }
            const valorNumero = Number(valor);
            const dataDate = new Date(data);
            if (isNaN(valorNumero) || valorNumero <= 0) {
                return res.status(400).json({ error: 'valor deve ser maior que zero.' });
            }
            if (isNaN(dataDate.getTime())) {
                return res.status(400).json({ error: 'data inválida.' });
            }
            const novaDespesa = await prisma_1.prisma.despesa.create({
                data: {
                    descricao,
                    categoria,
                    valor: valorNumero,
                    data: dataDate,
                },
            });
            return res.status(201).json(novaDespesa);
        }
        catch (error) {
            console.error('Erro ao registrar despesa:', error);
            return res.status(500).json({ error: 'Erro interno ao registrar despesa.' });
        }
    }
    // PUT /despesas/:id -> Atualiza uma despesa
    async atualizar(req, res) {
        try {
            const id_despesa = Number(req.params.id);
            const { descricao, categoria, valor, data } = req.body;
            if (isNaN(id_despesa)) {
                return res.status(400).json({ error: 'ID de despesa inválido.' });
            }
            const despesaExistente = await prisma_1.prisma.despesa.findUnique({
                where: { id_despesa },
            });
            if (!despesaExistente) {
                return res.status(404).json({ error: 'Despesa não encontrada.' });
            }
            if (valor !== undefined && (isNaN(Number(valor)) || Number(valor) <= 0)) {
                return res.status(400).json({ error: 'valor deve ser maior que zero.' });
            }
            if (data !== undefined && isNaN(new Date(data).getTime())) {
                return res.status(400).json({ error: 'data inválida.' });
            }
            const despesaAtualizada = await prisma_1.prisma.despesa.update({
                where: { id_despesa },
                data: {
                    ...(descricao !== undefined && { descricao }),
                    ...(categoria !== undefined && { categoria }),
                    ...(valor !== undefined && { valor: Number(valor) }),
                    ...(data !== undefined && { data: new Date(data) }),
                },
            });
            return res.json(despesaAtualizada);
        }
        catch (error) {
            console.error('Erro ao atualizar despesa:', error);
            return res.status(500).json({ error: 'Erro interno ao atualizar despesa.' });
        }
    }
    // DELETE /despesas/:id -> Remove uma despesa
    async deletar(req, res) {
        try {
            const id_despesa = Number(req.params.id);
            if (isNaN(id_despesa)) {
                return res.status(400).json({ error: 'ID de despesa inválido.' });
            }
            const despesaExistente = await prisma_1.prisma.despesa.findUnique({
                where: { id_despesa },
            });
            if (!despesaExistente) {
                return res.status(404).json({ error: 'Despesa não encontrada.' });
            }
            await prisma_1.prisma.despesa.delete({
                where: { id_despesa },
            });
            return res.json({ message: 'Despesa removida com sucesso.' });
        }
        catch (error) {
            console.error('Erro ao deletar despesa:', error);
            return res.status(500).json({ error: 'Erro interno ao remover despesa.' });
        }
    }
}
exports.DespesaController = DespesaController;
