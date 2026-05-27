import { hexToBytes } from '../utils/format';

export interface PIDResult {
  raw: string;
  value: number;
  formatted: string;
}

function parseFormula(formula: string, bytes: number[]): number {
  const A = bytes[0] || 0;
  const B = bytes[1] || 0;
  const C = bytes[2] || 0;
  const D = bytes[3] || 0;

  try {
    const result = Function('"use strict"; return (' + formula + ');')();
    return typeof result === 'number' ? result : 0;
  } catch {
    return 0;
  }
}

export function parseStandardPID(
  response: string,
  pid: string,
  expectedBytes: number,
  formula: string,
): PIDResult | null {
  const clean = response.replace(/[\s>]/g, '');

  if (!clean.includes(pid)) { return null; }

  const pidIndex = clean.indexOf(pid);
  const dataStart = pidIndex + 2;
  const dataHex = clean.substring(dataStart, dataStart + expectedBytes * 2);

  if (dataHex.length < expectedBytes * 2) { return null; }

  const bytes = hexToBytes(dataHex);
  const value = parseFormula(formula, bytes);

  return {
    raw: dataHex,
    value,
    formatted: value.toString(),
  };
}

export function parseEnhancedPID(
  response: string,
  dataIdentifier: string,
  expectedBytes: number,
  formula: string,
): PIDResult | null {
  const clean = response.replace(/[\s>]/g, '');

  const pidClean = dataIdentifier.replace('0x', '');
  if (!clean.includes(pidClean)) { return null; }

  const pidIndex = clean.indexOf(pidClean);
  const dataStart = pidIndex + pidClean.length;
  const dataHex = clean.substring(dataStart, dataStart + expectedBytes * 2);

  if (dataHex.length < expectedBytes * 2) { return null; }

  const bytes = hexToBytes(dataHex);
  const value = parseFormula(formula, bytes);

  return {
    raw: dataHex,
    value,
    formatted: value.toString(),
  };
}

export function parseDTCResponse(response: string): string[] {
  const clean = response.replace(/[\s>]/g, '');

  const dtcs: string[] = [];
  for (let i = 0; i < clean.length - 4; i += 6) {
    if (clean.substring(i, i + 2) === '43') {
      const bytes = hexToBytes(clean.substring(i + 2, i + 6));
      if (bytes.length >= 2) {
        const prefix = ['P', 'C', 'B', 'U'][(bytes[0] >> 6) & 3] || 'P';
        const digit1 = (bytes[0] >> 4) & 3;
        const digit2 = bytes[0] & 15;
        const digit3 = bytes[1] >> 4;
        const digit4 = bytes[1] & 15;
        dtcs.push(`${prefix}${digit1}${digit2}${digit3}${digit4}`);
      }
    }
  }

  return dtcs;
}

export function parseVinResponse(response: string): string {
  const clean = response.replace(/[\s>]/g, '');

  const idx0 = clean.indexOf('490201');
  if (idx0 >= 0) {
    const hex = clean.substring(idx0 + 6, idx0 + 6 + 40);
    let vin = '';
    for (let i = 0; i < hex.length; i += 2) {
      const byte = parseInt(hex.substring(i, i + 2), 16);
      if (byte >= 32 && byte <= 126) {
        vin += String.fromCharCode(byte);
      }
    }
    return vin;
  }

  const idx1 = clean.indexOf('014');
  if (idx1 >= 0) {
    const hex = clean.substring(idx1 + 3, idx1 + 3 + 40);
    let vin = '';
    for (let i = 0; i < hex.length; i += 2) {
      const byte = parseInt(hex.substring(i, i + 2), 16);
      if (byte >= 32 && byte <= 126) {
        vin += String.fromCharCode(byte);
      }
    }
    return vin;
  }

  return '';
}

export function parseOBDResponse(response: string): string {
  return response.replace(/[\r\n]/g, '').replace(/>/g, '').trim();
}
