import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./Notificacoes.css";

export default function Notificacoes() {
  const navigate = useNavigate();

  const [notificacoes, setNotificacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(null);
  const [erro, setErro] = useState("");

  useEffect(() => {
    carregarNotificacoes();
  }, []);

  async function carregarNotificacoes() {
    try {
      setErro("");
      const resposta = await api.get("/notifications/minhas");
      setNotificacoes(resposta.data);
    } catch (error) {
      console.error(error);
      setErro(
        error.response?.data?.detail ||
        "Não foi possível carregar as notificações."
      );
    } finally {
      setCarregando(false);
    }
  }

  async function marcarComoLida(id) {
    try {
      setAtualizando(id);
      setErro("");

      const resposta = await api.put(
        `/notifications/${id}/ler`
      );

      setNotificacoes((anteriores) =>
        anteriores.map((item) =>
          item.id === id ? resposta.data : item
        )
      );
    } catch (error) {
      console.error(error);
      setErro("Não foi possível atualizar a notificação.");
    } finally {
      setAtualizando(null);
    }
  }

  function formatarData(data) {
    if (!data) return "";

    return new Date(data).toLocaleString("pt-BR");
  }

  return (
    <div className="container-notificacoes">
      <div className="card-notificacoes">

        <h1 className="titulo">Minhas Notificações</h1>

        <p>Confira as atualizações dos seus agendamentos.</p>

        {erro && (
          <p className="mensagem-erro" role="alert">
            {erro}
          </p>
        )}

        {carregando && (
          <p>Carregando notificações...</p>
        )}

        {!carregando && notificacoes.length === 0 && (
          <p>Você não possui notificações.</p>
        )}

        {!carregando && notificacoes.map((item) => (
          <div
            key={item.id}
            className={`notificacao-item ${
              item.read ? "notificacao-lida" : "notificacao-nao-lida"
            }`}
          >
            <h3>Agendamento</h3>

            <p>{item.message}</p>

            <p className="data-notificacao">
              {formatarData(item.sent_date)}
            </p>

            <p className="status-notificacao">
              Status: {item.read ? "Lida" : "Não lida"}
            </p>

            {!item.read && (
              <button
                type="button"
                onClick={() => marcarComoLida(item.id)}
                disabled={atualizando !== null}
              >
                {atualizando === item.id
                  ? "Atualizando..."
                  : "Marcar como lida"}
              </button>
            )}
          </div>
        ))}

        <button
          type="button"
          className="btn-voltar"
          onClick={() => navigate(-1)}
        >
          Voltar
        </button>

      </div>
    </div>
  );
}