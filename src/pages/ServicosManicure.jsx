import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./ServicosManicure.css";

export default function ServicosManicure() {
  const navigate = useNavigate();

  const [servicos, setServicos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [excluindo, setExcluindo] = useState(null);

  async function carregarServicos() {
    try {
      setErro("");
      setCarregando(true);

      const resposta = await api.get("/services/minhas");
      setServicos(resposta.data);
    } catch (error) {
      console.error("Erro ao carregar serviços:", error);
      setErro("Não foi possível carregar os serviços cadastrados.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarServicos();
  }, []);

  async function excluirServico(servico) {
    const confirmar = window.confirm(
      `Deseja realmente excluir o serviço "${servico.name}"?`
    );

    if (!confirmar) return;

    try {
      setErro("");
      setExcluindo(servico.id);

      await api.delete(`/services/${servico.id}`);

      alert("Serviço excluído com sucesso!");
      await carregarServicos();
    } catch (error) {
      console.error("Erro ao excluir serviço:", error);

      if (error.response?.status === 409) {
        setErro(
          "Este serviço possui agendamentos vinculados e não pode ser excluído."
        );
      } else {
        setErro(
          error.response?.data?.detail ||
          "Não foi possível excluir o serviço."
        );
      }
    } finally {
      setExcluindo(null);
    }
  }

  return (
    <div className="servicos-manicure">
      <div className="servicos-card">
        <h1>Meus Serviços</h1>

        <p className="subtitulo">
          Cadastre e gerencie os serviços oferecidos.
        </p>

        <button
          className="botao-adicionar"
          onClick={() => navigate("/adicionarservico")}
        >
          Adicionar serviço
        </button>

        <div className="lista-servicos">
          <h2>Serviços cadastrados</h2>

          {carregando && <p>Carregando serviços...</p>}

          {erro && <p className="mensagem-erro">{erro}</p>}

          {!carregando && !erro && servicos.length === 0 && (
            <p>Nenhum serviço cadastrado.</p>
          )}

          {!carregando && servicos.map((servico) => (
            <div className="servico-item" key={servico.id}>
              <h3>{servico.name}</h3>

              <p>{servico.description}</p>

              <p>
                <strong>Preço:</strong>{" "}
                R$ {Number(servico.price).toFixed(2).replace(".", ",")}
              </p>

              <p>
                <strong>Duração:</strong> {servico.duration}
                {!String(servico.duration).toLowerCase().includes("min")
                  ? " minutos"
                  : ""}
              </p>

              <button
                className="botao-editar"
                onClick={() => navigate(`/editarservico/${servico.id}`)}
              >
                Editar
              </button>

              <button
                className="botao-excluir"
                onClick={() => excluirServico(servico)}
                disabled={excluindo === servico.id}
              >
                {excluindo === servico.id ? "Excluindo..." : "Excluir"}
              </button>
            </div>
          ))}
        </div>

        <button
          className="botao-voltar"
          onClick={() => navigate("/painelmanicure")}
        >
          Voltar
        </button>
      </div>
    </div>
  );
}