# 🎯 Corporate Tech Jargon Bingo

Survive the meeting. Win the game.

An interactive bingo game built around the buzzwords you hear in every tech meeting. Click a cell when you hear the jargon — get a satisfying "UGH!" stamp and a raspberry sound effect. Complete a row, column, or diagonal to win.

## Features

- **Browser Board** — Open `index.html` for a 5×5 bingo board with 90+ corporate tech phrases, randomized each game. Includes animated stamps, hover effects, and procedurally generated raspberry sounds via the Web Audio API.
- **MCP Server** — An MCP (Model Context Protocol) server in `mcp-server/` that lets AI assistants like GitHub Copilot play the game through tool calls:

  | Tool | Description |
  |------|-------------|
  | `new_game` | Start a fresh game with a randomized board |
  | `scan_text` | Paste meeting notes or a transcript to auto-detect jargon hits |
  | `click_cell` | Manually mark a specific phrase on the board |
  | `get_board` | Display the current board state |
  | `check_bingo` | Check for a winning line |

## Getting Started

### Browser

Just open `index.html` in any modern browser — no build step required.

### MCP Server

```bash
cd mcp-server
npm install
npm start
```

The server communicates over stdio using the Model Context Protocol, so you can wire it into any MCP-compatible client (e.g. GitHub Copilot, Claude, or your own SDK integration).

## Project Structure

```
├── index.html          # Standalone browser-based bingo board
├── mcp-server/
│   ├── src/index.ts    # MCP server with game logic and tool definitions
│   ├── package.json
│   └── tsconfig.json
└── README.md
```

## License

ISC
