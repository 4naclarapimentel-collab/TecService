import { Request, Response } from 'express';
import { prisma } from '../prisma';
import jwt from 'jsonwebtoken';

export class AuthController {
  async login(req: Request, res: Response) {
    try {
      const { email, senha } = req.body;

      console.log('--- TESTE DE LOGIN ---');
      console.log('1. Email recebido:', email);
      console.log('2. Senha recebida:', senha);

      const usuario = await prisma.usuario.findUnique({
        where: { email },
      });

      console.log('3. Usuário encontrado no banco:', usuario ? usuario.email : 'NENHUM USUÁRIO ENCONTRADO');

      if (!usuario) {
        console.log('--> Falha: E-mail não cadastrado no banco.');
        return res.status(401).json({ error: 'Credenciais inválidas' });
      }

      console.log('4. Senha salva no banco:', usuario.senha);

      // Comparação direta em texto puro (sem bcrypt)
      const senhaValida = senha === usuario.senha;
      console.log('5. A senha bate com o banco?', senhaValida);

      if (!senhaValida) {
        console.log('--> Falha: Senha incorreta.');
        return res.status(401).json({ error: 'Credenciais inválidas' });
      }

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

  async resetPassword(req: Request, res: Response) {
    try {
      const { email, novaSenha } = req.body;

      if (!email || !novaSenha) {
        return res.status(400).json({ error: 'E-mail e nova senha são obrigatórios.' });
      }

      const usuario = await prisma.usuario.findUnique({ where: { email } });

      if (!usuario) {
        return res.status(404).json({ error: 'Usuário não encontrado.' });
      }

      // Salva a nova senha diretamente em texto puro
      await prisma.usuario.update({
        where: { email },
        data: { senha: novaSenha },
      });

      console.log(`--> Senha do usuário ${email} alterada com sucesso!`);
      return res.json({ message: 'Senha alterada com sucesso!' });
    } catch (error) {
      console.error('Erro ao redefinir senha:', error);
      return res.status(500).json({ error: 'Erro interno ao alterar senha' });
    }
  }
}