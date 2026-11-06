import { useNavigate } from "react-router-dom";
import { useState } from "react";
import api from "../services/api";
import "../style.css";

export default function Login() {
  const navigate = useNavigate();

  const [tipoUsuario, setTipoUsuario] = useState("cliente");
  const [celular, setCelular] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);

  async function fazerLogin() {
    setErro("");

    if (!celular.trim() || !senha) {
      setErro("Informe seu celular e sua senha.");
      return;
    }

    try {
      setCarregando(true);

      const resposta = await api.post("/auth/login", {
        phone: celular.trim(),
        password: senha,
        role: tipoUsuario.toUpperCase(),
      });

      const usuario = resposta.data;

      localStorage.setItem("access_token", usuario.access_token);

      if (
        tipoUsuario === "cliente" &&
        usuario.role?.toUpperCase() !== "CLIENTE"
      ) {
        setErro("Este usuário não possui perfil de cliente.");
        return;
      }

      if (
        tipoUsuario === "manicure" &&
        usuario.role?.toUpperCase() !== "MANICURE"
      ) {
        setErro("Este usuário não possui perfil de manicure.");
        return;
      }

      localStorage.setItem("user_id", String(usuario.id));
      localStorage.setItem("user_role", usuario.role);

      if (usuario.client_id != null) {
        localStorage.setItem("client_id", String(usuario.client_id));
      } else {
        localStorage.removeItem("client_id");
      }

      if (usuario.manicure_id != null) {
        localStorage.setItem("manicure_id", String(usuario.manicure_id));
      } else {
        localStorage.removeItem("manicure_id");
      }

      if (tipoUsuario === "cliente") {
        navigate("/home");
      } else {
        navigate("/painelmanicure");
      }
    } catch (error) {
      console.error("Erro no login:", error);

      setErro(
        error.response?.data?.detail ||
          "Não foi possível fazer login. Verifique o celular e a senha."
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="login">
      <div className="card">
        <h1 className="titulo">Login</h1>

        <label className="label">Celular</label>
        <input
          type="tel"
          placeholder="Digite seu celular"
          className="input"
          value={celular}
          onChange={(e) => setCelular(e.target.value)}
        />

        <label className="label">Senha</label>
        <input
          type="password"
          placeholder="Digite sua senha"
          className="input"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
        />

        <label className="label">Entrar como:</label>

        <select
          className="input"
          value={tipoUsuario}
          onChange={(e) => setTipoUsuario(e.target.value)}
        >
          <option value="cliente">Cliente</option>
          <option value="manicure">Manicure</option>
        </select>

        {erro && <p role="alert">{erro}</p>}

        <button
          className="btn-entrar"
          onClick={fazerLogin}
          disabled={carregando}
        >
          {carregando ? "Entrando..." : "Fazer Login"}
        </button>
      </div>
    </div>
  );
}