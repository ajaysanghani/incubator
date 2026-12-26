'use client';

import { useEffect } from 'react';
import type { ProductCode } from '@incubator/core';
import { chooseProduct } from '@/components/i2ii/BuyForm';
import { track } from '@/components/i2ii/track';

/** Goes to the checkout form with this series already chosen. */
export function BuyLink({ product, children }: { product: ProductCode; children: string }) {
  return (
    <a
      href="#buy"
      onClick={() => chooseProduct(product)}
      className="inline-flex min-h-12 w-full items-center justify-center rounded-lg bg-marigold px-6 text-lg font-semibold text-ink hover:bg-[#ffc95c]"
    >
      {children}
    </a>
  );
}

export function PageView() {
  useEffect(() => track('idea_bank_viewed'), []);
  return null;
}
