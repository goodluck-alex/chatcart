import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 10,
  duration: '30s',
  thresholds: {
    http_req_failed: ['rate<0.01'],
    http_req_duration: ['p(95)<350'],
  },
};

const BASE = __ENV.API_URL || 'http://localhost:4000/api';
const WEB = __ENV.WEB_URL || 'http://localhost:3000';

export default function () {
  let r = http.get(`${BASE}/listings?limit=24`);
  check(r, { 'listings 200': (x)=>x.status===200 });
  sleep(0.5);
  r = http.get(`${BASE}/search?q=toyota`);
  check(r, { 'search 200': (x)=>x.status===200 });
  r = http.get(`${WEB}/`, { headers:{'Accept':'text/html'}});
  check(r, { 'home SSR': (x)=>x.status===200 && x.body.includes('ChatCart') });
}
