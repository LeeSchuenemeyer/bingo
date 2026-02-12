import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

// ── Jargon dictionary ──────────────────────────────────────────────
const ALL_JARGON = [
  "Synergy", "Circle Back", "Low-Hanging Fruit", "Move the Needle",
  "Deep Dive", "Bandwidth", "Leverage", "Paradigm Shift",
  "Disruptive Innovation", "Scalable Solution", "Pivot", "Agile",
  "Blockchain", "AI-Powered", "Cloud-Native", "Digital Transformation",
  "Thought Leader", "Value Proposition", "Ecosystem", "North Star",
  "Action Item", "Take This Offline", "Boil the Ocean", "Drill Down",
  "Net-Net", "Run It Up the Flagpole", "Tiger Team", "Blue Sky Thinking",
  "Wheelhouse", "Pain Point", "Best Practice", "Bleeding Edge",
  "Full Stack", "Microservices", "DevOps", "Containerized",
  "Machine Learning", "Data-Driven", "Real-Time Analytics", "API-First",
  "Single Pane of Glass", "Zero Trust", "Shift Left", "Observability",
  "Stakeholder Alignment", "Cross-Functional", "Dog Food",
  "Ideation", "Growth Hacking", "Fail Fast", "MVP",
  "Sprint Velocity", "Stand-Up", "Retro", "Backlog Grooming",
  "Technical Debt", "Refactor", "Ship It", "10x Engineer",
  "Rockstar Developer", "Ninja Coder", "Evangelist",
  "Unpack That", "Peel Back the Onion", "Open the Kimono",
  "Put a Pin in It", "Close the Loop", "Touch Base",
  "Hard Stop", "Per My Last Email", "Ping Me",
  "Align", "Socialize", "Optics", "Cadence",
  "Robust Pipeline", "Future-Proof", "Seamless Integration", "Turnkey Solution",
  "Out of Pocket", "Double-Click on That", "Table Stakes", "Swim Lane",
  "Guardrails", "Enablement", "Right-Size", "Sunset",
  "Greenfield", "Brownfield", "Solutioning", "Platformize"
];

// ── Board state ────────────────────────────────────────────────────
interface Cell {
  word: string;
  marked: boolean;
  row: number;
  col: number;
}

let board: Cell[] = [];
let detectedHistory: string[] = [];

function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function newBoard(): Cell[] {
  const picked = shuffle(ALL_JARGON).slice(0, 24);
  picked.splice(12, 0, "FREE SPACE");
  detectedHistory = [];
  return picked.map((word, i) => ({
    word,
    marked: i === 12, // FREE SPACE auto-marked
    row: Math.floor(i / 5),
    col: i % 5,
  }));
}

function renderBoard(): string {
  const lines: string[] = [];
  lines.push("```");
  lines.push("┌" + "──────────────────────┬".repeat(4) + "──────────────────────┐");
  for (let r = 0; r < 5; r++) {
    const cells = board.filter(c => c.row === r);
    const row = cells.map(c => {
      const label = c.marked ? `🟥 ${c.word}` : `⬜ ${c.word}`;
      return ` ${label.padEnd(20)} `;
    }).join("│");
    lines.push("│" + row + "│");
    if (r < 4) lines.push("├" + "──────────────────────┼".repeat(4) + "──────────────────────┤");
  }
  lines.push("└" + "──────────────────────┴".repeat(4) + "──────────────────────┘");
  lines.push("```");
  return lines.join("\n");
}

function checkBingo(): string[] {
  const wins: string[] = [];
  // Rows
  for (let r = 0; r < 5; r++) {
    if (board.filter(c => c.row === r).every(c => c.marked)) {
      wins.push(`Row ${r + 1}`);
    }
  }
  // Columns
  for (let c = 0; c < 5; c++) {
    if (board.filter(cell => cell.col === c).every(cell => cell.marked)) {
      wins.push(`Column ${c + 1}`);
    }
  }
  // Diagonals
  if ([0,1,2,3,4].every(i => board[i * 5 + i].marked)) wins.push("Diagonal ↘");
  if ([0,1,2,3,4].every(i => board[i * 5 + (4 - i)].marked)) wins.push("Diagonal ↙");
  return wins;
}

function scanForJargon(text: string): string[] {
  const lower = text.toLowerCase();
  const found: string[] = [];
  for (const cell of board) {
    if (cell.marked || cell.word === "FREE SPACE") continue;
    if (lower.includes(cell.word.toLowerCase())) {
      cell.marked = true;
      found.push(cell.word);
      detectedHistory.push(cell.word);
    }
  }
  return found;
}

// ── MCP Server ─────────────────────────────────────────────────────
const server = new McpServer({
  name: "jargon-bingo",
  version: "1.0.0",
});

// Tool: new_game
server.tool(
  "new_game",
  "Start a new Corporate Tech Jargon Bingo game with a fresh randomized board.",
  {},
  async () => {
    board = newBoard();
    return {
      content: [{ type: "text", text: `🎯 New Bingo board created!\n\n${renderBoard()}\n\nPaste meeting text with \`scan_text\` to detect jargon!` }],
    };
  }
);

// Tool: scan_text
server.tool(
  "scan_text",
  "Scan meeting text for corporate jargon. Any buzzwords found on the board get marked. Paste a chunk of meeting transcript or notes.",
  { text: z.string().describe("The meeting text to scan for jargon") },
  async ({ text }) => {
    if (board.length === 0) board = newBoard();
    const found = scanForJargon(text);
    const bingos = checkBingo();

    let msg = "";
    if (found.length === 0) {
      msg = "No new jargon detected in that text. The meeting might actually be productive! 😱";
    } else {
      msg = `🚨 Jargon detected! (${found.length} new hit${found.length > 1 ? "s" : ""}):\n`;
      msg += found.map(w => `  • UGH! → "${w}"`).join("\n");
    }
    msg += `\n\n${renderBoard()}`;

    const markedCount = board.filter(c => c.marked).length;
    msg += `\n📊 ${markedCount}/25 spaces marked`;

    if (bingos.length > 0) {
      msg += `\n\n🎉🎉🎉 **BINGO!!** 🎉🎉🎉\nWinning line(s): ${bingos.join(", ")}\nCongratulations — your meeting was peak corporate! 🏆`;
    }

    return { content: [{ type: "text", text: msg }] };
  }
);

// Tool: get_board
server.tool(
  "get_board",
  "Display the current bingo board state.",
  {},
  async () => {
    if (board.length === 0) board = newBoard();
    const markedCount = board.filter(c => c.marked).length;
    const bingos = checkBingo();
    let msg = `${renderBoard()}\n📊 ${markedCount}/25 spaces marked`;
    if (detectedHistory.length > 0) {
      msg += `\n\nDetected so far: ${detectedHistory.join(", ")}`;
    }
    if (bingos.length > 0) {
      msg += `\n\n🎉 BINGO on: ${bingos.join(", ")}`;
    }
    return { content: [{ type: "text", text: msg }] };
  }
);

// Tool: click_cell
server.tool(
  "click_cell",
  "Manually mark a specific cell on the bingo board by its jargon phrase.",
  { phrase: z.string().describe("The jargon phrase on the board to mark") },
  async ({ phrase }) => {
    if (board.length === 0) return { content: [{ type: "text", text: "No game in progress. Use `new_game` first." }] };
    const lower = phrase.toLowerCase();
    const cell = board.find(c => c.word.toLowerCase() === lower);
    if (!cell) return { content: [{ type: "text", text: `"${phrase}" is not on the current board.` }] };
    if (cell.marked) return { content: [{ type: "text", text: `"${cell.word}" is already marked!` }] };

    cell.marked = true;
    detectedHistory.push(cell.word);
    const bingos = checkBingo();
    let msg = `🟥 UGH! Marked "${cell.word}"!\n\n${renderBoard()}`;
    if (bingos.length > 0) {
      msg += `\n\n🎉🎉🎉 **BINGO!!** 🎉🎉🎉\nWinning line(s): ${bingos.join(", ")}`;
    }
    return { content: [{ type: "text", text: msg }] };
  }
);

// Tool: check_bingo
server.tool(
  "check_bingo",
  "Check if the current board has any bingo (complete row, column, or diagonal).",
  {},
  async () => {
    if (board.length === 0) return { content: [{ type: "text", text: "No game in progress. Use `new_game` first." }] };
    const bingos = checkBingo();
    const markedCount = board.filter(c => c.marked).length;
    let msg = `📊 ${markedCount}/25 spaces marked.\n`;
    if (bingos.length > 0) {
      msg += `\n🎉🎉🎉 **BINGO!!** 🎉🎉🎉\nWinning line(s): ${bingos.join(", ")}\n\nYour meeting was peak corporate! 🏆`;
    } else {
      msg += `\nNo bingo yet. Keep suffering through the meeting! 💪`;
    }
    return { content: [{ type: "text", text: msg }] };
  }
);

// ── Start server ───────────────────────────────────────────────────
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
}

main().catch(console.error);
