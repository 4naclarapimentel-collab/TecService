import { Request, Response } from 'express';
import { prisma } from '../prisma';

export class ClienteController {
  // GET /clientes -> Lista todos os clientes
  async listar(req: Request, res: Response) {
    try {
      const clientes = await prisma.cliente.findMany({
        include: {
          servicos: true,
          vendas: true,
        },
      });
      return res.json(clientes);
    } catch (error) {
      return res.status(500).json({ error: 'Erro ao buscar clientes' });
    }
  }

  // POST /clientes -> Cria um novo cliente
  async criar(req: Request, res: Response) {
    try {
      const { nome, email, telefone, documento, tipo, endereco } = req.body;

      const novoCliente = await prisma.cliente.create({
        data: {
          nome,
          email,
          telefone,
          documento, // Usa a propriedade documento conforme o schema
          tipo,
          endereco,
        },
      });

      return res.status(201).json(novoCliente);
    } catch (error) {
      return res.status(400).json({ error: 'Erro ao criar cliente. Verifique se o documento/email já existe.' });
    }
  }
}