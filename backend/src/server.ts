import express from 'express';
import cors from 'cors'; // <-- 1. Importado aqui
import dotenv from 'dotenv';
import { routes } from './routes';

dotenv.config();
if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET não configurada no arquivo .env');
}

const app = express();

app.use(cors()); // <-- 2. Ativado aqui (libera o frontend para fazer requisições)
app.use(express.json());
app.use(routes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});