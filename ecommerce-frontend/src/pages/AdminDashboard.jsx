import { useEffect, useState } from "react";
import api from "../api/axios";
import Navbar from "../components/Navbar";
import { toast } from "react-toastify";

const AdminDashboard = () => {
  const [pendingSellers, setPendingSellers] = useState([]);
  const [verifyingSellerId, setVerifyingSellerId] = useState("");
  const [buyers, setBuyers] = useState([]);
  const [allSellers, setAllSellers] = useState([]);
  const [orders, setOrders] = useState([]);
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [stats, setStats] = useState({
    buyers: 0,
    sellers: 0,
    activeSellers: 0,
  });

  /* FETCH PENDING SELLERS */
  const fetchPendingSellers = async () => {
    try {
      const res = await api.get("/admin/pending-sellers");
      setPendingSellers(res.data);
    } catch {
      toast.error("Failed to load pending sellers");
    }
  };

  /* FETCH STATS */
  const fetchStats = async () => {
    try {
      const res = await api.get("/admin/stats");
      setStats(res.data);
    } catch {
      toast.error("Failed to load stats");
    }
  };

  const fetchUsersAndOrders = async () => {
    try {
      const [usersResponse, ordersResponse] = await Promise.all([
        api.get("/admin/users"),
        api.get("/admin/orders"),
      ]);
      setBuyers(usersResponse.data.buyers);
      setAllSellers(usersResponse.data.sellers);
      setOrders(ordersResponse.data);
    } catch {
      toast.error("Failed to load buyer, seller, or order list");
    }
  };

  /* APPROVE SELLER */
  const approveSeller = async (id) => {
    try {
      await api.put(`/admin/approve-seller/${id}`);
      toast.success("Seller approved");
      fetchPendingSellers();
      fetchStats();
      fetchUsersAndOrders();
    } catch {
      toast.error("Approval failed");
    }
  };

  const verifySellerGstin = async (seller) => {
    setVerifyingSellerId(seller._id);
    try {
      const { data } = await api.post(`/admin/sellers/${seller._id}/verify-gstin`);
      toast.success(
        `GST provider result: ${data.gstVerification.taxpayerStatus} (${data.gstVerification.status})`,
      );
      await fetchPendingSellers();
      await fetchUsersAndOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not verify seller GSTIN");
    } finally {
      setVerifyingSellerId("");
    }
  };

  const setFeaturedSeller = async (sellerId) => {
    try {
      await api.put("/admin/featured-seller", { sellerId });
      toast.success(
        sellerId
          ? "Premium seller placement updated"
          : "Premium seller placement removed",
      );
      fetchUsersAndOrders();
    } catch (err) {
      toast.error(
        err.response?.data?.message ||
          "Could not update premium seller placement",
      );
    }
  };

  const changePassword = async (event) => {
    event.preventDefault();
    try {
      await api.put("/auth/admin/password", passwordForm);
      setPasswordForm({ currentPassword: "", newPassword: "" });
      toast.success("Admin password changed");
    } catch (err) {
      toast.error(err.response?.data?.message || "Could not change password");
    }
  };

  useEffect(() => {
    fetchPendingSellers();
    fetchStats();
    fetchUsersAndOrders();
  }, []);

  return (
    <>
      <Navbar />

      <div className="container">
        <h2 className="dashboard-title">Admin Dashboard</h2>

        <form onSubmit={changePassword} className="seller-products-form">
          <h3>Change Admin Password</h3>
          <div className="seller-form-row">
            <input
              className="seller-form-input"
              type="password"
              placeholder="Current password"
              autoComplete="current-password"
              value={passwordForm.currentPassword}
              onChange={(event) =>
                setPasswordForm({
                  ...passwordForm,
                  currentPassword: event.target.value,
                })
              }
              required
            />
            <input
              className="seller-form-input"
              type="password"
              placeholder="New password (8+ characters)"
              autoComplete="new-password"
              minLength={8}
              value={passwordForm.newPassword}
              onChange={(event) =>
                setPasswordForm({
                  ...passwordForm,
                  newPassword: event.target.value,
                })
              }
              required
            />
          </div>
          <button className="seller-add-product-btn" type="submit">
            Change Password
          </button>
        </form>

        {/* STATS */}
        <div className="grid">
          <div className="admin-stats-card">
            <h3>Total Buyers</h3>
            <h1>{stats.buyers}</h1>
          </div>

          <div className="admin-stats-card">
            <h3>Total Sellers</h3>
            <h1>{stats.sellers}</h1>
          </div>

          <div className="admin-stats-card">
            <h3>Active Sellers</h3>
            <h1>{stats.activeSellers}</h1>
          </div>

          <div className="admin-stats-card">
            <h3>Pending Requests</h3>
            <h1>{pendingSellers.length}</h1>
          </div>
        </div>

        <h3 className="admin-section-title">All Sellers</h3>
        {allSellers.length === 0 && (
          <p className="admin-empty-state">No sellers registered</p>
        )}
        {allSellers.map((s) => (
          <div key={s._id} className="admin-seller-card">
            <div className="admin-seller-details">
              <strong>{s.name}</strong>
              <span>{s.email}</span>
              <span>Company: {s.companyName || "Not provided"}</span>
              <span>Address: {s.companyAddress || "Not provided"}</span>
              <span>GST: {s.gstNumber || "Not provided"}</span>
              <span>
                GST verification: {s.gstVerification?.status || "NOT_VERIFIED"}
                {s.gstVerification?.taxpayerStatus ? ` (${s.gstVerification.taxpayerStatus})` : ""}
              </span>
              {s.gstVerification?.legalName && (
                <span>GST legal name: {s.gstVerification.legalName}</span>
              )}
              <span>{s.approved ? "Approved" : "Awaiting approval"}</span>
            </div>
            <div className="admin-premium-controls">
              {s.premiumFeatured && (
                <span className="admin-premium-status">
                  ✦ Premium placement
                </span>
              )}
              {s.premiumFeatured ? (
                <button
                  className="admin-premium-remove"
                  onClick={() => setFeaturedSeller(null)}
                >
                  Remove placement
                </button>
              ) : (
                <button
                  className="admin-premium-button"
                  disabled={!s.approved}
                  onClick={() => setFeaturedSeller(s._id)}
                  title={
                    !s.approved
                      ? "Approve this seller before featuring them"
                      : "Place this seller first in the supplier list"
                  }
                >
                  Feature as premium
                </button>
              )}
            </div>
          </div>
        ))}

        <h3 className="admin-section-title">All Buyers</h3>
        {buyers.length === 0 && (
          <p className="admin-empty-state">No buyers registered</p>
        )}
        {buyers.map((b) => (
          <div key={b._id} className="admin-seller-card">
            <strong>{b.name}</strong>
            <span>{b.email}</span>
          </div>
        ))}

        {/* PENDING SELLERS */}
        <h3 className="admin-section-title">Pending Seller Approvals</h3>

        {pendingSellers.length === 0 && (
          <p className="admin-empty-state">No pending sellers</p>
        )}

        {pendingSellers.map((s) => (
          <div key={s._id} className="admin-seller-card-pending">
            <div className="admin-pending-seller-details">
              <strong>
                {s.name}
                {s.gstVerification?.isDemoSample && (
                  <span className="admin-demo-sample-badge">Demo sample</span>
                )}
              </strong>
              <p>{s.email}</p>
              <p>Company: {s.companyName || "Not provided"}</p>
              <p>Address: {s.companyAddress || "Not provided"}</p>
              <p>GST number: {s.gstNumber || "Not provided"}</p>
              <p>
                GST status: {s.gstVerification?.status || "NOT_VERIFIED"}
                {s.gstVerification?.taxpayerStatus
                  ? ` (${s.gstVerification.taxpayerStatus})`
                  : ""}
              </p>
              {s.gstVerification?.legalName && (
                <p>GST legal name: {s.gstVerification.legalName}</p>
              )}
              {s.gstVerification?.tradeName && (
                <p>GST trade name: {s.gstVerification.tradeName}</p>
              )}
              {s.gstVerification?.constitutionOfBusiness && (
                <p>Business type: {s.gstVerification.constitutionOfBusiness}</p>
              )}
              {s.gstVerification?.registeredAddress && (
                <p>GST registered address: {s.gstVerification.registeredAddress}</p>
              )}
              {s.gstVerification?.registrationDate && (
                <p>GST registration date: {s.gstVerification.registrationDate}</p>
              )}
              {s.gstVerification?.verifiedAt && (
                <p>
                  {s.gstVerification.isDemoSample ? "Sample check date" : "Last checked"}:{" "}
                  {new Date(s.gstVerification.verifiedAt).toLocaleString()}
                </p>
              )}
              {s.gstVerification?.isDemoSample && (
                <p className="admin-demo-sample-note">
                  Sample result only; not checked with the GST provider.
                </p>
              )}
            </div>
            <div className="admin-pending-actions">
              <button
                className="admin-verify-gst-btn"
                onClick={() => verifySellerGstin(s)}
                disabled={Boolean(verifyingSellerId)}
              >
                {verifyingSellerId === s._id ? "Checking GST…" : "Verify with GST provider"}
              </button>
              <button
                className="admin-approve-btn"
                onClick={() => approveSeller(s._id)}
                disabled={verifyingSellerId === s._id}
              >
                Approve
              </button>
            </div>
          </div>
        ))}

        <h3 className="admin-section-title">Orders and Sales</h3>
        {orders.length === 0 && (
          <p className="admin-empty-state">No orders yet</p>
        )}
        {orders.map((order) => (
          <div
            key={order._id}
            className="admin-seller-card-pending"
            style={{ display: "block" }}
          >
            <strong>
              {order.buyer?.name || order.buyer?.email || "Buyer"}
            </strong>
            <p>
              Seller: {order.seller?.name || order.seller?.email || "Seller"} ·{" "}
              {new Date(order.createdAt).toLocaleString()}
            </p>
            {order.items.map((item, index) => (
              <p key={`${order._id}-${index}`}>
                {item.name}: {item.quantity} × ₹{item.price}
              </p>
            ))}
            <p>
              <strong>
                Total: ₹{order.totalAmount} · Status: {order.status}
              </strong>
            </p>
          </div>
        ))}
      </div>
    </>
  );
};

export default AdminDashboard;
