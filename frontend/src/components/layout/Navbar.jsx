import { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiSearch, FiPlus, FiUser, FiLogOut, FiSettings } from "react-icons/fi";
import { useAuth } from "../../context/AuthContext";

const API_URL = "http://localhost:5000";

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [search, setSearch] = useState("");
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const navigate = useNavigate();
  const dropdownRef = useRef();

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target))
        setDropdownOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (search.trim()) {
      navigate(`/search?q=${encodeURIComponent(search.trim())}`);
      setSearch("");
    }
  };

  const handleLogout = async () => {
    await logout();
    setDropdownOpen(false);
    navigate("/login");
  };

  const getInitial = () => {
    if (user?.fullName) return user.fullName[0].toUpperCase();
    if (user?.username) return user.username[0].toUpperCase();
    return "U";
  };

  return (
    <nav className="navbar">
      <Link to="/" className="navbar-logo">
        <span>Zuntra</span>
      </Link>

      <form className="navbar-search" onSubmit={handleSearch}>
        <FiSearch className="search-icon" />
        <input
          type="text"
          placeholder="Search pins..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </form>

      <div className="navbar-actions">
        {isAuthenticated ? (
          <>
            <Link to="/create" className="btn btn-primary" style={{ padding: "8px 16px", fontSize: "0.85rem" }}>
              <FiPlus /> Create
            </Link>
            <div className="dropdown" ref={dropdownRef}>
              <div className="navbar-avatar" onClick={() => setDropdownOpen(!dropdownOpen)}>
                {user?.avatar ? (
                  <img src={`${API_URL}${user.avatar}`} alt={user.username} />
                ) : (
                  <div className="avatar-fallback">{getInitial()}</div>
                )}
              </div>
              <div className={`dropdown-menu ${dropdownOpen ? "active" : ""}`}>
                <button className="dropdown-item" onClick={() => { navigate(`/profile/${user._id}`); setDropdownOpen(false); }}>
                  <FiUser /> Profile
                </button>
                <div className="dropdown-divider" />
                <button className="dropdown-item" onClick={handleLogout}>
                  <FiLogOut /> Logout
                </button>
              </div>
            </div>
          </>
        ) : (
          <>
            <Link to="/login" className="btn btn-ghost">Login</Link>
            <Link to="/register" className="btn btn-primary">Sign Up</Link>
          </>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
