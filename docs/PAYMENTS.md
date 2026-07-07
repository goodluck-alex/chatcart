# ChatCart Payments – V1.1

> **Core principle preserved:** ChatCart NEVER holds buyer-seller transaction money.
> All payments in this module are strictly for:
> - Featured Listing promotion
> - Business Store subscriptions
> - Listing packages
> - Premium verification badges
>
> Buyers and sellers transact **directly – cash, Mobile Money P2P, bank – peer to peer.**

---

## Providers

### Uganda – primary
- **MTN MoMo Collections API**
  - `POST /collection/v1_0/requesttopay`
  - push USSD prompt → user approves with PIN
  - webhook → fulfill feature
  - ENV: `MOMO_BASE_URL`, `MOMO_SUBSCRIPTION_KEY`, `MOMO_API_USER`, `MOMO_API_KEY`
- **Airtel Money Africa**
  - `POST /merchant/v1/payments/`
  - push
  - ENV: `AIRTEL_CLIENT_ID`, `AIRTEL_SECRET`

Auto-select by MSISDN:
- `25677|78|39` → MTN
- `25670|75|74` → Airtel
- else → Flutterwave

### Multi-country – KE / TZ / RW + cards
- **Flutterwave**
  - covers M-Pesa KE, Tigo Pesa TZ, MTN Rwanda, cards, bank
  - hosted checkout redirect
  - webhook verify `verif-hash`
  - ENV: `FLW_SECRET_KEY`, `FLW_PUBLIC_KEY`

---

## Price book (UGX – auto FX per country)

```
Featured Listing
  7 days   UGX 15,000
  30 days  UGX 45,000   (save 14%)
  → homepage carousel, top search, yellow badge

Store Subscriptions (monthly)
  Starter     UGX 49,000   – 100 listings
  Business    UGX 120,000  – 500 listings
  Enterprise  UGX 290,000  – unlimited
  Free        UGX 0        – 20 listings

Listing Packages
  50-pack  UGX 25,000
  100-pack UGX 45,000

Premium Verification
  Premium Business  UGX 35,000 one-time
  Trusted Seller    UGX 15,000 one-time
```

Multi-country auto-convert:
- KE: KES ≈ UGX × 0.028
- TZ: TZS ≈ UGX × 0.057
- RW: RWF ≈ UGX × 0.024

API: `GET /api/payments/pricing?country=KE`
→ returns local currency amounts

---

## API

```
POST /api/payments/intent
Body: {
  product: "featured_listing" | "store_subscription" | "listing_package" | "premium_verification",
  productId?: string,
  plan?: "7d"|"30d"|"starter"|"business"|"enterprise",
  amount: number,
  currency: "UGX"|"KES"|"TZS"|"RWF",
  phone: "+256700000002",
  email?: string,
  provider?: "mtn_momo" | "airtel" | "flutterwave",
  country?: "UG"|"KE"|"TZ"|"RW",
  userId: string
}
→ {
  ok:true,
  reference:"CC-171999...",
  provider:"mtn_momo",
  status:"PENDING",
  instructions:"Approve UGX 15,000 on your MTN MoMo – dial *165#",
  poll_url:"/api/payments/CC-.../status",
  expires_in:300,
  disclaimer:"ChatCart never holds buyer-seller transaction money…"
}

GET /api/payments/:reference/status
→ { reference, status: "PENDING" | "SUCCESSFUL" }

# Webhooks
POST /webhooks/momo        # MTN
POST /webhooks/airtel
POST /webhooks/flutterwave

# internal
POST /api/payments/:reference/fulfill
```

Fulfillment:
- On `SUCCESSFUL` webhook → `PaymentsService.fulfill()`
  - `listing.featured = true`, `featuredUntil = now + days`
  - creates `featured_plans` row
  - creates `store_subscriptions` row if store plan
  - sends confirmation email + FCM
- **Zero escrow, zero commission on peer transactions**

---

## Frontend – Checkout UX

Route: `/checkout?product=featured_listing&listingId=...`

`/app/checkout/page.tsx`
- Product card – Featured 7d / 30d toggle
- Mobile Money input – auto detects MTN vs Airtel by prefix
- Pay buttons: MTN (yellow) • Airtel (red) • Card (dark)
- Safety banner (amber):
  “This payment is ONLY for listing promotion / store subscription / verification.
  ChatCart NEVER holds buyer-seller transaction money.”
- States:
  - idle → “Pay UGX 15,000 – MTN MoMo”
  - pending → “📲 Check your phone – Approve UGX 15,000 – ref CC-…”
    - MTN: “dial *165# if no popup”
    - Airtel: “enter PIN”
    - progress bar, 5:00 expiry, polling /status every 3s
  - success → “✅ Payment successful – Your listing is now Featured”
    → buttons: View live → / Analytics
- Right column: Order summary, What you get checklist, provider logos
- Mobile-first, bottom-sticky pay button on small screens

Also integrated:
- Listing detail → Share row → QR button (QRShare)
- Store dashboard → “Feature” CTA → `/checkout?product=featured_listing&listingId=…`
- Dashboard → “Boost →” buttons in analytics table

---

## Security & Compliance

- No card PAN touches our servers – Flutterwave hosted
- MoMo/Airtel – collections API – push-to-pay – user approves on telco USSD
- Webhook signature verify:
  - Flutterwave: `verif-hash` HMAC
  - MTN: validate referenceId + Ocp-Apim
- Idempotency: `reference = CC-{ts}-{rand}` – unique, fulfill is idempotent
- Rate limit: Throttler 120/min/IP on /api/payments/*
- Audit: every intent logged, every webhook logged
- PCI scope: SAQ-A (hosted fields only)
- UGX / KES / TZS / RWF – multi-currency
- Receipts: emailed via Resend – `EmailService`
- Refunds: manual – 48h SLA – via provider dashboard (rare – digital goods)

---

## Testing

Sandbox:
- MTN MoMo sandbox: https://momodeveloper.mtn.com
  - test MSISDN: 256774290781 – PIN 1234 – auto-approve
- Airtel: sandbox creds in .env.example
- Flutterwave: test cards `5531 8866 5214 2950`, OTP 12345

Local:
```bash
curl -X POST http://localhost:4000/api/payments/intent \
  -H "Content-Type: application/json" \
  -d '{
    "product":"featured_listing",
    "plan":"7d",
    "amount":15000,
    "currency":"UGX",
    "phone":"+256700000002",
    "provider":"mtn_momo",
    "userId":"demo-seller"
  }'
# → { ok:true, reference:"CC-...", status:"PENDING", instructions:"Approve UGX 15,000 on your MTN MoMo…" }

# 8s later (demo auto-approve)
curl http://localhost:4000/api/payments/CC-.../status
# → { status:"SUCCESSFUL" }
```

---

## Revenue model reaffirmed

ChatCart revenue = promotion & SaaS ONLY:
- ✅ Featured Listings
- ✅ Store Subscriptions
- ✅ Listing Packages
- ✅ Premium Verification
- ✅ Sponsored sections / Native ads
- ❌ 0% transaction commission
- ❌ Never hold buyer-seller money
- ❌ Not a payment gateway, not escrow, not delivery

All payment copy in UI includes:  
**“ChatCart never holds buyer-seller transaction money. This payment is ONLY for featured promotion / store subscription / verification.”**

---

© ChatCart Ltd – Kampala, Uganda – Payments V1.1
