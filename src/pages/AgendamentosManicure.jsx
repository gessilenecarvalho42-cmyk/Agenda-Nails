import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./PainelManicure.css";

export default function AgendamentosManicure() {
  const navigate = useNavigate();

  const [agendamentos, setAgendamentos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregarAgendamentos() {
      try {
        const resposta = await api.get("/appointments/minha-agenda");
        setAgendamentos(resposta.data);
      } catch (error) {
        console.error("Erro ao carregar agendamentos:", error);
        setErro("Não foi possível carregar os agendamentos.");
      } finally {
        setCarregando(false);
      }
    }

    carregarAgendamentos();
  }, []);

  function formatarData(data) {
    if (!data) return "Não informada";

    const [ano, mes, dia] = data.split("-");
    return `${dia}/${mes}/${ano}`;
  }

  return (
    <div className="painel-manicure">
      <div className="painel-card">
        <h1>Meus Agendamentos</h1>
        <p>Confira os horários agendados pelas clientes.</p>

        {carregando && <p>Carregando agendamentos...</p>}

        {erro && <p>{erro}</p>}

        {!carregando && !erro && agendamentos.length === 0 && (
          <p>Nenhum agendamento encontrado.</p>
        )}

        {!carregando &&
          !erro &&
          agendamentos.map((item) => (
            <div key={item.id} className="agendamento-item">
              <p>
                <strong>Cliente:</strong>{" "}
                {item.client?.name || "Cliente não identificada"}
              </p>

              <p>
                <strong>Serviço:</strong>{" "}
                {item.service?.name || "Não informado"}
              </p>

              <p>
                <strong>Data:</strong> {formatarData(item.date)}
              </p>

              <p>
                <strong>Horário:</strong>{" "}
                {String(item.time).slice(0, 5)}
              </p>

              <p>
                <strong>Status:</strong> {item.status}
              </p>

              <hr />
            </div>
          ))}

        <button onClick={() => navigate("/painelmanicure")}>
          Voltar
        </button>
      </div>
    </div>
  );
}