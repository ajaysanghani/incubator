import { ImageResponse } from 'next/og';
import { FREE_IDEAS } from '@/lib/ideabank/content';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export const alt = 'Idea Bank by Incubator.in: 200 problems worth solving';

const free = new Set(FREE_IDEAS.map((idea) => idea.number));

export default function OpengraphImage() {
  return new ImageResponse(
    <div
      style={{
        width: '100%',
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        padding: 60,
        background: '#0a2a4a',
        color: '#ffffff',
      }}
    >
      <div style={{ display: 'flex', flexDirection: 'column' }}>
        <div style={{ display: 'flex', fontSize: 34 }}>Idea Bank by Incubator.in</div>
        <div style={{ display: 'flex', fontSize: 72, lineHeight: 1.1, marginTop: 14 }}>
          200 problems worth solving
        </div>
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        {Array.from({ length: 20 }, (_, column) => (
          <div key={column} style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {Array.from({ length: 10 }, (_, row) => (
              <div
                key={row}
                style={{
                  width: 48,
                  height: 27,
                  borderRadius: 5,
                  background: free.has(column * 10 + row + 1)
                    ? '#f4b740'
                    : column < 10
                      ? '#2e6093'
                      : '#196873',
                }}
              />
            ))}
          </div>
        ))}
      </div>
    </div>,
    size,
  );
}
