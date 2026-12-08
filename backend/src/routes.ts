import { Router } from 'express';
import { authMiddleware, autorizarPerfis } from './middlewares/authMiddleware';

import { AuthController } from './controllers/AuthController';
import { UsuarioController } from './controllers/UsuarioController';
import { ClienteController } from './controllers/ClienteController';
import { ProdutoController } from './controllers/ProdutoController';
import { MovimentacaoEstoqueController } from './controllers/MovimentacaoEstoqueController';
import { ServicoController } from './controllers/ServicoController';
import { VendaController } from './controllers/VendaController';
import { ItemVendaController } from './controllers/ItemVendaController';
import { PagamentoController } from './controllers/PagamentoController';
import { BoletoController } from './controllers/BoletoController';
import { DespesaController } from './controllers/DespesaController';

const routes = Router();

const authController = new AuthController();
const usuarioController = new UsuarioController();
const clienteController = new ClienteController();
const produtoController = new ProdutoController();
const movimentacaoEstoqueController = new MovimentacaoEstoqueController();
const servicoController = new ServicoController();
const vendaController = new VendaController();
const itemVendaController = new ItemVendaController();
const pagamentoController = new PagamentoController();
const boletoController = new BoletoController();
const despesaController = new DespesaController();

// ==========================================
// ROTAS PÚBLICAS (Sem necessidade de token)
// ==========================================
routes.post('/login', (req, res) => authController.login(req, res));
routes.get('/setup-status', (req, res) => usuarioController.statusSetup(req, res));
routes.post('/primeiro-acesso', (req, res) => usuarioController.primeiroAcesso(req, res));
routes.post('/reset-password', (req, res) => authController.resetPassword(req, res));
routes.post(
  '/usuarios',
  authMiddleware,
  autorizarPerfis('PROPRIETARIO'),
  (req, res) => usuarioController.criar(req, res)
);

// ==========================================
// ROTAS PROTEGIDAS (Exigem token JWT válido)
// ==========================================
routes.use(authMiddleware);

// --- Usuários ---
routes.get('/usuarios', autorizarPerfis('PROPRIETARIO', 'FUNCIONARIO'), (req, res) =>
  usuarioController.listar(req, res)
);
routes.get('/usuarios/:id', (req, res) => usuarioController.buscarPorId(req, res));
routes.put('/usuarios/:id', (req, res) => usuarioController.atualizar(req, res));
routes.patch('/usuarios/:id/status', autorizarPerfis('PROPRIETARIO'), (req, res) =>
  usuarioController.alterarStatus(req, res)
);

// --- Clientes ---
routes.get('/clientes', autorizarPerfis('PROPRIETARIO', 'FUNCIONARIO'), (req, res) =>
  clienteController.listar(req, res)
);
routes.get('/clientes/:id', (req, res) => clienteController.buscarPorId(req, res));
routes.post('/clientes', autorizarPerfis('PROPRIETARIO', 'FUNCIONARIO'), (req, res) =>
  clienteController.criar(req, res)
);
routes.put('/clientes/:id', autorizarPerfis('PROPRIETARIO', 'FUNCIONARIO'), (req, res) =>
  clienteController.atualizar(req, res)
);
routes.delete('/clientes/:id', autorizarPerfis('PROPRIETARIO'), (req, res) =>
  clienteController.deletar(req, res)
);

// --- Produtos ---
routes.get('/produtos', (req, res) => produtoController.listar(req, res));
routes.get('/produtos/:id', (req, res) => produtoController.buscarPorId(req, res));
routes.post('/produtos', autorizarPerfis('PROPRIETARIO', 'FUNCIONARIO'), (req, res) =>
  produtoController.criar(req, res)
);
routes.put('/produtos/:id', autorizarPerfis('PROPRIETARIO', 'FUNCIONARIO'), (req, res) =>
  produtoController.atualizar(req, res)
);
routes.delete('/produtos/:id', autorizarPerfis('PROPRIETARIO'), (req, res) =>
  produtoController.deletar(req, res)
);

// --- Movimentações de Estoque ---
routes.get('/movimentacoes-estoque', autorizarPerfis('PROPRIETARIO', 'FUNCIONARIO'), (req, res) =>
  movimentacaoEstoqueController.listar(req, res)
);
routes.get('/movimentacoes-estoque/:id', autorizarPerfis('PROPRIETARIO', 'FUNCIONARIO'), (req, res) =>
  movimentacaoEstoqueController.buscarPorId(req, res)
);
routes.post('/movimentacoes-estoque', autorizarPerfis('PROPRIETARIO', 'FUNCIONARIO'), (req, res) =>
  movimentacaoEstoqueController.criar(req, res)
);
routes.delete('/movimentacoes-estoque/:id', autorizarPerfis('PROPRIETARIO'), (req, res) =>
  movimentacaoEstoqueController.deletar(req, res)
);

// --- Serviços & Equipe Técnica ---
routes.get('/servicos', (req, res) => servicoController.listar(req, res));
routes.get('/servicos/:id', (req, res) => servicoController.buscarPorId(req, res));
routes.post('/servicos', autorizarPerfis('PROPRIETARIO', 'FUNCIONARIO'), (req, res) =>
  servicoController.criar(req, res)
);
routes.put('/servicos/:id', autorizarPerfis('PROPRIETARIO', 'FUNCIONARIO'), (req, res) =>
  servicoController.atualizar(req, res)
);
routes.post('/servicos/:id/equipe', autorizarPerfis('PROPRIETARIO', 'FUNCIONARIO'), (req, res) =>
  servicoController.atribuirFuncionario(req, res)
);
routes.delete(
  '/servicos/:id/equipe/:id_usuario',
  autorizarPerfis('PROPRIETARIO', 'FUNCIONARIO'),
  (req, res) => servicoController.removerFuncionario(req, res)
);
routes.delete('/servicos/:id', autorizarPerfis('PROPRIETARIO'), (req, res) =>
  servicoController.deletar(req, res)
);

// --- Vendas ---
routes.get('/vendas', (req, res) => vendaController.listar(req, res));
routes.get('/vendas/:id', (req, res) => vendaController.buscarPorId(req, res));
routes.post('/vendas', autorizarPerfis('PROPRIETARIO', 'FUNCIONARIO'), (req, res) =>
  vendaController.criar(req, res)
);
routes.delete('/vendas/:id', autorizarPerfis('PROPRIETARIO'), (req, res) =>
  vendaController.deletar(req, res)
);

// --- Itens da Venda ---
routes.get('/itens-venda', (req, res) => itemVendaController.listar(req, res));
routes.get('/itens-venda/:id', (req, res) => itemVendaController.buscarPorId(req, res));
routes.post('/itens-venda', autorizarPerfis('PROPRIETARIO', 'FUNCIONARIO'), (req, res) =>
  itemVendaController.adicionar(req, res)
);
routes.put('/itens-venda/:id', autorizarPerfis('PROPRIETARIO', 'FUNCIONARIO'), (req, res) =>
  itemVendaController.atualizar(req, res)
);
routes.delete('/itens-venda/:id', autorizarPerfis('PROPRIETARIO'), (req, res) =>
  itemVendaController.remover(req, res)
);

// --- Pagamentos ---
routes.get('/pagamentos', (req, res) => pagamentoController.listar(req, res));
routes.get('/pagamentos/:id', (req, res) => pagamentoController.buscarPorId(req, res));
routes.post('/pagamentos', autorizarPerfis('PROPRIETARIO', 'FUNCIONARIO'), (req, res) =>
  pagamentoController.criar(req, res)
);
routes.patch('/pagamentos/:id/status', autorizarPerfis('PROPRIETARIO', 'FUNCIONARIO'), (req, res) =>
  pagamentoController.atualizarStatus(req, res)
);
routes.delete('/pagamentos/:id', autorizarPerfis('PROPRIETARIO'), (req, res) =>
  pagamentoController.deletar(req, res)
);

// --- Boletos ---
routes.get('/boletos', (req, res) => boletoController.listar(req, res));
routes.get('/boletos/:id', (req, res) => boletoController.buscarPorId(req, res));
routes.post('/boletos', autorizarPerfis('PROPRIETARIO', 'FUNCIONARIO'), (req, res) =>
  boletoController.criar(req, res)
);
routes.put('/boletos/:id', autorizarPerfis('PROPRIETARIO', 'FUNCIONARIO'), (req, res) =>
  boletoController.atualizar(req, res)
);
routes.delete('/boletos/:id', autorizarPerfis('PROPRIETARIO'), (req, res) =>
  boletoController.deletar(req, res)
);

// --- Despesas ---
routes.get('/despesas', autorizarPerfis('PROPRIETARIO'), (req, res) =>
  despesaController.listar(req, res)
);
routes.get('/despesas/:id', autorizarPerfis('PROPRIETARIO'), (req, res) =>
  despesaController.buscarPorId(req, res)
);
routes.post('/despesas', autorizarPerfis('PROPRIETARIO'), (req, res) =>
  despesaController.criar(req, res)
);
routes.put('/despesas/:id', autorizarPerfis('PROPRIETARIO'), (req, res) =>
  despesaController.atualizar(req, res)
);
routes.delete('/despesas/:id', autorizarPerfis('PROPRIETARIO'), (req, res) =>
  despesaController.deletar(req, res)
);

export { routes };