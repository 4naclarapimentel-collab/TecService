# TecService — Sistema de Gestão Empresarial

Sistema web desenvolvido para controle de clientes, produtos, estoque, vendas, serviços, pagamentos, boletos e despesas.

## Tecnologias
- **Backend:** Node.js, Express, TypeScript, Prisma ORM, MySQL, JWT
- **Frontend:** React, Vite, React Router DOM

## Como executar o projeto

### 1. Configurar e rodar o Backend
```bash
cd backend
npm install
# Crie o arquivo .env com:
# DATABASE_URL="mysql://usuario:senha@localhost:3306/tecservice"
# JWT_SECRET="sua_chave_secreta"
npx prisma migrate dev
npm run dev
```
O servidor iniciará em `http://localhost:3000`.

### 2. Rodar o Frontend
```bash
cd Exemplo-Frontend
npm install
npm run dev
```
Acesse o endereço exibido no terminal (geralmente `http://localhost:5173`).

### 3. Primeiro Acesso
Ao abrir o sistema pela primeira vez sem usuários no banco, clique em **Primeiro Acesso** na tela de login para cadastrar o Proprietário.
