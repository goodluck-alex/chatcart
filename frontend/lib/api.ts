export const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:4000/api';
export const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'http://localhost:4000';

async function req<T>(path: string, init?: RequestInit, revalidate?: number): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, {
    ...init,
    headers: { 'Content-Type':'application/json', ...(init?.headers||{}) },
    next: revalidate ? { revalidate } : { cache: 'no-store' }
  });
  if(!res.ok) throw new Error(`API ${res.status} ${path}`);
  return res.json();
}

export const api = {
  // listings
  listings: (params: Record<string, any> = {}) => {
    const qs = new URLSearchParams(Object.entries(params).filter(([,v])=>v!=null).map(([k,v])=>[k,String(v)])).toString();
    return req<{items:any[], total:number}>(`/listings?${qs}`, undefined, 60);
  },
  listing: (slug: string) => req<any>(`/listings/${encodeURIComponent(slug)}`, undefined, 60),
  createListing: (body: any, token?: string) => req('/listings', {
    method: 'POST',
    body: JSON.stringify(body),
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  }),
  featureListing: (id:string) => req(`/listings/${id}/feature`, { method: 'PATCH' }),

  // search – intelligent NL
  searchAI: (q: string) => req<{parsed:any, results:any[], count:number}>(`/search?q=${encodeURIComponent(q)}`, undefined, 30),

  // categories
  categories: () => req<any[]>('/categories', undefined, 300),

  // stores
  store: (slug:string) => req<any>(`/stores/${slug}`, undefined, 120),

  // AI
  aiAnalyze: (imageUrl:string) => req('/ai/analyze-image', { method:'POST', body: JSON.stringify({ imageUrl }) }),
  aiGenerate: (prompt:string) => req('/ai/generate-listing', { method:'POST', body: JSON.stringify({ prompt }) }),
  aiScam: (text:string) => req('/ai/scam-check', { method:'POST', body: JSON.stringify({ text }) }),

  // chat
  chatThreads: (userId:string) => req(`/chat/threads?userId=${encodeURIComponent(userId)}`),
  chatSend: (body:any) => req('/chat/message', { method:'POST', body: JSON.stringify(body) }),

  // trust / reviews
  trust: (userId:string) => req(`/trust/${userId}`, undefined, 120),
  reviews: (revieweeId?:string) => req(`/reviews${revieweeId?`?revieweeId=${revieweeId}`:''}`, undefined, 60),

  // auth
  login: (login: string, password: string) => req('/auth/login', { method:'POST', body: JSON.stringify({ login, password }) }),
  register: (payload:any) => req('/auth/register', { method:'POST', body: JSON.stringify(payload) }),
};

// SSR helpers with fallback mock
export async function getFeaturedListings() {
  try {
    const data = await api.listings({ featured: 1, limit: 10, page: 1 });
    return data.items?.length ? data.items : null;
  } catch { return null; }
}
export async function getListingBySlug(slug:string){
  try { return await api.listing(slug); } catch { return null; }
}
