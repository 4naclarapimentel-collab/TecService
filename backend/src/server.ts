import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import os from 'os';
import { routes } from './routes';

dotenv.config();
if (!process.env.JWT_SECRET) {
  throw new Error('JWT_SECRET não configurada no arquivo .env');
}

const app = express();

app.use(cors());
app.use(express.json());
app.use(routes);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';

function getLocalIP() {
  const nets = os.networkInterfaces();
  for (const name of Object.keys(nets)) {
    for (const net of nets[name] || []) {
      if (net.family === 'IPv4' && !net.internal) {
        return net.address;
      }
    }
  }
  return 'localhost';
}

app.listen(PORT, HOST, () => {
  console.log(`Servidor rodando em:`);
  console.log(`  Local:   http://localhost:${PORT}`);
  console.log(`  Network: http://${getLocalIP()}:${PORT}`);
});