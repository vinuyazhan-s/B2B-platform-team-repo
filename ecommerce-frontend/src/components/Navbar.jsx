import { useContext, useEffect, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";

const Navbar = () => {
  const { logout, userRole } = useContext(AuthContext);
  const navigate = useNavigate();
  const [profile, setProfile] = useState(null);

  // always read role from localStorage
  const role = userRole || localStorage.getItem("role");

  useEffect(() => {
    if (!role) {
      setProfile(null);
      return;
    }
    let active = true;
    api.get("/auth/me")
      .then(response => { if (active) setProfile(response.data); })
      .catch(() => { if (active) setProfile(null); });
    return () => { active = false; };
  }, [role]);

  const accountLabel = role === "SELLER"
    ? profile?.companyName || profile?.name || "Seller"
    : role === "BUYER"
      ? profile?.name || "Buyer"
      : role === "ADMIN"
        ? profile?.name || "Admin"
        : "";
  const dashboardPath = { SELLER: "/seller", BUYER: "/buyer", ADMIN: "/admin" }[role];

  return (
    <nav className="navbar">
      <span
        className="nav-title"
        onClick={() => navigate("/")}
        role="link"
        tabIndex={0}
        onKeyDown={event => {
          if (event.key === "Enter" || event.key === " ") navigate("/");
        }}
      >
        <span className="nav-mark" aria-hidden="true">T</span> TradeBridge B2B
      </span>

      <div className="nav-right">

        {/* ✅ CART ONLY FOR BUYER */}
        {role === "BUYER" && (
          <>
            <button className="nav-cart-btn" onClick={() => navigate("/cart")}>🛒 Cart</button>
            <button className="nav-cart-btn" onClick={() => navigate("/buyer/orders")}>🧾 Invoices</button>
            <button className="nav-cart-btn" onClick={() => navigate("/buyer/requests")}>📋 Requests</button>
          </>
        )}
        {role === "SELLER" && (
          <button className="nav-cart-btn" onClick={() => navigate("/seller/requests")}>📨 Buyer requests</button>
        )}

        {/* ALL PRODUCTS FOR EVERYONE, ESPECIALLY BUYERS */}
        {role === "BUYER" && (
          <button className="nav-cart-btn" onClick={() => navigate("/products")}>🛍️ All Products</button>
        )}

        {/* ROLE BADGE */}
        {role && (
          <button
            className="nav-role-badge"
            type="button"
            onClick={() => dashboardPath && navigate(dashboardPath)}
            title={`Go to ${role.toLowerCase()} dashboard`}
          >
            {role === "ADMIN" && "👑 "}
            {role === "SELLER" && "🏪 "}
            {role === "BUYER" && "🛒 "}
            {role} · {accountLabel}
          </button>
        )}

        {/* LOGOUT */}
        {role && (
          <button
            className="nav-logout-btn"
            onClick={() => {
              logout();
              navigate("/login");
            }}
          >
            🚪 Logout
          </button>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
