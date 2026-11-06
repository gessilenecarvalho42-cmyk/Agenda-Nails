import { useNavigate, useSearchParams } from "react-router-dom";
import { useState } from "react";
import api from "../services/api";
import "./ConfirmarAgendamento.css";

export default function ConfirmarAgendamento() {
  const navigate = useNavigate();
  const [params] = useSearchParams();

  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  const data = params.get("data") || "";
  const hora = params.get("hora") || "";
  const servico = params.get("servico") || "";
  const serviceId = Number(params.get("service_id"));
  const manicureId = Number(params.get("manicure_id"));
  const manicure = params.get("manicure") || "";

  const nomesServicos = {
    manicure: "Manicure simples",
    pedicure: "Pedicure",
    alongamento: "Alongamento de unhas",
  };

  async function handleConfirmar() {
    if (salvando) return;

    setErro("");

    if (!data || !hora || !serviceId || !manicureId) {
      setErro("Os dados estão incompletos. Volte e preencha o formulário.");
      return;
    }

    const clientId = Number(localStorage.getItem("client_id"));

    if (!Number.isInteger(clientId) || clientId <= 0) {
      setErro("Não identificamos seu cliente. Verifique seu login.");
      return;
    }

    setSalvando(true);

    try {
      await api.post("/appointments/", {
        date: data,
        time: hora,
        status: "CONFIRMADO",
        client_id: clientId,
        manicure_id: manicureId,
        service_id: serviceId,
      });

      // Usa exatamente a rota cadastrada no App.jsx
      navigate("/meusagendamentos", { replace: true });
    } catch (error) {
      console.error(
        "Erro ao salvar agendamento:",
        error.response?.data || error
      );

      setErro(
        error.response?.data?.detail
          ? JSON.stringify(error.response.data.detail)
          : "Não foi possível salvar o agendamento."
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="container-confirmacao">
      <div className="card-confirmacao">
        <h1>Confirmar agendamento</h1>

        <p>
          <strong>Serviço:</strong>{" "}
          {nomesServicos[servico] || servico}
        </p>

        <p><strong>Data:</strong> {data}</p>
        <p><strong>Horário:</strong> {hora}</p>
        <p><strong>Manicure:</strong> {manicure}</p>

        {erro && (
          <p role="alert" style={{ color: "red" }}>
            {erro}
          </p>
        )}

        <button
          type="button"
          onClick={handleConfirmar}
          disabled={salvando}
        >
          {salvando ? "Salvando..." : "Confirmar agendamento"}
        </button>

        <button
          type="button"
          onClick={() => navigate("/agendamento")}
          disabled={salvando}
        >
          Voltar
        </button>
      </div>
    </div>
  );
}