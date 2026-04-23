import { ImageResponse } from 'next/og';

export const size = {
  width: 64,
  height: 64,
};

export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#0f172a',
        }}
      >
        <div
          style={{
            width: 42,
            height: 42,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            gap: 4,
            borderRadius: 14,
            background: '#f8fafc',
            padding: 8,
          }}
        >
          <div style={{ width: 7, height: 18, borderRadius: 4, background: '#14b8a6' }} />
          <div style={{ width: 7, height: 27, borderRadius: 4, background: '#2563eb' }} />
          <div style={{ width: 7, height: 13, borderRadius: 4, background: '#f59e0b' }} />
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
