import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const Register = () => {
  const [form, setForm] = useState({ username: "", email: "", password: "", fullName: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const { register } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (!form.username || !form.email || !form.password) return setError("All fields are required");
    if (form.password.length < 6) return setError("Password must be at least 6 characters");
    setLoading(true);
    try {
      await register(form);
      toast.success("Account created!");
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      <div className="auth-left">
        <div className="auth-brand">
          <h1>Zuntra</h1>
          <p>Join millions discovering and sharing creative inspiration</p>
        </div>
      </div>
      <div className="auth-right">
        <form className="auth-form" onSubmit={handleSubmit}>
          <h2>Create Account</h2>
          <p className="subtitle">Start your creative journey</p>
          {error && <div className="toast toast-error" style={{ marginBottom: 16 }}>{error}</div>}
          <div className="form-fields">
            <div className="input-group">
              <label>Full Name</label>
              <input className="input-field" name="fullName" placeholder="John Doe" value={form.fullName} onChange={handleChange} />
            </div>
            <div className="input-group">
              <label>Username</label>
              <input className="input-field" name="username" placeholder="johndoe" value={form.username} onChange={handleChange} />
            </div>
            <div className="input-group">
              <label>Email</label>
              <input className="input-field" name="email" type="email" placeholder="your@email.com" value={form.email} onChange={handleChange} />
            </div>
            <div className="input-group">
              <label>Password</label>
              <input className="input-field" name="password" type="password" placeholder="••••••••" value={form.password} onChange={handleChange} />
            </div>
          </div>
          <button className="btn btn-primary w-full" disabled={loading} style={{ padding: "14px", fontSize: "1rem" }}>
            {loading ? "Creating..." : "Create Account"}
          </button>
          <p className="form-footer">
            Already have an account? <Link to="/login">Sign in</Link>
          </p>
        </form>
      </div>
    </div>
  );
};

export default Register;
