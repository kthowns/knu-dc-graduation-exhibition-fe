import { VirtualDirectory } from "./virtual-directory";

export class VirtualFileSystem {
  constructor(
    readonly root: VirtualDirectory,
    readonly homePath: string,
  ) {}

  getDirectory(path: string): VirtualDirectory | null {
    let directory = this.root;
    for (const name of path.split("/").filter(Boolean)) {
      const entry = directory.get(name);
      if (entry?.type !== "directory") return null;
      directory = entry;
    }
    return directory;
  }

  resolveDirectory(target: string, currentPath: string): string | null {
    const expanded = target === "~" || target.startsWith("~/")
      ? this.homePath + target.slice(1)
      : target;
    const parts = expanded.startsWith("/") ? [] : currentPath.split("/").filter(Boolean);
    for (const name of expanded.split("/")) {
      if (!name || name === ".") continue;
      if (name === "..") {
        parts.pop();
        continue;
      }
      const directory = this.getDirectory("/" + parts.join("/"));
      if (directory?.get(name)?.type !== "directory") return null;
      parts.push(name);
    }
    return "/" + parts.join("/");
  }

  formatPath(path: string): string {
    if (path === this.homePath) return "~";
    if (path.startsWith(this.homePath + "/")) return "~" + path.slice(this.homePath.length);
    return path;
  }
}
