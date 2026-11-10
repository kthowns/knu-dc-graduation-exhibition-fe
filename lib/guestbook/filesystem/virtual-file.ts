export class VirtualFile {
  readonly type = "file";

  constructor(
    readonly name: string,
    readonly content: string,
  ) {}
}
