import { guestbookFileSystem } from "../filesystem/guestbook-filesystem";
import type { Command } from "./command";

export const lsCommand: Command = {
  name: "ls",
  usage: "ls [-al]",
  description: [
    "디렉터리 내용 조회",
    "",
    "옵션:",
    "  -a  숨김 항목을 포함합니다.",
    "  -l  상세 정보를 표시합니다.",
  ],

  execute({ args, currentPath }) {
    let detailed = false;
    let includeHidden = false;
    for (const argument of args) {
      if (!/^-[la]+$/.test(argument)) {
        return { output: `ls: 지원하지 않는 옵션 또는 경로: ${argument}\n사용법: ls [-l] [-a]`, error: true };
      }
      if (argument.includes("l")) detailed = true;
      if (argument.includes("a")) includeHidden = true;
    }
    const directory = guestbookFileSystem.getDirectory(currentPath);
    if (!directory) return { output: "ls: 현재 디렉터리가 없습니다.", error: true };
    const entries = directory.list(includeHidden).map((entry) => ({ name: entry.name, type: entry.type }));
    if (includeHidden) entries.unshift({ name: ".", type: "directory" }, { name: "..", type: "directory" });
    if (!entries.length) return { output: detailed ? "total 0" : "" };
    return { output: detailed
      ? entries.map((entry) => entry.type === "directory"
        ? `dr-xr-xr-x  guest  guest  ${entry.name}/`
        : `-r--r--r--  guest  guest  ${entry.name}`).join("\n")
      : entries.map((entry) => entry.type === "directory" ? `${entry.name}/` : entry.name).join("  ") };
  },

  complete({ token }) {
    if (!token.startsWith("-")) return [];
    return ["-a", "-al", "-l", "-la"].filter((option) => option.startsWith(token));
  },
};
