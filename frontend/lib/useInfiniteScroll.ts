'use client';
import { useEffect, useRef, useState, useCallback } from 'react';

export function useInfiniteScroll<T>(
  fetcher: (page:number)=>Promise<{items:T[], hasMore:boolean}>,
  initialPage = 1
){
  const [items, setItems] = useState<T[]>([]);
  const [page, setPage] = useState(initialPage);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef<IntersectionObserver | null>(null);

  const load = useCallback(async ()=>{
    if(loading || !hasMore) return;
    setLoading(true);
    try {
      const res = await fetcher(page);
      setItems(prev=>[...prev, ...res.items]);
      setHasMore(res.hasMore);
      setPage(p=>p+1);
    } finally { setLoading(false); }
  }, [page, loading, hasMore, fetcher]);

  const lastRef = useCallback((node: HTMLDivElement | null)=>{
    if(loading) return;
    if(observerRef.current) observerRef.current.disconnect();
    observerRef.current = new IntersectionObserver(entries=>{
      if(entries[0].isIntersecting && hasMore) load();
    }, { rootMargin: '400px' });
    if(node) observerRef.current.observe(node);
  }, [loading, hasMore, load]);

  useEffect(()=>{ if(items.length===0) load(); }, []); // initial

  return { items, loading, hasMore, lastRef, reload:()=>{ setItems([]); setPage(1); setHasMore(true);} };
}
