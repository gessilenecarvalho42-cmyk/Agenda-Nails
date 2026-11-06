import { useNavigate, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";
import api from "../services/api";
import "../style.css";

export default function CadastroCliente() {
  const navigate = useNavigate();
  const location = useLocation();

  const parametros = new URLSearchParams(location.search);
  const modoEdicao = parametros.get("modo") === "editar";

  const [tipoCadastro, setTipoCadastro] = useState("CLIENTE");
  const [nome, setNome] = useState("");
  const [celular, setCelular] = useState("");
  const [senha, setSenha] = useState("");
  const [consentimentoWhatsapp, setConsentimentoWhatsapp] =
    useState(false);

  const [carregando, setCarregando] = useState(modoEdicao);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");

  useEffect(() => {
    if (!modoEdicao) {
      setCarregando(false);
      return;
    }

    async function carregarCliente() {
      setCarregando(true);
      setErro("");

      const clientId = localStorage.getItem("client_id");

      if (!clientId) {
        setErro(
          "Não foi possível identificar seu cadastro. Entre novamente."
        );
        setCarregando(false);
        return;
      }

      try {
        const resposta = await api.get(`/clients/${clientId}`);
        const cliente = resposta.data;

        setNome(cliente.name ?? "");
        setCelular(cliente.phone ?? "");
        setConsentimentoWhatsapp(
          cliente.consent_whatsapp === true
        );
      } catch (error) {
        console.error("Erro ao carregar cliente:", error);

        setErro(
          error.response?.data?.detail ||
            "Não foi possível carregar seus dados."
        );
      } finally {
        setCarregando(false);
      }
    }

    carregarCliente();
  }, [modoEdicao]);

  async function salvarDados(evento) {
    evento.preventDefault();
    setErro("");

    if (!nome.trim() || !celular.trim()) {
      setErro("Preencha seu nome e celular.");
      return;
    }

    if (!modoEdicao && !senha) {
      setErro("Informe uma senha para criar sua conta.");
      return;
    }

    if (!modoEdicao && senha.length < 8) {
      setErro("A senha deve ter pelo menos 8 caracteres.");
      return;
    }

    try {
      setSalvando(true);

      if (modoEdicao) {
        const clientId = localStorage.getItem("client_id");

        if (!clientId) {
          setErro("Cliente não identificado. Entre novamente.");
          return;
        }

        await api.put(`/clients/${clientId}`, {
          name: nome.trim(),
          phone: celular.trim(),
          consent_whatsapp: consentimentoWhatsapp,
        });

        alert("Dados atualizados com sucesso!");
        navigate("/perfil");
      } else {
        await api.post("/auth/register", {
          name: nome.trim(),
          phone: celular.trim(),
          password: senha,
          consent_whatsapp: consentimentoWhatsapp,
          role: tipoCadastro,
        });

        alert(
          tipoCadastro === "MANICURE"
            ? "Conta de manicure criada com sucesso!"
            : "Cadastro realizado com sucesso!"
        );

        navigate("/login");
      }
    } catch (error) {
      console.error("Erro ao salvar dados:", error);

      const detalhe = error.response?.data?.detail;

      setErro(
        typeof detalhe === "string"
          ? detalhe
          : "Não foi possível salvar os dados. Verifique os campos e tente novamente."
      );
    } finally {
      setSalvando(false);
    }
  }

  if (carregando) {
    return (
      <div className="cadastro">
        <div className="card">
          <h1 className="titulo">Editar Perfil</h1>
          <p>Carregando seus dados...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="cadastro">
      <div className="card">
        <h1 className="titulo">
          {modoEdicao
            ? "Editar Perfil"
            : tipoCadastro === "MANICURE"
              ? "Cadastro de Manicure"
              : "Criar Conta"}
        </h1>

        <form onSubmit={salvarDados}>
          {!modoEdicao && (
            <>
              <label className="label" htmlFor="tipoCadastro">
                Tipo de cadastro
              </label>

              <select
                id="tipoCadastro"
                className="input"
                value={tipoCadastro}
                onChange={(evento) =>
                  setTipoCadastro(evento.target.value)
                }
              >
                <option value="CLIENTE">Cliente</option>
                <option value="MANICURE">Manicure</option>
              </select>
            </>
          )}

          <label className="label" htmlFor="nome">
            Nome
          </label>

          <input
            id="nome"
            type="text"
            placeholder="Digite seu nome"
            className="input"
            value={nome}
            onChange={(evento) => setNome(evento.target.value)}
            required
          />

          <label className="label" htmlFor="celular">
            Celular
          </label>

          <input
            id="celular"
            type="tel"
            placeholder="Digite seu celular cadastrado"
            className="input"
            value={celular}
            onChange={(evento) => setCelular(evento.target.value)}
            required
          />

          {!modoEdicao && (
            <>
              <label className="label" htmlFor="senha">
                Senha
              </label>

              <input
                id="senha"
                type="password"
                placeholder="Crie uma senha com 8 caracteres ou mais"
                className="input"
                value={senha}
                onChange={(evento) => setSenha(evento.target.value)}
                minLength={8}
                maxLength={128}
                autoComplete="new-password"
                required
              />
            </>
          )}

          {(modoEdicao || tipoCadastro === "CLIENTE") && (
            <label className="label">
              <input
                type="checkbox"
                checked={consentimentoWhatsapp}
                onChange={(evento) =>
                  setConsentimentoWhatsapp(evento.target.checked)
                }
              />{" "}
              Aceito receber mensagens pelo WhatsApp
            </label>
          )}

          {tipoCadastro === "MANICURE" && !modoEdicao && (
            <p>
              Use o mesmo celular que está cadastrado para sua
              manicure no sistema.
            </p>
          )}

          {erro && (
            <p role="alert" style={{ color: "red" }}>
              {erro}
            </p>
          )}

          <button
            type="submit"
            className="btn-entrar"
            disabled={salvando}
          >
            {salvando
              ? "Salvando..."
              : modoEdicao
                ? "Salvar alterações"
                : tipoCadastro === "MANICURE"
                  ? "Cadastrar manicure"
                  : "Cadastrar"}
          </button>

          <button
            type="button"
            className="btn-entrar"
            onClick={() =>
              navigate(modoEdicao ? "/perfil" : "/login")
            }
            disabled={salvando}
          >
            Voltar
          </button>
        </form>
      </div>
    </div>
  );
}