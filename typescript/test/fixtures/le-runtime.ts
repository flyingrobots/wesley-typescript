// Minimal codec runtime for the strict TypeScript and byte-level fixture.

export class CodecError extends Error {}

export class Writer {
  private readonly bytes: number[] = [];

  private writeWord(write: (view: DataView) => void): void {
    const bytes = new Uint8Array(4);
    write(new DataView(bytes.buffer));
    this.bytes.push(...bytes);
  }

  writeU32Le(value: number): void {
    this.writeWord((view) => view.setUint32(0, value, true));
  }

  writeI32Le(value: number): void {
    this.writeWord((view) => view.setInt32(0, value, true));
  }

  writeF32Le(value: number): void {
    this.writeWord((view) => view.setFloat32(0, value, true));
  }

  writeBool(value: boolean): void {
    this.bytes.push(value ? 1 : 0);
  }

  writeString(value: string): void {
    const bytes = new TextEncoder().encode(value);
    this.writeU32Le(bytes.length);
    for (const byte of bytes) {
      this.bytes.push(byte);
    }
  }

  writeOption<T>(
    value: T | null,
    write: (writer: Writer, value: T) => void,
  ): void {
    this.writeBool(value !== null);
    if (value !== null) {
      write(this, value);
    }
  }

  writeList<T>(values: T[], write: (writer: Writer, value: T) => void): void {
    this.writeU32Le(values.length);
    for (const value of values) {
      write(this, value);
    }
  }

  finish(): Uint8Array {
    return Uint8Array.from(this.bytes);
  }
}

export class Reader {
  private offset = 0;

  constructor(private readonly bytes: Uint8Array) {}

  private take(length: number): Uint8Array {
    if (length > this.remaining()) {
      throw new CodecError("unexpected end of input");
    }
    const start = this.offset;
    this.offset += length;
    return this.bytes.subarray(start, this.offset);
  }

  private word(): DataView {
    const bytes = this.take(4);
    return new DataView(bytes.buffer, bytes.byteOffset, 4);
  }

  readU32Le(): number {
    return this.word().getUint32(0, true);
  }

  readI32Le(): number {
    return this.word().getInt32(0, true);
  }

  readF32Le(): number {
    return this.word().getFloat32(0, true);
  }

  readBool(): boolean {
    return this.take(1)[0] !== 0;
  }

  readString(): string {
    return new TextDecoder("utf-8", { fatal: true }).decode(
      this.take(this.readU32Le()),
    );
  }

  readOption<T>(read: (reader: Reader) => T): T | null {
    return this.readBool() ? read(this) : null;
  }

  readList<T>(read: (reader: Reader) => T): T[] {
    const size = this.readU32Le();
    const values: T[] = [];
    for (let index = 0; index < size; index += 1) {
      values.push(read(this));
    }
    return values;
  }

  remaining(): number {
    return this.bytes.length - this.offset;
  }
}
