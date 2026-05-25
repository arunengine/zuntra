import { useState, useEffect, useRef, useCallback } from "react";

const useInfiniteScroll = (fetchFn, deps = []) => {
  const [items, setItems] = useState([]);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef();

  const loadMore = useCallback(async () => {
    if (loading || !hasMore) return;
    setLoading(true);
    try {
      const result = await fetchFn(page);
      setItems((prev) => page === 1 ? result.pins : [...prev, ...result.pins]);
      setHasMore(result.hasMore);
      setPage((p) => p + 1);
    } catch (err) {
      console.error("Failed to load:", err);
    } finally {
      setLoading(false);
    }
  }, [page, loading, hasMore, fetchFn]);

  const reset = useCallback(() => {
    setItems([]);
    setPage(1);
    setHasMore(true);
  }, []);

  const lastElementRef = useCallback(
    (node) => {
      if (loading) return;
      if (observerRef.current) observerRef.current.disconnect();
      observerRef.current = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasMore) loadMore();
      });
      if (node) observerRef.current.observe(node);
    },
    [loading, hasMore, loadMore]
  );

  useEffect(() => {
    loadMore();
  }, deps);

  return { items, loading, hasMore, lastElementRef, reset, setItems };
};

export default useInfiniteScroll;
