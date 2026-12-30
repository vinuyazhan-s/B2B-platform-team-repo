import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../api/axios";
import Navbar from "../components/Navbar";

const emptyCharges = {
  packaging: "0",
  originTransport: "0",
  exportClearance: "0",
  loading: "0",
  freight: "0",
  insurance: "0"
};

const chargeLabels = {
  packaging: "Packaging",
  originTransport: "Origin transport",
  exportClearance: "Export clearance",
  loading: "Loading",
  freight: "Freight estimate",
  insurance: "Insurance estimate"
};

const formatMoney = (value) => `₹${Number(value || 0).toLocaleString("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})}`;

const SellerRfqs = () => {
  const [rfqs, setRfqs] = useState([]);
  const [forms, setForms] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState("");

  const fetchRfqs = useCallback(async () => {
    try {
      const { data } = await api.get("/messages/rfq");
      setRfqs(data);
      setError("");
    } catch (requestError) {
      setError(requestError.response?.data?.message || "Could not load sourcing requests");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchRfqs();
  }, [fetchRfqs]);

  const getForm = (rfq) => forms[rfq._id] || {
    unitPrice: "",
    incoterm: rfq.incoterm || "EXW",
    namedPlace: rfq.destination || "",
    leadTimeDays: "14",
    notes: "",
    charges: { ...emptyCharges }
  };

  const updateForm = (rfq, key, value) => {
    setForms((current) => ({
      ...current,
      [rfq._id]: { ...getForm(rfq), [key]: value }
    }));
  };

  const updateCharge = (rfq, key, value) => {
    const form = getForm(rfq);
    setForms((current) => ({
      ...current,
      [rfq._id]: {
        ...form,
        charges: { ...form.charges, [key]: value }
      }
    }));
  };

  const submitOffer = async (rfq) => {
    const form = getForm(rfq);
    setSubmitting(rfq._id);
    try {
      await api.post(`/messages/rfq/${rfq._id}/offers`, {
        ...form,
        unitPrice: Number(form.unitPrice),
        leadTimeDays: Number(form.leadTimeDays),
        charges: Object.fromEntries(
          Object.entries(form.charges).map(([key, value]) => [key, Number(value)])
        )
      });
      toast.success("Your pro-forma invoice was sent to the buyer");
      await fetchRfqs();
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Could not submit your invoice");
    } finally {
      setSubmitting("");
    }
  };

  return (
    <>
      <Navbar />
      <main className="container rfq-board">
        <header className="rfq-board-header rfq-seller-header">
          <div>
            <span className="rfq-board-eyebrow">SUPPLIER OPPORTUNITIES</span>
            <h1>Buyer sourcing requests</h1>
            <p>Review open requirements and send a competitive, itemized pro-forma invoice.</p>
          </div>
          <button className="btn" type="button" onClick={fetchRfqs}>Refresh requests</button>
        </header>

        {loading ? (
          <p className="rfq-board-message">Loading open requests…</p>
        ) : error ? (
          <p className="rfq-board-message rfq-board-error" role="alert">{error}</p>
        ) : rfqs.length === 0 ? (
          <section className="rfq-board-empty">
            <h2>No open sourcing requests</h2>
            <p>New buyer requirements will appear here when they are posted.</p>
          </section>
        ) : (
          <div className="rfq-request-list">
            {rfqs.map((rfq) => {
              const offer = rfq.offers[0];
              const isSelected = offer && String(rfq.selectedOffer) === String(offer._id);
              const form = getForm(rfq);
              return (
                <article className="rfq-request-card" key={rfq._id}>
                  <div className="rfq-request-heading">
                    <div>
                      <span className={`rfq-status rfq-status-${rfq.status.toLowerCase()}`}>{rfq.status}</span>
                      <h2>{rfq.productCategory}</h2>
                      <p>Request from {rfq.requester?.companyName || rfq.requester?.name || "Buyer"} · {new Date(rfq.createdAt).toLocaleDateString()}</p>
                    </div>
                    <div className="rfq-request-summary">
                      <strong>{Number(rfq.targetQuantity).toLocaleString()} units</strong>
                      <span>{rfq.incoterm} requested</span>
                    </div>
                  </div>

                  <dl className="rfq-detail-grid">
                    <div><dt>Delivery destination</dt><dd>{rfq.destination}</dd></div>
                    <div><dt>Specifications</dt><dd>{rfq.notes || "No additional specifications"}</dd></div>
                  </dl>

                  {offer ? (
                    <div className={`rfq-seller-existing ${isSelected ? "rfq-offer-selected" : ""}`}>
                      <strong>{isSelected ? "Your offer was selected" : "Your invoice has been submitted"}</strong>
                      <span>{offer.invoiceNumber} · {formatMoney(offer.invoiceTotal)} · {offer.leadTimeDays} days lead time</span>
                    </div>
                  ) : rfq.status === "OPEN" ? (
                    <section className="rfq-offer-form">
                      <h3>Prepare your pro-forma invoice</h3>
                      <form className="rfq-offer-form-fields" onSubmit={(event) => { event.preventDefault(); submitOffer(rfq); }}>
                      <div className="rfq-form-grid">
                        <label>Unit price (₹)
                          <input type="number" min="0.01" step="0.01" value={form.unitPrice} onChange={(event) => updateForm(rfq, "unitPrice", event.target.value)} required />
                        </label>
                        <label>Incoterm
                          <select value={form.incoterm} onChange={(event) => updateForm(rfq, "incoterm", event.target.value)}>
                            <option value="EXW">EXW</option>
                            <option value="FOB">FOB</option>
                          </select>
                        </label>
                        <label>Named place or port
                          <input maxLength={200} value={form.namedPlace} onChange={(event) => updateForm(rfq, "namedPlace", event.target.value)} required />
                        </label>
                        <label>Lead time (days)
                          <input type="number" min="1" step="1" value={form.leadTimeDays} onChange={(event) => updateForm(rfq, "leadTimeDays", event.target.value)} required />
                        </label>
                      </div>
                      <div className="rfq-charge-grid">
                        {Object.entries(chargeLabels).map(([key, label]) => (
                          <label key={key}>{label} (₹)
                            <input type="number" min="0" step="0.01" value={form.charges[key]} onChange={(event) => updateCharge(rfq, key, event.target.value)} />
                          </label>
                        ))}
                      </div>
                      <label className="rfq-offer-notes-field">Offer notes <span className="rfq-optional">(optional)</span>
                        <textarea rows="3" maxLength={2000} value={form.notes} onChange={(event) => updateForm(rfq, "notes", event.target.value)} placeholder="Add product availability, packaging, or other offer details" />
                      </label>
                      <button className="btn" type="submit" disabled={submitting === rfq._id}>
                        {submitting === rfq._id ? "Sending invoice…" : "Send pro-forma invoice"}
                      </button>
                      </form>
                    </section>
                  ) : (
                    <p className="rfq-offer-empty">This request has already been awarded.</p>
                  )}
                </article>
              );
            })}
          </div>
        )}
      </main>
    </>
  );
};

export default SellerRfqs;
