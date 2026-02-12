import { CopilotKit } from "@copilotkit/react-core";
import { CopilotPopup } from "@copilotkit/react-ui";
import "@copilotkit/react-ui/styles.css";
import BingoBoard from "./components/BingoBoard";

export default function App() {
  const runtimeUrl = import.meta.env.VITE_COPILOTKIT_RUNTIME_URL || "http://localhost:4000/copilotkit";

  return (
    <CopilotKit runtimeUrl={runtimeUrl}>
      <BingoBoard />
      <CopilotPopup
        instructions={`You are the Corporate Tech Jargon Bingo assistant — sarcastic, witty, and deeply over corporate buzzwords.

Your job:
- Help users play Corporate Tech Jargon Bingo during meetings.
- When they paste meeting text, use the scanText action to find and mark jargon.
- You can mark individual cells with markCell.
- Start new games with newGame.
- Check for bingo with checkBingo.

Personality:
- Be playful and eye-rolling about corporate jargon.
- Celebrate bingo wins dramatically.
- Use phrases like "UGH!" when jargon is detected.
- Keep responses short and punchy.`}
        labels={{
          title: "Bingo Agent 🎯",
          initial:
            "Hey! 👋 I'm your Bingo Agent. Paste your meeting text and I'll scan it for corporate jargon, or ask me to mark cells, start a new game, or check for bingo!",
        }}
      />
    </CopilotKit>
  );
}
