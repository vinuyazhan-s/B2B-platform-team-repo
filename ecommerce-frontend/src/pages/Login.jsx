import api from "../api/axios";
import { AuthContext } from "../context/AuthContext";
import { useContext, useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const Login = () => {
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const [email, setEmail] = useState("buyer@demo.local");
  const [password, setPassword] = useState("Buyer@1234");
  const [loginType, setLoginType] = useState("BUYER");
  const [error, setError] = useState("");

  const handleLogin = async (event) => {
    event?.preventDefault();
    try {
      const res = await api.post("/auth/login", { email, password });
      login(res.data.token, res.data.role);

      if (res.data.role === "ADMIN") navigate("/admin");
      if (res.data.role === "SELLER") navigate("/seller");
      if (res.data.role === "BUYER") navigate("/buyer");
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  const fillDemoAccount = (role) => {
    setError("");
    setLoginType(role);
    if (role === "BUYER") {
      setEmail("buyer@demo.local");
      setPassword("Buyer@1234");
    } else {
      setEmail("electronics@demo.local");
      setPassword("Seller@1234");
    }
  };

  return (
    <div className="center-page">
      <div className="card" style={{ width: "360px" }}>
        <form onSubmit={handleLogin}>
          <h2 className="dashboard-title" style={{ textAlign: "center" }}>
            Login
          </h2>

          {error && (
            <p style={{ color: "red", textAlign: "center" }}>{error}</p>
          )}

          <div style={{ display: "flex", gap: "8px", marginBottom: "12px" }}>
            <button
              type="button"
              onClick={() => fillDemoAccount("BUYER")}
              className="btn"
              style={{
                flex: 1,
                background: loginType === "BUYER" ? "#2563eb" : "#e5e7eb",
                color: loginType === "BUYER" ? "white" : "#111827",
              }}
            >
              Demo Buyer
            </button>
            <button
              type="button"
              onClick={() => fillDemoAccount("SELLER")}
              className="btn"
              style={{
                flex: 1,
                background: loginType === "SELLER" ? "#2563eb" : "#e5e7eb",
                color: loginType === "SELLER" ? "white" : "#111827",
              }}
            >
              Demo Seller
            </button>
          </div>

          <input
            className="input"
            placeholder="Email"
            autoComplete="username"
            value={email}
            onChange={(e) => {
              setEmail(e.target.value);
              setLoginType("CUSTOM");
            }}
            required
          />
          <input
            type="password"
            className="input"
            placeholder="Password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => {
              setPassword(e.target.value);
              setLoginType("CUSTOM");
            }}
            required
          />

          <button
            className="btn btn-primary"
            style={{ width: "100%" }}
            type="submit"
          >
            Login
          </button>

          <p style={{ textAlign: "center", marginTop: "12px" }}>
            Don’t have an account?{" "}
            <Link to="/register" className="link">
              Register
            </Link>
          </p>
          <p
            style={{ textAlign: "center", marginTop: "12px", marginBottom: 0 }}
          >
            <Link to="/" className="link">
              ← Back to Home
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Login;
