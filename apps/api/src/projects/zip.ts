import { BadRequestException } from '@nestjs/common';

const encoder = new TextEncoder();
const maximumBytes = 5 * 1024 * 1024;

/** Small, bounded ZIP writer for generated UTF-8 files; uses STORE to avoid external binaries. */
export function zipGeneratedFiles(files: Record<string, string>): Buffer {
  const paths = Object.keys(files).sort();
  if (!paths.length || paths.length > 1000) throw new BadRequestException('Invalid source archive');
  const local: Buffer[] = [];
  const central: Buffer[] = [];
  let offset = 0;
  let total = 0;
  for (const path of paths) {
    if (!/^[a-zA-Z0-9._/-]+$/.test(path) || path.startsWith('/') || path.split('/').some(part => part === '.' || part === '..' || !part)) {
      throw new BadRequestException('Invalid source path');
    }
    const name = Buffer.from(encoder.encode(path));
    const body = Buffer.from(encoder.encode(files[path]));
    total += body.length;
    if (total > maximumBytes || body.length > 0xffffffff || name.length > 0xffff) throw new BadRequestException('Source archive too large');
    const checksum = crc32(body);
    const header = Buffer.alloc(30);
    header.writeUInt32LE(0x04034b50, 0);
    header.writeUInt16LE(20, 4);
    header.writeUInt16LE(0x0800, 6); // UTF-8 names
    header.writeUInt32LE(checksum, 14);
    header.writeUInt32LE(body.length, 18);
    header.writeUInt32LE(body.length, 22);
    header.writeUInt16LE(name.length, 26);
    local.push(header, name, body);

    const directory = Buffer.alloc(46);
    directory.writeUInt32LE(0x02014b50, 0);
    directory.writeUInt16LE(20, 4);
    directory.writeUInt16LE(20, 6);
    directory.writeUInt16LE(0x0800, 8);
    directory.writeUInt32LE(checksum, 16);
    directory.writeUInt32LE(body.length, 20);
    directory.writeUInt32LE(body.length, 24);
    directory.writeUInt16LE(name.length, 28);
    directory.writeUInt32LE(offset, 42);
    central.push(directory, name);
    offset += header.length + name.length + body.length;
  }
  const centralLength = central.reduce((sum, part) => sum + part.length, 0);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(paths.length, 8);
  end.writeUInt16LE(paths.length, 10);
  end.writeUInt32LE(centralLength, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, ...central, end]);
}

function crc32(bytes: Buffer): number {
  let crc = 0xffffffff;
  for (const byte of bytes) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return (crc ^ 0xffffffff) >>> 0;
}
