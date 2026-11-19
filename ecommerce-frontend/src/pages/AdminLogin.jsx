import { useContext, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../context/AuthContext";
import api from "../api/axios";

export default function AdminLogin() {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleLogin = async event => {
    event.preventDefault();
    setError("");
    try {
      // Include email for compatibility with a backend process that has not reloaded yet.
      const response = await api.post("/auth/login", { username, email: username, password });
      if (response.data.role !== "ADMIN") {
        setError("This login is for administrators only.");
        return;
      }
      login(response.data.token, response.data.role);
      navigate("/admin");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="center-page">
      <form onSubmit={handleLogin} className="card" style={{ width: 360 }}>
        <h2 className="dashboard-title" style={{ textAlign: "center" }}>Admin Login</h2>
        {error && <p role="alert" style={{ color: "red", textAlign: "center" }}>{error}</p>}
        <input className="input" placeholder="Admin name" autoComplete="username" value={username} onChange={event => setUsername(event.target.value)} required />
        <input className="input" type="password" placeholder="Password" autoComplete="current-password" value={password} onChange={event => setPassword(event.target.value)} required />
        <button className="btn btn-primary" style={{ width: "100%" }} type="submit">Login as Admin</button>
        <p style={{ textAlign: "center", marginTop: 12 }}><Link to="/" className="link">Back to home</Link></p>
      </form>
    </div>
  );
}
