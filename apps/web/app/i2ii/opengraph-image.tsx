import { ImageResponse } from 'next/og';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'I2II: turn your idea into income and impact';

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 72,
        background: '#0a2a4a',
        color: '#ffffff',
      }}
    >
      <div style={{ display: 'flex', fontSize: 40 }}>I2II by Incubator.in</div>
      <div style={{ display: 'flex', fontSize: 84, lineHeight: 1.1, maxWidth: 1000 }}>
        Have an idea? Let’s turn it into income &amp; impact.
      </div>
      <div style={{ display: 'flex', height: 16 }}>
        <div style={{ flex: 2, background: '#5aa2e6' }} />
        <div style={{ flex: 1, background: '#f4b740' }} />
        <div style={{ flex: 1, background: '#2bb3a6' }} />
      </div>
    </div>,
    size,
  );
}
