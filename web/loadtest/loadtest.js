/**
 * Crochet Dwell load test (k6)  —  https://k6.io  (install: `winget install k6` / `brew install k6`)
 *
 * Finds the real capacity ceiling. Three scenarios, each opt-in via env var so you
 * choose what to stress. Run one at a time to read results cleanly.
 *
 *   # 1. Browse (SAFE, read-only) — cached pages, measures CDN/SSR edge
 *   k6 run -e BASE=https://crochetdwell.vercel.app -e SCENARIO=browse loadtest.js
 *
 *   # 2. API reads (SAFE, read-only) — hits the DB on every request, measures the DB read ceiling
 *   k6 run -e BASE=https://crochetdwell.vercel.app -e SCENARIO=api loadtest.js
 *
 *   # 3. Checkout (DESTRUCTIVE — creates real orders + decrements stock!)
 *   #    Point BASE at a STAGING/LOCAL db, never production.
 *   k6 run -e BASE=http://localhost:3000 -e SCENARIO=checkout loadtest.js
 *
 * Tune load with -e PEAK=<max VUs> (default 200). Watch the Supabase dashboard
 * (CPU + active connections) while it runs — that's where the ceiling actually shows up.
 *
 * ponytail: ramping-VUs to find the knee; swap to constant-arrival-rate if you want a fixed RPS target.
 */

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const BASE = (__ENV.BASE || 'http://localhost:3000').replace(/\/$/, '');
const SCENARIO = __ENV.SCENARIO || 'browse';
const PEAK = parseInt(__ENV.PEAK || '200', 10);

const errorRate = new Rate('failed_requests');

// Ramp up to PEAK, hold, ramp down — the hold is where you read steady-state numbers.
const rampingStages = [
  { duration: '30s', target: Math.ceil(PEAK / 4) },
  { duration: '1m', target: PEAK },
  { duration: '2m', target: PEAK },
  { duration: '30s', target: 0 },
];

const scenarios = {
  browse: { executor: 'ramping-vus', startVUs: 0, stages: rampingStages, exec: 'browse' },
  api: { executor: 'ramping-vus', startVUs: 0, stages: rampingStages, exec: 'api' },
  // Checkout is intentionally gentle: writes are expensive and rate-limited (5/min/IP).
  checkout: {
    executor: 'ramping-vus',
    startVUs: 0,
    stages: [
      { duration: '30s', target: 10 },
      { duration: '2m', target: Math.min(PEAK, 50) },
      { duration: '30s', target: 0 },
    ],
    exec: 'checkout',
  },
};

export const options = {
  scenarios: { [SCENARIO]: scenarios[SCENARIO] },
  thresholds: {
    // The ceiling = the load at which these break.
    http_req_failed: ['rate<0.01'], // <1% errors
    http_req_duration: ['p(95)<800'], // 95% of requests under 800ms
    failed_requests: ['rate<0.01'],
  },
};

/** Pull real product slugs + ids once, share with all VUs. */
export function setup() {
  const res = http.get(`${BASE}/api/products?limit=20`);
  if (res.status !== 200) {
    throw new Error(`setup: GET /api/products returned ${res.status}. Is BASE=${BASE} up?`);
  }
  const body = res.json();
  const list = Array.isArray(body) ? body : body.data || [];
  const products = list
    .filter((p) => p && p.slug && p.id)
    .map((p) => ({ id: p.id, slug: p.slug }));
  if (products.length === 0) throw new Error('setup: no products returned — seed the DB first.');
  return { products };
}

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function record(res, name) {
  const ok = check(res, { [`${name} is 2xx/3xx`]: (r) => r.status >= 200 && r.status < 400 });
  errorRate.add(!ok);
  return ok;
}

/* ── Scenario 1: browse (cached pages, edge/SSR) ────────────── */
export function browse(data) {
  const p = pick(data.products);
  record(http.get(`${BASE}/`), 'home');
  sleep(0.5);
  record(http.get(`${BASE}/shop`), 'shop');
  sleep(0.5);
  record(http.get(`${BASE}/shop/${p.slug}`), 'product-page');
  sleep(1);
}

/* ── Scenario 2: api (uncached, DB on every hit) ────────────── */
export function api(data) {
  const p = pick(data.products);
  record(http.get(`${BASE}/api/products`), 'api-products');
  sleep(0.3);
  record(http.get(`${BASE}/api/products/${p.id}`), 'api-product-detail');
  sleep(0.3);
}

/* ── Scenario 3: checkout (DESTRUCTIVE write path) ──────────── */
export function checkout(data) {
  const p = pick(data.products);
  const payload = JSON.stringify({
    customerName: 'Load Test',
    customerEmail: `loadtest+${__VU}-${__ITER}@example.com`,
    customerPhone: '+923001234567',
    street: '123 Test Street',
    city: 'Lahore',
    postalCode: '54000',
    shippingMethod: 'Standard Delivery',
    items: [{ productId: p.id, quantity: 1 }],
  });
  const res = http.post(`${BASE}/api/orders`, payload, {
    headers: { 'Content-Type': 'application/json' },
  });
  // 429 (rate limit) and 409 (out of stock) are expected under load — count only 5xx/network as failures.
  const ok = check(res, {
    'checkout not a server error': (r) => r.status < 500,
    'checkout created (201)': (r) => r.status === 201,
  });
  errorRate.add(res.status >= 500 || res.status === 0);
  sleep(1);
}
