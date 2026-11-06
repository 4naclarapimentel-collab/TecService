import { Request, Response } from 'express';
import { prisma } from '../prisma';
import bcrypt from 'bcrypt';

export class UsuarioController {
  // Criar novo usuário (Cadastro com hash de senha)
  async criar(req: Request, res: Response) {
    try {
      const { nome, email, senha, telefone, cpf, perfil } = req.body;

      if (!nome || !email || !senha || !cpf || !perfil) {
        return res.status(400).json({ error: 'Campos obrigatórios ausentes.' });
      }

      // Verifica se o e-mail ou CPF já existem
      const usuarioExistente = await prisma.usuario.findFirst({
        where: {
          OR: [{ email }, { cpf }],
        },
      });

      if (usuarioExistente) {
        return res.status(400).json({ error: 'E-mail ou CPF já cadastrados.' });
      }

      // Gera o hash da senha
      const hashSenha = await bcrypt.hash(senha, 10);

      const novoUsuario = await prisma.usuario.create({
        data: {
          nome,
          email,
          senha,
          telefone,
          cpf,
          perfil,
        },
        select: {
          id_usuario: true,
          nome: true,
          email: true,
          telefone: true,
          cpf: true,
          perfil: true,
          ativo: true,
        },
      });

      return res.status(201).json(novoUsuario);
    } catch (error) {
      console.error('Erro ao criar usuário:', error);
      return res.status(500).json({ error: 'Erro interno ao criar usuário.' });
    }
  }

  // Listar todos os usuários
  async listar(req: Request, res: Response) {
    try {
      const usuarios = await prisma.usuario.findMany({
        select: {
          id_usuario: true,
          nome: true,
          email: true,
          telefone: true,
          cpf: true,
          perfil: true,
          ativo: true,
        },
      });

      return res.json(usuarios);
    } catch (error) {
      console.error('Erro ao listar usuários:', error);
      return res.status(500).json({ error: 'Erro interno ao buscar usuários.' });
    }
  }
}