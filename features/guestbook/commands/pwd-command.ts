import type { Command } from "./command";

export const pwdCommand: Command = {
  name: "pwd",
  usage: "pwd",
  description: ["현재 절대 경로 표시"],

  execute({ args, currentPath }) {
    if (args.length) return { output: "pwd: 인수를 지원하지 않습니다.", error: true };
    return { output: currentPath };
  },
};
