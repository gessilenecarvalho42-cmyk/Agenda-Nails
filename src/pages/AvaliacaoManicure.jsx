import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./AvaliacoesManicure.css";

export default function AvaliacoesManicure() {
  const navigate = useNavigate();

  const [avaliacoes, setAvaliacoes] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  useEffect(() => {
    carregarAvaliacoes();
  }, []);

  async function carregarAvaliacoes() {
    try {
      const resposta = await api.get("/feedbacks/");
      setAvaliacoes(resposta.data);
    } catch (error) {
      console.error(error);
      setErro("Não foi possível carregar as avaliações.");
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="container-avaliacoes">
      <div className="card-avaliacoes">
        <h1>Minhas Avaliações</h1>

        <p>Confira as avaliações recebidas.</p>

        {carregando && <p>Carregando avaliações...</p>}

        {erro && <p>{erro}</p>}

        {!carregando && !erro && avaliacoes.length === 0 && (
          <p>Você ainda não recebeu avaliações.</p>
        )}

        {avaliacoes.map((item) => (
          <div className="avaliacao-item" key={item.id}>
            <h3>
              {"⭐".repeat(item.rating)}
            </h3>

            <p>
              {item.comment || "Sem comentário."}
            </p>
          </div>
        ))}

        <button onClick={() => navigate("/painelmanicure")}>
          Voltar ao painel
        </button>
      </div>
    </div>
  );
}