import assert from 'node:assert/strict';

const BASE = process.env.TEST_BASE_URL || 'http://127.0.0.1:3000';

async function run() {
  console.log(`Running acceptance tests against ${BASE}...`);

  // 1. Health check
  const healthRes = await fetch(`${BASE}/api/health`);
  assert.equal(healthRes.status, 200);
  const health = await healthRes.json();
  assert.equal(health.ok, true);
  console.log('PASS: /api/health', health.database.mode);

  // 2. Public Catalog check (TEST 01 - 10)
  const catRes = await fetch(`${BASE}/api/catalog`);
  assert.equal(catRes.status, 200);
  const catalog = await catRes.json();
  assert.equal(catalog.products.length, 14, 'Expected exactly 14 confirmed public products');

  const bySlug = new Map(catalog.products.map((p) => [p.slug, p]));
  assert.equal(bySlug.get('zigir-osh')?.price_uzs, 30000);
  assert.equal(bySlug.get('devzira-palov')?.price_uzs, 420000);
  assert.equal(bySlug.get('chust-oshi')?.price_uzs, 420000);
  assert.equal(bySlug.get('lazer-palov')?.price_uzs, 330000);
  assert.equal(bySlug.get('jizli-yurt-xorozi')?.price_uzs, 150000);

  // Candidates must NOT be in public catalog
  assert.equal(bySlug.has('sariyogda-tayyorlangan-xoroz'), false);
  assert.equal(bySlug.has('sulgun-yovvoyi-xoroz'), false);

  // Half-kg Devzira must not have invented price or online ordering
  const devzira = bySlug.get('devzira-palov');
  const halfKg = devzira.variants.find((v) => v.unit_uz === '0,5 kg');
  assert.ok(halfKg, 'Devzira 0,5 kg variant exists');
  assert.equal(halfKg.price_uzs, null);
  assert.equal(halfKg.online_order_enabled, false);

  // Unknown prices must not be zero
  assert.equal(bySlug.get('suzma-palov')?.price_uzs, null);
  assert.equal(bySlug.get('achichuk')?.online_order_enabled, false);
  console.log('PASS: TEST 01-10 Catalog & pricing rules');

  // 3. Unauthorized admin access blocked (TEST 23)
  const unauthRes = await fetch(`${BASE}/api/admin/orders`);
  assert.equal(unauthRes.status, 401);
  console.log('PASS: TEST 23 Unauthorized admin access blocked');

  // 4. Order calculations & atomic persistence (TEST 11, 12, 13, 17, 18, 19, 24)
  const zigirId = bySlug.get('zigir-osh').id;
  const lazerId = bySlug.get('lazer-palov').id;
  const devziraId = devzira.id;
  const devzira1KgVarId = devzira.variants.find((v) => v.unit_uz === '1 kg').id;
  const chustId = bySlug.get('chust-oshi').id;

  const idemKey = `test-idem-${Date.now()}`;
  const order1Res = await fetch(`${BASE}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      idempotencyKey: idemKey,
      customerName: 'Test Mijoz',
      customerPhone: '+998975130148',
      deliveryMethod: 'pickup',
      requestedTimeType: 'asap',
      items: [
        { productId: zigirId, quantity: 3 },
        { productId: lazerId, quantity: 1 },
      ],
    }),
  });
  assert.equal(order1Res.status, 201);
  const order1 = await order1Res.json();
  assert.equal(order1.subtotalUzs, 420000, '3x Zigir (90k) + 1x Lazer (330k) = 420,000');

  // Duplicate submission prevented with same idempotencyKey
  const dupRes = await fetch(`${BASE}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      idempotencyKey: idemKey,
      customerName: 'Test Mijoz',
      customerPhone: '+998975130148',
      deliveryMethod: 'pickup',
      requestedTimeType: 'asap',
      items: [
        { productId: zigirId, quantity: 3 },
        { productId: lazerId, quantity: 1 },
      ],
    }),
  });
  assert.equal(dupRes.status, 200);
  const dup = await dupRes.json();
  assert.equal(dup.isDuplicate, true);
  assert.equal(dup.orderRef, order1.orderRef);

  // TEST 13: 1 Devzira + 1 Chust = 840,000
  const order2Res = await fetch(`${BASE}/api/orders`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      idempotencyKey: `test-idem-2-${Date.now()}`,
      customerName: 'Test Mijoz 2',
      customerPhone: '+998777360888',
      deliveryMethod: 'delivery',
      deliveryAddress: 'Urganch shahri, test ko‘cha 1',
      requestedTimeType: 'asap',
      items: [
        { productId: devziraId, variantId: devzira1KgVarId, quantity: 1 },
        { productId: chustId, quantity: 1 },
      ],
    }),
  });
  assert.equal(order2Res.status, 201);
  const order2 = await order2Res.json();
  assert.equal(order2.subtotalUzs, 840000, '1x Devzira (420k) + 1x Chust (420k) = 840,000');

  // TEST 24: Tracking protects PII
  const trackRes = await fetch(`${BASE}/api/orders/${order1.trackingToken}`);
  assert.equal(trackRes.status, 200);
  const tracked = await trackRes.json();
  assert.equal(tracked.customer_phone, undefined);
  assert.equal(tracked.customer_name, undefined);
  assert.equal(tracked.delivery_address, undefined);
  assert.equal(tracked.subtotal_uzs, 420000);
  console.log('PASS: TEST 11-19, 24 Order creation, idempotency, tracking privacy');

  // 5. Ceremony Inquiry
  const cerRes = await fetch(`${BASE}/api/ceremonies`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      customerName: 'Marosim Mijozi',
      customerPhone: '+998975130148',
      eventDate: '2026-12-30',
      guestCount: 120,
      note: 'To‘y oshi maslahati',
    }),
  });
  assert.equal(cerRes.status, 201);
  console.log('PASS: Ceremony inquiry saved');

  // 6. Public HTML pages render without 500
  for (const path of ['/', '/maxfiylik', '/admin', `/buyurtma/${order1.trackingToken}`, '/sitemap.xml', '/robots.txt']) {
    const r = await fetch(`${BASE}${path}`);
    assert.equal(r.status, 200, `Expected 200 for ${path}, got ${r.status}`);
  }
  console.log('PASS: All public & tracking routes return HTTP 200');
  console.log('ALL ACCEPTANCE TESTS PASSED!');
}

run().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});
