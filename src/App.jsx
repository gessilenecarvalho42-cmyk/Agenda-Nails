import { BrowserRouter, Routes, Route } from "react-router-dom";

import BoasVindas from "./pages/BoasVindas";
import Login from "./pages/Login";
import CadastroCliente from "./pages/CadastroCliente";
import Home from "./pages/Home";
import Agendamento from "./pages/Agendamento";
import ConfirmarAgendamento from "./pages/ConfirmarAgendamento";
import MeusAgendamentos from "./pages/MeusAgendamentos";
import Perfil from "./pages/Perfil";

import PainelManicure from "./pages/PainelManicure";
import AgendamentosManicure from "./pages/AgendamentosManicure";
import ServicosManicure from "./pages/ServicosManicure";
import AdicionarServico from "./pages/AdicionarServico";
import EditarServico from "./pages/EditarServico";
import PerfilManicure from "./pages/PerfilManicure";
import EditarPerfilManicure from "./pages/EditarPerfilManicure";
import MinhaDisponibilidade from "./pages/MinhaDisponibilidade";
import Notificacoes from "./pages/Notificacoes";
import AvaliacoesManicure from "./pages/AvaliacaoManicure";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<BoasVindas />} />
        <Route path="/login" element={<Login />} />
        <Route path="/cadastrocliente" element={<CadastroCliente />} />

        <Route path="/home" element={<Home />} />
        <Route path="/agendamento" element={<Agendamento />} />
        <Route path="/confirmar" element={<ConfirmarAgendamento />} />
        <Route path="/meusagendamentos" element={<MeusAgendamentos />} />
        <Route path="/perfil" element={<Perfil />} />

        <Route path="/painelmanicure" element={<PainelManicure />} />
        <Route path="/agendamentosmanicure" element={<AgendamentosManicure />} />
        <Route path="/servicosmanicure" element={<ServicosManicure />} />
        <Route path="/adicionarservico" element={<AdicionarServico />} />
        <Route path="/editarservico/:id" element={<EditarServico />} />
        <Route path="/perfilmanicure" element={<PerfilManicure />} />
        <Route path="/editarperfilmanicure" element={<EditarPerfilManicure />} />
        <Route path="/minhadisponibilidade" element={<MinhaDisponibilidade />} />

        <Route path="/notificacoes" element={<Notificacoes />} />
        <Route path="/avaliacoesmanicure" element={<AvaliacoesManicure />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;