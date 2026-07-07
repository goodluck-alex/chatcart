import http from 'k6/http';
import { check, sleep } from 'k6';
export const options = {
  stages: [
    { duration:'2m', target:50 },
    { duration:'5m', target:50 },
    { duration:'2m', target:120 },
    { duration:'5m', target:120 },
    { duration:'2m', target:0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.005'],
    http_req_duration: ['p(95)<420','p(99)<900'],
  },
};
const API = __ENV.API_URL || 'http://localhost:4000/api';
const queries = [
  'Used Toyota Premio under UGX 30M in Mbarara',
  'iPhone 14 Pro Kampala',
  '2 bedroom Ntinda',
  'Bajaj Boxer Jinja',
  'land Mukono',
];
export default function(){
  const q = queries[Math.floor(Math.random()*queries.length)];
  const res = http.get(`${API}/search?q=${encodeURIComponent(q)}`, { tags:{ name:'search_ai' }});
  check(res, { '200': r=>r.status===200 });
  sleep(Math.random()*1.2+0.3);
}
