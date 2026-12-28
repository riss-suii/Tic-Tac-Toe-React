import { gameInfoFor } from '../services/recorder.js'

export function groupMatches(summaries) {
  const matches = new Map();
  for (const summary of [...summaries].sort((a, b) => String(a.startedAt).localeCompare(String(b.startedAt)))) {
    const info = gameInfoFor(summary.gameid);
    const key = info ? info.room + "|" + info.match : summary.gameid;
    if (!matches.has(key)) {
      matches.set(key, {
        key, gameKey: info && info.room !== "bot" ? info.room : "", gameids: [],
        nameX: summary.nameX, nameO: summary.nameO, roundCount: 0, xWins: 0, oWins: 0, draws: 0,
        startedAt: summary.startedAt, endedAt: summary.endedAt
      });
    }
    const match = matches.get(key);
    match.gameids.push(summary.gameid);
    match.roundCount += summary.roundCount || 0;
    match.xWins += summary.xWins || 0;
    match.oWins += summary.oWins || 0;
    match.draws += summary.draws || 0;
    match.nameX = match.nameX || summary.nameX;
    match.nameO = match.nameO || summary.nameO;
    if (String(summary.startedAt) < String(match.startedAt)) match.startedAt = summary.startedAt;
    if (String(summary.endedAt) > String(match.endedAt)) match.endedAt = summary.endedAt;
  }
  for (const match of matches.values()) {
    match.outcome = match.xWins > match.oWins ? "X"
      : match.oWins > match.xWins ? "O"
      : match.roundCount && match.draws === match.roundCount ? "DRAW"
      : null;
  }
  return [...matches.values()];
}

export function outcomeText(summary) {
  if (summary.outcome === "X") return (summary.nameX || "X") + " WON THE GAME";
  if (summary.outcome === "O") return (summary.nameO || "O") + " WON THE GAME";
  if (summary.outcome === "DRAW") return "GAME DRAWN";
  return "UNFINISHED";
}

export function stripeClass(summary) {
  if (summary.outcome === "X") return "result-" + (summary.nameX || "").toLowerCase().replace(/[^a-z0-9-]/g, "");
  if (summary.outcome === "O") return "result-" + (summary.nameO || "").toLowerCase().replace(/[^a-z0-9-]/g, "");
  if (summary.outcome === "DRAW") return "result-draw";
  return "";
}

export function playerName(history, symbol) {
  const player = (history.players || []).find((p) => p.symbol === symbol);
  return player ? player.playerName : symbol;
}

export function roundResult(round) {
  if (round.winnerName) return round.winnerName + " WON";
  if (round.draw) return "DRAW";
  return "UNFINISHED";
}
