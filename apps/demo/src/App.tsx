import { Globe, Arc, Point } from '@globe/react'

const connections = [
  { from: { lat: 40.7, lng: -74 }, to: { lat: 51.5, lng: -0.1 }, label: 'NYC → London' },
  { from: { lat: 51.5, lng: -0.1 }, to: { lat: 35.6, lng: 139.7 }, label: 'London → Tokyo' },
  { from: { lat: 35.6, lng: 139.7 }, to: { lat: -33.9, lng: 151.2 }, label: 'Tokyo → Sydney' },
  { from: { lat: -33.9, lng: 151.2 }, to: { lat: -23.5, lng: -46.6 }, label: 'Sydney → São Paulo' },
  { from: { lat: -23.5, lng: -46.6 }, to: { lat: 40.7, lng: -74 }, label: 'São Paulo → NYC' },
]

const cities = [
  { lat: 40.7, lng: -74, label: 'New York' },
  { lat: 51.5, lng: -0.1, label: 'London' },
  { lat: 35.6, lng: 139.7, label: 'Tokyo' },
  { lat: -33.9, lng: 151.2, label: 'Sydney' },
  { lat: -23.5, lng: -46.6, label: 'São Paulo' },
  { lat: 48.9, lng: 2.3, label: 'Paris' },
  { lat: 55.8, lng: 37.6, label: 'Moscow' },
  { lat: 1.3, lng: 103.8, label: 'Singapore' },
  { lat: 25.2, lng: 55.3, label: 'Dubai' },
  { lat: 37.6, lng: -122.4, label: 'San Francisco' },
]

export function App() {
  return (
    <div style={{ width: '100vw', height: '100vh', position: 'relative' }}>
      <Globe
        autoRotate
        atmosphere
        quality="high"
        aria-label="Globe showing network connections between major cities"
        style={{ width: '100%', height: '100%', aspectRatio: 'auto' }}
      >
        {connections.map((c, i) => (
          <Arc
            key={i}
            from={c.from}
            to={c.to}
            color="#00d4ff"
            animate
            mode="loop"
          />
        ))}
        {cities.map((city, i) => (
          <Point
            key={i}
            lat={city.lat}
            lng={city.lng}
            label={city.label}
          />
        ))}
      </Globe>

      {/* Overlay: package info */}
      <div
        style={{
          position: 'absolute',
          bottom: 32,
          left: 32,
          color: '#ffffff',
          zIndex: 10,
        }}
      >
        <h1
          style={{
            fontSize: 28,
            fontWeight: 700,
            letterSpacing: '-0.02em',
            margin: 0,
            opacity: 0.9,
          }}
        >
          @globe/react
        </h1>
        <p
          style={{
            fontSize: 14,
            opacity: 0.5,
            marginTop: 4,
            fontFamily: 'ui-monospace, "SF Mono", Menlo, monospace',
          }}
        >
          npm install @globe/react
        </p>
      </div>
    </div>
  )
}
