import type { Server as SocketIOServer } from 'socket.io'

declare global {
  var __socketIO: SocketIOServer | undefined
}

export function emitToTournament(code: string, event: string, data: unknown) {
  const io = globalThis.__socketIO
  if (io) {
    const room = `tournament:${code.toUpperCase()}`
    io.to(room).emit(event, data)
    console.log(`[Socket.io] Emitted ${event} to ${room}`)
  }
}
