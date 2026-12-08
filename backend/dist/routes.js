"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.routes = void 0;
const express_1 = require("express");
const authMiddleware_1 = require("./middlewares/authMiddleware");
const AuthController_1 = require("./controllers/AuthController");
const UsuarioController_1 = require("./controllers/UsuarioController");
const ClienteController_1 = require("./controllers/ClienteController");
const ProdutoController_1 = require("./controllers/ProdutoController");
const MovimentacaoEstoqueController_1 = require("./controllers/MovimentacaoEstoqueController");
const ServicoController_1 = require("./controllers/ServicoController");
const VendaController_1 = require("./controllers/VendaController");
const ItemVendaController_1 = require("./controllers/ItemVendaController");
const PagamentoController_1 = require("./controllers/PagamentoController");
const BoletoController_1 = require("./controllers/BoletoController");
const DespesaController_1 = require("./controllers/DespesaController");
const routes = (0, express_1.Router)();
exports.routes = routes;
const authController = new AuthController_1.AuthController();
const usuarioController = new UsuarioController_1.UsuarioController();
const clienteController = new ClienteController_1.ClienteController();
const produtoController = new ProdutoController_1.ProdutoController();
const movimentacaoEstoqueController = new MovimentacaoEstoqueController_1.MovimentacaoEstoqueController();
const servicoController = new ServicoController_1.ServicoController();
const vendaController = new VendaController_1.VendaController();
const itemVendaController = new ItemVendaController_1.ItemVendaController();
const pagamentoController = new PagamentoController_1.PagamentoController();
const boletoController = new BoletoController_1.BoletoController();
const despesaController = new DespesaController_1.DespesaController();
// ==========================================
// ROTAS PÚBLICAS (Sem necessidade de token)
// ==========================================
routes.post('/login', (req, res) => authController.login(req, res));
routes.post('/reset-password', (req, res) => authController.resetPassword(req, res));
routes.post('/usuarios', authMiddleware_1.authMiddleware, (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO'), (req, res) => usuarioController.criar(req, res));
// ==========================================
// ROTAS PROTEGIDAS (Exigem token JWT válido)
// ==========================================
routes.use(authMiddleware_1.authMiddleware);
// --- Usuários ---
routes.get('/usuarios', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO', 'FUNCIONARIO'), (req, res) => usuarioController.listar(req, res));
routes.get('/usuarios/:id', (req, res) => usuarioController.buscarPorId(req, res));
routes.put('/usuarios/:id', (req, res) => usuarioController.atualizar(req, res));
routes.patch('/usuarios/:id/status', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO'), (req, res) => usuarioController.alterarStatus(req, res));
// --- Clientes ---
routes.get('/clientes', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO', 'FUNCIONARIO'), (req, res) => clienteController.listar(req, res));
routes.get('/clientes/:id', (req, res) => clienteController.buscarPorId(req, res));
routes.post('/clientes', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO', 'FUNCIONARIO'), (req, res) => clienteController.criar(req, res));
routes.put('/clientes/:id', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO', 'FUNCIONARIO'), (req, res) => clienteController.atualizar(req, res));
routes.delete('/clientes/:id', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO'), (req, res) => clienteController.deletar(req, res));
// --- Produtos ---
routes.get('/produtos', (req, res) => produtoController.listar(req, res));
routes.get('/produtos/:id', (req, res) => produtoController.buscarPorId(req, res));
routes.post('/produtos', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO', 'FUNCIONARIO'), (req, res) => produtoController.criar(req, res));
routes.put('/produtos/:id', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO', 'FUNCIONARIO'), (req, res) => produtoController.atualizar(req, res));
routes.delete('/produtos/:id', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO'), (req, res) => produtoController.deletar(req, res));
// --- Movimentações de Estoque ---
routes.get('/movimentacoes-estoque', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO', 'FUNCIONARIO'), (req, res) => movimentacaoEstoqueController.listar(req, res));
routes.get('/movimentacoes-estoque/:id', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO', 'FUNCIONARIO'), (req, res) => movimentacaoEstoqueController.buscarPorId(req, res));
routes.post('/movimentacoes-estoque', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO', 'FUNCIONARIO'), (req, res) => movimentacaoEstoqueController.criar(req, res));
routes.delete('/movimentacoes-estoque/:id', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO'), (req, res) => movimentacaoEstoqueController.deletar(req, res));
// --- Serviços & Equipe Técnica ---
routes.get('/servicos', (req, res) => servicoController.listar(req, res));
routes.get('/servicos/:id', (req, res) => servicoController.buscarPorId(req, res));
routes.post('/servicos', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO', 'FUNCIONARIO'), (req, res) => servicoController.criar(req, res));
routes.put('/servicos/:id', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO', 'FUNCIONARIO'), (req, res) => servicoController.atualizar(req, res));
routes.post('/servicos/:id/equipe', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO', 'FUNCIONARIO'), (req, res) => servicoController.atribuirFuncionario(req, res));
routes.delete('/servicos/:id/equipe/:id_usuario', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO', 'FUNCIONARIO'), (req, res) => servicoController.removerFuncionario(req, res));
routes.delete('/servicos/:id', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO'), (req, res) => servicoController.deletar(req, res));
// --- Vendas ---
routes.get('/vendas', (req, res) => vendaController.listar(req, res));
routes.get('/vendas/:id', (req, res) => vendaController.buscarPorId(req, res));
routes.post('/vendas', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO', 'FUNCIONARIO'), (req, res) => vendaController.criar(req, res));
routes.delete('/vendas/:id', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO'), (req, res) => vendaController.deletar(req, res));
// --- Itens da Venda ---
routes.get('/itens-venda', (req, res) => itemVendaController.listar(req, res));
routes.get('/itens-venda/:id', (req, res) => itemVendaController.buscarPorId(req, res));
routes.post('/itens-venda', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO', 'FUNCIONARIO'), (req, res) => itemVendaController.adicionar(req, res));
routes.put('/itens-venda/:id', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO', 'FUNCIONARIO'), (req, res) => itemVendaController.atualizar(req, res));
routes.delete('/itens-venda/:id', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO'), (req, res) => itemVendaController.remover(req, res));
// --- Pagamentos ---
routes.get('/pagamentos', (req, res) => pagamentoController.listar(req, res));
routes.get('/pagamentos/:id', (req, res) => pagamentoController.buscarPorId(req, res));
routes.post('/pagamentos', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO', 'FUNCIONARIO'), (req, res) => pagamentoController.criar(req, res));
routes.patch('/pagamentos/:id/status', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO', 'FUNCIONARIO'), (req, res) => pagamentoController.atualizarStatus(req, res));
routes.delete('/pagamentos/:id', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO'), (req, res) => pagamentoController.deletar(req, res));
// --- Boletos ---
routes.get('/boletos', (req, res) => boletoController.listar(req, res));
routes.get('/boletos/:id', (req, res) => boletoController.buscarPorId(req, res));
routes.post('/boletos', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO', 'FUNCIONARIO'), (req, res) => boletoController.criar(req, res));
routes.put('/boletos/:id', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO', 'FUNCIONARIO'), (req, res) => boletoController.atualizar(req, res));
routes.delete('/boletos/:id', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO'), (req, res) => boletoController.deletar(req, res));
// --- Despesas ---
routes.get('/despesas', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO'), (req, res) => despesaController.listar(req, res));
routes.get('/despesas/:id', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO'), (req, res) => despesaController.buscarPorId(req, res));
routes.post('/despesas', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO'), (req, res) => despesaController.criar(req, res));
routes.put('/despesas/:id', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO'), (req, res) => despesaController.atualizar(req, res));
routes.delete('/despesas/:id', (0, authMiddleware_1.autorizarPerfis)('PROPRIETARIO'), (req, res) => despesaController.deletar(req, res));
