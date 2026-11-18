import { VirtualDirectory } from "./virtual-directory";
import { VirtualFile } from "./virtual-file";
import { VirtualFileSystem } from "./virtual-filesystem";

export const guestbookFileSystem = new VirtualFileSystem(
  new VirtualDirectory("", [
    new VirtualDirectory("guest"),
    new VirtualDirectory("home", [new VirtualFile("brick", "과제 제출 게임")]),
  ]),
  "/guest",
);

export const guestbookHomePath = guestbookFileSystem.homePath;

export function formatGuestbookPath(path: string): string {
  return guestbookFileSystem.formatPath(path);
}
