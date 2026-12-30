import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import RfqModal from "../components/RfqModal";

const formatMoney = (value) => `₹${Number(value || 0).toLocaleString("en-IN", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2
})}`;

const invoiceChargeLabels = {
  packaging: "Packaging",
  originTransport: "Origin transport",
  exportClearance: "Export clearance",
  loading: "Loading",
  freight: "Freight estimate",
  insurance: "Insurance estimate"
};

const BuyerRfqs = () => {
  const [rfqs, setRfqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [isRfqOpen, setIsRfqOpen] = useState(false);
  const [selectingOffer, setSelectingOffer] = useState("");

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

  const acceptOffer = async (rfq, offer) => {
    setSelectingOffer(offer._id);
    try {
      await api.put(`/messages/rfq/${rfq._id}/offers/${offer._id}/accept`);
      toast.success("Supplier selected and an order was created.");
      await fetchRfqs();
    } catch (requestError) {
      toast.error(requestError.response?.data?.message || "Could not select this offer");
    } finally {
      setSelectingOffer("");
    }
  };

  return (
    <>
      <Navbar />
      <main className="container rfq-board">
        <header className="rfq-board-header">
          <div>
            <span className="rfq-board-eyebrow">BUYER SOURCING</span>
            <h1>My sourcing requests</h1>
            <p>Post your requirements once, compare supplier invoices, and choose the offer that works best.</p>
          </div>
          <button className="btn" type="button" onClick={fetchRfqs}>Refresh offers</button>
          <button className="btn" type="button" onClick={() => setIsRfqOpen(true)}>+ Post a request</button>
        </header>

        {isRfqOpen && (
          <RfqModal
            onClose={() => setIsRfqOpen(false)}
            onSubmitted={fetchRfqs}
          />
        )}

        {loading ? (
          <p className="rfq-board-message">Loading your requests…</p>
        ) : error ? (
          <p className="rfq-board-message rfq-board-error" role="alert">{error}</p>
        ) : rfqs.length === 0 ? (
          <section className="rfq-board-empty">
            <h2>No sourcing requests yet</h2>
            <p>Tell suppliers what you need and compare their itemized offers here.</p>
            <button className="btn" type="button" onClick={() => setIsRfqOpen(true)}>Create sourcing request</button>
          </section>
        ) : (
          <div className="rfq-request-list">
            {rfqs.map((rfq) => {
              const selectedOffer = rfq.offers.find(
                (offer) => String(offer._id) === String(rfq.selectedOffer)
              );
              return (
                <article className="rfq-request-card" key={rfq._id}>
                  <div className="rfq-request-heading">
                    <div>
                      <span className={`rfq-status rfq-status-${rfq.status.toLowerCase()}`}>{rfq.status}</span>
                      <h2>{rfq.productCategory}</h2>
                      <p>Posted {new Date(rfq.createdAt).toLocaleDateString()}</p>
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

                  {rfq.offers.length === 0 ? (
                    <p className="rfq-offer-empty">Waiting for suppliers to submit an offer.</p>
                  ) : (
                    <section className="rfq-offers" aria-label="Supplier offers">
                      <h3>Supplier invoices ({rfq.offers.length})</h3>
                      {rfq.offers.map((offer) => {
                        const isSelected = String(rfq.selectedOffer) === String(offer._id);
                        return (
                          <article className={`rfq-offer-card ${isSelected ? "rfq-offer-selected" : ""}`} key={offer._id}>
                            <div className="rfq-offer-topline">
                              <div>
                                <h4>{offer.supplier?.companyName || offer.supplier?.name || "Supplier"}</h4>
                                <span>{offer.invoiceNumber} · {offer.incoterm} — {offer.namedPlace}</span>
                              </div>
                              <strong className="rfq-offer-total">{formatMoney(offer.invoiceTotal)}</strong>
                            </div>
                            <div className="rfq-offer-facts">
                              <span>Unit price: {formatMoney(offer.unitPrice)}</span>
                              <span>Lead time: {offer.leadTimeDays} days</span>
                              <span>Generated: {new Date(offer.generatedAt).toLocaleDateString()}</span>
                            </div>
                            <div className="rfq-invoice-breakdown">
                              <span>Goods subtotal: {formatMoney(Number(offer.unitPrice) * Number(rfq.targetQuantity))}</span>
                              {Object.entries(invoiceChargeLabels)
                                .filter(([key]) => Number(offer.charges?.[key]) > 0)
                                .map(([key, label]) => (
                                  <span key={key}>{label}: {formatMoney(offer.charges[key])}</span>
                                ))}
                            </div>
                            {(Number(offer.charges?.freight) > 0 || Number(offer.charges?.insurance) > 0) && (
                              <p className="rfq-estimate-note">Freight and insurance are estimates and are not included in the invoice total.</p>
                            )}
                            {offer.notes && <p className="rfq-offer-notes">{offer.notes}</p>}
                            <div className="rfq-offer-actions">
                              {isSelected ? (
                                <strong className="rfq-selected-label">Selected supplier</strong>
                              ) : rfq.status === "OPEN" ? (
                                <button
                                  className="btn"
                                  type="button"
                                  disabled={Boolean(selectingOffer)}
                                  onClick={() => acceptOffer(rfq, offer)}
                                >
                                  {selectingOffer === offer._id ? "Selecting…" : "Choose this offer"}
                                </button>
                              ) : null}
                            </div>
                          </article>
                        );
                      })}
                    </section>
                  )}
                  {selectedOffer && (
                    <p className="rfq-awarded-note">
                      You selected {selectedOffer.supplier?.companyName || selectedOffer.supplier?.name || "a supplier"}.
                      Your order and the supplier invoice are now available in My Orders.
                    </p>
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

export default BuyerRfqs;
