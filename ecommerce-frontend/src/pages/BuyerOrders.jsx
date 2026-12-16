import { useCallback, useEffect, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import OrderMessages from "../components/OrderMessages";
import { useLocation } from "react-router-dom";

const BuyerOrders = () => {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState("");
  const [openInvoiceId, setOpenInvoiceId] = useState(null);
  const [printInvoiceId, setPrintInvoiceId] = useState(null);
  const location = useLocation();

  const fetchOrders = useCallback(async () => {
    try {
      const response = await api.get("/order/my");
      setOrders(response.data);
      if (location.state?.openInvoiceId)
        setOpenInvoiceId(location.state.openInvoiceId);
      setError("");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load your orders");
    }
  }, [location.state]);

  useEffect(() => {
    fetchOrders();
    const timer = window.setInterval(fetchOrders, 15000);
    return () => window.clearInterval(timer);
  }, [fetchOrders]);

  const printInvoice = (id) => {
    setOpenInvoiceId(id);
    setPrintInvoiceId(id);
    window.setTimeout(() => window.print(), 0);
  };

  return (
    <>
      <Navbar />
      <div className="container buyer-orders-page">
        <div className="buyer-header">
          <h2 className="dashboard-title">My Orders</h2>
          <button className="btn" onClick={fetchOrders}>
            Refresh orders
          </button>
        </div>

        {error && (
          <p role="alert" className="order-message-error">
            {error}
          </p>
        )}
        {!error && orders.length === 0 && (
          <div className="buyer-empty-state">
            <p>No orders yet — start shopping to place your first order.</p>
          </div>
        )}

        <div className="orders-grid">
          {orders.map((order) => {
            const invoice = order.invoice;
            const charges = invoice?.charges || {};
            const storedGoodsTotal = Number(order.totalAmount);
            const goodsTotal =
              Number.isFinite(storedGoodsTotal) && storedGoodsTotal > 0
                ? storedGoodsTotal
                : (order.items || []).reduce(
                    (sum, item) =>
                      sum +
                      Number(item.price || item.product?.price || 0) *
                        Number(item.quantity || 0),
                    0,
                  );
            const shortId = String(order._id).slice(-6).toUpperCase();
            return (
              <div key={order._id} className="card order-card">
                <div className="order-header">
                  <div className="order-id">Order #{shortId}</div>
                  <div
                    className={`order-status ${order.status === "APPROVED" ? "status-approved" : order.status === "REJECTED" ? "status-rejected" : "status-pending"}`}
                  >
                    {order.status}
                  </div>
                </div>
                <p>
                  <strong>Seller:</strong>{" "}
                  {order.seller?.companyName ||
                    order.seller?.name ||
                    order.seller?.email ||
                    "Seller"}
                </p>
                <p className="order-meta">
                  <strong>Placed:</strong>{" "}
                  {new Date(order.createdAt).toLocaleString()}
                </p>

                <div className="order-items">
                  <strong>Items you ordered</strong>
                  {order.items?.map((item, index) => (
                    <div
                      className="buyer-order-item"
                      key={`${order._id}-${index}`}
                    >
                      {item.product?.image && (
                        <img
                          src={item.product.image}
                          alt={item.name || item.product.name}
                        />
                      )}
                      <div>
                        <p>
                          <strong>
                            {item.name || item.product?.name || "Product"}
                          </strong>
                        </p>
                        <p>
                          Quantity: {item.quantity} × ₹
                          {Number(item.price).toFixed(2)}
                        </p>
                        <p>
                          Item total: ₹{(item.quantity * item.price).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <p className="order-total">
                  <strong>Goods total:</strong> ₹{goodsTotal.toFixed(2)}
                </p>
                {invoice ? (
                  <>
                    <button
                      className="seller-update-stock-btn"
                      onClick={() =>
                        setOpenInvoiceId(
                          openInvoiceId === order._id ? null : order._id,
                        )
                      }
                    >
                      {openInvoiceId === order._id
                        ? "Hide seller invoice"
                        : `View seller invoice ${invoice.invoiceNumber}`}
                    </button>
                    <button
                      className="seller-approve-btn"
                      onClick={() => printInvoice(order._id)}
                    >
                      Print / Save Invoice
                    </button>
                    {openInvoiceId === order._id && (
                      <InvoiceDetails
                        order={order}
                        invoice={invoice}
                        charges={charges}
                        printInvoiceId={printInvoiceId}
                      />
                    )}
                  </>
                ) : (
                  <p className="invoice-note">
                    The seller has not sent an invoice for this order yet. You
                    can message them below.
                  </p>
                )}
                <OrderMessages orderId={order._id} />
              </div>
            );
          })}
        </div>
      </div>
    </>
  );
};

function InvoiceDetails({ order, invoice, charges, printInvoiceId }) {
  const storedGoodsTotal = Number(order.totalAmount);
  const goodsTotal =
    Number.isFinite(storedGoodsTotal) && storedGoodsTotal > 0
      ? storedGoodsTotal
      : (order.items || []).reduce(
          (sum, item) =>
            sum +
            Number(item.price || item.product?.price || 0) *
              Number(item.quantity || 0),
          0,
        );
  const storedInvoiceTotal = Number(invoice.invoiceTotal);
  const displayedInvoiceTotal =
    Number.isFinite(storedInvoiceTotal) && storedInvoiceTotal > 0
      ? storedInvoiceTotal
      : goodsTotal +
        Number(charges.packaging || 0) +
        (invoice.incoterm === "FOB"
          ? Number(charges.originTransport || 0) +
            Number(charges.exportClearance || 0) +
            Number(charges.loading || 0)
          : 0);
  return (
    <section
      className={`invoice-print-area ${printInvoiceId === order._id ? "selected-for-print" : ""}`}
    >
      <h2>COMMERCIAL INVOICE</h2>
      <p>
        <strong>Invoice:</strong> {invoice.invoiceNumber}
      </p>
      <p>
        <strong>Date:</strong>{" "}
        {invoice.generatedAt
          ? new Date(invoice.generatedAt).toLocaleDateString()
          : "—"}
      </p>
      <p>
        <strong>Incoterm:</strong> {invoice.incoterm} — {invoice.namedPlace},
        Incoterms® 2020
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
              <td>{item.name || item.product?.name || "Product"}</td>
              <td>{item.quantity}</td>
              <td>₹{Number(item.price).toFixed(2)}</td>
              <td>₹{(item.quantity * item.price).toFixed(2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="invoice-totals">
        <p>Goods subtotal: ₹{goodsTotal.toFixed(2)}</p>
        <p>Packaging: ₹{Number(charges.packaging || 0).toFixed(2)}</p>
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
            <p>Loading on vessel: ₹{Number(charges.loading || 0).toFixed(2)}</p>
          </>
        )}
        <p className="invoice-grand-total">
          Invoice total: ₹{displayedInvoiceTotal.toFixed(2)}
        </p>
        {(Number(charges.freight) > 0 || Number(charges.insurance) > 0) && (
          <p>
            Buyer-arranged estimates, excluded from invoice total — freight: ₹
            {Number(charges.freight || 0).toFixed(2)}, insurance: ₹
            {Number(charges.insurance || 0).toFixed(2)}
          </p>
        )}
      </div>
      <p className="invoice-note">
        Incoterm: {invoice.incoterm} — {invoice.namedPlace}, Incoterms® 2020.
        Confirm the agreed rule and named place with the seller.
      </p>
    </section>
  );
}

export default BuyerOrders;
