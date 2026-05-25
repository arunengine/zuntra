import { useState, useEffect, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import { searchPins } from "../services/api";
import MasonryGrid from "../components/layout/MasonryGrid";

const CATEGORIES = ["all", "art", "photography", "food", "travel", "fashion", "technology", "nature", "design", "architecture"];

const Search = () => {
  const [searchParams] = useSearchParams();
  const query = searchParams.get("q") || "";
  const [category, setCategory] = useState("all");
  const [pins, setPins] = useState([]);
  const [loading, setLoading] = useState(false);

  const doSearch = useCallback(async () => {
    if (!query.trim() && category === "all") return;
    setLoading(true);
    try {
      const { data } = await searchPins(query, category);
      setPins(data.pins);
    } catch {}
    finally { setLoading(false); }
  }, [query, category]);

  useEffect(() => { doSearch(); }, [doSearch]);

  return (
    <div className="search-page page-enter">
      <div className="search-header">
        {query && <h1>Results for <span>"{query}"</span></h1>}
      </div>

      <div className="category-pills" style={{ justifyContent: "center", marginBottom: 16 }}>
        {CATEGORIES.map((c) => (
          <button key={c} className={`category-pill ${category === c ? "active" : ""}`} onClick={() => setCategory(c)}>
            {c.charAt(0).toUpperCase() + c.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="loader"><div className="spinner" /></div>
      ) : pins.length > 0 ? (
        <MasonryGrid pins={pins} />
      ) : (
        <div className="empty-state">
          <div className="empty-icon">🔍</div>
          <h3>No results found</h3>
          <p>Try different keywords or browse categories</p>
        </div>
      )}
    </div>
  );
};

export default Search;
