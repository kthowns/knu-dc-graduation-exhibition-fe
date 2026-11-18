import { guestbookFileSystem } from "../filesystem/guestbook-filesystem";
import type { Command } from "./command";

export const cdCommand: Command = {
  name: "cd",
  usage: "cd [경로]",
  description: [
    "디렉터리 이동",
    "경로를 생략하면 홈 디렉터리(~)로 이동합니다.",
    "cd ../: 상위 디렉터리로 이동 (hint)",
  ],

  execute({ args, currentPath }) {
    if (args.length > 1)
      return { output: "bash: cd: 인수가 너무 많습니다.", error: true };
    const target = args[0] ?? "~";
    const nextPath = guestbookFileSystem.resolveDirectory(target, currentPath);
    if (nextPath === null)
      return {
        output: `bash: cd: ${target}: 디렉터리가 없습니다.`,
        error: true,
      };
    return { output: "", nextPath };
  },

  complete({ args, token, currentPath }) {
    if (args.length) return [];
    if (token === "~") return ["~/"];
    const slash = token.lastIndexOf("/");
    const prefix = token.slice(0, slash + 1);
    const name = token.slice(slash + 1);
    const parentPath = guestbookFileSystem.resolveDirectory(
      prefix || ".",
      currentPath,
    );
    const parent =
      parentPath === null ? null : guestbookFileSystem.getDirectory(parentPath);
    if (!parent) return [];
    const names = parent
      .list(true)
      .filter((entry) => entry.type === "directory")
      .map((entry) => entry.name);
    if (name.startsWith(".")) names.unshift(".", "..");
    return names
      .filter((entry) => entry.startsWith(name))
      .sort()
      .map((entry) => `${prefix}${entry}/`);
  },
};
