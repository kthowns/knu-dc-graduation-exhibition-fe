import type { TerminalConfirmation, TerminalResult } from "../commands/command";
import { guestbookHomePath } from "../filesystem/guestbook-filesystem";
import { runGuestbookCommand } from "./terminal";

export class GuestbookTerminal {
  private confirmation: TerminalConfirmation | null = null;
  private executing = false;

  get awaitingConfirmation(): boolean {
    return this.confirmation !== null;
  }

  async execute(input: string, currentPath = guestbookHomePath): Promise<TerminalResult> {
    if (this.executing) return { output: "이전 요청을 처리 중입니다.", error: true };
    this.executing = true;
    try {
      if (this.confirmation) {
        const answer = input.trim().toLowerCase();
        if (answer === "n") {
          this.confirmation = null;
          return { output: "작성을 취소했습니다." };
        }
        if (answer !== "y") return { output: "y 또는 n을 입력해주세요. [y/n]", error: true };
        const confirmation = this.confirmation;
        this.confirmation = null;
        return await confirmation.execute();
      }
      const result = await runGuestbookCommand(input, currentPath);
      this.confirmation = result.confirmation ?? null;
      return result;
    } catch (error) {
      return { output: error instanceof Error ? error.message : "요청 처리에 실패했습니다. 다시 시도해주세요.", error: true };
    } finally {
      this.executing = false;
    }
  }
}
