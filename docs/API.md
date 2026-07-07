# ChatCart API V1

Base: `/api`

Auth: Bearer JWT

## Auth
POST /auth/register {name, email?, phone?, password}
POST /auth/login {login, password}
POST /auth/refresh
POST /auth/verify-phone {userId, code}
POST /auth/verify-email

## Categories
GET /categories
POST /categories (admin)

## Listings
GET /listings?query=&category=vehicles&city=Mbarara&minPrice=&maxPrice=&page=1
GET /listings/:slug
POST /listings
PATCH /listings/:id
POST /listings/:id/feature

## Search
GET /search?q=Used Toyota Premio under UGX 30M in Mbarara
→ { parsed:{brand, model, maxPrice, city}, results:[] }

## AI
POST /ai/analyze-image {imageUrl}
POST /ai/generate-listing {prompt}
POST /ai/scam-check {text}

## Stores
GET /stores/:slug
POST /stores

## Chat
GET /chat/threads?userId=
POST /chat/message
WS /chat → join_thread, send_message, typing

## Upload
POST /upload (multipart) → WebP, R2

## Trust
GET /trust/:userId

## Reviews
POST /reviews
GET /reviews?revieweeId=

## Notifications
GET /notifications?userId=
