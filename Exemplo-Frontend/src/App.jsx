import { Route, Routes } from "react-router-dom";

import { Login } from "./Componentes/Login/Login";
import { Home } from "./Componentes/home/home.jsx";
import CadastroCliente from "./Componentes/CadastroCliente/CadastroCliente";
import CadastroProduto from "./Componentes/CadastroProduto/CadastroProduto";
import MovimentacaoEstoque from "./Componentes/MovimentacaoEstoque/MovimentacaoEstoque";
import CadastroVendas from "./Componentes/CadastroVendas/CadastroVendas";
import CadastroItem_Venda from "./Componentes/CadastroItem_Venda/CadastroItem_Venda";
import CadastroServico from "./Componentes/CadastroServico/CadastroServico";
import CadastroPagamentos from "./Componentes/CadastroPagamentos/CadastroPagamentos";
import CadastroBoletos from "./Componentes/CadastroBoletos/CadastroBoletos";
import CadastroDespesas from "./Componentes/CadastroDespesas/CadastroDespesas";
import CadastroAdministrador from "./Componentes/CadastroAdministrador/CadastroAdministrador";
import RotaProtegida from "./RotaProtegida";

import "./App.css";

function App() {
  return (
    <Routes>
      {/* Telas públicas */}
      <Route path="/" element={<Login />} />

      {/* Painel da empresa (exige login) */}
      <Route path="/Home" element={<RotaProtegida><Home /></RotaProtegida>} />
      <Route path="/CadastroCliente" element={<RotaProtegida><CadastroCliente /></RotaProtegida>} />
      <Route path="/CadastroProduto" element={<RotaProtegida><CadastroProduto /></RotaProtegida>} />
      <Route path="/MovimentacaoEstoque" element={<RotaProtegida><MovimentacaoEstoque /></RotaProtegida>} />
      <Route path="/CadastroVendas" element={<RotaProtegida><CadastroVendas /></RotaProtegida>} />
      <Route path="/CadastroItem_Venda" element={<RotaProtegida><CadastroItem_Venda /></RotaProtegida>} />
      <Route path="/CadastroServico" element={<RotaProtegida><CadastroServico /></RotaProtegida>} />
      <Route path="/CadastroPagamentos" element={<RotaProtegida><CadastroPagamentos /></RotaProtegida>} />
      <Route path="/CadastroBoletos" element={<RotaProtegida><CadastroBoletos /></RotaProtegida>} />

      {/* Despesas e Usuários: só o proprietário */}
      <Route
        path="/CadastroDespesas"
        element={
          <RotaProtegida perfis={["PROPRIETARIO"]}>
            <CadastroDespesas />
          </RotaProtegida>
        }
      />
      <Route
        path="/CadastroAdministrador"
        element={
          <RotaProtegida perfis={["PROPRIETARIO"]}>
            <CadastroAdministrador />
          </RotaProtegida>
        }
      />
    </Routes>
  );
}

export default App;
