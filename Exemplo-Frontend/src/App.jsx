import { Route, Routes } from "react-router-dom";

import { Login } from "./Componentes/Login/Login";
import PrimeiroAcesso from "./Componentes/PrimeiroAcesso/PrimeiroAcesso";
import { Home } from "./Componentes/home/home.jsx";
import CadastroCliente from "./Componentes/CadastroCliente/CadastroCliente";
import CadastroProduto from "./Componentes/CadastroProduto/CadastroProduto";
import CadastroVendas from "./Componentes/CadastroVendas/CadastroVendas";
import CadastroItem_Venda from "./Componentes/CadastroItem_Venda/CadastroItem_Venda";
import CadastroServico from "./Componentes/CadastroServico/CadastroServico";
import CadastroBoletos from "./Componentes/CadastroBoletos/CadastroBoletos";
import CadastroAdministrador from "./Componentes/CadastroAdministrador/CadastroAdministrador";
import RotaProtegida from "./RotaProtegida";

import "./App.css";

function App() {
  return (
    <Routes>
      {/* Telas públicas */}
      <Route path="/" element={<Login />} />
      <Route path="/PrimeiroAcesso" element={<PrimeiroAcesso />} />

      {/* Painel da empresa (exige login) */}
      <Route path="/Home" element={<RotaProtegida><Home /></RotaProtegida>} />
      <Route path="/CadastroCliente" element={<RotaProtegida><CadastroCliente /></RotaProtegida>} />
      <Route path="/CadastroProduto" element={<RotaProtegida><CadastroProduto /></RotaProtegida>} />
      <Route path="/CadastroVendas" element={<RotaProtegida><CadastroVendas /></RotaProtegida>} />
      <Route path="/CadastroItem_Venda" element={<RotaProtegida><CadastroItem_Venda /></RotaProtegida>} />
      <Route path="/CadastroServico" element={<RotaProtegida><CadastroServico /></RotaProtegida>} />
      <Route path="/CadastroBoletos" element={<RotaProtegida><CadastroBoletos /></RotaProtegida>} />

      {/* Usuários da empresa: só o proprietário */}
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