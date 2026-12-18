
import { useState } from "react";

const API_URL = "https://blue-antelope-598493.hostingersite.com";

type AdminLoginProps = {
  onLogin: (token: string) => void;
};

export default function AdminLogin({ onLogin }: AdminLoginProps) {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ username, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || "Usuario o contraseña incorrectos"
        );
      }

      if (!data.access_token) {
        throw new Error(
          "El servidor no devolvió el token de acceso"
        );
      }

      onLogin(data.access_token);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "No se pudo iniciar sesión"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="admin-login">
      <form className="admin-login-form" onSubmit={handleSubmit}>
        <h1>Administración</h1>
        <p>Ingresá tus credenciales para continuar.</p>

        <label htmlFor="admin-username">Usuario</label>
        <input
          id="admin-username"
          type="text"
          value={username}
          onChange={(event) => setUsername(event.target.value)}
          autoComplete="username"
          required
        />

        <label htmlFor="admin-password">Contraseña</label>
        <input
          id="admin-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          required
        />

        {error && (
          <p className="admin-login-error">{error}</p>
        )}

        <button type="submit" disabled={loading}>
          {loading ? "Ingresando..." : "Ingresar"}
        </button>

        <button
          type="button"
          className="admin-back-button"
          onClick={() => (window.location.href = "/")}
        >
          ← Volver al inicio
        </button>
      </form>
    </main>
  );
}
