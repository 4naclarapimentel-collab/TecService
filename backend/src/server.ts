import express from 'express';
import cors from 'cors'; // <-- 1. Importado aqui
import dotenv from 'dotenv';
import { routes } from './routes';

dotenv.config();

const app = express();

app.use(cors()); // <-- 2. Ativado aqui (libera o frontend para fazer requisições)
app.use(express.json());
app.use(routes);

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});