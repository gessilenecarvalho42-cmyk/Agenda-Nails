import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../services/api";
import "./PainelManicure.css";

const diasSemana = [
  "Segunda-feira",
  "Terça-feira",
  "Quarta-feira",
  "Quinta-feira",
  "Sexta-feira",
  "Sábado",
  "Domingo",
];

const formularioInicial = {
  weekday: "0",
  start_time: "08:00",
  end_time: "17:00",
  break_start: "12:00",
  break_end: "13:00",
  active: true,
};

export default function MinhaDisponibilidade() {
  const navigate = useNavigate();

  const [disponibilidades, setDisponibilidades] = useState([]);
  const [formulario, setFormulario] = useState(formularioInicial);
  const [editando, setEditando] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const [erro, setErro] = useState("");

  async function carregarDisponibilidades() {
    try {
      setErro("");
      const resposta = await api.get("/availability/");
      setDisponibilidades(resposta.data);
    } catch (error) {
      console.error(error);
      setErro("Não foi possível carregar os horários.");
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarDisponibilidades();
  }, []);

  function atualizarCampo(e) {
    const { name, value, type, checked } = e.target;

    setFormulario((anterior) => ({
      ...anterior,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function salvar(e) {
    e.preventDefault();

    setMensagem("");
    setErro("");

    if (
      formulario.start_time >= formulario.end_time
    ) {
      setErro("O início deve ser anterior ao término.");
      return;
    }

    if (
      Boolean(formulario.break_start) !==
      Boolean(formulario.break_end)
    ) {
      setErro("Informe o início e o fim do intervalo.");
      return;
    }

    const dados = {
      start_time: formulario.start_time,
      end_time: formulario.end_time,
      break_start: formulario.break_start || null,
      break_end: formulario.break_end || null,
      active: formulario.active,
    };

    if (
      dados.break_start &&
      !(
        dados.start_time < dados.break_start &&
        dados.break_start < dados.break_end &&
        dados.break_end < dados.end_time
      )
    ) {
      setErro("O intervalo deve estar dentro do expediente.");
      return;
    }

    try {
      setSalvando(true);

      if (editando !== null) {
        await api.put(
          `/availability/${editando}`,
          dados
        );
        setMensagem("Disponibilidade atualizada!");
      } else {
        await api.post("/availability/", {
          weekday: Number(formulario.weekday),
          ...dados,
        });
        setMensagem("Disponibilidade cadastrada!");
      }

      setFormulario(formularioInicial);
      setEditando(null);
      await carregarDisponibilidades();

    } catch (error) {
      console.error(error);

      setErro(
        error.response?.data?.detail ||
        "Não foi possível salvar a disponibilidade."
      );
    } finally {
      setSalvando(false);
    }
  }

  function editar(item) {
    setEditando(item.id);

    setFormulario({
      weekday: String(item.weekday),
      start_time: String(item.start_time).slice(0, 5),
      end_time: String(item.end_time).slice(0, 5),
      break_start: item.break_start
        ? String(item.break_start).slice(0, 5)
        : "",
      break_end: item.break_end
        ? String(item.break_end).slice(0, 5)
        : "",
      active: item.active,
    });

    setMensagem("");
    setErro("");
  }

  async function excluir(id) {
    const confirmar = window.confirm(
      "Deseja realmente excluir esta disponibilidade?"
    );

    if (!confirmar) return;

    try {
      setErro("");
      setMensagem("");

      await api.delete(`/availability/${id}`);

      setMensagem("Disponibilidade excluída!");

      if (editando === id) {
        cancelarEdicao();
      }

      await carregarDisponibilidades();

    } catch (error) {
      console.error(error);
      setErro(
        error.response?.data?.detail ||
        "Não foi possível excluir."
      );
    }
  }

  function cancelarEdicao() {
    setEditando(null);
    setFormulario(formularioInicial);
    setErro("");
  }

  return (
    <div className="painel-manicure">
      <div className="painel-card">
        <h1>Minha Disponibilidade</h1>

        <p>
          Cadastre os dias e horários em que você atende.
        </p>

        {mensagem && <p style={{ color: "green" }}>{mensagem}</p>}
        {erro && <p style={{ color: "red" }}>{erro}</p>}

        <form onSubmit={salvar}>
          <h3>
            {editando !== null
              ? "Editar horário"
              : "Cadastrar horário"}
          </h3>

          <label>Dia da semana</label>
          <select
            name="weekday"
            value={formulario.weekday}
            onChange={atualizarCampo}
            disabled={editando !== null}
            required
          >
            {diasSemana.map((dia, indice) => (
              <option key={indice} value={indice}>
                {dia}
              </option>
            ))}
          </select>

          <label>Início do expediente</label>
          <input
            type="time"
            name="start_time"
            value={formulario.start_time}
            onChange={atualizarCampo}
            required
          />

          <label>Fim do expediente</label>
          <input
            type="time"
            name="end_time"
            value={formulario.end_time}
            onChange={atualizarCampo}
            required
          />

          <label>Início do intervalo</label>
          <input
            type="time"
            name="break_start"
            value={formulario.break_start}
            onChange={atualizarCampo}
          />

          <label>Fim do intervalo</label>
          <input
            type="time"
            name="break_end"
            value={formulario.break_end}
            onChange={atualizarCampo}
          />

          <label>
            <input
              type="checkbox"
              name="active"
              checked={formulario.active}
              onChange={atualizarCampo}
            />
            Disponibilidade ativa
          </label>

          <button type="submit" disabled={salvando}>
            {salvando
              ? "Salvando..."
              : editando !== null
              ? "Salvar alterações"
              : "Cadastrar horário"}
          </button>

          {editando !== null && (
            <button type="button" onClick={cancelarEdicao}>
              Cancelar edição
            </button>
          )}
        </form>

        <hr />

        <h3>Horários cadastrados</h3>

        {carregando && <p>Carregando...</p>}

        {!carregando && disponibilidades.length === 0 && (
          <p>Nenhum horário cadastrado.</p>
        )}

        {disponibilidades.map((item) => (
          <div key={item.id}>
            <p>
              <strong>
                {diasSemana[item.weekday]}
              </strong>
            </p>

            <p>
              Expediente: {String(item.start_time).slice(0, 5)}
              {" às "}
              {String(item.end_time).slice(0, 5)}
            </p>

            <p>
              Intervalo:{" "}
              {item.break_start
                ? `${String(item.break_start).slice(0, 5)} às ${String(item.break_end).slice(0, 5)}`
                : "Sem intervalo"}
            </p>

            <p>
              Situação: {item.active ? "Ativo" : "Inativo"}
            </p>

            <button
              type="button"
              onClick={() => editar(item)}
            >
              Editar
            </button>

            <button
              type="button"
              onClick={() => excluir(item.id)}
            >
              Excluir
            </button>

            <hr />
          </div>
        ))}

        <button
          type="button"
          onClick={() => navigate("/painelmanicure")}
        >
          Voltar
        </button>
      </div>
    </div>
  );
}