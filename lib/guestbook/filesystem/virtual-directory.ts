import type { VirtualFile } from "./virtual-file";

export type VirtualEntry = VirtualDirectory | VirtualFile;

export class VirtualDirectory {
  readonly type = "directory";
  private readonly children: ReadonlyMap<string, VirtualEntry>;

  constructor(readonly name: string, entries: readonly VirtualEntry[] = []) {
    this.children = new Map(entries.map((entry) => [entry.name, entry]));
  }

  get(name: string): VirtualEntry | null {
    return this.children.get(name) ?? null;
  }

  list(includeHidden = false): VirtualEntry[] {
    return Array.from(this.children.values())
      .filter((entry) => includeHidden || !entry.name.startsWith("."))
      .sort((left, right) => left.name < right.name ? -1 : left.name > right.name ? 1 : 0);
  }
}
