import { VirtualDirectory } from "./virtual-directory";
import { VirtualFileSystem } from "./virtual-filesystem";

export const guestbookFileSystem = new VirtualFileSystem(
  new VirtualDirectory("", [
    new VirtualDirectory("guest"), new VirtualDirectory("home")
  ]),
  "/guest",
);

export const guestbookHomePath = guestbookFileSystem.homePath;

export function formatGuestbookPath(path: string): string {
  return guestbookFileSystem.formatPath(path);
}
