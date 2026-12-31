import calculateWinner from '../game/calculateWinner.js'
import { Helpers } from '../../utils/helpers.js'

export function toHistory(gameid, moves) {
  const ordered = [...moves].sort((a, b) => String(a.datesave).localeCompare(String(b.datesave)))
  const nameOf = (symbol) => ordered.find((move) => move.symbol === symbol)?.playerName

  const rounds = []
  let board = Helpers.emptyBoard()
  let roundMoves = []
  let ended = false
  const finishRound = () => {
    if (!roundMoves.length) return
    const win = calculateWinner(board)
    rounds.push({
      round: rounds.length + 1,
      moves: roundMoves,
      startedAt: roundMoves[0].datesave,
      endedAt: roundMoves[roundMoves.length - 1].datesave,
      draw: !win && Helpers.isFull(board),
      winner: win?.tile || null,
      winnerName: win && nameOf(win.tile),
      winLine: win?.line,
    })
  }
  for (const move of ordered) {
    if (ended || board[move.location]) {
      finishRound()
      board = Helpers.emptyBoard()
      roundMoves = []
    }
    board[move.location] = move.symbol
    roundMoves.push(move)
    ended = Boolean(calculateWinner(board)) || Helpers.isFull(board)
  }
  finishRound()

  const players = ['X', 'O'].filter(nameOf).map((symbol) => ({
    symbol,
    playerName: nameOf(symbol),
    playerid: ordered.find((move) => move.symbol === symbol)?.playerid,
    wins: rounds.filter((round) => round.winner === symbol).length,
  }))
  const draws = rounds.filter((round) => round.draw).length
  return {
    gameid,
    players,
    rounds,
    roundCount: rounds.length,
    draws,
    startedAt: ordered[0].datesave,
    endedAt: ordered[ordered.length - 1].datesave,
  }
}

export function toSummary(history) {
  const [x, o] = ['X', 'O'].map((symbol) => history.players.find((player) => player.symbol === symbol))
  const xWins = x?.wins || 0,
    oWins = o?.wins || 0
  const everyRoundFinished = history.rounds.every((round) => round.winner || round.draw)
  const outcome = xWins > oWins ? 'X' : oWins > xWins ? 'O' : everyRoundFinished && history.roundCount ? 'DRAW' : null
  return {
    gameid: history.gameid,
    nameX: x?.playerName,
    nameO: o?.playerName,
    xPlayerid: x?.playerid,
    oPlayerid: o?.playerid,
    outcome,
    roundCount: history.roundCount,
    xWins: x?.wins,
    oWins: o?.wins,
    draws: history.draws,
    startedAt: history.startedAt,
    endedAt: history.endedAt,
  }
}
