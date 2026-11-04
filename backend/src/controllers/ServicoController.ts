import { Request, Response } from 'express';
import { prisma } from '../prisma';

export class ServicoController {
  // GET /servicos -> Lista todos os serviços prestados
  async listar(req: Request, res: Response) {
    try {
      const servicos = await prisma.servico.findMany({
        include: {
          cliente: true,
        },
      });
      return res.json(servicos);
    } catch (error) {
      return res.status(500).json({ error: 'Erro ao buscar serviços' });
    }
  }

  // POST /servicos -> Cadastra uma nova ordem de serviço
  async criar(req: Request, res: Response) {
    try {
      const { descricao, tipo_servico, data_agendamento, valor, status, id_cliente } = req.body;

      const novoServico = await prisma.servico.create({
        data: {
          descricao,
          tipo_servico,
          data_agendamento: new Date(data_agendamento),
          valor: parseFloat(valor),
          status,
          cliente: {
            connect: { id_cliente: Number(id_cliente) },
          },
        },
      });

      return res.status(201).json(novoServico);
    } catch (error) {
      return res.status(400).json({ error: 'Erro ao criar serviço. Verifique os dados enviados.' });
    }
  }
}