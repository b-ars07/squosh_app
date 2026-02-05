import { io, Socket } from 'socket.io-client'

let socket: Socket | null = null

export function useSocket() {
  const isConnected = ref(false)
  const currentRoom = ref<string | null>(null)

  function connect() {
    if (socket?.connected) return

    socket = io({
      path: '/socket.io/',
      transports: ['websocket', 'polling']
    })

    socket.on('connect', () => {
      isConnected.value = true
      console.log('[Socket.io] Connected:', socket?.id)
      
      if (currentRoom.value) {
        socket?.emit('join:tournament', currentRoom.value)
      }
    })

    socket.on('disconnect', () => {
      isConnected.value = false
      console.log('[Socket.io] Disconnected')
    })

    socket.on('connect_error', (error) => {
      console.error('[Socket.io] Connection error:', error)
    })
  }

  function disconnect() {
    if (socket) {
      socket.disconnect()
      socket = null
      isConnected.value = false
      currentRoom.value = null
    }
  }

  function joinTournament(code: string) {
    if (socket?.connected) {
      socket.emit('join:tournament', code)
      currentRoom.value = code
    }
  }

  function leaveTournament(code: string) {
    if (socket?.connected) {
      socket.emit('leave:tournament', code)
      currentRoom.value = null
    }
  }

  function on<T>(event: string, callback: (data: T) => void) {
    socket?.on(event, callback)
  }

  function off(event: string) {
    socket?.off(event)
  }

  return {
    isConnected: readonly(isConnected),
    currentRoom: readonly(currentRoom),
    connect,
    disconnect,
    joinTournament,
    leaveTournament,
    on,
    off
  }
}
