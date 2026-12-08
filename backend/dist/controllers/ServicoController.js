"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.ServicoController = void 0;
const prisma_1 = require("../prisma");
const STATUS_VALIDOS = [
    'AGENDADO',
    'EM_ANDAMENTO',
    'CONCLUIDO',
    'CANCELADO',
];
const INCLUDE_SERVICO_COMPLETO = {
    cliente: true,
    equipe: {
        include: {
            funcionario: {
                select: {
                    id_usuario: true,
                    nome: true,
                    email: true,
                    telefone: true,
                    perfil: true,
                    ativo: true,
                },
            },
        },
    },
    pagamentos: true,
};
class ServicoController {
    // GET /servicos -> Lista todos os serviços (com filtros opcionais por status, cliente ou funcionário)
    async listar(req, res) {
        try {
            const { status, id_cliente, id_funcionario } = req.query;
            const servicos = await prisma_1.prisma.servico.findMany({
                where: {
                    ...(status && STATUS_VALIDOS.includes(status)
                        ? { status: status }
                        : {}),
                    ...(id_cliente && !isNaN(Number(id_cliente))
                        ? { id_cliente: Number(id_cliente) }
                        : {}),
                    ...(id_funcionario && !isNaN(Number(id_funcionario))
                        ? {
                            equipe: {
                                some: { id_usuario: Number(id_funcionario) },
                            },
                        }
                        : {}),
                },
                include: INCLUDE_SERVICO_COMPLETO,
                orderBy: {
                    data_agendamento: 'desc',
                },
            });
            return res.json(servicos);
        }
        catch (error) {
            console.error('Erro ao buscar serviços:', error);
            return res.status(500).json({ error: 'Erro ao buscar serviços.' });
        }
    }
    // GET /servicos/:id -> Busca uma ordem de serviço específica
    async buscarPorId(req, res) {
        try {
            const id_servico = Number(req.params.id);
            if (isNaN(id_servico)) {
                return res.status(400).json({ error: 'ID de serviço inválido.' });
            }
            const servico = await prisma_1.prisma.servico.findUnique({
                where: { id_servico },
                include: INCLUDE_SERVICO_COMPLETO,
            });
            if (!servico) {
                return res.status(404).json({ error: 'Serviço não encontrado.' });
            }
            return res.json(servico);
        }
        catch (error) {
            console.error('Erro ao buscar serviço:', error);
            return res.status(500).json({ error: 'Erro interno ao buscar serviço.' });
        }
    }
    // POST /servicos -> Cadastra uma nova ordem de serviço (com equipe opcional)
    async criar(req, res) {
        try {
            const { descricao, tipo_servico, data_agendamento, valor, status, id_cliente, equipe, } = req.body;
            if (!descricao ||
                !tipo_servico ||
                !data_agendamento ||
                valor === undefined ||
                !id_cliente) {
                return res.status(400).json({
                    error: 'Campos obrigatórios: descricao, tipo_servico, data_agendamento, valor e id_cliente.',
                });
            }
            const clienteIdNumero = Number(id_cliente);
            const valorNumero = Number(valor);
            const dataAgendamentoDate = new Date(data_agendamento);
            if (isNaN(clienteIdNumero)) {
                return res.status(400).json({ error: 'id_cliente inválido.' });
            }
            if (isNaN(valorNumero) || valorNumero < 0) {
                return res.status(400).json({ error: 'valor deve ser um número válido e não negativo.' });
            }
            if (isNaN(dataAgendamentoDate.getTime())) {
                return res.status(400).json({ error: 'data_agendamento inválida.' });
            }
            const statusServico = status || 'AGENDADO';
            if (!STATUS_VALIDOS.includes(statusServico)) {
                return res.status(400).json({
                    error: 'Status inválido. Valores permitidos: AGENDADO, EM_ANDAMENTO, CONCLUIDO ou CANCELADO.',
                });
            }
            const clienteExiste = await prisma_1.prisma.cliente.findUnique({
                where: { id_cliente: clienteIdNumero },
            });
            if (!clienteExiste) {
                return res.status(404).json({ error: 'Cliente não encontrado.' });
            }
            let dadosEquipeCreate = [];
            if (equipe !== undefined) {
                if (!Array.isArray(equipe)) {
                    return res.status(400).json({ error: 'O campo "equipe" deve ser uma lista.' });
                }
                const idsUnicos = new Set();
                for (const membro of equipe) {
                    const idUsuarioMembro = Number(membro.id_usuario);
                    if (isNaN(idUsuarioMembro)) {
                        return res.status(400).json({ error: 'id_usuario inválido na equipe.' });
                    }
                    if (idsUnicos.has(idUsuarioMembro)) {
                        return res.status(400).json({
                            error: `O usuário ID ${idUsuarioMembro} foi informado mais de uma vez na equipe.`,
                        });
                    }
                    idsUnicos.add(idUsuarioMembro);
                    const usuario = await prisma_1.prisma.usuario.findUnique({
                        where: { id_usuario: idUsuarioMembro },
                    });
                    if (!usuario || !usuario.ativo) {
                        return res.status(404).json({
                            error: `Funcionário ID ${idUsuarioMembro} não encontrado ou inativo.`,
                        });
                    }
                    if (usuario.perfil === 'CLIENTE') {
                        return res.status(400).json({
                            error: `O usuário "${usuario.nome}" possui perfil CLIENTE e não pode integrar a equipe técnica.`,
                        });
                    }
                    dadosEquipeCreate.push({
                        id_usuario: idUsuarioMembro,
                        funcao: membro.funcao || null,
                    });
                }
            }
            const novoServico = await prisma_1.prisma.servico.create({
                data: {
                    descricao,
                    tipo_servico,
                    data_agendamento: dataAgendamentoDate,
                    valor: valorNumero,
                    status: statusServico,
                    id_cliente: clienteIdNumero,
                    ...(dadosEquipeCreate.length > 0 && {
                        equipe: {
                            create: dadosEquipeCreate,
                        },
                    }),
                },
                include: INCLUDE_SERVICO_COMPLETO,
            });
            return res.status(201).json(novoServico);
        }
        catch (error) {
            console.error('Erro ao criar serviço:', error);
            return res.status(500).json({ error: 'Erro ao criar serviço. Verifique os dados enviados.' });
        }
    }
    // PUT /servicos/:id -> Atualiza dados ou status da ordem de serviço
    async atualizar(req, res) {
        try {
            const id_servico = Number(req.params.id);
            const { descricao, tipo_servico, data_agendamento, valor, status, id_cliente } = req.body;
            if (isNaN(id_servico)) {
                return res.status(400).json({ error: 'ID de serviço inválido.' });
            }
            const servicoExistente = await prisma_1.prisma.servico.findUnique({
                where: { id_servico },
            });
            if (!servicoExistente) {
                return res.status(404).json({ error: 'Serviço não encontrado.' });
            }
            if (status !== undefined && !STATUS_VALIDOS.includes(status)) {
                return res.status(400).json({
                    error: 'Status inválido. Valores permitidos: AGENDADO, EM_ANDAMENTO, CONCLUIDO ou CANCELADO.',
                });
            }
            if (valor !== undefined && (isNaN(Number(valor)) || Number(valor) < 0)) {
                return res.status(400).json({ error: 'valor inválido.' });
            }
            if (data_agendamento !== undefined && isNaN(new Date(data_agendamento).getTime())) {
                return res.status(400).json({ error: 'data_agendamento inválida.' });
            }
            if (id_cliente !== undefined) {
                const clienteIdNum = Number(id_cliente);
                if (isNaN(clienteIdNum)) {
                    return res.status(400).json({ error: 'id_cliente inválido.' });
                }
                const clienteExiste = await prisma_1.prisma.cliente.findUnique({
                    where: { id_cliente: clienteIdNum },
                });
                if (!clienteExiste) {
                    return res.status(404).json({ error: 'Cliente informado não encontrado.' });
                }
            }
            const servicoAtualizado = await prisma_1.prisma.servico.update({
                where: { id_servico },
                data: {
                    ...(descricao !== undefined && { descricao }),
                    ...(tipo_servico !== undefined && { tipo_servico }),
                    ...(data_agendamento !== undefined && {
                        data_agendamento: new Date(data_agendamento),
                    }),
                    ...(valor !== undefined && { valor: Number(valor) }),
                    ...(status !== undefined && { status }),
                    ...(id_cliente !== undefined && { id_cliente: Number(id_cliente) }),
                },
                include: INCLUDE_SERVICO_COMPLETO,
            });
            return res.json(servicoAtualizado);
        }
        catch (error) {
            console.error('Erro ao atualizar serviço:', error);
            return res.status(500).json({ error: 'Erro interno ao atualizar serviço.' });
        }
    }
    // POST /servicos/:id/equipe -> Adiciona ou atualiza um funcionário na equipe do serviço
    async atribuirFuncionario(req, res) {
        try {
            const id_servico = Number(req.params.id);
            const { id_usuario, funcao } = req.body;
            if (isNaN(id_servico) || !id_usuario || isNaN(Number(id_usuario))) {
                return res.status(400).json({ error: 'IDs de serviço e usuário são obrigatórios.' });
            }
            const usuarioIdNumero = Number(id_usuario);
            const [servico, usuario] = await Promise.all([
                prisma_1.prisma.servico.findUnique({ where: { id_servico } }),
                prisma_1.prisma.usuario.findUnique({ where: { id_usuario: usuarioIdNumero } }),
            ]);
            if (!servico) {
                return res.status(404).json({ error: 'Serviço não encontrado.' });
            }
            if (!usuario || !usuario.ativo) {
                return res.status(404).json({ error: 'Funcionário não encontrado ou inativo.' });
            }
            if (usuario.perfil === 'CLIENTE') {
                return res.status(400).json({
                    error: 'Usuários com perfil CLIENTE não podem ser atribuídos a um serviço.',
                });
            }
            await prisma_1.prisma.servicoFuncionario.upsert({
                where: {
                    id_servico_id_usuario: {
                        id_servico,
                        id_usuario: usuarioIdNumero,
                    },
                },
                update: {
                    ...(funcao !== undefined && { funcao: funcao || null }),
                },
                create: {
                    id_servico,
                    id_usuario: usuarioIdNumero,
                    funcao: funcao || null,
                },
            });
            const servicoAtualizado = await prisma_1.prisma.servico.findUnique({
                where: { id_servico },
                include: INCLUDE_SERVICO_COMPLETO,
            });
            return res.status(201).json(servicoAtualizado);
        }
        catch (error) {
            console.error('Erro ao atribuir funcionário ao serviço:', error);
            return res.status(500).json({ error: 'Erro interno ao atribuir funcionário.' });
        }
    }
    // DELETE /servicos/:id/equipe/:id_usuario -> Remove um funcionário da equipe do serviço
    async removerFuncionario(req, res) {
        try {
            const id_servico = Number(req.params.id);
            const id_usuario = Number(req.params.id_usuario);
            if (isNaN(id_servico) || isNaN(id_usuario)) {
                return res.status(400).json({ error: 'IDs de serviço ou usuário inválidos.' });
            }
            const vinculo = await prisma_1.prisma.servicoFuncionario.findUnique({
                where: {
                    id_servico_id_usuario: {
                        id_servico,
                        id_usuario,
                    },
                },
            });
            if (!vinculo) {
                return res.status(404).json({ error: 'Este funcionário não está atribuído a este serviço.' });
            }
            await prisma_1.prisma.servicoFuncionario.delete({
                where: {
                    id_servico_id_usuario: {
                        id_servico,
                        id_usuario,
                    },
                },
            });
            return res.json({ message: 'Funcionário removido da equipe do serviço com sucesso.' });
        }
        catch (error) {
            console.error('Erro ao remover funcionário do serviço:', error);
            return res.status(500).json({ error: 'Erro interno ao remover funcionário.' });
        }
    }
    // DELETE /servicos/:id -> Remove uma ordem de serviço (se não houver pagamentos vinculados)
    async deletar(req, res) {
        try {
            const id_servico = Number(req.params.id);
            if (isNaN(id_servico)) {
                return res.status(400).json({ error: 'ID de serviço inválido.' });
            }
            const servico = await prisma_1.prisma.servico.findUnique({
                where: { id_servico },
                include: { pagamentos: true },
            });
            if (!servico) {
                return res.status(404).json({ error: 'Serviço não encontrado.' });
            }
            if (servico.pagamentos.length > 0) {
                return res.status(400).json({
                    error: 'Não é possível excluir um serviço que já possui pagamentos vinculados.',
                });
            }
            await prisma_1.prisma.$transaction([
                prisma_1.prisma.servicoFuncionario.deleteMany({ where: { id_servico } }),
                prisma_1.prisma.servico.delete({ where: { id_servico } }),
            ]);
            return res.json({ message: 'Serviço removido com sucesso.' });
        }
        catch (error) {
            console.error('Erro ao deletar serviço:', error);
            return res.status(500).json({ error: 'Erro interno ao remover serviço.' });
        }
    }
}
exports.ServicoController = ServicoController;
