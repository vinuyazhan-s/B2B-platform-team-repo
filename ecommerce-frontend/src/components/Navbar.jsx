import { useContext } from "react";
import { AuthContext } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  // always read role from localStorage
  const role = localStorage.getItem("role");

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
        🛍️ E-Commerce
      </span>

      <div className="nav-right">

        {/* ✅ CART ONLY FOR BUYER */}
        {role === "BUYER" && (
          <button
            className="nav-cart-btn"
            onClick={() => navigate("/cart")}
          >
            🛒 Cart
          </button>
        )}

        {/* ROLE BADGE */}
        {role && (
          <span className="nav-role-badge">
            {role === "ADMIN" && "👑 "}
            {role === "SELLER" && "🏪 "}
            {role === "BUYER" && "🛒 "}
            {role}
          </span>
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
