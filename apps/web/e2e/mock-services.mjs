// Stand-ins for Razorpay, Resend and Notion, so purchases and forms can be tested without accounts.
// Started by playwright.config.ts. Keys match the demo configuration in lib/i2ii/config.ts.
import { createHmac } from 'node:crypto';
import { createServer } from 'node:http';

const orders = new Map();
const payments = new Map();
const emails = [];
const notionPages = [];
let counter = 0;
const id = (prefix) => `${prefix}_E2E${Date.now().toString(36)}${++counter}`;

createServer(async (req, res) => {
  let raw = '';
  for await (const chunk of req) raw += chunk;
  const body = raw ? JSON.parse(raw) : {};
  const url = new URL(req.url, 'http://127.0.0.1');
  const reply = (data, status = 200) => {
    res.writeHead(status, {
      'content-type': 'application/json',
      'access-control-allow-origin': '*',
    });
    res.end(JSON.stringify(data));
  };
  const [, service, kind, key, action] = url.pathname.split('/');

  if (service === 'razorpay' && kind === 'orders' && req.method === 'POST') {
    const order = { ...body, id: id('order') };
    orders.set(order.id, order);
    return reply(order);
  }
  if (service === 'razorpay' && kind === 'orders' && action === 'payments') {
    return reply({ items: [...payments.values()].filter((p) => p.order_id === key) });
  }
  if (service === 'razorpay' && kind === 'payments' && payments.has(key)) {
    return reply(payments.get(key));
  }
  if (service === 'notion' && kind === 'pages' && req.method === 'POST') {
    notionPages.push(body);
    return reply({ object: 'page', id: id('page') });
  }
  if (service === 'test' && kind === 'notion') {
    return reply(notionPages);
  }
  if (service === 'resend') {
    emails.push({ to: body.to[0], subject: body.subject, text: body.text });
    return reply({ id: id('email') });
  }
  // What the real checkout window does: take the payment and sign the result.
  if (service === 'test' && kind === 'pay') {
    const order = orders.get(url.searchParams.get('order'));
    const payment = {
      id: id('pay'),
      order_id: order.id,
      amount: order.amount,
      currency: order.currency,
      status: 'captured',
    };
    payments.set(payment.id, payment);
    return reply({
      razorpay_order_id: order.id,
      razorpay_payment_id: payment.id,
      razorpay_signature: createHmac('sha256', 'demo-key-secret')
        .update(`${order.id}|${payment.id}`)
        .digest('hex'),
    });
  }
  if (service === 'test' && kind === 'emails') {
    return reply(emails.filter((e) => e.to === url.searchParams.get('to')));
  }
  return reply({ ok: url.pathname === '/' }, url.pathname === '/' ? 200 : 404);
}).listen(3101, '127.0.0.1');
