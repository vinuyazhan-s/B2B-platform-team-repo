import { useEffect, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import { toast } from "react-toastify";
import OrderMessages from "../components/OrderMessages";

const currencies = [
  "INR",
  "USD",
  "EUR",
  "GBP",
  "JPY",
  "AUD",
  "CAD",
  "CNY",
  "AED",
  "SGD",
];

function InvoiceCurrencyConverter({ onApply }) {
  const [amount, setAmount] = useState("1");
  const [from, setFrom] = useState("USD");
  const [to, setTo] = useState("INR");
  const [charge, setCharge] = useState("packaging");
  const [conversion, setConversion] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const convert = async (event) => {
    event.preventDefault();
    setLoading(true);
    setError("");
    setConversion(null);
    try {
      const response = await api.get("/currency/convert", {
        params: { amount, from, to },
      });
      setConversion(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message || "Conversion failed. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="invoice-currency-converter">
      <h4>💱 Currency calculator</h4>
      <p>
        Convert a charge to INR, then add the result to the selected invoice
        field.
      </p>
      <form onSubmit={convert}>
        <label className="currency-field">
          Amount
          <input
            className="seller-form-input"
            type="number"
            min="0.000001"
            step="any"
            value={amount}
            onChange={(event) => setAmount(event.target.value)}
            required
          />
        </label>
        <div className="currency-select-row">
          <label className="currency-field">
            From
            <select
              className="seller-form-input"
              value={from}
              onChange={(event) => setFrom(event.target.value)}
            >
              {currencies.map((code) => (
                <option key={code}>{code}</option>
              ))}
            </select>
          </label>
          <label className="currency-field">
            To
            <select
              className="seller-form-input"
              value={to}
              onChange={(event) => setTo(event.target.value)}
            >
              {currencies.map((code) => (
                <option key={code}>{code}</option>
              ))}
            </select>
          </label>
        </div>
        <label className="currency-field">
          Add converted amount to
          <select
            className="seller-form-input"
            value={charge}
            onChange={(event) => setCharge(event.target.value)}
          >
            <option value="packaging">Packaging</option>
            <option value="originTransport">Transport to port</option>
            <option value="exportClearance">Export clearance</option>
            <option value="loading">Loading on vessel</option>
            <option value="freight">Main freight estimate</option>
            <option value="insurance">Insurance estimate</option>
          </select>
        </label>
        <button className="btn" type="submit" disabled={loading}>
          {loading ? "Converting…" : "Convert"}
        </button>
      </form>
      {error && (
        <p className="currency-error" role="alert">
          {error}
        </p>
      )}
      {conversion && (
        <div className="currency-result" aria-live="polite">
          <strong>
            {conversion.amount} {conversion.from} ={" "}
            {conversion.result.toLocaleString(undefined, {
              maximumFractionDigits: 2,
            })}{" "}
            {conversion.to}
          </strong>
          <span>
            Rate: 1 {conversion.from} ={" "}
            {conversion.rate.toLocaleString(undefined, {
              maximumFractionDigits: 6,
            })}{" "}
            {conversion.to}
            {conversion.date ? ` · ${conversion.date}` : ""}
          </span>
          <button
            className="seller-update-stock-btn"
            type="button"
            onClick={() => onApply(charge, conversion.result.toFixed(2))}
          >
            Use this amount
          </button>
        </div>
      )}
    </div>
  );
}

const emptyCharges = {
  packaging: "0",
  originTransport: "0",
  exportClearance: "0",
  loading: "0",
  freight: "0",
  insurance: "0",
};

const SellerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [invoiceForms, setInvoiceForms] = useState({});
  const [openInvoiceId, setOpenInvoiceId] = useState(null);
  const [printInvoiceId, setPrintInvoiceId] = useState(null);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const response = await api.get("/order/seller");
      setOrders(response.data);
      setInvoiceForms(
        Object.fromEntries(
          response.data.map((order) => [
            order._id,
            {
              incoterm: order.invoice?.incoterm || "EXW",
              namedPlace: order.invoice?.namedPlace || "",
              charges: {
                ...emptyCharges,
                ...Object.fromEntries(
                  Object.entries(order.invoice?.charges || {}).map(
                    ([key, value]) => [key, String(value)],
                  ),
                ),
              },
            },
          ]),
        ),
      );
    } catch {
      toast.error("Failed to load orders");
    }
  };

  const approveOrder = async (orderId) => {
    try {
      await api.put(`/order/approve/${orderId}`);
      toast.success("Order approved");
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || "Approval failed");
    }
  };

  const updateInvoice = (orderId, key, value) => {
    setInvoiceForms((previous) => ({
      ...previous,
      [orderId]: { ...previous[orderId], [key]: value },
    }));
  };

  const updateCharge = (orderId, key, value) => {
    setInvoiceForms((previous) => ({
      ...previous,
      [orderId]: {
        ...previous[orderId],
        charges: { ...previous[orderId].charges, [key]: value },
      },
    }));
  };

  const invoiceTotal = (order) => {
    const form = invoiceForms[order._id];
    const storedGoodsTotal = Number(order.totalAmount);
    const goodsTotal =
      Number.isFinite(storedGoodsTotal) && storedGoodsTotal > 0
        ? storedGoodsTotal
        : order.items.reduce(
            (sum, item) =>
              sum +
              Number(item.price || item.product?.price || 0) *
                Number(item.quantity || 0),
            0,
          );
    if (!form) return goodsTotal;
    const charge = (key) => Number(form.charges[key]) || 0;
    const sellerSideCharges =
      form.incoterm === "FOB"
        ? charge("packaging") +
          charge("originTransport") +
          charge("exportClearance") +
          charge("loading")
        : charge("packaging");
    return goodsTotal + sellerSideCharges;
  };

  const saveInvoice = async (order) => {
    try {
      const form = invoiceForms[order._id];
      const response = await api.put(`/order/${order._id}/invoice`, form);
      toast.success(`Invoice ${response.data.invoice.invoiceNumber} saved`);
      setOpenInvoiceId(null);
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not save invoice");
    }
  };

  const printInvoice = (orderId) => {
    setPrintInvoiceId(orderId);
    window.setTimeout(() => window.print(), 0);
  };

  const chargeInput = (orderId, field, label) => (
    <label className="invoice-field" key={field}>
      {label} (₹)
      <input
        className="seller-form-input"
        type="number"
        min="0"
        step="0.01"
        value={invoiceForms[orderId]?.charges[field] ?? "0"}
        onChange={(event) => updateCharge(orderId, field, event.target.value)}
      />
    </label>
  );

  return (
    <>
      <Navbar />
      <div className="container seller-orders-page">
        <div className="seller-header">
          <h2>📋 Customer Orders</h2>
        </div>

        {orders.length === 0 ? (
          <div className="seller-empty-state">
            <p>📭 No orders available yet</p>
          </div>
        ) : (
          orders.map((order) => {
            const form = invoiceForms[order._id] || {
              incoterm: "EXW",
              namedPlace: "",
              charges: emptyCharges,
            };
            const invoice = order.invoice;
            const charges = invoice?.charges || {};
            const storedGoodsTotal = Number(order.totalAmount);
            const goodsTotal =
              Number.isFinite(storedGoodsTotal) && storedGoodsTotal > 0
                ? storedGoodsTotal
                : order.items.reduce(
                    (sum, item) =>
                      sum +
                      Number(item.price || item.product?.price || 0) *
                        Number(item.quantity || 0),
                    0,
                  );
            const storedInvoiceTotal = Number(invoice?.invoiceTotal);
            const displayedInvoiceTotal =
              Number.isFinite(storedInvoiceTotal) && storedInvoiceTotal > 0
                ? storedInvoiceTotal
                : goodsTotal +
                  Number(charges.packaging || 0) +
                  (invoice?.incoterm === "FOB"
                    ? Number(charges.originTransport || 0) +
                      Number(charges.exportClearance || 0) +
                      Number(charges.loading || 0)
                    : 0);
            return (
              <div key={order._id} className="seller-order-card">
                <div className="seller-order-info">
                  <div>
                    <strong>👤 Buyer</strong>
                    <p>
                      {order.buyer?.name || "Buyer"} ·{" "}
                      {order.buyer?.email || "Unknown email"}
                    </p>
                  </div>
                  <div>
                    <strong>📍 Address</strong>
                    <p>{order.address || "N/A"}</p>
                  </div>
                  <div>
                    <strong>📱 Mobile</strong>
                    <p>{order.mobile || "N/A"}</p>
                  </div>
                </div>

                <div className="seller-order-items">
                  <h4>🛍️ Order Items</h4>
                  {order.items.map((item, index) => (
                    <div key={index} className="seller-order-item">
                      <p>
                        <strong>
                          {item.product?.name || item.name || "Product removed"}
                        </strong>
                      </p>
                      <p>
                        Quantity: {item.quantity} × ₹{item.price} = ₹
                        {item.quantity * item.price}
                      </p>
                    </div>
                  ))}
                </div>
                <p className="seller-order-total">
                  💰 Goods total: ₹ {order.totalAmount}
                </p>
                <p style={{ marginBottom: 16 }}>
                  <strong>Status: </strong>
                  <span
                    className={`seller-order-status ${order.status === "APPROVED" ? "approved" : order.status === "REJECTED" ? "rejected" : "pending"}`}
                  >
                    {order.status}
                  </span>
                </p>

                <div className="invoice-controls">
                  <button
                    className="seller-update-stock-btn"
                    onClick={() =>
                      setOpenInvoiceId(
                        openInvoiceId === order._id ? null : order._id,
                      )
                    }
                  >
                    {invoice ? "Edit Invoice" : "Create Invoice"}
                  </button>
                  {invoice && (
                    <button
                      className="seller-approve-btn"
                      onClick={() => printInvoice(order._id)}
                    >
                      Print Invoice
                    </button>
                  )}
                </div>

                {openInvoiceId === order._id && (
                  <section className="seller-products-form invoice-controls">
                    <h3>{invoice ? "Update" : "Create"} Commercial Invoice</h3>
                    <p>
                      Enter the named place or port and the seller charges for
                      this shipment. Amounts are entered in INR.
                    </p>
                    <InvoiceCurrencyConverter
                      onApply={(field, value) =>
                        updateCharge(order._id, field, value)
                      }
                    />
                    <div className="seller-form-row">
                      <label className="invoice-field">
                        Incoterms® 2020 rule
                        <select
                          className="seller-form-input"
                          value={form.incoterm}
                          onChange={(event) =>
                            updateInvoice(
                              order._id,
                              "incoterm",
                              event.target.value,
                            )
                          }
                        >
                          <option value="EXW">
                            EXW — Ex Works (Ex-Factory)
                          </option>
                          <option value="FOB">FOB — Free On Board</option>
                        </select>
                      </label>
                      <label className="invoice-field">
                        {form.incoterm === "FOB"
                          ? "Named port of shipment"
                          : "Named factory / place"}
                        <input
                          className="seller-form-input"
                          value={form.namedPlace}
                          onChange={(event) =>
                            updateInvoice(
                              order._id,
                              "namedPlace",
                              event.target.value,
                            )
                          }
                          placeholder={
                            form.incoterm === "FOB"
                              ? "Port name, country"
                              : "Factory address, city"
                          }
                          required
                        />
                      </label>
                      {chargeInput(order._id, "packaging", "Packaging")}
                      {form.incoterm === "FOB" && (
                        <>
                          {chargeInput(
                            order._id,
                            "originTransport",
                            "Transport to port",
                          )}
                          {chargeInput(
                            order._id,
                            "exportClearance",
                            "Export clearance",
                          )}
                          {chargeInput(
                            order._id,
                            "loading",
                            "Loading on vessel",
                          )}
                        </>
                      )}
                      {chargeInput(
                        order._id,
                        "freight",
                        "Main freight estimate (buyer-arranged; excluded from seller total)",
                      )}
                      {chargeInput(
                        order._id,
                        "insurance",
                        "Insurance estimate (excluded from seller total)",
                      )}
                    </div>
                    <p>
                      <strong>
                        Calculated seller invoice total: ₹
                        {invoiceTotal(order).toFixed(2)}
                      </strong>
                    </p>
                    <p className="invoice-note">
                      EXW seller total includes goods and packaging. FOB seller
                      total also includes origin transport, export clearance,
                      and loading entered above. Freight and insurance estimates
                      are shown separately and excluded. FOB is for sea or
                      inland waterway shipments. Confirm the named place and
                      cost allocation for your contract.
                    </p>
                    <button
                      className="seller-add-product-btn"
                      onClick={() => saveInvoice(order)}
                    >
                      Save Invoice
                    </button>
                  </section>
                )}

                {invoice && (
                  <section
                    className={`invoice-print-area ${printInvoiceId === order._id ? "selected-for-print" : ""}`}
                  >
                    <h2>COMMERCIAL INVOICE</h2>
                    <p>
                      <strong>Invoice:</strong> {invoice.invoiceNumber}
                    </p>
                    <p>
                      <strong>Date:</strong>{" "}
                      {new Date(invoice.generatedAt).toLocaleDateString()}
                    </p>
                    <p>
                      <strong>Incoterm:</strong> {invoice.incoterm} —{" "}
                      {invoice.namedPlace}, Incoterms® 2020
                    </p>
                    <div className="invoice-parties">
                      <div>
                        <h3>Seller</h3>
                        <p>{order.seller?.companyName || order.seller?.name}</p>
                        <p>{order.seller?.companyAddress}</p>
                        <p>{order.seller?.email}</p>
                        <p>GST: {order.seller?.gstNumber || "—"}</p>
                      </div>
                      <div>
                        <h3>Buyer</h3>
                        <p>{order.buyer?.name}</p>
                        <p>{order.buyer?.email}</p>
                        <p>{order.address}</p>
                        <p>{order.mobile}</p>
                      </div>
                    </div>
                    <table className="invoice-table">
                      <thead>
                        <tr>
                          <th>Description</th>
                          <th>Qty</th>
                          <th>Unit price</th>
                          <th>Amount</th>
                        </tr>
                      </thead>
                      <tbody>
                        {order.items.map((item, index) => (
                          <tr key={index}>
                            <td>{item.name}</td>
                            <td>{item.quantity}</td>
                            <td>₹{Number(item.price).toFixed(2)}</td>
                            <td>₹{(item.quantity * item.price).toFixed(2)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    <div className="invoice-totals">
                      <p>Goods subtotal: ₹{goodsTotal.toFixed(2)}</p>
                      <p>
                        Packaging: ₹{Number(charges.packaging || 0).toFixed(2)}
                      </p>
                      {invoice.incoterm === "FOB" && (
                        <>
                          <p>
                            Transport to port: ₹
                            {Number(charges.originTransport || 0).toFixed(2)}
                          </p>
                          <p>
                            Export clearance: ₹
                            {Number(charges.exportClearance || 0).toFixed(2)}
                          </p>
                          <p>
                            Loading on vessel: ₹
                            {Number(charges.loading || 0).toFixed(2)}
                          </p>
                        </>
                      )}
                      <p className="invoice-grand-total">
                        Invoice total: ₹{displayedInvoiceTotal.toFixed(2)}
                      </p>
                      {(Number(charges.freight) > 0 ||
                        Number(charges.insurance) > 0) && (
                        <p>
                          Buyer-arranged estimates, excluded from invoice total
                          — freight: ₹{Number(charges.freight || 0).toFixed(2)},
                          insurance: ₹
                          {Number(charges.insurance || 0).toFixed(2)}
                        </p>
                      )}
                    </div>
                    <p className="invoice-note">
                      Incoterm: {invoice.incoterm} — {invoice.namedPlace},
                      Incoterms® 2020. The parties should confirm the agreed
                      rule and named place in their sales contract.
                    </p>
                  </section>
                )}

                {order.status !== "APPROVED" && order.status !== "REJECTED" && (
                  <div className="invoice-controls">
                    <button
                      className="seller-approve-btn"
                      onClick={() => approveOrder(order._id)}
                    >
                      ✅ Approve Order
                    </button>
                  </div>
                )}
                <OrderMessages orderId={order._id} />
              </div>
            );
          })
        )}
      </div>
    </>
  );
};

export default SellerOrders;
