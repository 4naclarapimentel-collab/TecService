import { Request, Response } from 'express';
import { prisma } from '../prisma';

export class ProdutoController {
  // GET /produtos -> Lista todos os produtos
  async listar(req: Request, res: Response) {
    try {
      const produtos = await prisma.produto.findMany({
        include: {
          movimentacoes: true,
        },
      });
      return res.json(produtos);
    } catch (error) {
      return res.status(500).json({ error: 'Erro ao buscar produtos' });
    }
  }

  // POST /produtos -> Cria um novo produto
  async criar(req: Request, res: Response) {
    try {
      const { nome, descricao, preco_venda, quantidade_estoque } = req.body;

      const novoProduto = await prisma.produto.create({
        data: {
          nome,
          descricao,
          preco_venda,
          quantidade_estoque,
        },
      });

      return res.status(201).json(novoProduto);
    } catch (error) {
      return res.status(400).json({ error: 'Erro ao criar produto' });
    }
  }
}