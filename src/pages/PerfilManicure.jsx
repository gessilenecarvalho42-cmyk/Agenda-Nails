import { useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";
import "./PerfilManicure.css";

export default function PerfilManicure() {
  const navigate = useNavigate();

  const [perfil, setPerfil] = useState({
    nome: "",
    celular: "",
    endereco: "",
    descricao: "",
  });

  const [carregando, setCarregando] = useState(true);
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

        setPerfil({
          nome: resposta.data.name || "",
          celular: resposta.data.phone || "",
          endereco: resposta.data.address || "",
          descricao: resposta.data.description || "",
        });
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

  if (carregando) {
    return <p>Carregando perfil...</p>;
  }

  return (
    <div className="perfil-manicure">
      <div className="perfil-manicure-card">
        <h1>Meu Perfil</h1>

        {erro && <p role="alert">{erro}</p>}

        <div className="dados-perfil">
          <p>
            <strong>Nome:</strong>{" "}
            {perfil.nome || "Não informado"}
          </p>

          <p>
            <strong>Celular:</strong>{" "}
            {perfil.celular || "Não informado"}
          </p>

          <p>
            <strong>Endereço:</strong>{" "}
            {perfil.endereco || "Não informado"}
          </p>

          <p>
            <strong>Descrição dos serviços:</strong>{" "}
            {perfil.descricao || "Não informado"}
          </p>
        </div>

        <button
          type="button"
          onClick={() => navigate("/editarperfilmanicure")}
        >
          Editar dados
        </button>

        <button
          type="button"
          className="botao-voltar"
          onClick={() => navigate("/painelmanicure")}
        >
          Voltar
        </button>
      </div>
    </div>
  );
}