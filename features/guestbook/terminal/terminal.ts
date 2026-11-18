import { guestbookHomePath } from "../filesystem/guestbook-filesystem";
import type { TerminalResult } from "../commands/command";
import { commandRegistry, commands } from "../commands/command-registry";

export async function runGuestbookCommand(input: string, currentPath = guestbookHomePath): Promise<TerminalResult> {
  const [command, ...args] = input.trim().split(/\s+/);
  if (!command) return { output: "" };

  if (command === "/home/brick" || (command === "./brick" && currentPath === "/home")) {
    return { output: "brick 실행", openGame: true };
  }

  const implementation = commandRegistry.get(command);
  if (!implementation) {
    return { output: `bash: ${command}: command not found\n사용 가능한 명령어는 help로 확인하세요.`, error: true };
  }
  const argsText = input.trim().replace(/^\S+\s*/, "");
  return implementation.execute({ args, argsText, currentPath, commands });
}

export function completeGuestbookCommand(input: string, cursor: number, currentPath = guestbookHomePath) {
  const before = input.slice(0, cursor);
  const token = before.match(/\S*$/)?.[0] ?? "";
  const start = cursor - token.length;
  const preceding = input.slice(0, start).trim();
  const remaining = input.slice(cursor).search(/\s/);
  const end = remaining < 0 ? input.length : cursor + remaining;
  let candidates: string[] = [];
  let commandCompletion = false;

  if (!preceding) {
    commandCompletion = true;
    candidates = Array.from(commandRegistry.keys()).sort().filter((name) => name.startsWith(token));
  } else {
    const [command, ...args] = preceding.split(/\s+/);
    candidates = commandRegistry.get(command)?.complete?.({ args, argsText: preceding.slice(command.length).trimStart(), token, currentPath, commands }) ?? [];
  }

  if (!candidates.length) return { input, cursor, candidates };
  let completed = candidates[0];
  for (const candidate of candidates.slice(1)) {
    while (!candidate.startsWith(completed)) completed = completed.slice(0, -1);
  }
  if (candidates.length === 1 && commandCompletion && !/^\s/.test(input.slice(end))) completed += " ";
  return {
    input: input.slice(0, start) + completed + input.slice(end),
    cursor: start + completed.length,
    candidates: candidates.length > 1 ? candidates : [],
  };
}
