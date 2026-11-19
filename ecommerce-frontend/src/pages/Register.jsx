import { motion } from "framer-motion";
import api from "../api/axios";
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const Register = () => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "BUYER",
    companyName: "",
    companyAddress: "",
    gstNumber: ""
  });
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  const handleRegister = async () => {
    setError("");
    setMessage("");
    try {
      await api.post("/auth/register", form);
      if (form.role === "SELLER") {
        setMessage("Seller application submitted. An admin will review your company information and GST number before approving your account.");
      } else {
        navigate("/");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="center-page">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="card" style={{ width: "380px" }}>
        <h2 className="dashboard-title" style={{ textAlign: "center" }}>Register</h2>

        {error && <p role="alert" style={{ color: "red" }}>{error}</p>}
        {message && <p role="status" style={{ color: "#047857" }}>{message}</p>}
        <input className="input" placeholder="Name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
        <input className="input" type="email" placeholder="Email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
        <input type="password" className="input" placeholder="Password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} required />

        <select className="input" value={form.role} onChange={e => setForm({ ...form, role: e.target.value })}>
          <option value="BUYER">Buyer</option>
          <option value="SELLER">Seller</option>
        </select>

        {form.role === "SELLER" && (
          <>
            <input className="input" placeholder="Company name" value={form.companyName} onChange={e => setForm({ ...form, companyName: e.target.value })} required />
            <textarea className="input" placeholder="Company address" value={form.companyAddress} onChange={e => setForm({ ...form, companyAddress: e.target.value })} required />
            <input
              className="input"
              placeholder="GST number (15 characters)"
              value={form.gstNumber}
              onChange={e => setForm({ ...form, gstNumber: e.target.value.toUpperCase() })}
              pattern="[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]"
              title="Enter a valid 15-character GST number"
              maxLength={15}
              required
            />
          </>
        )}

        <button className="btn btn-primary" style={{ width: "100%" }} onClick={handleRegister}>
          Register
        </button>

        <p style={{ textAlign: "center", marginTop: "12px" }}>
          Already have an account? <Link to="/" className="link">Login</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
