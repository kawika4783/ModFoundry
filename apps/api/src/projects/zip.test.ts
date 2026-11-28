import { describe, expect, it } from 'vitest';
import { BadRequestException } from '@nestjs/common';
import { zipGeneratedFiles } from './zip';

describe('generated source ZIP', () => {
  it('writes a valid UTF-8 STORE archive with the expected file contents and CRC', () => {
    const archive = zipGeneratedFiles({ 'src/main/resources/name.txt': 'Aloha 🌺\n', 'build.gradle': 'plugins {}\n' });
    const end = archive.length - 22;
    expect(archive.readUInt32LE(end)).toBe(0x06054b50);
    expect(archive.readUInt16LE(end + 10)).toBe(2);
    let cursor = archive.readUInt32LE(end + 16);
    const entries: Record<string, string> = {};
    for (let i = 0; i < 2; i++) {
      expect(archive.readUInt32LE(cursor)).toBe(0x02014b50);
      const length = archive.readUInt16LE(cursor + 28);
      const name = archive.subarray(cursor + 46, cursor + 46 + length).toString('utf8');
      const offset = archive.readUInt32LE(cursor + 42);
      const size = archive.readUInt32LE(cursor + 24);
      const localNameLength = archive.readUInt16LE(offset + 26);
      const value = archive.subarray(offset + 30 + localNameLength, offset + 30 + localNameLength + size);
      expect(archive.readUInt32LE(offset + 14)).toBe(archive.readUInt32LE(cursor + 16));
      entries[name] = value.toString('utf8');
      cursor += 46 + length;
    }
    expect(entries).toEqual({ 'build.gradle': 'plugins {}\n', 'src/main/resources/name.txt': 'Aloha 🌺\n' });
  });

  it('rejects traversal and unbounded generated output', () => {
    expect(() => zipGeneratedFiles({ '../secret': 'x' })).toThrow(BadRequestException);
    expect(() => zipGeneratedFiles({ 'large.txt': 'x'.repeat(5 * 1024 * 1024 + 1) })).toThrow(BadRequestException);
  });
});
