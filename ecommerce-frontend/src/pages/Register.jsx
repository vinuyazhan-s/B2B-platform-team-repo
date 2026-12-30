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
  const [gstVerification, setGstVerification] = useState(null);
  const [gstError, setGstError] = useState("");
  const [verifyingGst, setVerifyingGst] = useState(false);

  const verifyGstin = async () => {
    const gstin = form.gstNumber.trim().toUpperCase();
    if (gstVerification?.gstin === gstin) return;
    if (!/^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/.test(gstin)) {
      setGstVerification(null);
      setGstError("Enter a valid 15-character GSTIN to verify it.");
      return;
    }

    setVerifyingGst(true);
    setGstError("");
    setGstVerification(null);
    try {
      const { data } = await api.post("/auth/verify-gstin", { gstin });
      setGstVerification(data);
      setForm((current) => ({
        ...current,
        companyName: current.companyName || data.tradeName || data.legalName,
        companyAddress: current.companyAddress || data.registeredAddress,
      }));
    } catch (requestError) {
      setGstError(requestError.response?.data?.message || "Could not verify this GSTIN");
    } finally {
      setVerifyingGst(false);
    }
  };

  const handleRegister = async () => {
    setError("");
    setMessage("");
    try {
      const { data } = await api.post("/auth/register", form);
      if (form.role === "SELLER") {
        const status = data.gstVerification?.status || "NOT_VERIFIED";
        setGstVerification(data.gstVerification);
        setMessage(`Seller application submitted. GST status: ${status}. An admin will review your company information.`);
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
              disabled={verifyingGst}
              onChange={e => {
                setForm({ ...form, gstNumber: e.target.value.toUpperCase() });
                setGstVerification(null);
                setGstError("");
              }}
              onBlur={verifyGstin}
              pattern="[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]"
              title="Enter a valid 15-character GST number"
              maxLength={15}
              required
            />
            {verifyingGst && <p role="status">Checking GST registration…</p>}
            {gstError && <p role="alert" style={{ color: "red" }}>{gstError}</p>}
            {gstVerification && (
              <div role="status" className={`gst-verification-result ${gstVerification.status === "VERIFIED" ? "gst-verification-active" : "gst-verification-inactive"}`}>
                <strong>GST status: {gstVerification.taxpayerStatus} ({gstVerification.status})</strong>
                {gstVerification.legalName && <span>Legal name: {gstVerification.legalName}</span>}
                {gstVerification.tradeName && <span>Trade name: {gstVerification.tradeName}</span>}
                {gstVerification.registeredAddress && <span>Registered address: {gstVerification.registeredAddress}</span>}
              </div>
            )}
          </>
        )}

        <button className="btn btn-primary" style={{ width: "100%" }} onClick={handleRegister} disabled={verifyingGst}>
          {verifyingGst ? "Verifying GSTIN…" : "Register"}
        </button>

        <p style={{ textAlign: "center", marginTop: "12px" }}>
          Already have an account? <Link to="/" className="link">Login</Link>
        </p>
      </motion.div>
    </div>
  );
};

export default Register;
