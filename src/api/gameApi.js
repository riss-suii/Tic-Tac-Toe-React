import { CONFIG } from '../utils/config.js'

export const API_URL = (import.meta.env.VITE_API_URL || '/tictactoeserver/api/v1').replace(/\/$/, '')
const UNREACHABLE = 'CANNOT REACH THE WEB SERVICE. IS SPRING BOOT RUNNING?'

async function request(path, { method = 'GET', body, keepalive = false, allow = [] } = {}) {
  let response
  try {
    response = await fetch(API_URL + path, {
      method,
      keepalive,
      cache: 'no-store',
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(CONFIG.REQUEST_TIMEOUT_MS),
    })
  } catch {
    throw new Error(UNREACHABLE)
  }
  if (!response.ok && !allow.includes(response.status)) {
    const serverMsg = await response.json().then((body) => body?.msg || '').catch(() => '')
    const error = new Error(serverMsg || 'SERVER ERROR ' + response.status)
    error.status = response.status
    throw error
  }
  return response
}

const room = (key) => '/rooms/' + encodeURIComponent(key)
const signalPath = (key) => '/signals/' + encodeURIComponent(key)

async function findRoom(key) {
  const response = await request(room(key), { allow: [404] })
  return response.status === 404 ? null : (await response.json()).room
}

async function findList(path) {
  const separator = path.includes('?') ? '&' : '?'
  const first = await request(`${path}${separator}size=100&page=0`, { allow: [404] })
  if (first.status === 404) return []
  const body = await first.json()
  const list = [...(body.list ?? [])]
  const total = body.total ?? list.length
  for (let page = 1; list.length < total; page++) {
    const next = await (await request(`${path}${separator}size=100&page=${page}`)).json()
    if (!next.list?.length) break
    list.push(...next.list)
  }
  return list
}

async function send(path, body) {
  return (await request(path, { method: 'POST', body })).json()
}

export const gameApi = {
  async createGame(key) {
    const response = await request(room(key) + '/players', { method: 'POST', allow: [409] })
    if (response.status === 409) return { ok: false, full: true }
    return { ok: true, tile: (await response.json()).tile }
  },

  async check(key) {
    return Boolean((await findRoom(key))?.started)
  },

  async room(key) {
    const found = await findRoom(key)
    return found ? { started: found.started, cells: found.cells.map((cell) => cell || null) } : null
  },

  async board(key) {
    const found = await findRoom(key)
    if (!found?.started) throw new Error('GAME NOT YET STARTED')
    return found.cells.map((cell) => cell || null)
  },

  async move(key, tile, row, column) {
    const response = await request(room(key) + '/moves', {
      method: 'POST', body: { tile, row, column }, allow: [404, 409],
    })
    return response.ok
  },

  async reset(key) {
    await request(room(key), { method: 'DELETE', keepalive: true, allow: [404] })
  },

  resetUrl: (key) => API_URL + room(key),

  rollDice: (key, tile, round) => send('/dice/roll', { key, tile, round }),
  signals: async (key, round) => (await request(signalPath(key) + '?round=' + round)).json(),
  signalRematch: (key, playerid, round) => send('/signals/rematch/' + encodeURIComponent(key), { playerid, round }),
  signalLeave: (key, playerid, round) => send('/signals/leave/' + encodeURIComponent(key), { playerid, round }),

  saveMove: (move) => send('/games/save', move),
  playerGames: (playerid) => findList('/players/' + encodeURIComponent(playerid) + '/games'),
  gameMoves: (gameid) => findList('/games/' + encodeURIComponent(gameid)),
}
