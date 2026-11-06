import { useNavigate } from "react-router-dom";
import "../style.css";

export default function Home() {
  const navigate = useNavigate();

  function sair() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("client_id");
    navigate("/");
  }

  return (
    <div className="home">
      <div className="card">
        <h1 className="titulo">Olá, seja bem-vinda!</h1>

        <img
          src="/unhas.png"
          alt="Unhas decoradas"
          className="banner"
        />

        <button
          className="btn-entrar"
          onClick={() => navigate("/agendamento")}
        >
          Agendar Serviço
        </button>

        <button
          className="btn-outline"
          onClick={() => navigate("/meusagendamentos")}
        >
          Meus Agendamentos
        </button>

        <button
          className="btn-outline"
          onClick={() => navigate("/notificacoes")}
        >
          Minhas Notificações
        </button>

        <button
          className="btn-outline"
          onClick={() => navigate("/perfil")}
        >
          Meu Perfil
        </button>

        <button
          className="btn-outline"
          onClick={sair}
        >
          Sair
        </button>
      </div>

      <footer className="menu-inferior">
        <button onClick={() => navigate("/home")} className="menu-btn">
          🏠 Home
        </button>

        <button onClick={() => navigate("/meusagendamentos")} className="menu-btn">
          📅 Agenda
        </button>

        <button onClick={() => navigate("/perfil")} className="menu-btn">
          👤 Perfil
        </button>
      </footer>
    </div>
  );
}