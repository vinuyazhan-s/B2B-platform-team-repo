import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import api from "../api/axios";

const RfqModal = ({ onClose, onSubmitted }) => {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    productCategory: "",
    targetQuantity: "",
    incoterm: "EXW",
    destination: "",
    notes: ""
  });
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  const submitRfq = async (event) => {
    event.preventDefault();
    if (sending) return;

    if (!localStorage.getItem("token")) {
      toast.info("Please log in to request a quote");
      onClose();
      navigate("/login");
      return;
    }

    setSending(true);
    try {
      await api.post("/messages/rfq", {
        ...form,
        targetQuantity: Number(form.targetQuantity)
      });
      toast.success("Your quote request has been sent");
      onSubmitted?.();
      onClose();
    } catch (error) {
      if (error.response?.status === 401) {
        toast.info("Please log in to request a quote");
        onClose();
        navigate("/login");
      } else {
        toast.error(error.response?.data?.message || "Could not send quote request");
      }
    } finally {
      setSending(false);
    }
  };

  return (
    <div
      className="rfq-modal-backdrop"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section className="rfq-modal" role="dialog" aria-modal="true" aria-labelledby="rfq-title">
        <button className="rfq-modal-close" type="button" aria-label="Close quote request" onClick={onClose}>×</button>
        <p className="rfq-modal-eyebrow">Quick RFQ</p>
        <h2 id="rfq-title">Request a bulk quote</h2>
        <p className="rfq-modal-intro">Share what you need and suppliers can prepare a custom EXW or FOB quote.</p>

        <form className="rfq-form" onSubmit={submitRfq}>
          <label>
            Product or category
            <input
              type="text"
              maxLength={160}
              value={form.productCategory}
              onChange={(event) => setForm({ ...form, productCategory: event.target.value })}
              placeholder="e.g. Cotton kitchen towels"
              required
            />
          </label>
          <div className="rfq-form-row">
            <label>
              Target quantity
              <input
                type="number"
                min="1"
                step="1"
                value={form.targetQuantity}
                onChange={(event) => setForm({ ...form, targetQuantity: event.target.value })}
                placeholder="e.g. 500"
                required
              />
            </label>
            <label>
              Incoterm
              <select value={form.incoterm} onChange={(event) => setForm({ ...form, incoterm: event.target.value })}>
                <option value="EXW">EXW</option>
                <option value="FOB">FOB</option>
              </select>
            </label>
          </div>
          <label>
            Delivery destination
            <input
              type="text"
              maxLength={300}
              value={form.destination}
              onChange={(event) => setForm({ ...form, destination: event.target.value })}
              placeholder="City, country, or delivery port"
              required
            />
          </label>
          <label>
            Specifications and details <span className="rfq-optional">(optional)</span>
            <textarea
              rows="4"
              maxLength={2000}
              value={form.notes}
              onChange={(event) => setForm({ ...form, notes: event.target.value })}
              placeholder="Materials, dimensions, quality requirements, packaging, timing, or other details"
            />
          </label>
          <div className="rfq-form-actions">
            <button className="rfq-cancel-btn" type="button" onClick={onClose}>Cancel</button>
            <button className="rfq-submit-btn" type="submit" disabled={sending}>
              {sending ? "Sending…" : "Send quote request"}
            </button>
          </div>
        </form>
      </section>
    </div>
  );
};

export default RfqModal;
