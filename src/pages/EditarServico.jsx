import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../services/api";
import "./EditarServico.css";

export default function EditarServico() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [preco, setPreco] = useState("");
  const [duracao, setDuracao] = useState("");

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    async function carregarServico() {
      try {
        const resposta = await api.get(`/services/${id}`);
        const servico = resposta.data;

        setNome(servico.name);
        setDescricao(servico.description);
        setPreco(servico.price);
        setDuracao(servico.duration);
      } catch (error) {
        console.error("Erro ao carregar serviço:", error);
        setErro("Não foi possível carregar os dados do serviço.");
      } finally {
        setCarregando(false);
      }
    }

    carregarServico();
  }, [id]);

  async function salvarAlteracoes(e) {
    e.preventDefault();
    setErro("");

    if (!nome.trim() || !descricao.trim() || !preco || !duracao.trim()) {
      setErro("Preencha todos os campos.");
      return;
    }

    if (Number(preco) <= 0) {
      setErro("Informe um preço válido.");
      return;
    }

    try {
      setSalvando(true);

      await api.put(`/services/${id}`, {
        name: nome.trim(),
        description: descricao.trim(),
        price: Number(preco),
        duration: duracao.trim()
      });

      alert("Serviço atualizado com sucesso!");
      navigate("/servicosmanicure");

    } catch (error) {
      console.error("Erro ao atualizar serviço:", error);
      setErro(
        error.response?.data?.detail ||
        "Não foi possível atualizar o serviço."
      );
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return <p>Carregando serviço...</p>;
  }

  return (
    <div className="editar-servico">
      <div className="editar-servico-card">
        <h1>Editar Serviço</h1>

        <p className="subtitulo">
          Atualize as informações do serviço.
        </p>

        {erro && <p className="mensagem-erro">{erro}</p>}

        <form className="form-editar-servico" onSubmit={salvarAlteracoes}>
          <label>Nome do serviço</label>
          <input
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />

          <label>Descrição</label>
          <textarea
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
          />

          <label>Preço</label>
          <input
            type="number"
            min="0.01"
            step="0.01"
            value={preco}
            onChange={(e) => setPreco(e.target.value)}
          />

          <label>Duração</label>
          <input
            type="text"
            value={duracao}
            onChange={(e) => setDuracao(e.target.value)}
          />

          <button type="submit" disabled={salvando}>
            {salvando ? "Salvando..." : "Salvar alterações"}
          </button>

          <button
            type="button"
            className="botao-voltar"
            onClick={() => navigate("/servicosmanicure")}
          >
            Voltar
          </button>
        </form>
      </div>
    </div>
  );
}