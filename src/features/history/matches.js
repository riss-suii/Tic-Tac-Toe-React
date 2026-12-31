import { gameInfoFor } from '../../services/recorder.js'

export function groupMatches(summaries) {
  const matches = new Map()
  for (const summary of [...summaries].sort((a, b) => String(a.startedAt).localeCompare(String(b.startedAt)))) {
    const info = gameInfoFor(summary.gameid)
    const key = info ? info.room + '|' + info.match : summary.gameid
    if (!matches.has(key)) {
      matches.set(key, {
        key,
        gameKey: info && info.room !== 'bot' ? info.room : '',
        gameids: [],
        nameX: summary.nameX,
        nameO: summary.nameO,
        xPlayerid: summary.xPlayerid,
        oPlayerid: summary.oPlayerid,
        roundCount: 0,
        xWins: 0,
        oWins: 0,
        draws: 0,
        startedAt: summary.startedAt,
        endedAt: summary.endedAt,
      })
    }
    const match = matches.get(key)
    match.gameids.push(summary.gameid)
    match.roundCount += summary.roundCount || 0
    match.xWins += summary.xWins || 0
    match.oWins += summary.oWins || 0
    match.draws += summary.draws || 0
    match.nameX = match.nameX || summary.nameX
    match.nameO = match.nameO || summary.nameO
    match.xPlayerid = match.xPlayerid || summary.xPlayerid
    match.oPlayerid = match.oPlayerid || summary.oPlayerid
    if (String(summary.startedAt) < String(match.startedAt)) match.startedAt = summary.startedAt
    if (String(summary.endedAt) > String(match.endedAt)) match.endedAt = summary.endedAt
  }
  for (const match of matches.values()) {
    match.outcome =
      match.xWins > match.oWins
        ? 'X'
        : match.oWins > match.xWins
          ? 'O'
          : match.roundCount && match.draws === match.roundCount
            ? 'DRAW'
            : null
  }
  return [...matches.values()]
}

export function outcomeText(summary) {
  if (summary.outcome === 'X') return (summary.nameX || 'X') + ' WON THE GAME'
  if (summary.outcome === 'O') return (summary.nameO || 'O') + ' WON THE GAME'
  if (summary.outcome === 'DRAW') return 'GAME DRAWN'
  return 'UNFINISHED'
}

export function stripeClass(summary) {
  if (summary.outcome === 'X') return 'result-' + (summary.nameX || '').toLowerCase().replace(/[^a-z0-9-]/g, '')
  if (summary.outcome === 'O') return 'result-' + (summary.nameO || '').toLowerCase().replace(/[^a-z0-9-]/g, '')
  if (summary.outcome === 'DRAW') return 'result-draw'
  return ''
}

export function playerName(history, symbol) {
  const player = (history.players || []).find((p) => p.symbol === symbol)
  return player ? player.playerName : symbol
}

export function roundResult(round) {
  if (round.winnerName) return round.winnerName + ' WON'
  if (round.draw) return 'DRAW'
  return 'UNFINISHED'
}

const plural = (count, word) => count + ' ' + word + (count === 1 ? '' : 'S')

export function tally(rounds, nameX, xWins, oWins, nameO, draws) {
  return `${plural(rounds, 'ROUND')} · ${nameX} ${xWins} - ${oWins} ${nameO}${draws ? ' · ' + plural(draws, 'DRAW') : ''}`
}

export function mergeRounds(histories) {
  const rounds = []
  const players = new Map()
  let startedAt = null,
    endedAt = null,
    draws = 0
  for (const history of histories) {
    for (const round of history.rounds) {
      rounds.push({ ...round, round: rounds.length + 1 })
      if (round.draw) draws++
    }
    for (const player of history.players) {
      const merged = players.get(player.symbol) || { symbol: player.symbol, playerName: player.playerName, playerid: player.playerid, wins: 0 }
      merged.wins += player.wins || 0
      merged.playerName = merged.playerName || player.playerName
      players.set(player.symbol, merged)
    }
    if (!startedAt || String(history.startedAt) < startedAt) startedAt = history.startedAt
    if (!endedAt || String(history.endedAt) > endedAt) endedAt = history.endedAt
  }
  return { players: [...players.values()], rounds, roundCount: rounds.length, draws, startedAt, endedAt }
}
