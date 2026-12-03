import { ImageResponse } from 'next/og'
import { profile } from '@/data/profile'

export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'
export const alt = `${profile.shortName}, ${profile.role}`

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', padding: 80, background: '#111f1c', color: '#f1f5e8' }}>
        <div style={{ display: 'flex', fontSize: 30, color: '#f2fd7d' }}>{profile.role}</div>
        <div style={{ display: 'flex', fontSize: 92, fontWeight: 700, lineHeight: 1.05 }}>I build software, then prove it works.</div>
        <div style={{ display: 'flex', fontSize: 34 }}>{`${profile.name} · ${profile.location}`}</div>
      </div>
    ),
    size,
  )
}
