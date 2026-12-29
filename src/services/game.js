import { GameAudio } from './audio.js'
import { gameApi } from '../api/gameApi.js'
import { MoveRecorder, localPlayerId } from './recorder.js'
import { GameSession } from './session.js'
import { TabLink } from './tabs.js'

export const audio = new GameAudio()
export const playerId = localPlayerId()
export const session = new GameSession(gameApi, new TabLink(), gameApi, playerId)
const recorder = new MoveRecorder(gameApi, (error) => session.emit('problem', error?.status ? error.message.toUpperCase() : 'MOVE NOT SAVED TO HISTORY'))
session.on('state', (snap) => recorder.observe(snap))
