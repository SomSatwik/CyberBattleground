'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { io, Socket } from 'socket.io-client'

interface UseSocketOptions {
  namespace: '/match' | '/arena'
  query?: Record<string, string>
  enabled?: boolean
}

export function useSocket({ namespace, query, enabled = true }: UseSocketOptions) {
  const socketRef = useRef<Socket | null>(null)
  const [isConnected, setIsConnected] = useState(false)

  useEffect(() => {
    if (!enabled) return

    const socket = io(`http://localhost:3000${namespace}`, {
      path: '/api/socket',
      query,
      transports: ['websocket', 'polling'],
    })

    socketRef.current = socket

    socket.on('connect',    () => setIsConnected(true))
    socket.on('disconnect', () => setIsConnected(false))

    return () => {
      socket.disconnect()
      socketRef.current = null
    }
  }, [namespace, enabled, JSON.stringify(query)])

  const emit = useCallback((event: string, data?: unknown) => {
    socketRef.current?.emit(event, data)
  }, [])

  const on = useCallback((event: string, handler: (...args: unknown[]) => void) => {
    socketRef.current?.on(event, handler)
    return () => socketRef.current?.off(event, handler)
  }, [])

  return { socket: socketRef.current, isConnected, emit, on }
}
