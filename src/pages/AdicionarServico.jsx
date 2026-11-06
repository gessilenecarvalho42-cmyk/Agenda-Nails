import { useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./AdicionarServico.css";

export default function AdicionarServico() {
  const navigate = useNavigate();

  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [preco, setPreco] = useState("");
  const [duracao, setDuracao] = useState("");

  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  async function salvarServico(e) {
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

      await api.post("/services/", {
        name: nome.trim(),
        description: descricao.trim(),
        price: Number(preco),
        duration: duracao.trim()
      });

      alert("Serviço cadastrado com sucesso!");
      navigate("/servicosmanicure");

    } catch (error) {
      console.error("Erro ao cadastrar serviço:", error);

      setErro(
        error.response?.data?.detail ||
        "Não foi possível cadastrar o serviço."
      );
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="adicionar-servico">
      <div className="adicionar-servico-card">
        <h1>Adicionar Serviço</h1>

        <p className="subtitulo">
          Cadastre um novo serviço oferecido pela manicure.
        </p>

        <form className="form-servico" onSubmit={salvarServico}>
          <label>Nome do serviço</label>
          <input
            type="text"
            placeholder="Digite o nome do serviço"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />

          <label>Descrição</label>
          <textarea
            placeholder="Digite a descrição do serviço"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
          />

          <label>Preço</label>
          <input
            type="number"
            placeholder="Digite o preço"
            step="0.01"
            min="0.01"
            value={preco}
            onChange={(e) => setPreco(e.target.value)}
          />

          <label>Duração</label>
          <input
            type="text"
            placeholder="Ex.: 60 minutos"
            value={duracao}
            onChange={(e) => setDuracao(e.target.value)}
          />

          {erro && <p className="mensagem-erro">{erro}</p>}

          <button type="submit" disabled={salvando}>
            {salvando ? "Salvando..." : "Salvar serviço"}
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