import type { Command } from "./command";

function displayWidth(text: string): number {
  return Array.from(text).reduce((width, character) => width + (/[^\u0000-\u007f]/.test(character) ? 2 : 1), 0);
}

function formatCommandList(commands: readonly Command[]): string[] {
  const sorted = [...commands].sort((left, right) => left.name.localeCompare(right.name));
  const columnWidth = Math.max(...sorted.map((command) => displayWidth(command.usage))) + 4;
  return sorted.map((command) =>
    ` ${command.usage}${" ".repeat(columnWidth - displayWidth(command.usage))}${command.description[0] ?? ""}`,
  );
}

export const helpCommand: Command = {
  name: "help",
  usage: "help [명령어]",
  description: ["도움말 표시", "명령어를 지정하면 상세 도움말을 표시합니다."],

  execute({ args, commands }) {
    if (args.length > 1) return { output: "bash: help: 인수가 너무 많습니다.", error: true };
    if (args.length === 1) {
      const command = commands.find((entry) => entry.name === args[0]);
      if (!command) return { output: `bash: help: '${args[0]}'에 대한 도움말이 없습니다.`, error: true };
      return { output: [
        `${command.name}: ${command.usage}`,
        ...command.description.map((line) => line ? `    ${line}` : ""),
      ].join("\n") };
    }
    return { output: formatCommandList(commands).join("\n") };
  },
};
