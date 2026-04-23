import { ImageResponse } from 'next/og';

export const size = {
  width: 180,
  height: 180,
};

export const contentType = 'image/png';

export default function AppleIcon() {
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
            width: 118,
            height: 118,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            gap: 10,
            borderRadius: 30,
            background: '#f8fafc',
            padding: 24,
          }}
        >
          <div style={{ width: 18, height: 48, borderRadius: 9, background: '#14b8a6' }} />
          <div style={{ width: 18, height: 70, borderRadius: 9, background: '#2563eb' }} />
          <div style={{ width: 18, height: 34, borderRadius: 9, background: '#f59e0b' }} />
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
