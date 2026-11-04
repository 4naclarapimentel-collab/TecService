import { Request, Response } from 'express';
import { prisma } from '../prisma';
import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

export class AuthController {
  async login(req: Request, res: Response) {
    try {
      const { email, senha } = req.body;

      console.log('--- TESTE DE LOGIN ---');
      console.log('1. Email recebido:', email);
      console.log('2. Senha recebida:', senha);

      // Busca o usuário pelo e-mail
      const usuario = await prisma.usuario.findUnique({
        where: { email },
      });

      console.log('3. Usuário encontrado no banco:', usuario ? usuario.email : 'NENHUM USUÁRIO ENCONTRADO');

      if (!usuario) {
        console.log('--> Falha: E-mail não cadastrado no banco.');
        return res.status(401).json({ error: 'Credenciais inválidas' });
      }

      console.log('4. Hash salvo no banco:', usuario.senha);

      // Compara a senha enviada com o hash salvo
      const senhaValida = await bcrypt.compare(senha, usuario.senha);
      console.log('5. A senha bate com o hash?', senhaValida);

      if (!senhaValida) {
        console.log('--> Falha: Senha incorreta.');
        return res.status(401).json({ error: 'Credenciais inválidas' });
      }

      // Gera o token JWT se tudo estiver correto
      const token = jwt.sign(
        { id: usuario.id_usuario, perfil: usuario.perfil },
        process.env.JWT_SECRET || 'secret',
        { expiresIn: '1d' }
      );

      console.log('--> Sucesso: Login realizado e Token gerado!');
      return res.json({ usuario, token });

    } catch (error) {
      console.error('Erro interno no servidor:', error);
      return res.status(500).json({ error: 'Erro interno no servidor' });
    }
  }
}