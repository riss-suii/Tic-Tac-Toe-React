import { GameAudio } from './audio.js'
import { HistoryApi } from './historyApi.js'
import { MoveRecorder, localPlayerId } from './recorder.js'
import { ServerApi } from './serverApi.js'
import { GameSession } from './session.js'
import { TabLink } from './tabs.js'

const api = new HistoryApi()
export const audio = new GameAudio()
export const playerId = localPlayerId()
export const historyBase = api.base
export const session = new GameSession(new ServerApi(), new TabLink(), api, playerId)
const recorder = new MoveRecorder(api, () => session.emit('problem', 'MOVE NOT SAVED TO HISTORY'))
session.on('state', (snap) => recorder.observe(snap))
