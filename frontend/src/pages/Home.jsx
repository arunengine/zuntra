import { useState, useCallback } from "react";
import { getPins } from "../services/api";
import MasonryGrid from "../components/layout/MasonryGrid";
import useInfiniteScroll from "../hooks/useInfiniteScroll";

const CATEGORIES = ["all", "art", "photography", "food", "travel", "fashion", "technology", "nature", "design", "architecture"];

const Home = () => {
  const [category, setCategory] = useState("all");

  const fetchPins = useCallback(async (page) => {
    const { data } = await getPins(page, 20, category);
    return data;
  }, [category]);

  const { items, loading, hasMore, lastElementRef, reset } = useInfiniteScroll(fetchPins, [category]);

  const handleCategory = (cat) => {
    if (cat === category) return;
    setCategory(cat);
    reset();
  };

  return (
    <div className="page-enter">
      <div className="category-pills">
        {CATEGORIES.map((cat) => (
          <button key={cat} className={`category-pill ${category === cat ? "active" : ""}`} onClick={() => handleCategory(cat)}>
            {cat.charAt(0).toUpperCase() + cat.slice(1)}
          </button>
        ))}
      </div>

      {items.length > 0 ? (
        <MasonryGrid pins={items} lastRef={lastElementRef} />
      ) : !loading ? (
        <div className="empty-state">
          <div className="empty-icon">📌</div>
          <h3>No pins yet</h3>
          <p>Be the first to share something amazing!</p>
        </div>
      ) : null}

      {loading && (
        <div className="masonry-grid">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="pin-card-wrapper">
              <div className="skeleton skeleton-card" style={{ height: 180 + Math.random() * 150 }} />
            </div>
          ))}
        </div>
      )}

      {!hasMore && items.length > 0 && (
        <p className="text-center" style={{ padding: 32, color: "var(--text-muted)" }}>You've seen it all! 🎉</p>
      )}
    </div>
  );
};

export default Home;
