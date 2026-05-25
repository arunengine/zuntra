import { useState, useEffect } from "react";
import { useParams } from "react-router-dom";
import { getUserProfile, getUserPins, getUserSavedPins, toggleFollowUser } from "../services/api";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import MasonryGrid from "../components/layout/MasonryGrid";

const API_URL = "http://localhost:5000";

const Profile = () => {
  const { id } = useParams();
  const { user: currentUser } = useAuth();
  const toast = useToast();
  const [profile, setProfile] = useState(null);
  const [pins, setPins] = useState([]);
  const [tab, setTab] = useState("created");
  const [loading, setLoading] = useState(true);
  const [isFollowing, setIsFollowing] = useState(false);

  useEffect(() => { loadProfile(); }, [id]);
  useEffect(() => { loadPins(); }, [id, tab]);

  const loadProfile = async () => {
    try {
      const { data } = await getUserProfile(id);
      setProfile(data);
      setIsFollowing(data.followers?.some((f) => f._id === currentUser?._id));
    } catch { toast.error("User not found"); }
    finally { setLoading(false); }
  };

  const loadPins = async () => {
    try {
      if (tab === "created") {
        const { data } = await getUserPins(id);
        setPins(data.pins);
      } else {
        const { data } = await getUserSavedPins(id);
        setPins(data.pins || []);
      }
    } catch {}
  };

  const handleFollow = async () => {
    try {
      const { data } = await toggleFollowUser(id);
      setIsFollowing(data.isFollowing);
      setProfile((p) => ({ ...p, followers: data.isFollowing
        ? [...(p.followers || []), currentUser]
        : p.followers.filter((f) => f._id !== currentUser?._id)
      }));
      toast.success(data.isFollowing ? "Following!" : "Unfollowed");
    } catch {}
  };

  if (loading) return <div className="loader"><div className="spinner" /></div>;
  if (!profile) return null;

  const isOwnProfile = currentUser?._id === profile._id;

  return (
    <div className="profile-page page-enter">
      <div className="profile-header">
        <div className="profile-avatar-lg">
          {profile.avatar ? (
            <img src={`${API_URL}${profile.avatar}`} alt="" />
          ) : (
            <div className="avatar-fallback" style={{ fontSize: "2.5rem" }}>
              {profile.username?.[0]?.toUpperCase()}
            </div>
          )}
        </div>
        <h1 className="profile-name">{profile.fullName || profile.username}</h1>
        <p className="profile-username">@{profile.username}</p>
        {profile.bio && <p className="profile-bio">{profile.bio}</p>}
        <div className="profile-stats">
          <div className="profile-stat">
            <div className="stat-number">{profile.pinsCount || 0}</div>
            <div className="stat-label">Pins</div>
          </div>
          <div className="profile-stat">
            <div className="stat-number">{profile.followers?.length || 0}</div>
            <div className="stat-label">Followers</div>
          </div>
          <div className="profile-stat">
            <div className="stat-number">{profile.following?.length || 0}</div>
            <div className="stat-label">Following</div>
          </div>
        </div>
        {!isOwnProfile && currentUser && (
          <button className={`btn ${isFollowing ? "btn-secondary" : "btn-primary"}`} onClick={handleFollow}>
            {isFollowing ? "Following" : "Follow"}
          </button>
        )}
      </div>

      <div className="profile-tabs">
        <button className={`profile-tab ${tab === "created" ? "active" : ""}`} onClick={() => setTab("created")}>Created</button>
        <button className={`profile-tab ${tab === "saved" ? "active" : ""}`} onClick={() => setTab("saved")}>Saved</button>
      </div>

      {pins.length > 0 ? (
        <MasonryGrid pins={pins} />
      ) : (
        <div className="empty-state">
          <div className="empty-icon">📌</div>
          <h3>No {tab} pins yet</h3>
          <p>{isOwnProfile ? "Start creating and saving pins!" : "This user hasn't shared any pins yet."}</p>
        </div>
      )}
    </div>
  );
};

export default Profile;
