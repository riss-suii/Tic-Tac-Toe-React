# Super Mario Tic-Tac-Toe (React)

Tic-tac-toe built with React 19 and Vite, backed by the Spring Boot web service.
Play two-player in two tabs, watch a game, practise against Bowser, and replay saved games.

## Run

Needs Node.js 20.19+ or 22.12+ for this app, and Java 25 for the web service.

1. Start the web service ([Tic-Tac-Toe-Spring-Boot](https://github.com/riss-suii/Tic-Tac-Toe-Spring-Boot)) on port 8081: `./mvnw spring-boot:run`
2. Copy `.env.example` to `.env` (all defaults work as-is).
3. In this folder: `npm install`, then `npm run dev`
4. Open http://localhost:5173

Port **5173** is the Vite dev server serving this app; port **8081** is the Spring Boot API
(under the `/tictactoeserver` context path). The browser only talks to Vite, which proxies
`/tictactoeserver` (HTTP and websocket upgrades) to `http://localhost:8081` (see `vite.config.js`),
so the service needs no CORS change. `VITE_API_URL` in `.env` overrides the API base path (default `/tictactoeserver/api/v1`);
restart Vite after editing `.env` or `vite.config.js`.

## Build

`npm run build` writes the production bundle to `dist/` (gitignored). `npm run preview` serves
that bundle locally with the same API proxy. Only `src/`, config files, and `package-lock.json`
are needed to install and run the app — `node_modules/` and `dist/` are never committed.

## Project tree

```
src/
  api/gameApi.js       every REST call to the web service
  components/          shared UI: Modal, Token, Title, Scenery, Sprite, UsedBlock
    tokens/            SVG art for Mario, Luigi and Bowser
  hooks/               useToast
  features/
    lobby/             Lobby
    game/              Game, Board, Square, Scoreboard, Dice, FinishedModal, calculateWinner
    history/           History, MatchList, GameDetail, RoundMoves, Replay, Dates
    help/              HowToPlay
  services/            session, realtime, recorder, bot, audio, tabs, ticker, singletons (no UI)
  utils/               config and small helpers
  styles/              CSS
```

## Web service calls

| Used for | Call |
|---|---|
| Create or join a game | `POST /rooms/{key}/players` |
| Fetch the board on connect/reconnect, and while the socket is down | `GET /rooms/{key}` |
| Live board updates | STOMP subscribe `/topic/rooms/{key}` |
| Make a move | `POST /rooms/{key}/moves` |
| Leave or reset | `DELETE /rooms/{key}` |
| Sync the dice | `POST /dice/roll` |
| Rematch and leave notices | `POST /signals/...`, `GET /signals/{key}?round=n` |
| Save a move | `POST /games/save` |
| History | `GET /players/{playerid}/games`, `GET /games/{gameid}` |

The specification names the saved-game calls `POST /game/save`, `GET /player/{playerid}/games`
and `GET /game/{gameid}`; the Spring Boot server exposes the same calls under the plural paths
above. Every move is saved with `POST /games/save` right after it is played. REST failures
(400/404/500) carry a `{"msg": ...}` body, which the UI displays as the error text.

Live board updates use STOMP over websocket (`/tictactoeserver/ws/websocket`, proxied by Vite),
subscribed to `/topic/rooms/{key}`; the server publishes the full room after every change and a
deleted-room message on reset. The board resyncs over REST whenever the socket (re)connects, and
while the socket is down the session ticker falls back to REST sync. Dice rolls and rematch/leave
signals have no STOMP topics, so they stay on REST.

## React concepts applied

- **Function components and JSX:** every screen is a function component; the player tokens are JSX SVG.
- **Props:** `Square` receives `value` and `onSquareClick`; `Board` receives the squares and `onPlay`.
- **State (`useState`):** screen choice in `App`, form input in `Lobby`, loaded rows in `History`.
- **Lifting state up:** `App` holds the session snapshot and passes it down to `Game`.
- **Effects (`useEffect`):** subscriptions, timers and data loading, each with cleanup; sound effects run from plain effects reading the latest snapshot.
- **Conditional rendering:** `if`, `? :` and `&&` pick screens, modals and messages.
- **Lists and keys:** squares, matches and moves are rendered with `map()`.
- **Events:** clicks and key presses are handled with `onClick`, `onChange` and `onKeyDown`.

## Troubleshooting

- **"CANNOT REACH THE WEB SERVICE"** — the Spring Boot service is not running on port 8081, or Vite was started before it. Start the service, then reload the page.
- **History stays empty** — games are saved under the player id kept in this tab's `sessionStorage`, so open History in the same browser tab session you played in.
- **Opponent moves don't appear live** — board updates stream over STOMP; check the Spring Boot service is running and restart Vite after any `vite.config.js` change so websocket upgrades are proxied. The board resyncs over REST on reconnect.
