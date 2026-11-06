import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import axios from "axios";
import "./Agendamento.css";

export default function Agendamento() {
  const navigate = useNavigate();

  const [manicures, setManicures] = useState([]);
  const [servicos, setServicos] = useState([]);
  const [data, setData] = useState("");
  const [manicureId, setManicureId] = useState("");
  const [serviceId, setServiceId] = useState("");
  const [horarios, setHorarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [carregandoHorarios, setCarregandoHorarios] = useState(false);
  const [erro, setErro] = useState("");
  const [horaSelecionada, setHoraSelecionada] = useState("");

  const servicosDaManicure = servicos.filter(
    (servico) => String(servico.manicure_id) === String(manicureId)
  );

  const hoje = new Date();
  const dataMinima = [
    hoje.getFullYear(),
    String(hoje.getMonth() + 1).padStart(2, "0"),
    String(hoje.getDate()).padStart(2, "0"),
  ].join("-");

  useEffect(() => {
    async function carregarDados() {
      try {
        setCarregando(true);
        setErro("");

        const [respostaManicures, respostaServicos] =
          await Promise.all([
            axios.get("http://127.0.0.1:8000/api/manicures/"),
            axios.get("http://127.0.0.1:8000/api/services/"),
          ]);

        setManicures(
          respostaManicures.data.filter(
            (manicure) => manicure.active === true
          )
        );

        setServicos(
          respostaServicos.data.filter(
            (servico) => servico.active === true
          )
        );
      } catch (error) {
        console.error("Erro ao carregar dados:", error);
        setErro("Não foi possível carregar as manicures e os serviços.");
      } finally {
        setCarregando(false);
      }
    }

    carregarDados();
  }, []);

  useEffect(() => {
    setServiceId("");
    setHoraSelecionada("");
    setHorarios([]);
  }, [manicureId]);

  useEffect(() => {
    async function carregarHorarios() {
      if (!data || !manicureId || !serviceId) {
        setHorarios([]);
        return;
      }

      try {
        setCarregandoHorarios(true);
        setErro("");
        setHorarios([]);

        const resposta = await axios.get(
          "http://127.0.0.1:8000/api/availability/slots",
          {
            params: {
              manicure_id: manicureId,
              service_id: serviceId,
              data,
            },
          }
        );

        setHorarios(
          Array.isArray(resposta.data) ? resposta.data : []
        );
      } catch (error) {
        console.error("Erro ao carregar horários:", error);
        setHorarios([]);
        setErro("Não foi possível consultar os horários disponíveis.");
      } finally {
        setCarregandoHorarios(false);
      }
    }

    carregarHorarios();
  }, [data, manicureId, serviceId]);

  const handleSubmit = (e) => {
    e.preventDefault();

    if (!data || !manicureId || !serviceId || !horaSelecionada) {
      alert("Preencha todos os campos para continuar.");
      return;
    }

    const servicoSelecionado = servicosDaManicure.find(
      (item) => String(item.id) === String(serviceId)
    );

    const manicureSelecionada = manicures.find(
      (item) => String(item.id) === String(manicureId)
    );

    if (!servicoSelecionado || !manicureSelecionada) {
      alert("Selecione um serviço e uma manicure válidos.");
      return;
    }

    const parametros = new URLSearchParams({
      data,
      hora: horaSelecionada,
      servico: servicoSelecionado.name,
      service_id: String(servicoSelecionado.id),
      manicure_id: String(manicureSelecionada.id),
      manicure: manicureSelecionada.name,
    });

    navigate(`/confirmar?${parametros.toString()}`);
  };

  return (
    <div className="container-agendamento">
      <div className="card-agendamento">
        <div className="formulario-agendamento">
          <h1 className="titulo">Agendar Serviço</h1>

          <div className="imagem-agendamento">
            <img src="/unhas.png" alt="Unhas decoradas" />
          </div>

          <form onSubmit={handleSubmit}>
            <label htmlFor="data">Data:</label>
            <input
              id="data"
              name="data"
              type="date"
              min={dataMinima}
              value={data}
              onChange={(e) => {
                setData(e.target.value);
                setHoraSelecionada("");
              }}
              required
            />

            <label htmlFor="manicure">Escolha a manicure:</label>
            <select
              id="manicure"
              name="manicure"
              value={manicureId}
              onChange={(e) => setManicureId(e.target.value)}
              required
              disabled={carregando || manicures.length === 0}
            >
              <option value="">
                {carregando
                  ? "Carregando profissionais..."
                  : "Selecione uma manicure"}
              </option>

              {manicures.map((manicure) => (
                <option key={manicure.id} value={manicure.id}>
                  {manicure.name}
                </option>
              ))}
            </select>

            <label htmlFor="servico">Serviço:</label>
            <select
              id="servico"
              name="servico"
              value={serviceId}
              onChange={(e) => {
                setServiceId(e.target.value);
                setHoraSelecionada("");
              }}
              required
              disabled={!manicureId || servicosDaManicure.length === 0}
            >
              <option value="">
                {!manicureId
                  ? "Escolha primeiro a manicure"
                  : servicosDaManicure.length === 0
                    ? "Nenhum serviço disponível"
                    : "Selecione um serviço"}
              </option>

              {servicosDaManicure.map((servico) => (
                <option key={servico.id} value={servico.id}>
                  {servico.name} - R$ {Number(servico.price).toFixed(2).replace(".", ",")}
                </option>
              ))}
            </select>

            <label htmlFor="hora">Horário disponível:</label>
            <select
              id="hora"
              name="hora"
              value={horaSelecionada}
              onChange={(e) => setHoraSelecionada(e.target.value)}
              required
              disabled={
                !data ||
                !serviceId ||
                carregandoHorarios ||
                horarios.length === 0
              }
            >
              <option value="">
                {carregandoHorarios
                  ? "Consultando horários..."
                  : !data || !serviceId
                    ? "Selecione data e serviço"
                    : horarios.length === 0
                      ? "Nenhum horário disponível"
                      : "Selecione um horário"}
              </option>

              {horarios.map((horario) => (
                <option key={horario} value={horario}>
                  {horario}
                </option>
              ))}
            </select>

            {erro && (
              <p role="alert" style={{ color: "red" }}>
                {erro}
              </p>
            )}

            <button
              type="submit"
              disabled={
                carregando ||
                carregandoHorarios ||
                !horaSelecionada
              }
            >
              Continuar
            </button>

            <button
              type="button"
              onClick={() => navigate("/home")}
              style={{ marginTop: "10px" }}
            >
              Voltar
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}