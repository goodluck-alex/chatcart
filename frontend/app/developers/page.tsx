import Link from 'next/link';

export const metadata = {
  title: 'ChatCart API – Public Classifieds API Uganda | East Africa',
  description: 'Access ChatCart listings via REST API. No commission marketplace data. Uganda, Kenya, Tanzania, Rwanda. Free tier 120 req/min.'
};

export default function DevelopersPage(){
  return (
    <div className="max-w-[980px] mx-auto px-4 sm:px-6 py-8">
      <div className="text-[11px] uppercase tracking-wider text-ccmuted font-[700]">Developers</div>
      <h1 className="text-[28px] sm:text-[34px] font-[800] tracking-[-0.015em] mt-1">ChatCart Public API v1</h1>
      <p className="text-[15px] text-[#3a4946] mt-2 max-w-2xl">
        AI-powered classifieds data – Uganda, Kenya, Tanzania, Rwanda.
        Read-only listings, search, categories, stores. No transaction commission – ever.
      </p>

      <div className="grid md:grid-cols-3 gap-3 mt-6 text-[13px]">
        {[
          {k:'Uptime', v:'99.95%'},
          {k:'Avg latency', v:'< 85ms'},
          {k:'Free tier', v:'120 req/min'},
        ].map(x=>(
          <div key={x.k} className="bg-white rounded-[14px] border p-3">
            <div className="text-ccmuted text-[11px]">{x.k}</div>
            <div className="font-[750] text-[16px]">{x.v}</div>
          </div>
        ))}
      </div>

      <div className="bg-[#0f1d1c] text-[#d8f0e4] rounded-[16px] p-4 mt-6 text-[13px] font-mono overflow-x-auto">
<pre>{`curl https://api.chatcart.com/v1/listings \\
  -H "X-API-Key: cc_live_..." \\
  -G -d q="Toyota Premio" -d city=Mbarara -d country=UG

# → { "items": [...], "total": 24, "engine":"meilisearch" }`}</pre>
      </div>

      <div className="grid md:grid-cols-2 gap-4 mt-6">
        <div className="bg-white rounded-[16px] border p-5">
          <div className="font-[750] mb-2">Endpoints</div>
          <ul className="text-[13px] space-y-1 font-mono text-[12.5px]">
            <li>GET /v1/listings</li>
            <li>GET /v1/search?q=natural</li>
            <li>GET /v1/categories</li>
            <li>GET /v1/stores/:slug</li>
            <li>POST /v1/webhooks (coming)</li>
          </ul>
        </div>
        <div className="bg-white rounded-[16px] border p-5">
          <div className="font-[750] mb-2">Keys & rate limits</div>
          <ul className="text-[13px] space-y-1">
            <li>Free: <b>120 req/min</b> – <code>cc_test_…</code></li>
            <li>Pro: <b>1200 req/min</b> – $19/mo</li>
            <li>Enterprise: unlimited – contact</li>
            <li>Header: <code>X-API-Key</code></li>
          </ul>
          <button className="mt-3 bg-cc text-white text-[12.5px] font-[700] px-4 py-[9px] rounded-[11px]">Get free API key →</button>
        </div>
      </div>

      <div className="mt-6 text-[12.5px] text-ccmuted">
        Multi-country: <b>UG UGX</b> • <b>KE KES</b> • <b>TZ TZS</b> • <b>RW RWF</b> — add <code>?country=KE</code><br/>
        Multi-language response headers: <code>Accept-Language: lg, sw, en</code><br/>
        OpenAPI: <Link className="text-cc font-[600]" href="https://api.chatcart.com/api/docs">/api/docs</Link>
      </div>
    </div>
  );
}
