import { listGuestbooks } from "../api/guestbook";
import type { Command } from "./command";

export const gblsCommand: Command = {
  name: "gbls",
  usage: "gbls [페이지]",
  description: ["방명록 조회", "최신순으로 20개씩 조회합니다. 페이지는 1부터 시작합니다."],

  async execute({ args }) {
    const page = args[0] ?? "1";
    const pageNumber = Number(page);
    if (args.length > 1 || !/^[1-9]\d*$/.test(page) || !Number.isSafeInteger(pageNumber) || pageNumber > 2147483648) {
      return { output: "gbls: 사용법: gbls [페이지] (1 이상의 정수)", error: true };
    }
    const result = await listGuestbooks(pageNumber - 1);
    if (!result.content.length) return { output: pageNumber === 1 ? "작성된 방명록이 없습니다." : "해당 페이지에 방명록이 없습니다." };
    const entries = result.content.map((entry) => {
      const date = new Date(entry.createdAt).toLocaleString("ko-KR", { timeZone: "Asia/Seoul", hour12: false });
      return `${entry.authorName} · ${date}\n${entry.content}`;
    });
    const total = result.totalPages == null ? "" : ` / ${result.totalPages}`;
    const next = result.hasNext ? ` · 다음: gbls ${pageNumber + 1}` : "";
    return { output: [...entries, `[${pageNumber}${total} 페이지]${next}`].join("\n\n") };
  },
};
