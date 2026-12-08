"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const prisma_1 = require("./prisma");
const bcrypt_1 = __importDefault(require("bcrypt"));
const client_1 = require("@prisma/client");
const promises_1 = require("readline/promises");
async function main() {
    const terminal = (0, promises_1.createInterface)({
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
        const hashSenha = await bcrypt_1.default.hash(senha, 10);
        const usuario = await prisma_1.prisma.usuario.create({
            data: {
                nome,
                email,
                cpf,
                telefone,
                senha: hashSenha,
                perfil: client_1.Perfil.PROPRIETARIO,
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
    }
    finally {
        terminal.close();
        await prisma_1.prisma.$disconnect();
    }
}
main().catch((erro) => {
    console.error('Erro ao criar proprietario:', erro);
    process.exitCode = 1;
});
