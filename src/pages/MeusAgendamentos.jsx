import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./MeusAgendamentos.css";

export default function MeusAgendamentos() {
  const navigate = useNavigate();

  const [agendamentos, setAgendamentos] = useState([]);
  const [avaliacoes, setAvaliacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [cancelando, setCancelando] = useState(null);
  const [enviando, setEnviando] = useState(null);
  const [notas, setNotas] = useState({});
  const [comentarios, setComentarios] = useState({});
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  useEffect(() => {
    carregarAgendamentos();
  }, []);

  async function carregarAgendamentos() {
    try {
      setErro("");

      const [respostaAgendamentos, respostaAvaliacoes] =
        await Promise.all([
          api.get("/appointments/"),
          api.get("/feedbacks/minhas")
        ]);

      setAgendamentos(respostaAgendamentos.data);
      setAvaliacoes(respostaAvaliacoes.data);
    } catch (error) {
      console.error(error);
      setErro(
        error.response?.data?.detail ||
        "Não foi possível carregar os agendamentos."
      );
    } finally {
      setCarregando(false);
    }
  }

  function formatarData(data) {
    if (!data) return "";

    const partes = String(data).slice(0, 10).split("-");
    return `${partes[2]}/${partes[1]}/${partes[0]}`;
  }

  function atendimentoFinalizado(item) {
    const dataHora = new Date(
      `${item.date}T${String(item.time).slice(0, 8)}`
    );

    return dataHora <= new Date();
  }

  async function cancelarAgendamento(id) {
    const confirmar = window.confirm(
      "Deseja realmente cancelar este agendamento?"
    );

    if (!confirmar) return;

    try {
      setCancelando(id);
      setErro("");
      setMensagem("");

      await api.put(`/appointments/${id}/cancelar`);

      setMensagem("Agendamento cancelado com sucesso!");

      await carregarAgendamentos();
    } catch (error) {
      console.error(error);
      setErro(
        error.response?.data?.detail ||
        "Não foi possível cancelar o agendamento."
      );
    } finally {
      setCancelando(null);
    }
  }

  async function avaliarAgendamento(id) {
    const nota = Number(notas[id]);

    if (!nota || nota < 1 || nota > 5) {
      setErro("Selecione uma nota de 1 a 5 estrelas.");
      return;
    }

    try {
      setEnviando(id);
      setErro("");
      setMensagem("");

      await api.post("/feedbacks/", {
        appointment_id: id,
        rating: nota,
        comment: comentarios[id] || null
      });

      setMensagem("Avaliação enviada com sucesso!");

      await carregarAgendamentos();
    } catch (error) {
      console.error(error);
      setErro(
        error.response?.data?.detail ||
        "Não foi possível enviar a avaliação."
      );
    } finally {
      setEnviando(null);
    }
  }

  return (
    <div className="container-agendamento">
      <div className="card-agendamento">
        <h1 className="titulo">Meus Agendamentos</h1>

        <p>Confira os horários marcados com você.</p>

        {mensagem && (
          <p style={{ color: "green" }}>{mensagem}</p>
        )}

        {erro && (
          <p role="alert" style={{ color: "red" }}>
            {erro}
          </p>
        )}

        {carregando && <p>Carregando agendamentos...</p>}

        {!carregando && !erro && agendamentos.length === 0 && (
          <p>Você ainda não possui agendamentos.</p>
        )}

        {!carregando && agendamentos.map((item) => {
          const avaliacaoExistente = avaliacoes.find(
            (avaliacao) =>
              avaliacao.appointment_id === item.id
          );

          return (
            <div key={item.id} className="agendamento-item">
              <h3>
                {item.service?.name || "Serviço não informado"}
              </h3>

              <p>Data: {formatarData(item.date)}</p>

              <p>
                Horário: {String(item.time).slice(0, 5)}
              </p>

              <p>Status: {item.status}</p>

              {item.status === "CANCELADO" ? (
                <p>Este agendamento foi cancelado.</p>
              ) : (
                <>
                  {!atendimentoFinalizado(item) ? (
                    <button
                      type="button"
                      onClick={() => cancelarAgendamento(item.id)}
                      disabled={cancelando !== null}
                    >
                      {cancelando === item.id
                        ? "Cancelando..."
                        : "Cancelar agendamento"}
                    </button>
                  ) : avaliacaoExistente ? (
                    <p>
                      Avaliação enviada: {"⭐".repeat(
                        avaliacaoExistente.rating
                      )}
                    </p>
                  ) : (
                    <div className="avaliacao">
                      <h3>Avalie seu atendimento</h3>

                      <label>Nota:</label>

                      <select
                        value={notas[item.id] || ""}
                        onChange={(e) =>
                          setNotas({
                            ...notas,
                            [item.id]: e.target.value
                          })
                        }
                      >
                        <option value="">Selecione</option>
                        <option value="1">⭐ 1 estrela</option>
                        <option value="2">⭐⭐ 2 estrelas</option>
                        <option value="3">⭐⭐⭐ 3 estrelas</option>
                        <option value="4">⭐⭐⭐⭐ 4 estrelas</option>
                        <option value="5">⭐⭐⭐⭐⭐ 5 estrelas</option>
                      </select>

                      <textarea
                        placeholder="Deixe seu comentário (opcional)"
                        value={comentarios[item.id] || ""}
                        onChange={(e) =>
                          setComentarios({
                            ...comentarios,
                            [item.id]: e.target.value
                          })
                        }
                      />

                      <button
                        type="button"
                        onClick={() => avaliarAgendamento(item.id)}
                        disabled={enviando !== null}
                      >
                        {enviando === item.id
                          ? "Enviando..."
                          : "Enviar avaliação"}
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          );
        })}

        <button
          type="button"
          className="btn-voltar"
          onClick={() => navigate("/home")}
        >
          Voltar ao início
        </button>
      </div>
    </div>
  );
}