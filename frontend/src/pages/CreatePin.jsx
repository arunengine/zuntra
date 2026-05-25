import { useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { FiUploadCloud } from "react-icons/fi";
import { createPin } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const CATEGORIES = ["art", "photography", "food", "travel", "fashion", "technology", "nature", "design", "architecture", "other"];

const CreatePin = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const fileRef = useRef();
  const [form, setForm] = useState({ title: "", description: "", category: "other", tags: "" });
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!isAuthenticated) { navigate("/login"); return null; }

  const handleImage = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setImage(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!image) return toast.error("Please upload an image");
    if (!form.title.trim()) return toast.error("Title is required");
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("image", image);
      formData.append("title", form.title);
      formData.append("description", form.description);
      formData.append("category", form.category);
      formData.append("tags", form.tags);
      await createPin(formData);
      toast.success("Pin created!");
      navigate("/");
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to create pin");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="create-page page-enter">
      <div className="create-card">
        <h1>Create Pin</h1>
        <form onSubmit={handleSubmit}>
          <div className="create-grid">
            <div className="upload-zone" onClick={() => fileRef.current.click()}>
              {preview ? (
                <img src={preview} alt="Preview" className="upload-preview" />
              ) : (
                <>
                  <FiUploadCloud className="upload-icon" />
                  <p>Click to upload or drag & drop</p>
                  <p className="highlight" style={{ marginTop: 8 }}>JPG, PNG, GIF, WEBP (max 10MB)</p>
                </>
              )}
              <input ref={fileRef} type="file" accept="image/*" hidden onChange={handleImage} />
            </div>
            <div className="create-fields">
              <div className="input-group">
                <label>Title *</label>
                <input className="input-field" placeholder="Add a title" value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} />
              </div>
              <div className="input-group">
                <label>Description</label>
                <textarea className="input-field" rows={3} placeholder="Tell everyone what your pin is about" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              </div>
              <div className="input-group">
                <label>Category</label>
                <select className="input-field" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                  {CATEGORIES.map((c) => <option key={c} value={c}>{c.charAt(0).toUpperCase() + c.slice(1)}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label>Tags</label>
                <input className="input-field" placeholder="art, nature, design (comma separated)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
              </div>
              <button className="btn btn-primary w-full" disabled={loading} style={{ padding: 14, fontSize: "1rem", marginTop: 8 }}>
                {loading ? "Publishing..." : "Publish Pin"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreatePin;
