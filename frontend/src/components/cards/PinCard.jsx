import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { FiHeart, FiBookmark } from "react-icons/fi";
import { FaHeart, FaBookmark } from "react-icons/fa";
import { useAuth } from "../../context/AuthContext";
import { toggleLikePin, toggleSavePin } from "../../services/api";
import { useToast } from "../../context/ToastContext";

const API_URL = "http://localhost:5000";

const PinCard = ({ pin, onUpdate }) => {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const toast = useToast();
  const [liked, setLiked] = useState(pin.likes?.includes(user?._id));
  const [saved, setSaved] = useState(pin.savedBy?.includes(user?._id));
  const [likesCount, setLikesCount] = useState(pin.likes?.length || 0);

  const handleLike = async (e) => {
    e.stopPropagation();
    if (!isAuthenticated) return navigate("/login");
    try {
      const { data } = await toggleLikePin(pin._id);
      setLiked(data.isLiked);
      setLikesCount(data.likesCount);
    } catch { toast.error("Failed to like"); }
  };

  const handleSave = async (e) => {
    e.stopPropagation();
    if (!isAuthenticated) return navigate("/login");
    try {
      const { data } = await toggleSavePin(pin._id);
      setSaved(data.isSaved);
      toast.success(data.isSaved ? "Pin saved!" : "Pin unsaved");
    } catch { toast.error("Failed to save"); }
  };

  const imgSrc = pin.imageUrl?.startsWith("http") ? pin.imageUrl : `${API_URL}${pin.imageUrl}`;

  return (
    <div className="pin-card-wrapper">
      <div className="pin-card" onClick={() => navigate(`/pin/${pin._id}`)}>
        <img src={imgSrc} alt={pin.title} loading="lazy" />
        <div className="pin-card-overlay">
          <div className="pin-card-actions">
            <button className={`pin-card-action-btn pin-save-btn ${saved ? "saved" : ""}`} onClick={handleSave}>
              {saved ? <FaBookmark /> : <FiBookmark />}
            </button>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div className="pin-card-info">
              {pin.creator?.avatar ? (
                <div className="avatar-sm">
                  <img src={`${API_URL}${pin.creator.avatar}`} alt="" />
                </div>
              ) : (
                <div className="avatar-sm" style={{ background: "var(--accent-gradient)", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontSize: "0.7rem", fontWeight: 700 }}>
                  {pin.creator?.username?.[0]?.toUpperCase() || "?"}
                </div>
              )}
              <span>{pin.creator?.username}</span>
            </div>
            <button className={`pin-card-action-btn pin-like-btn ${liked ? "liked" : ""}`} onClick={handleLike}>
              {liked ? <FaHeart /> : <FiHeart />}
              {likesCount > 0 && <span style={{ fontSize: "0.7rem", marginLeft: 2 }}>{likesCount}</span>}
            </button>
          </div>
        </div>
      </div>
      {pin.title && <div className="pin-card-title">{pin.title}</div>}
    </div>
  );
};

export default PinCard;
