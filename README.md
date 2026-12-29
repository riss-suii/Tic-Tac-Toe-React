# Super Mario Tic-Tac-Toe (React)

Tic-tac-toe built with React 19 and Vite, backed by the Spring Boot web service.
Play two-player in two tabs, watch a game, practise against Bowser, and replay saved games.

## Run

Needs Node.js 20.19+ or 22.12+.

1. Start the web service on port 8081: `./mvnw spring-boot:run`
2. In this folder: `npm install`, then `npm run dev`
3. Open http://localhost:5173

`VITE_API_URL` in `.env` (optional, copy `.env.example`) sets the API base path. Vite proxies it to `http://localhost:8081`
(see `vite.config.js`), so the service needs no CORS change. Restart Vite after editing either file.

## Project tree

```
src/
  api/gameApi.js       every call to the web service
  components/          shared UI: Modal, Token, Title, Scenery, Sprite, UsedBlock
    tokens/            SVG art for Mario, Luigi and Bowser
  hooks/               useToast
  features/
    lobby/             Lobby
    game/              Game, Board, Square, Scoreboard, Dice, FinishedModal, calculateWinner
    history/           History, MatchList, GameDetail, RoundMoves, Replay, Dates
    help/              HowToPlay
  services/            game session, move recorder, bot, audio, tab sync (no UI)
  utils/               config and small helpers
  styles/              CSS
```

## Web service calls

| Used for | Call |
|---|---|
| Create or join a game | `POST /rooms/{key}/players` |
| Poll the board | `GET /rooms/{key}` |
| Make a move | `POST /rooms/{key}/moves` |
| Leave or reset | `DELETE /rooms/{key}` |
| Sync the dice | `POST /dice/roll` |
| Rematch and leave notices | `POST /signals/...`, `GET /signals/{key}?round=n` |
| Save a move | `POST /games/save` |
| History | `GET /players/{playerid}/games`, `GET /games/{gameid}` |

## React concepts applied

- **Function components and JSX:** every screen is a function component; the player tokens are JSX SVG.
- **Props:** `Square` receives `value` and `onSquareClick`; `Board` receives the squares and `onPlay`.
- **State (`useState`):** screen choice in `App`, form input in `Lobby`, loaded rows in `History`.
- **Lifting state up:** `App` holds the session snapshot and passes it down to `Game`.
- **Effects (`useEffect`):** subscriptions, timers and data loading, each with cleanup.
- **`useEffectEvent`:** `Game` reads the latest values for sounds without re-running the effect.
- **Conditional rendering:** `if`, `? :` and `&&` pick screens, modals and messages.
- **Lists and keys:** squares, matches and moves are rendered with `map()`.
- **Events:** clicks and key presses are handled with `onClick`, `onChange` and `onKeyDown`.
