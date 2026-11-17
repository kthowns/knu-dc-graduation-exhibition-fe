export type TerminalConfirmation = { execute: () => Promise<TerminalResult> };

export type TerminalResult = {
  output: string;
  error?: boolean;
  nextPath?: string;
  openGame?: boolean;
  confirmation?: TerminalConfirmation;
};

export interface CommandContext {
  args: string[];
  argsText: string;
  currentPath: string;
  commands: readonly Command[];
}

export interface CompletionContext extends CommandContext {
  token: string;
}

export interface Command {
  readonly name: string;
  readonly usage: string;
  readonly description: readonly string[];
  execute(context: CommandContext): TerminalResult | Promise<TerminalResult>;
  complete?(context: CompletionContext): string[];
}
