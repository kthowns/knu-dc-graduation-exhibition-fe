import type { Command } from "./command";
import { cdCommand } from "./cd-command";
import { helpCommand } from "./help-command";
import { lsCommand } from "./ls-command";
import { pwdCommand } from "./pwd-command";
import { gblsCommand } from "./gbls-command";
import { gbwrCommand } from "./gbwr-command";

export const commands: readonly Command[] = [lsCommand, cdCommand, pwdCommand, helpCommand, gblsCommand, gbwrCommand];
export const commandRegistry: ReadonlyMap<string, Command> = new Map(
  commands.map((command) => [command.name, command]),
);
