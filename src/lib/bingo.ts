// ── Jargon dictionary ──────────────────────────────────────────────
export const ALL_JARGON = [
  "Synergy", "Circle Back", "Low-Hanging Fruit", "Move the Needle",
  "Deep Dive", "Bandwidth", "Leverage", "Paradigm Shift",
  "Disruptive Innovation", "Scalable Solution", "Pivot", "Agile Methodology",
  "Blockchain-Enabled", "AI-Powered", "Cloud-Native", "Digital Transformation",
  "Thought Leader", "Value Proposition", "Ecosystem Play", "North Star Metric",
  "Action Item", "Take This Offline", "Boil the Ocean", "Drill Down",
  "Net-Net", "Run It Up the Flagpole", "Tiger Team", "Blue Sky Thinking",
  "Wheelhouse", "Pain Point", "Best Practice", "Bleeding Edge",
  "Full Stack", "Microservices", "DevOps Culture", "Containerized",
  "Machine Learning Model", "Data-Driven", "Real-Time Analytics", "API-First",
  "Single Pane of Glass", "Zero Trust", "Shift Left", "Observability",
  "Stakeholder Alignment", "Cross-Functional", "Eat Our Own Dog Food",
  "Ideation Session", "Growth Hacking", "Fail Fast", "MVP",
  "Sprint Velocity", "Stand-Up", "Retro", "Backlog Grooming",
  "Technical Debt", "Refactor", "Ship It", "10x Engineer",
  "Rockstar Developer", "Ninja Coder", "Guru", "Evangelist",
  "Let's Unpack That", "Peel Back the Onion", "Open the Kimono",
  "Put a Pin in It", "Close the Loop", "Touch Base",
  "Hard Stop", "EoD", "Per My Last Email", "Ping Me",
  "Let's Align", "Socialize the Idea", "Optics", "Cadence",
  "Robust Pipeline", "Future-Proof", "Seamless Integration", "Turnkey Solution",
  "Out of Pocket", "Double-Click on That", "Table Stakes", "Swim Lane",
  "Guardrails", "Enablement", "Right-Size", "Sunset",
  "Greenfield Project", "Brownfield", "Solutioning", "Platformize",
];

// ── Types ──────────────────────────────────────────────────────────
export interface Cell {
  word: string;
  marked: boolean;
  row: number;
  col: number;
}

// ── Helpers ────────────────────────────────────────────────────────
function shuffle<T>(arr: T[]): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

export function createBoard(): Cell[] {
  const picked = shuffle(ALL_JARGON).slice(0, 24);
  picked.splice(12, 0, "FREE SPACE");
  return picked.map((word, i) => ({
    word,
    marked: i === 12, // FREE SPACE is auto-marked
    row: Math.floor(i / 5),
    col: i % 5,
  }));
}

export function checkBingo(board: Cell[]): string[] {
  const wins: string[] = [];
  // Rows
  for (let r = 0; r < 5; r++) {
    if (board.filter((c) => c.row === r).every((c) => c.marked)) {
      wins.push(`Row ${r + 1}`);
    }
  }
  // Columns
  for (let col = 0; col < 5; col++) {
    if (board.filter((c) => c.col === col).every((c) => c.marked)) {
      wins.push(`Column ${col + 1}`);
    }
  }
  // Diagonals
  if ([0, 1, 2, 3, 4].every((i) => board[i * 5 + i].marked)) wins.push("Diagonal ↘");
  if ([0, 1, 2, 3, 4].every((i) => board[i * 5 + (4 - i)].marked)) wins.push("Diagonal ↙");
  return wins;
}

export function scanForJargon(board: Cell[], text: string): { newBoard: Cell[]; found: string[] } {
  const lower = text.toLowerCase();
  const found: string[] = [];
  const newBoard = board.map((cell) => {
    if (cell.marked || cell.word === "FREE SPACE") return cell;
    if (lower.includes(cell.word.toLowerCase())) {
      found.push(cell.word);
      return { ...cell, marked: true };
    }
    return cell;
  });
  return { newBoard, found };
}
