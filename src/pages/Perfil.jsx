import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";
import "./Perfil.css";

function Perfil() {
  const navigate = useNavigate();

  const [cliente, setCliente] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregarPerfil() {
      const clientId = localStorage.getItem("client_id");

      if (!clientId) {
        setErro(
          "Não foi possível identificar seu cadastro. Saia da conta e entre novamente."
        );
        setCarregando(false);
        return;
      }

      try {
        const resposta = await api.get(`/clients/${clientId}`);
        setCliente(resposta.data);
      } catch (error) {
        console.error("Erro ao carregar perfil:", error);

        setErro(
          error.response?.data?.detail ||
            "Não foi possível carregar seus dados. Tente novamente."
        );
      } finally {
        setCarregando(false);
      }
    }

    carregarPerfil();
  }, []);

  function editarDados() {
    navigate("/cadastrocliente?modo=editar");
  }

  function sair() {
    localStorage.removeItem("access_token");
    localStorage.removeItem("user_id");
    localStorage.removeItem("user_role");
    localStorage.removeItem("client_id");

    navigate("/");
  }

  return (
    <div className="perfil-container">
      <div className="perfil-card">
        <h2>Meu Perfil</h2>

        {carregando ? (
          <p>Carregando seus dados...</p>
        ) : erro ? (
          <p role="alert" style={{ color: "red" }}>
            {erro}
          </p>
        ) : cliente ? (
          <div className="perfil-info">
            <p>
              <strong>Nome:</strong> {cliente.name}
            </p>

            <p>
              <strong>Celular:</strong> {cliente.phone}
            </p>
          </div>
        ) : null}

        <div className="perfil-botoes">
          <button
            className="perfil-btn"
            onClick={editarDados}
            disabled={carregando || !cliente}
          >
            Editar dados
          </button>

          <button
            className="perfil-btn-outline"
            onClick={sair}
          >
            Sair
          </button>
        </div>
      </div>
    </div>
  );
}

export default Perfil;
    