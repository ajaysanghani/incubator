'use client';

import { useEffect } from 'react';
import { track } from './track';

const base =
  'inline-flex min-h-11 items-center justify-center rounded-lg font-semibold whitespace-nowrap';
const sizes = { small: 'px-3 text-[0.95rem] sm:px-5', large: 'px-6 py-3 text-lg' };

export function ShareIdeaLink({ size = 'large' }: { size?: keyof typeof sizes }) {
  return (
    <a
      href="#share"
      onClick={() => track('share_idea_clicked')}
      className={`${base} ${sizes[size]} bg-marigold text-ink hover:bg-[#ffc95c]`}
    >
      Share your idea
    </a>
  );
}

export function GetGuideLink({
  size = 'large',
  dark = false,
}: {
  size?: keyof typeof sizes;
  dark?: boolean;
}) {
  const tone = dark
    ? 'border-white/60 text-white hover:bg-white/10'
    : 'border-brand text-brand-ink hover:bg-mist';
  return (
    <a href="#guide" className={`${base} ${sizes[size]} border-2 ${tone}`}>
      {size === 'small' ? (
        <>
          Get the guide<span className="hidden sm:inline">&nbsp;— ₹99</span>
        </>
      ) : (
        'Get the guide — ₹99'
      )}
    </a>
  );
}

export function PageView() {
  useEffect(() => track('i2ii_page_view'), []);
  return null;
}
