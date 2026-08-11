'use client'

import { useEffect, useState } from 'react'
import io from 'socket.io-client'

interface Notification {
  id: string
  title: string
  message: string
  type: 'INFO' | 'SUCCESS' | 'WARNING' | 'CRITICAL'
}

export default function NotificationToaster() {
  const [notifications, setNotifications] = useState<Notification[]>([])

  useEffect(() => {
    // Connect to the root namespace
    const socket = io('/', { path: '/api/socket' })

    socket.on('notification', (payload: any) => {
      const newNotif: Notification = {
        id: Math.random().toString(36).substring(7),
        title: payload.title || 'SYSTEM ALERT',
        message: payload.message || '',
        type: payload.type || 'INFO',
      }

      setNotifications((prev) => [...prev, newNotif])

      // Auto-dismiss after 6 seconds
      setTimeout(() => {
        setNotifications((prev) => prev.filter((n) => n.id !== newNotif.id))
      }, 6000)
    })

    return () => { socket.disconnect() }
  }, [])

  if (notifications.length === 0) return null

  return (
    <div style={{
      position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 9999,
      display: 'flex', flexDirection: 'column', gap: '1rem', width: 320,
      pointerEvents: 'none'
    }}>
      {notifications.map((notif) => {
        const colors = {
          INFO: 'var(--neon-blue)',
          SUCCESS: 'var(--neon-green)',
          WARNING: 'var(--neon-orange)',
          CRITICAL: 'var(--neon-red)',
        }
        const color = colors[notif.type]

        return (
          <div key={notif.id} style={{
            background: 'rgba(5, 13, 24, 0.95)', border: `1px solid ${color}`,
            borderLeft: `4px solid ${color}`, padding: '1rem',
            boxShadow: `0 0 20px ${color}33`, animation: 'slideInRight 0.3s ease-out',
            pointerEvents: 'auto'
          }}>
            <div style={{ fontFamily: 'var(--font-mono)', fontSize: '0.65rem', color, letterSpacing: '0.1em', marginBottom: '0.25rem', textTransform: 'uppercase' }}>
              [{notif.type}] {notif.title}
            </div>
            <div style={{ fontFamily: 'var(--font-body)', fontSize: '0.85rem', color: 'var(--text-primary)', lineHeight: 1.4 }}>
              {notif.message}
            </div>
          </div>
        )
      })}
    </div>
  )
}
