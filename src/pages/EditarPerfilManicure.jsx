import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";
import "./EditarPerfilManicure.css";

export default function EditarPerfilManicure() {
  const navigate = useNavigate();

  const [nome, setNome] = useState("");
  const [celular, setCelular] = useState("");
  const [endereco, setEndereco] = useState("");
  const [descricao, setDescricao] = useState("");

  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  const manicureId = localStorage.getItem("manicure_id");

  useEffect(() => {
    async function carregarPerfil() {
      if (!manicureId) {
        setErro("Não foi possível identificar a manicure conectada.");
        setCarregando(false);
        return;
      }

      try {
        const resposta = await api.get(`/manicures/${manicureId}`);

        setNome(resposta.data.name || "");
        setCelular(resposta.data.phone || "");
        setEndereco(resposta.data.address || "");
        setDescricao(resposta.data.description || "");
      } catch (error) {
        console.error("Erro ao carregar perfil:", error);
        setErro(
          error.response?.data?.detail ||
          "Não foi possível carregar os dados do perfil."
        );
      } finally {
        setCarregando(false);
      }
    }

    carregarPerfil();
  }, [manicureId]);

  async function salvarAlteracoes() {
    setErro("");

    if (!nome.trim() || !celular.trim()) {
      setErro("Preencha o nome e o celular.");
      return;
    }

    if (!manicureId) {
      setErro("Manicure não identificada.");
      return;
    }

    try {
      setSalvando(true);

      await api.put(`/manicures/${manicureId}`, {
        name: nome.trim(),
        phone: celular.trim(),
        address: endereco.trim(),
        description: descricao.trim(),
      });

      navigate("/perfilmanicure");
    } catch (error) {
      console.error("Erro ao atualizar perfil:", error);
      setErro(
        error.response?.data?.detail ||
        "Não foi possível salvar as alterações."
      );
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return <p>Carregando perfil...</p>;
  }

  return (
    <div className="editar-perfil-manicure">
      <div className="editar-perfil-card">
        <h1>Editar Perfil</h1>

        <div className="form-perfil">
          <label>Nome</label>
          <input
            type="text"
            placeholder="Digite seu nome"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
          />

          <label>Celular</label>
          <input
            type="tel"
            placeholder="Digite seu celular"
            value={celular}
            onChange={(e) => setCelular(e.target.value)}
          />

          <label>Endereço</label>
          <input
            type="text"
            placeholder="Digite seu endereço"
            value={endereco}
            onChange={(e) => setEndereco(e.target.value)}
          />

          <label>Descrição dos serviços</label>
          <textarea
            placeholder="Descreva os serviços que você oferece"
            value={descricao}
            onChange={(e) => setDescricao(e.target.value)}
          />

          {erro && <p role="alert">{erro}</p>}

          <button
            type="button"
            onClick={salvarAlteracoes}
            disabled={salvando}
          >
            {salvando ? "Salvando..." : "Salvar alterações"}
          </button>

          <button
            type="button"
            className="botao-voltar"
            onClick={() => navigate("/perfilmanicure")}
          >
            Voltar
          </button>
        </div>
      </div>
    </div>
  );
}