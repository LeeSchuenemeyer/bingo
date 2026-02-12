import { useState, useCallback } from "react";
import { useCopilotReadable, useCopilotAction } from "@copilotkit/react-core";
import { createBoard, checkBingo, scanForJargon, Cell } from "../lib/bingo";
import "./BingoBoard.css";

// ── Web Audio raspberry sound ──────────────────────────────────────
function playRaspberry() {
  const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
  const duration = 0.45;
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * duration;
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  let phase = 0;
  for (let i = 0; i < length; i++) {
    const t = i / sampleRate;
    const flutter = Math.sin(2 * Math.PI * 25 * t);
    const buzz =
      Math.sin(2 * Math.PI * 120 * t + phase) +
      0.5 * Math.sin(2 * Math.PI * 240 * t) +
      0.3 * Math.sin(2 * Math.PI * 360 * t) +
      0.2 * Math.sin(2 * Math.PI * 480 * t);
    const noise = (Math.random() * 2 - 1) * 0.3;
    const envelope = Math.min(1, t * 20) * Math.max(0, 1 - t / duration);
    data[i] = envelope * (buzz * 0.3 * (0.5 + 0.5 * flutter) + noise * 0.15);
    phase += (Math.random() - 0.5) * 0.1;
  }

  const source = ctx.createBufferSource();
  source.buffer = buffer;
  const filter = ctx.createBiquadFilter();
  filter.type = "lowpass";
  filter.frequency.value = 800;
  source.connect(filter);
  filter.connect(ctx.destination);
  source.start();
  source.onended = () => ctx.close();
}

export default function BingoBoard() {
  const [board, setBoard] = useState<Cell[]>(createBoard);
  const [bingos, setBingos] = useState<string[]>([]);

  // ── Expose board state to Copilot ──────────────────────────────
  useCopilotReadable({
    description:
      "The current bingo board. Each cell has a 'word' (jargon phrase), 'marked' (boolean), 'row' and 'col'. The FREE SPACE at index 12 is always marked.",
    value: board.map((c) => ({
      word: c.word,
      marked: c.marked,
      row: c.row,
      col: c.col,
    })),
  });

  useCopilotReadable({
    description: "Current bingo winning lines, if any",
    value: bingos.length > 0 ? bingos : "No bingo yet",
  });

  // ── Actions the Copilot can take ───────────────────────────────

  const handleNewGame = useCallback(() => {
    const newBoard = createBoard();
    setBoard(newBoard);
    setBingos([]);
    return "New board created! 🎯";
  }, []);

  useCopilotAction({
    name: "newGame",
    description:
      "Start a new Corporate Tech Jargon Bingo game with a fresh randomized board. Call this when the user wants to reset or start over.",
    parameters: [],
    handler: async () => {
      return handleNewGame();
    },
  });

  useCopilotAction({
    name: "markCell",
    description:
      "Mark a specific cell on the bingo board by its jargon phrase. The phrase must exactly match one on the current board.",
    parameters: [
      {
        name: "phrase",
        type: "string" as const,
        description: "The jargon phrase on the board to mark",
        required: true,
      },
    ],
    handler: async ({ phrase }: { phrase: string }) => {
      const lower = phrase.toLowerCase();
      const cell = board.find((c) => c.word.toLowerCase() === lower);
      if (!cell) return `"${phrase}" is not on the current board.`;
      if (cell.marked) return `"${cell.word}" is already marked!`;

      const newBoard = board.map((c) =>
        c.word.toLowerCase() === lower ? { ...c, marked: true } : c
      );
      setBoard(newBoard);
      playRaspberry();

      const wins = checkBingo(newBoard);
      setBingos(wins);

      if (wins.length > 0) {
        return `🟥 UGH! Marked "${cell.word}"! 🎉 BINGO on: ${wins.join(", ")}!`;
      }
      return `🟥 UGH! Marked "${cell.word}"!`;
    },
  });

  useCopilotAction({
    name: "scanText",
    description:
      "Scan meeting text, transcript, or notes for corporate jargon. Any buzzwords found on the board get automatically marked. Use this when the user pastes meeting content.",
    parameters: [
      {
        name: "text",
        type: "string" as const,
        description: "The meeting text to scan for jargon",
        required: true,
      },
    ],
    handler: async ({ text }: { text: string }) => {
      const { newBoard, found } = scanForJargon(board, text);
      setBoard(newBoard);

      const wins = checkBingo(newBoard);
      setBingos(wins);

      const markedCount = newBoard.filter((c) => c.marked).length;

      if (found.length === 0) {
        return "No new jargon detected. The meeting might actually be productive! 😱";
      }

      let msg = `🚨 Jargon detected! ${found.length} hit(s): ${found.map((w) => `"${w}"`).join(", ")}. ${markedCount}/25 spaces marked.`;
      if (wins.length > 0) {
        msg += ` 🎉 BINGO on: ${wins.join(", ")}! Your meeting was peak corporate! 🏆`;
      }
      return msg;
    },
  });

  useCopilotAction({
    name: "checkBingo",
    description:
      "Check the current board for any bingo (complete row, column, or diagonal).",
    parameters: [],
    handler: async () => {
      const wins = checkBingo(board);
      const markedCount = board.filter((c) => c.marked).length;
      if (wins.length > 0) {
        return `🎉 BINGO! Winning line(s): ${wins.join(", ")}. ${markedCount}/25 marked.`;
      }
      return `No bingo yet. ${markedCount}/25 spaces marked. Keep suffering! 💪`;
    },
  });

  // ── Click handler ──────────────────────────────────────────────
  const handleCellClick = (index: number) => {
    if (index === 12 || board[index].marked) return;
    const newBoard = board.map((c, i) =>
      i === index ? { ...c, marked: true } : c
    );
    setBoard(newBoard);
    playRaspberry();

    const wins = checkBingo(newBoard);
    setBingos(wins);
  };

  // ── Render ─────────────────────────────────────────────────────
  const markedCount = board.filter((c) => c.marked).length;

  return (
    <div className="bingo-container">
      <h1>🎯 Corporate Tech Jargon Bingo</h1>
      <p className="subtitle">Survive the meeting. Win the game.</p>

      <div className="board">
        {board.map((cell, i) => (
          <div
            key={i}
            className={`cell ${cell.marked ? "clicked" : ""} ${i === 12 ? "free-space" : ""}`}
            onClick={() => handleCellClick(i)}
          >
            <span className="jargon">{cell.word}</span>
            <span className="ugh">{i === 12 ? "⭐" : "UGH!"}</span>
          </div>
        ))}
      </div>

      <div className="controls">
        <button className="reset-btn" onClick={handleNewGame}>
          🔄 New Board
        </button>
        <span className="score">{markedCount}/25 marked</span>
      </div>

      {bingos.length > 0 && (
        <div className="bingo-banner">
          🎉🎉🎉 BINGO! {bingos.join(", ")} 🎉🎉🎉
        </div>
      )}
    </div>
  );
}
