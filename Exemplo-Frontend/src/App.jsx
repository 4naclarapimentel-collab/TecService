import { Route, Routes } from "react-router-dom";

import { Login } from "./Componentes/Login/Login";
import { Home } from "./Componentes/home/home.jsx";
import CadastroCliente from "./Componentes/CadastroCliente/CadastroCliente";
import CadastroProduto from "./Componentes/CadastroProduto/CadastroProduto";
import CadastroVendas from "./Componentes/CadastroVendas/CadastroVendas";
import CadastroItem_Venda from "./Componentes/CadastroItem_Venda/CadastroItem_Venda";
import CadastroServico from "./Componentes/CadastroServico/CadastroServico";
import CadastroAdministrador from "./Componentes/CadastroAdministrador/CadastroAdministrador";
import CadastroBoletos from "./Componentes/CadastroBoletos/CadastroBoletos";

import "./App.css";

function App() {
  return (
    <Routes>
      {/* Tela Inicial: Login */}
      <Route path="/" element={<Login />} />

      {/* Painel Principal */}
      <Route path="/Home" element={<Home />} />

      {/* Cadastros */}
      <Route path="/CadastroCliente" element={<CadastroCliente />} />
      <Route path="/CadastroProduto" element={<CadastroProduto />} />
      <Route path="/CadastroVendas" element={<CadastroVendas />} />
      <Route path="/CadastroItem_Venda" element={<CadastroItem_Venda />} />
      <Route path="/CadastroServico" element={<CadastroServico />} />
      <Route path="/CadastroAdministrador" element={<CadastroAdministrador />} />
      <Route path="/CadastroBoletos" element={<CadastroBoletos />} />
    </Routes>
  );
}

export default App;