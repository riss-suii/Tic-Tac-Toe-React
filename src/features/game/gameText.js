import { Helpers } from '../../utils/helpers.js'

export const ENDINGS = {
  YOU_LEFT: ['FINAL SCORE', 'YOU LEFT THE GAME.'],
  OPPONENT_LEFT: ['OPPONENT LEFT', 'YOUR OPPONENT LEFT, SO THE GAME HAS ENDED.'],
  GAME_ENDED: ['GAME ENDED', 'THE PLAYERS HAVE LEFT THIS GAME.'],
  SESSION_CLEARED: ['SESSION CLEARED', "THIS GAME'S SESSION WAS CLEARED FROM THE BROWSER, SO THE GAME HAS ENDED."],
  TAB_CLOSED: ['TAB CLOSED', 'ANOTHER TAB OF THIS GAME WAS CLOSED, SO THE GAME HAS ENDED.'],
  OTHER_TAB_ENDED: ['GAME ENDED', 'THE GAME WAS ENDED FROM ANOTHER TAB.'],
}

export function verdict({ scores, myTile, vsBot }) {
  if (scores.X === scores.O) return 'THE MATCH IS A TIE!'
  const leader = scores.X > scores.O ? 'X' : 'O'
  if (!myTile) return Helpers.playerName(leader, vsBot) + ' WON THE MATCH!'
  return leader === myTile ? 'YOU WON THE MATCH!' : 'YOU LOST THE MATCH.'
}

export function status(snap) {
  const { phase, turn, myTile, result, vsBot, role } = snap
  const spectator = role === 'spectator'
  const opponent = myTile ? Helpers.playerName(Helpers.otherTile(myTile), vsBot) : ''
  if (phase === 'waiting') {
    if (spectator) return 'WAITING FOR PLAYERS...'
    if (snap.rematchRequested) return `WAITING FOR ${opponent}...`
    return role === 'host' ? 'WAITING FOR PLAYER 2...' : 'JOINING GAME...'
  }
  if (phase === 'playing') {
    if (spectator) return turn ? Helpers.playerName(turn) + "'S TURN" : 'WAITING FOR THE FIRST MOVE...'
    if (turn === myTile) return 'YOUR TURN!'
    return vsBot ? 'BOWSER IS PLOTTING...' : `WAITING FOR ${opponent}...`
  }
  if (phase === 'finished') {
    if (result.draw) return "IT'S A DRAW!"
    if (spectator) return Helpers.playerName(result.winner) + ' WINS!'
    return result.winner === myTile ? 'YOU WIN!' : 'YOU LOSE!'
  }
  if (phase === 'ended') return snap.endReason === 'OPPONENT_LEFT' ? 'OPPONENT LEFT THE GAME' : 'GAME ENDED'
  return ''
}
