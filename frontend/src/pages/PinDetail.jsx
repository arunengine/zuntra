import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { FiHeart, FiBookmark, FiTrash2, FiSend } from "react-icons/fi";
import { FaHeart, FaBookmark } from "react-icons/fa";
import { getPin, toggleLikePin, toggleSavePin, getComments, addComment, deleteComment, deletePin as deletePinApi } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";

const API_URL = "http://localhost:5000";

const PinDetail = () => {
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [pin, setPin] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);
  const [saved, setSaved] = useState(false);
  const [likesCount, setLikesCount] = useState(0);

  useEffect(() => {
    loadPin();
    loadComments();
  }, [id]);

  const loadPin = async () => {
    try {
      const { data } = await getPin(id);
      setPin(data);
      setLiked(data.likes?.some((l) => l._id === user?._id || l === user?._id));
      setSaved(data.savedBy?.includes(user?._id));
      setLikesCount(data.likes?.length || 0);
    } catch { toast.error("Pin not found"); navigate("/"); }
    finally { setLoading(false); }
  };

  const loadComments = async () => {
    try { const { data } = await getComments(id); setComments(data); } catch {}
  };

  const handleLike = async () => {
    if (!isAuthenticated) return navigate("/login");
    try {
      const { data } = await toggleLikePin(id);
      setLiked(data.isLiked);
      setLikesCount(data.likesCount);
    } catch (err) {
      console.error("Like error:", err);
      toast.error("Failed to like pin");
    }
  };

  const handleSave = async () => {
    if (!isAuthenticated) return navigate("/login");
    try {
      const { data } = await toggleSavePin(id);
      setSaved(data.isSaved);
      toast.success(data.isSaved ? "Saved!" : "Unsaved");
    } catch (err) {
      console.error("Save error:", err);
      toast.error("Failed to save pin");
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;
    if (!isAuthenticated) return navigate("/login");
    try {
      const { data } = await addComment(id, commentText);
      setComments([data, ...comments]);
      setCommentText("");
    } catch { toast.error("Failed to comment"); }
  };

  const handleDeleteComment = async (cid) => {
    await deleteComment(cid);
    setComments(comments.filter((c) => c._id !== cid));
  };

  const handleDeletePin = async () => {
    const confirmed = window.confirm("Delete this pin?");
    if (!confirmed) return;
    try {
      await deletePinApi(id);
      toast.success("Pin deleted");
      navigate("/");
    } catch (err) {
      toast.error("Failed to delete pin");
    }
  };

  if (loading) return <div className="loader"><div className="spinner" /></div>;
  if (!pin) return null;

  const imgSrc = pin.imageUrl?.startsWith("http") ? pin.imageUrl : `${API_URL}${pin.imageUrl}`;

  const timeAgo = (date) => {
    const s = Math.floor((Date.now() - new Date(date)) / 1000);
    if (s < 60) return "just now";
    if (s < 3600) return `${Math.floor(s / 60)}m ago`;
    if (s < 86400) return `${Math.floor(s / 3600)}h ago`;
    return `${Math.floor(s / 86400)}d ago`;
  };

  return (
    <div className="pin-detail-page page-enter">
      <div className="pin-detail-card">
        <div className="pin-detail-image">
          <img src={imgSrc} alt={pin.title} />
        </div>
        <div className="pin-detail-content">
          <div className="pin-detail-actions">
            <button className={`btn ${liked ? "btn-primary" : "btn-secondary"}`} onClick={handleLike}>
              {liked ? <FaHeart /> : <FiHeart />} {likesCount}
            </button>
            <button className={`btn ${saved ? "btn-primary" : "btn-secondary"}`} onClick={handleSave}>
              {saved ? <FaBookmark /> : <FiBookmark />} {saved ? "Saved" : "Save"}
            </button>
            {user?._id === pin.creator?._id && (
              <button className="btn btn-ghost" onClick={handleDeletePin} style={{ color: "#ef4444" }}>
                <FiTrash2 />
              </button>
            )}
          </div>

          <h1 className="pin-detail-title">{pin.title}</h1>
          {pin.description && <p className="pin-detail-desc">{pin.description}</p>}

          <div className="pin-detail-creator" onClick={() => navigate(`/profile/${pin.creator._id}`)} style={{ cursor: "pointer" }}>
            <div className="creator-avatar">
              {pin.creator?.avatar ? (
                <img src={`${API_URL}${pin.creator.avatar}`} alt="" />
              ) : (
                <div className="avatar-fallback">{pin.creator?.username?.[0]?.toUpperCase()}</div>
              )}
            </div>
            <div className="creator-info">
              <div className="creator-name">{pin.creator?.fullName || pin.creator?.username}</div>
              <div className="creator-followers">{pin.creator?.followers?.length || 0} followers</div>
            </div>
          </div>

          <div className="comments-section">
            <h3>Comments ({comments.length})</h3>
            <div className="comments-list">
              {comments.length === 0 ? (
                <p style={{ color: "var(--text-muted)", fontSize: "0.9rem" }}>No comments yet. Be the first!</p>
              ) : (
                comments.map((c) => (
                  <div key={c._id} className="comment-item">
                    <div className="comment-avatar">
                      {c.author?.avatar ? (
                        <img src={`${API_URL}${c.author.avatar}`} alt="" />
                      ) : (
                        <div className="avatar-fallback" style={{ fontSize: "0.7rem" }}>{c.author?.username?.[0]?.toUpperCase()}</div>
                      )}
                    </div>
                    <div className="comment-body">
                      <span className="comment-author">{c.author?.username}</span>
                      <p className="comment-text">{c.text}</p>
                      <span className="comment-time">{timeAgo(c.createdAt)}</span>
                    </div>
                    {c.author?._id === user?._id && (
                      <button className="btn-ghost" onClick={() => handleDeleteComment(c._id)} style={{ color: "var(--text-muted)", fontSize: "0.8rem" }}>
                        <FiTrash2 />
                      </button>
                    )}
                  </div>
                ))
              )}
            </div>
            <form className="comment-input-row" onSubmit={handleComment}>
              <input className="input-field" placeholder="Add a comment..." value={commentText} onChange={(e) => setCommentText(e.target.value)} />
              <button className="btn btn-primary btn-icon" type="submit"><FiSend /></button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PinDetail;
