import { Request, Response } from 'express';
import { prisma } from '../prisma';

export class VendaController {
  // GET /vendas -> Lista todas as vendas
  async listar(req: Request, res: Response) {
    try {
      const vendas = await prisma.venda.findMany({
        include: {
          cliente: true,
          itens: {
            include: {
              produto: true,
            },
          },
        },
      });
      return res.json(vendas);
    } catch (error) {
      return res.status(500).json({ error: 'Erro ao buscar vendas' });
    }
  }

  // POST /vendas -> Registra uma venda com itens e atualiza o estoque
  async criar(req: Request, res: Response) {
    try {
      const { id_cliente, id_usuario, total, itens } = req.body;
      // Esperado no body:
      // itens: [{ id_produto: 1, quantidade: 2, preco_unitario: 50.0 }]

      const vendaCriada = await prisma.$transaction(async (tx) => {
        // 1. Cria a venda vinculando o cliente e os itens
        const venda = await tx.venda.create({
          data: {
            total: parseFloat(total),
            cliente: {
              connect: { id_cliente: Number(id_cliente) },
            },
            ...(id_usuario && {
              usuario: { connect: { id_usuario: Number(id_usuario) } },
            }),
            itens: {
              create: itens.map(
                (item: {
                  id_produto: number;
                  quantidade: number;
                  preco_unitario: number;
                }) => ({
                  id_produto: Number(item.id_produto),
                  quantidade: Number(item.quantidade),
                  preco_unitario: parseFloat(String(item.preco_unitario)),
                })
              ),
            },
          },
          include: {
            itens: true,
          },
        });

        // 2. Atualiza o estoque e registra movimentações
        for (const item of itens) {
          await tx.produto.update({
            where: { id_produto: Number(item.id_produto) },
            data: {
              quantidade_estoque: {
                decrement: Number(item.quantidade),
              },
            },
          });

          await tx.movimentacaoEstoque.create({
            data: {
              id_produto: Number(item.id_produto),
              quantidade: Number(item.quantidade),
              tipo: 'SAIDA',
            },
          });
        }

        return venda;
      });

      return res.status(201).json(vendaCriada);
    } catch (error) {
      return res.status(400).json({
        error: 'Erro ao registrar a venda. Verifique os dados enviados.',
      });
    }
  }
}