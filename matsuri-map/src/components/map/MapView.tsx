'use client'

import { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import { Post, CATEGORY_COLORS } from '@/types'

interface MapViewProps {
  posts: Post[]
  onMarkerClick: (post: Post) => void
  userLat?: number | null
  userLng?: number | null
}

export function MapView({ posts, onMarkerClick, userLat, userLng }: MapViewProps) {
  const mapRef = useRef<HTMLDivElement>(null)
  const mapInstanceRef = useRef<L.Map | null>(null)
  const markersRef = useRef<L.CircleMarker[]>([])
  const userMarkerRef = useRef<L.CircleMarker | null>(null)

  // マップ初期化（一度だけ）
  useEffect(() => {
    if (mapInstanceRef.current || !mapRef.current) return

    const map = L.map(mapRef.current, {
      center: [35.6762, 139.6503],
      zoom: 12,
      zoomControl: true,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
      maxZoom: 19,
    }).addTo(map)

    mapInstanceRef.current = map

    return () => {
      map.remove()
      mapInstanceRef.current = null
    }
  }, [])

  // イベントマーカー
  useEffect(() => {
    if (!mapInstanceRef.current) return

    markersRef.current.forEach(m => m.remove())
    markersRef.current = []

    posts.slice(0, 200).forEach(post => {
      if (!isFinite(post.latitude) || !isFinite(post.longitude)) return

      const color = CATEGORY_COLORS[post.category as keyof typeof CATEGORY_COLORS] ?? '#888888'

      const marker = L.circleMarker([post.latitude, post.longitude], {
        radius: 10,
        fillColor: color,
        fillOpacity: 1,
        color: '#ffffff',
        weight: 2.5,
      }).addTo(mapInstanceRef.current!)

      marker.on('click', () => {
        onMarkerClick(post)
        mapInstanceRef.current?.panTo([post.latitude, post.longitude])
      })

      markersRef.current.push(marker)
    })
  }, [posts, onMarkerClick])

  // 現在地マーカー
  useEffect(() => {
    if (!mapInstanceRef.current || !userLat || !userLng) return
    if (!isFinite(userLat) || !isFinite(userLng)) return

    if (userMarkerRef.current) {
      userMarkerRef.current.setLatLng([userLat, userLng])
    } else {
      userMarkerRef.current = L.circleMarker([userLat, userLng], {
        radius: 8,
        fillColor: '#4285F4',
        fillOpacity: 1,
        color: '#ffffff',
        weight: 3,
      }).addTo(mapInstanceRef.current)
    }

    mapInstanceRef.current.panTo([userLat, userLng])
  }, [userLat, userLng])

  return <div ref={mapRef} className="w-full h-full" />
}
