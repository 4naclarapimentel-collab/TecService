import { prisma } from './prisma';
import bcrypt from 'bcrypt';
import { Perfil } from '@prisma/client';
import { createInterface } from 'readline/promises';

async function main() {
  const terminal = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  try {
    const nome = await terminal.question('Nome do proprietario: ');
    const email = await terminal.question('E-mail: ');
    const cpf = await terminal.question('CPF: ');
    const telefone = await terminal.question('Telefone: ');
    const senha = await terminal.question('Senha: ');

    if (!nome || !email || !cpf || !telefone || !senha) {
      throw new Error('Todos os campos sao obrigatorios.');
    }

    const hashSenha = await bcrypt.hash(senha, 10);

    const usuario = await prisma.usuario.create({
      data: {
        nome,
        email,
        cpf,
        telefone,
        senha: hashSenha,
        perfil: Perfil.PROPRIETARIO,
      },
      select: {
        id_usuario: true,
        nome: true,
        email: true,
        perfil: true,
      },
    });

    console.log('Proprietario criado com sucesso!');
    console.log(usuario);
  } finally {
    terminal.close();
    await prisma.$disconnect();
  }
}

main().catch((erro) => {
  console.error('Erro ao criar proprietario:', erro);
  process.exitCode = 1;
});