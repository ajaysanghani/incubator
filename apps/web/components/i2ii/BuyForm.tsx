'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { fieldErrors, GUIDE, GuideBuyer, type Product, type ProductCode } from '@incubator/core';
import { CONTACT_EVENT, readPerson } from './draft';
import { Checkbox, focusFirstError, TextField } from './fields';
import { track } from './track';

interface CheckoutResult {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}
interface RazorpayCheckout {
  open(): void;
}
declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => RazorpayCheckout;
  }
}

const CHECKOUT_SCRIPT = 'https://checkout.razorpay.com/v1/checkout.js';

/** Loaded only when someone buys, so other visitors never contact Razorpay. */
function loadCheckout(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = CHECKOUT_SCRIPT;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error('checkout script'));
    };
    document.head.append(script);
  });
}

async function postJson(url: string, body: unknown) {
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(body),
  });
  return { ok: res.ok, body: await res.json() };
}

type Status =
  | { kind: 'idle' }
  | { kind: 'busy'; label: string }
  | { kind: 'problem'; message: string }
  | { kind: 'pending' };

/** Lets a link elsewhere on the page choose which product the form is for. */
export const CHOOSE_EVENT = 'choose-product';
export const chooseProduct = (code: ProductCode) =>
  window.dispatchEvent(new CustomEvent(CHOOSE_EVENT, { detail: code }));

/** One checkout form. With several products the buyer picks one first. */
export function BuyForm({ products }: { products: readonly [Product, ...Product[]] }) {
  const [chosen, setChosen] = useState<ProductCode>(products[0].productCode);
  const product = products.find((p) => p.productCode === chosen) ?? products[0];
  const isGuide = product.productCode === GUIDE.productCode;
  const [values, setValues] = useState({ fullName: '', email: '', mobile: '', acceptTerms: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<Status>({ kind: 'idle' });
  const form = useRef<HTMLFormElement>(null);

  useEffect(() => {
    // Someone who has just shared an idea should not have to type their details again.
    const prefill = () => {
      const saved = readPerson();
      const text = (key: string) => (typeof saved[key] === 'string' ? saved[key] : '');
      setValues((v) => ({
        ...v,
        fullName: v.fullName || text('fullName'),
        email: v.email || text('email'),
        mobile: v.mobile || text('mobile'),
      }));
    };
    prefill();
    window.addEventListener(CONTACT_EVENT, prefill);
    return () => window.removeEventListener(CONTACT_EVENT, prefill);
  }, []);

  useEffect(() => {
    const choose = (event: Event) => setChosen((event as CustomEvent<ProductCode>).detail);
    window.addEventListener(CHOOSE_EVENT, choose);
    return () => window.removeEventListener(CHOOSE_EVENT, choose);
  }, []);

  const set = (key: keyof typeof values, value: string | boolean) => {
    setValues((v) => ({ ...v, [key]: value }));
    if (errors[key]) setErrors(({ [key]: _fixed, ...rest }) => rest);
  };
  const text = (name: 'fullName' | 'email' | 'mobile') => ({
    name,
    value: values[name],
    error: errors[name],
    required: true,
    onChange: (value: string) => set(name, value),
  });

  async function confirm(result: CheckoutResult) {
    setStatus({ kind: 'busy', label: 'Confirming your payment…' });
    try {
      const { ok, body } = await postJson('/api/i2ii/payments/verify', {
        razorpay_order_id: result.razorpay_order_id,
        razorpay_payment_id: result.razorpay_payment_id,
        razorpay_signature: result.razorpay_signature,
      });
      if (body.state === 'paid') return window.location.assign(body.guideUrl);
      // The money may have left the buyer's account, so never invite a second payment lightly.
      setStatus(ok ? { kind: 'pending' } : { kind: 'problem', message: body.error });
    } catch {
      setStatus({ kind: 'pending' });
    }
  }

  async function buy(event: React.FormEvent) {
    event.preventDefault();
    if (status.kind === 'busy') return;
    track(isGuide ? 'guide_purchase_clicked' : 'idea_bank_purchase_clicked');
    const order = { ...values, product: product.productCode };
    const check = GuideBuyer.safeParse(order);
    if (!check.success) {
      setErrors(fieldErrors(check.error));
      focusFirstError(form.current);
      return;
    }
    setErrors({});
    setStatus({ kind: 'busy', label: 'Opening secure checkout…' });
    try {
      const [{ ok, body }] = await Promise.all([
        postJson('/api/i2ii/orders', order),
        loadCheckout(),
      ]);
      if (!ok) {
        setStatus({ kind: 'problem', message: body.error });
        if (body.fields) setErrors(body.fields);
        return;
      }
      setStatus({ kind: 'busy', label: 'Waiting for payment…' });
      let finished = false;
      new window.Razorpay!({
        key: body.keyId,
        order_id: body.orderId,
        amount: body.amount,
        currency: body.currency,
        name: isGuide ? 'I2II by Incubator.in' : 'Incubator.in',
        description: body.name,
        prefill: body.prefill,
        theme: { color: '#0b5cad' },
        handler: (result: CheckoutResult) => {
          finished = true;
          void confirm(result);
        },
        modal: {
          ondismiss: () => {
            if (finished) return;
            setStatus({
              kind: 'problem',
              message:
                'Payment was not completed, so you do not have the PDF yet. If money left your account, request your link below instead of paying again.',
            });
          },
        },
      }).open();
    } catch {
      setStatus({
        kind: 'problem',
        message: 'We could not open the checkout. You have not been charged. Please try again.',
      });
    }
  }

  const busy = status.kind === 'busy';
  return (
    <form ref={form} onSubmit={buy} noValidate className="space-y-4">
      {products.length > 1 && (
        <fieldset disabled={busy}>
          <legend className="mb-2 font-semibold">Which one would you like?</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {products.map((p) => (
              <label
                key={p.productCode}
                className="flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border-2 border-slate-400 px-4 py-3 has-checked:border-brand has-checked:bg-mist has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-brand"
              >
                <input
                  type="radio"
                  name="product"
                  checked={p.productCode === product.productCode}
                  onChange={() => setChosen(p.productCode)}
                  className="size-5 shrink-0 accent-brand"
                />
                <span className="font-semibold">
                  {p.name.replace('Idea Bank ', '')}
                  <span className="block font-normal text-muted">{p.priceLabel}</span>
                </span>
              </label>
            ))}
          </div>
        </fieldset>
      )}
      <TextField {...text('fullName')} label="Full name" autoComplete="name" />
      <TextField
        {...text('email')}
        label="Email address"
        hint="We send your download link here."
        type="email"
        autoComplete="email"
      />
      <TextField {...text('mobile')} label="Mobile number" type="tel" autoComplete="tel" />
      <Checkbox
        name="acceptTerms"
        checked={values.acceptTerms}
        error={errors.acceptTerms}
        onChange={(v) => set('acceptTerms', v)}
      >
        I agree to the{' '}
        <Link href="/i2ii/terms" target="_blank" className="text-brand underline">
          terms
        </Link>{' '}
        and{' '}
        <Link href="/i2ii/refund-policy" target="_blank" className="text-brand underline">
          refund policy
        </Link>
        . If I am under 18, my parent or guardian is making this purchase.
      </Checkbox>
      <button
        type="submit"
        aria-disabled={busy}
        className="min-h-12 w-full rounded-lg bg-marigold px-6 text-lg font-semibold text-ink hover:bg-[#ffc95c] aria-disabled:opacity-70"
      >
        {busy ? status.label : `Buy now — ${product.priceLabel}`}
      </button>
      <div role="status" className="empty:hidden">
        {status.kind === 'problem' && (
          <p className="rounded-lg bg-red-50 p-4 text-red-800">{status.message}</p>
        )}
        {status.kind === 'pending' && (
          <p className="rounded-lg bg-mist p-4">
            <strong>Your payment is still being confirmed.</strong> Please do not pay again. We will
            email your link as soon as your bank confirms, usually within a few minutes.
          </p>
        )}
      </div>
      <p className="text-[0.95rem] text-muted">
        Secure payment by Razorpay. We never see your card or bank details. Already paid?{' '}
        <Link href="/i2ii/guide/recover" className="text-brand underline">
          Get your link again
        </Link>
      </p>
    </form>
  );
}
