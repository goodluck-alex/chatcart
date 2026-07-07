'use client';
import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Suspense } from 'react';
import Link from 'next/link';

function CheckoutInner(){
  const sp = useSearchParams();
  const product = sp.get('product') || 'featured_listing';
  const listingId = sp.get('listingId') || '';
  const [provider, setProvider] = useState<'mtn_momo'|'airtel'|'flutterwave'>('mtn_momo');
  const [phone, setPhone] = useState('+256700000002');
  const [plan, setPlan] = useState('7d');
  const [loading, setLoading] = useState(false);
  const [ref, setRef] = useState<string|null>(null);
  const [status, setStatus] = useState<'idle'|'pending'|'success'>('idle');

  const prices: any = {
    featured_listing: { '7d':15000, '30d':45000 },
    store_subscription: { starter:49000, business:120000, enterprise:290000 },
    premium_verification: { one_time:35000 }
  };
  const amount = (prices[product]?.[plan]) || 15000;

  const startPay = async ()=>{
    setLoading(true);
    try {
      const res = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/payments/intent`, {
        method:'POST',
        headers:{'Content-Type':'application/json'},
        body: JSON.stringify({
          product,
          productId: listingId || undefined,
          plan,
          amount,
          currency:'UGX',
          phone,
          provider,
          country:'UG',
          userId:'demo-user',
          email:'seller@chatcart.com'
        })
      });
      const data = await res.json();
      setRef(data.reference);
      setStatus('pending');
      // poll
      let tries=0;
      const iv = setInterval(async ()=>{
        tries++;
        const s = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/payments/${data.reference}/status`).then(r=>r.json()).catch(()=>({status:'PENDING'}));
        if(s.status==='SUCCESSFUL' || tries>25){
          clearInterval(iv);
          if(s.status==='SUCCESSFUL') setStatus('success');
        }
      }, 3000);
    } finally { setLoading(false); }
  };

  return (
    <div className="max-w-[880px] mx-auto px-4 sm:px-6 py-6 sm:py-10">
      <div className="text-[12px] text-ccmuted mb-2"><Link href="/dashboard">Dashboard</Link> › Checkout</div>
      <h1 className="text-[24px] sm:text-[28px] font-[800] tracking-[-0.015em]">Promote your listing</h1>
      <p className="text-[13.5px] text-ccmuted mt-1">Pay with MTN MoMo • Airtel Money • Card via Flutterwave. <b>ChatCart never holds buyer-seller transaction money – this is promotion only.</b></p>

      <div className="grid lg:grid-cols-[1.1fr_.9fr] gap-5 mt-6">
        {/* left – product */}
        <div className="bg-white rounded-[18px] border border-[#e6ece9] p-5 shadow-card space-y-4">
          <div>
            <div className="text-[12.5px] font-[700] text-ccmuted">Product</div>
            <select value={product} onChange={()=>{}} className="w-full mt-1 border border-[#dde4e2] rounded-[12px] px-3 py-[10px] text-[14px] bg-[#f9faf9]" disabled>
              <option value="featured_listing">Featured Listing – homepage + top search</option>
            </select>
          </div>

          <div>
            <div className="text-[12.5px] font-[700] text-ccmuted mb-2">Duration</div>
            <div className="grid grid-cols-2 gap-2">
              {[
                {k:'7d', label:'7 days', price:15000, save:''},
                {k:'30d', label:'30 days', price:45000, save:'Save 14%'},
              ].map(o=>(
                <button key={o.k} onClick={()=>setPlan(o.k)}
                  className={`text-left border rounded-[14px] p-3 transition ${plan===o.k ? 'border-cc bg-ccmint/60 ring-2 ring-cc/15' : 'border-[#dde4e2] hover:border-cc/30 bg-white'}`}>
                  <div className="font-[750] text-[14px]">{o.label}</div>
                  <div className="text-[16px] font-[800]">UGX {o.price.toLocaleString()}</div>
                  {o.save && <div className="text-[11px] text-[#0a7a3d] font-[600]">{o.save}</div>}
                </button>
              ))}
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-3">
            <div>
              <div className="text-[12.5px] font-[600]">Mobile Money number</div>
              <input value={phone} onChange={e=>setPhone(e.target.value)}
                placeholder="+256 7XX XXX XXX"
                className="w-full mt-1 border border-[#dde4e2] rounded-[12px] px-3 py-[11px] text-[14px] outline-none focus:ring-2 focus:ring-cc/20" />
              <div className="text-[11px] text-ccmuted mt-1">MTN MoMo & Airtel auto-detected</div>
            </div>
            <div>
              <div className="text-[12.5px] font-[600]">Pay with</div>
              <div className="flex gap-2 mt-1">
                {([
                  {id:'mtn_momo', l:'MTN', c:'#ffcc00'},
                  {id:'airtel', l:'Airtel', c:'#ff0000'},
                  {id:'flutterwave', l:'Card', c:'#111'},
                ] as const).map(p=>(
                  <button key={p.id} onClick={()=>setProvider(p.id)}
                    className={`flex-1 text-[12px] font-[700] py-[11px] rounded-[12px] border transition ${provider===p.id ? 'border-ccink bg-ccink text-white' : 'bg-white border-[#dde4e2]'}`}>
                    {p.l}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="bg-[#fffbea] border border-[#f3e3a6] rounded-[12px] px-3 py-[10px] text-[11.5px] text-[#7a5d00]">
            <b>Important:</b> This payment is <b>only</b> for listing promotion / store subscription / verification.<br/>
            ChatCart <b>never</b> holds buyer ↔ seller transaction money. Deal directly, inspect before paying.
          </div>

          {status==='idle' && (
            <button onClick={startPay} disabled={loading}
              className="w-full bg-cc text-white font-[750] py-[13px] rounded-[14px] shadow-fab disabled:opacity-60">
              {loading ? 'Creating…' : `Pay UGX ${amount.toLocaleString()} – ${provider==='mtn_momo'?'MTN MoMo':provider==='airtel'?'Airtel Money':'Flutterwave'}`}
            </button>
          )}
          {status==='pending' && (
            <div className="border border-amber-200 bg-amber-50 rounded-[14px] p-4 text-[13.5px]">
              <div className="font-[700]">📲 Check your phone</div>
              <div className="mt-1">Approve <b>UGX {amount.toLocaleString()}</b> – ref <b>{ref}</b></div>
              <div className="text-[12px] text-[#7a5d00] mt-1">
                {provider==='mtn_momo' && 'MTN MoMo prompt sent – dial *165# if no popup'}
                {provider==='airtel' && 'Airtel Money push – enter PIN'}
                {provider==='flutterwave' && 'Redirecting to secure checkout…'}
              </div>
              <div className="mt-2 text-[11px] text-ccmuted">Auto-checking payment status… • expires in 5:00</div>
              <div className="w-full bg-amber-100 rounded-full h-[6px] mt-3 overflow-hidden">
                <div className="h-full bg-amber-400 animate-pulse" style={{width:'65%'}}/>
              </div>
            </div>
          )}
          {status==='success' && (
            <div className="border border-green-200 bg-[#f0fff5] rounded-[14px] p-4 text-[14px]">
              <div className="font-[800] text-[#0a6a3b]">✅ Payment successful</div>
              <div className="text-[13px] mt-1">Your listing is now <b>Featured</b> – homepage + top search for {plan}.</div>
              <div className="text-[11.5px] text-ccmuted mt-1">Ref: {ref} • Receipt emailed</div>
              <div className="flex gap-2 mt-3">
                <Link href="/" className="bg-cc text-white text-[12.5px] font-[700] px-4 py-[9px] rounded-[11px]">View live →</Link>
                <Link href="/dashboard/analytics" className="border px-4 py-[9px] rounded-[11px] text-[12.5px] font-[600]">Analytics</Link>
              </div>
            </div>
          )}
        </div>

        {/* right – summary */}
        <div className="space-y-3">
          <div className="bg-white rounded-[18px] border border-[#e6ece9] p-4 shadow-card text-[13.5px]">
            <div className="font-[700] mb-2">Order summary</div>
            <div className="flex justify-between py-[6px]"><span>Featured – {plan}</span><span className="font-[650]">UGX {amount.toLocaleString()}</span></div>
            <div className="flex justify-between py-[6px] text-ccmuted"><span>VAT (18% incl.)</span><span>included</span></div>
            <div className="flex justify-between border-t pt-[8px] mt-1 font-[800] text-[16px]"><span>Total</span><span className="text-ccink">UGX {amount.toLocaleString()}</span></div>
            <div className="text-[11px] text-ccmuted mt-2">No commission • No escrow • Promotion only</div>
          </div>

          <div className="bg-white rounded-[16px] border border-[#e6ece9] p-4 text-[12.5px]">
            <div className="font-[700] mb-1">What you get</div>
            <ul className="space-y-1 text-[#334340]">
              <li>✓ Homepage featured carousel</li>
              <li>✓ Top 3 search placement</li>
              <li>✓ Featured badge (yellow)</li>
              <li>✓ ~4.7× more views (avg)</li>
              <li>✓ Store trust boost</li>
            </ul>
          </div>

          <div className="text-[11px] text-ccmuted bg-[#f7f8f7] border rounded-[12px] p-3">
            Payments powered by:<br/>
            <b>MTN MoMo Collections API</b> • <b>Airtel Money Africa</b> • <b>Flutterwave</b><br/>
            Secure • Instant • Mobile-first Uganda<br/><br/>
            <b>ChatCart policy:</b> We NEVER hold buyer-seller transaction funds. All payments here are strictly for: Featured promotion, Store subscriptions, Listing packages, Premium verification.
          </div>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutPage(){
  return (
    <Suspense fallback={<div className="p-8">Loading checkout…</div>}>
      <CheckoutInner />
    </Suspense>
  );
}
