import { createGuestbook, validateGuestbookDraft } from "../api/guestbook";
import type { Command } from "./command";

export const gbwrCommand: Command = {
  name: "gbwr",
  usage: "gbwr [-a 이름] 내용",
  description: ["방명록 쓰기", "-a를 생략하면 anonymous로 작성합니다. y/n 확인 후 등록합니다."],

  execute({ argsText }) {
    let authorName = "anonymous";
    let content = argsText;
    if (/^-a(?:\s|$)/.test(argsText)) {
      const author = argsText.match(/^-a\s+(\S+)(?:\s+([\s\S]*))?$/);
      if (!author) return { output: "gbwr: 사용법: gbwr [-a 이름] 내용", error: true };
      authorName = author[1];
      content = author[2] ?? "";
    } else if (argsText.startsWith("-")) {
      return { output: "gbwr: 지원하지 않는 옵션입니다. 사용법: gbwr [-a 이름] 내용", error: true };
    }
    const draft = { authorName, content };
    const error = validateGuestbookDraft(draft);
    if (error) return { output: `gbwr: ${error}`, error: true };
    return {
      output: `작성자: ${authorName}\n내용: ${content}\n작성하시겠습니까? [y/n]`,
      confirmation: {
        async execute() {
          await createGuestbook(draft);
          return { output: "방명록을 작성했습니다." };
        },
      },
    };
  },

  complete({ token, args }) {
    return args.length === 0 && token.startsWith("-") && "-a".startsWith(token) ? ["-a"] : [];
  },
};
