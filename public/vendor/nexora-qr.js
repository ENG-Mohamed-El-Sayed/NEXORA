/* Nexora QR encoder — small self-contained QR Code model 2 generator.
 * Supports byte mode, error correction level M, versions 1-9 (local profile URLs).
 * Exposes NexoraQR.matrix(text), NexoraQR.svg(text) and NexoraQR.canvas(text).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  else root.NexoraQR = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  const EC_LEVEL = "M";
  const EC_BITS = 0; // M = 00
  const BLOCKS = {
    1: { ecc: 10, groups: [[1, 16]] },
    2: { ecc: 16, groups: [[1, 28]] },
    3: { ecc: 26, groups: [[1, 44]] },
    4: { ecc: 18, groups: [[2, 32]] },
    5: { ecc: 24, groups: [[2, 43]] },
    6: { ecc: 16, groups: [[4, 27]] },
    7: { ecc: 18, groups: [[4, 31]] },
    8: { ecc: 22, groups: [[2, 38], [2, 39]] },
    9: { ecc: 22, groups: [[3, 36], [2, 37]] }
  };
  const ALIGNMENT = {
    1: [], 2: [6, 18], 3: [6, 22], 4: [6, 26], 5: [6, 30],
    6: [6, 34], 7: [6, 22, 38], 8: [6, 24, 42], 9: [6, 26, 46]
  };
  const FORMAT_GENERATOR = 0x537;
  const FORMAT_MASK = 0x5412;
  const VERSION_GENERATOR = 0x1f25;

  const EXP = new Array(512);
  const LOG = new Array(256);
  (function initGalois() {
    let value = 1;
    for (let i = 0; i < 255; i += 1) {
      EXP[i] = value;
      LOG[value] = i;
      value <<= 1;
      if (value & 0x100) value ^= 0x11d;
    }
    for (let i = 255; i < 512; i += 1) EXP[i] = EXP[i - 255];
  })();

  function gfMul(a, b) {
    return a === 0 || b === 0 ? 0 : EXP[LOG[a] + LOG[b]];
  }

  function generatorPolynomial(degree) {
    let result = [1];
    for (let i = 0; i < degree; i += 1) {
      const next = new Array(result.length + 1).fill(0);
      for (let j = 0; j < result.length; j += 1) {
        next[j] ^= result[j];
        next[j + 1] ^= gfMul(result[j], EXP[i]);
      }
      result = next;
    }
    return result;
  }

  function reedSolomon(data, degree) {
    const generator = generatorPolynomial(degree);
    const remainder = new Array(degree).fill(0);
    for (const byte of data) {
      const factor = byte ^ remainder[0];
      remainder.shift();
      remainder.push(0);
      for (let i = 0; i < degree; i += 1) remainder[i] ^= gfMul(generator[i + 1], factor);
    }
    return remainder;
  }

  function dataCodewords(text) {
    const bytes = Array.from(new TextEncoder().encode(String(text)));
    let version = 0;
    for (let candidate = 1; candidate <= 9; candidate += 1) {
      const capacity = BLOCKS[candidate].groups.reduce((sum, group) => sum + group[0] * group[1], 0);
      if (4 + 8 + bytes.length * 8 <= capacity * 8) { version = candidate; break; }
    }
    if (!version) throw new Error("QR URL is too long for the local Nexora QR encoder.");

    const capacity = BLOCKS[version].groups.reduce((sum, group) => sum + group[0] * group[1], 0);
    const bits = [];
    const appendBits = (value, length) => {
      for (let i = length - 1; i >= 0; i -= 1) bits.push((value >>> i) & 1);
    };
    appendBits(4, 4); // byte mode
    appendBits(bytes.length, 8); // versions 1-9 use 8 count bits
    for (const byte of bytes) appendBits(byte, 8);
    const capacityBits = capacity * 8;
    for (let i = 0; i < 4 && bits.length < capacityBits; i += 1) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);

    const result = [];
    for (let i = 0; i < bits.length; i += 8) {
      let byte = 0;
      for (let j = 0; j < 8; j += 1) byte = (byte << 1) | bits[i + j];
      result.push(byte);
    }
    for (let padding = 0xec; result.length < capacity; padding = padding === 0xec ? 0x11 : 0xec) result.push(padding);
    return { version, codewords: result };
  }

  function buildCodewords(version, data) {
    const spec = BLOCKS[version];
    const blocks = [];
    let offset = 0;
    spec.groups.forEach(([count, dataLength]) => {
      for (let i = 0; i < count; i += 1) {
        const values = data.slice(offset, offset + dataLength);
        offset += dataLength;
        blocks.push({ data: values, ecc: reedSolomon(values, spec.ecc) });
      }
    });
    const result = [];
    for (let i = 0; i < Math.max(...blocks.map((block) => block.data.length)); i += 1) {
      for (const block of blocks) if (i < block.data.length) result.push(block.data[i]);
    }
    for (let i = 0; i < spec.ecc; i += 1) {
      for (const block of blocks) result.push(block.ecc[i]);
    }
    return result;
  }

  function createFunctionMatrix(version) {
    const size = version * 4 + 17;
    const modules = Array.from({ length: size }, () => new Array(size).fill(false));
    const reserved = Array.from({ length: size }, () => new Array(size).fill(false));
    const set = (col, row, dark) => {
      if (row < 0 || row >= size || col < 0 || col >= size) return;
      modules[row][col] = Boolean(dark);
      reserved[row][col] = true;
    };

    const finder = (left, top) => {
      for (let dy = -1; dy <= 7; dy += 1) {
        for (let dx = -1; dx <= 7; dx += 1) {
          const col = left + dx;
          const row = top + dy;
          if (col < 0 || col >= size || row < 0 || row >= size) continue;
          const inside = dx >= 0 && dx <= 6 && dy >= 0 && dy <= 6;
          const dark = inside && (dx === 0 || dx === 6 || dy === 0 || dy === 6 || (dx >= 2 && dx <= 4 && dy >= 2 && dy <= 4));
          set(col, row, dark);
        }
      }
    };
    finder(0, 0);
    finder(size - 7, 0);
    finder(0, size - 7);

    for (let i = 8; i < size - 8; i += 1) {
      set(6, i, i % 2 === 0);
      set(i, 6, i % 2 === 0);
    }

    const centers = ALIGNMENT[version];
    centers.forEach((row) => {
      centers.forEach((col) => {
        if ((row === 6 && col === 6) || (row === 6 && col === size - 7) || (row === size - 7 && col === 6)) return;
        for (let dy = -2; dy <= 2; dy += 1) {
          for (let dx = -2; dx <= 2; dx += 1) {
            const outer = Math.max(Math.abs(dx), Math.abs(dy)) === 2;
            const center = dx === 0 && dy === 0;
            set(col + dx, row + dy, outer || center);
          }
        }
      });
    });

    for (let i = 0; i <= 5; i += 1) set(8, i, false);
    set(8, 7, false);
    set(8, 8, false);
    set(7, 8, false);
    for (let i = 9; i < 15; i += 1) set(14 - i, 8, false);
    for (let i = 0; i < 8; i += 1) set(size - 1 - i, 8, false);
    for (let i = 8; i < 15; i += 1) set(8, size - 15 + i, false);
    set(8, size - 8, true);

    if (version >= 7) {
      for (let i = 0; i < 18; i += 1) {
        set(size - 11 + (i % 3), Math.floor(i / 3), false);
        set(Math.floor(i / 3), size - 11 + (i % 3), false);
      }
    }
    return { size, modules, reserved };
  }

  function bitAt(value, index) { return ((value >>> index) & 1) === 1; }

  function drawFormat(matrix, mask) {
    let data = (EC_BITS << 3) | mask;
    let remainder = data << 10;
    for (let i = 14; i >= 10; i -= 1) if (bitAt(remainder, i)) remainder ^= FORMAT_GENERATOR << (i - 10);
    const bits = ((data << 10) | remainder) ^ FORMAT_MASK;
    const size = matrix.size;
    const set = (col, row, dark) => { matrix.modules[row][col] = Boolean(dark); };
    for (let i = 0; i <= 5; i += 1) set(8, i, bitAt(bits, i));
    set(8, 7, bitAt(bits, 6));
    set(8, 8, bitAt(bits, 7));
    set(7, 8, bitAt(bits, 8));
    for (let i = 9; i < 15; i += 1) set(14 - i, 8, bitAt(bits, i));
    for (let i = 0; i < 8; i += 1) set(size - 1 - i, 8, bitAt(bits, i));
    for (let i = 8; i < 15; i += 1) set(8, size - 15 + i, bitAt(bits, i));
    set(8, size - 8, true);
  }

  function drawVersion(matrix, version) {
    if (version < 7) return;
    let remainder = version << 12;
    for (let i = 17; i >= 12; i -= 1) if (bitAt(remainder, i)) remainder ^= VERSION_GENERATOR << (i - 12);
    const bits = (version << 12) | remainder;
    const size = matrix.size;
    for (let i = 0; i < 18; i += 1) {
      const dark = bitAt(bits, i);
      matrix.modules[Math.floor(i / 3)][size - 11 + (i % 3)] = dark;
      matrix.modules[size - 11 + (i % 3)][Math.floor(i / 3)] = dark;
    }
  }

  function maskBit(mask, row, col) {
    switch (mask) {
      case 0: return (row + col) % 2 === 0;
      case 1: return row % 2 === 0;
      case 2: return col % 3 === 0;
      case 3: return (row + col) % 3 === 0;
      case 4: return (Math.floor(row / 2) + Math.floor(col / 3)) % 2 === 0;
      case 5: return ((row * col) % 2) + ((row * col) % 3) === 0;
      case 6: return (((row * col) % 2) + ((row * col) % 3)) % 2 === 0;
      default: return (((row + col) % 2) + ((row * col) % 3)) % 2 === 0;
    }
  }

  function placeData(matrix, codewords, mask) {
    const { size, modules, reserved } = matrix;
    let index = 0;
    const totalBits = codewords.length * 8;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let vert = 0; vert < size; vert += 1) {
        const upward = ((right + 1) & 2) === 0;
        const row = upward ? size - 1 - vert : vert;
        for (let columnOffset = 0; columnOffset < 2; columnOffset += 1) {
          const col = right - columnOffset;
          if (reserved[row][col]) continue;
          let dark = index < totalBits ? bitAt(codewords[index >>> 3], 7 - (index & 7)) : false;
          if (maskBit(mask, row, col)) dark = !dark;
          modules[row][col] = dark;
          index += 1;
        }
      }
    }
  }

  function penalty(matrix) {
    const { size, modules } = matrix;
    let score = 0;
    for (let row = 0; row < size; row += 1) {
      let runColor = modules[row][0];
      let runLength = 0;
      for (let col = 0; col < size; col += 1) {
        if (modules[row][col] === runColor) {
          runLength += 1;
          if (runLength === 5) score += 3;
          else if (runLength > 5) score += 1;
        } else {
          runColor = modules[row][col];
          runLength = 1;
        }
      }
    }
    for (let col = 0; col < size; col += 1) {
      let runColor = modules[0][col];
      let runLength = 0;
      for (let row = 0; row < size; row += 1) {
        if (modules[row][col] === runColor) {
          runLength += 1;
          if (runLength === 5) score += 3;
          else if (runLength > 5) score += 1;
        } else {
          runColor = modules[row][col];
          runLength = 1;
        }
      }
    }
    for (let row = 0; row < size - 1; row += 1) {
      for (let col = 0; col < size - 1; col += 1) {
        const color = modules[row][col];
        if (modules[row][col + 1] === color && modules[row + 1][col] === color && modules[row + 1][col + 1] === color) score += 3;
      }
    }
    const finderLike = [true, false, true, true, true, false, true];
    for (let row = 0; row < size; row += 1) {
      for (let col = 0; col <= size - 11; col += 1) {
        let match = true;
        for (let i = 0; i < 7; i += 1) if (modules[row][col + i] !== finderLike[i]) { match = false; break; }
        if (!match) continue;
        const before = col >= 4 && [0, 1, 2, 3].every((i) => !modules[row][col - 4 + i]);
        const after = col + 11 <= size && [0, 1, 2, 3].every((i) => !modules[row][col + 7 + i]);
        if (before || after) score += 40;
      }
    }
    for (let col = 0; col < size; col += 1) {
      for (let row = 0; row <= size - 11; row += 1) {
        let match = true;
        for (let i = 0; i < 7; i += 1) if (modules[row + i][col] !== finderLike[i]) { match = false; break; }
        if (!match) continue;
        const before = row >= 4 && [0, 1, 2, 3].every((i) => !modules[row - 4 + i][col]);
        const after = row + 11 <= size && [0, 1, 2, 3].every((i) => !modules[row + 7 + i][col]);
        if (before || after) score += 40;
      }
    }
    let dark = 0;
    for (const row of modules) for (const cell of row) if (cell) dark += 1;
    const total = size * size;
    const deviation = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1;
    score += Math.max(0, deviation) * 10;
    return score;
  }

  function matrix(text) {
    const { version, codewords: data } = dataCodewords(text);
    const codewords = buildCodewords(version, data);
    const base = createFunctionMatrix(version);
    drawVersion(base, version);
    let best = null;
    for (let mask = 0; mask < 8; mask += 1) {
      const candidate = {
        size: base.size,
        modules: base.modules.map((row) => row.slice()),
        reserved: base.reserved
      };
      placeData(candidate, codewords, mask);
      drawFormat(candidate, mask);
      const score = penalty(candidate);
      if (!best || score < best.score) best = { score, modules: candidate.modules };
    }
    return best.modules;
  }

  function svg(text, options = {}) {
    const modules = matrix(text);
    const count = modules.length;
    const quiet = Number(options.quiet) || 4;
    const scale = Number(options.scale) || 1;
    const dimension = (count + quiet * 2) * scale;
    const cells = [];
    for (let row = 0; row < count; row += 1) {
      for (let col = 0; col < count; col += 1) {
        if (modules[row][col]) cells.push(`<rect x="${col + quiet}" y="${row + quiet}" width="1" height="1"/>`);
      }
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${count + quiet * 2} ${count + quiet * 2}" width="${dimension}" height="${dimension}" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="#ffffff"/><g fill="#041114">${cells.join("")}</g></svg>`;
  }

  function drawToCanvas(canvas, text, options = {}) {
    const modules = matrix(text);
    const count = modules.length;
    const quiet = Number(options.quiet) || 4;
    const scale = Math.max(2, Number(options.scale) || 8);
    const dimension = (count + quiet * 2) * scale;
    canvas.width = dimension;
    canvas.height = dimension;
    const context = canvas.getContext("2d");
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, dimension, dimension);
    context.fillStyle = "#041114";
    for (let row = 0; row < count; row += 1) {
      for (let col = 0; col < count; col += 1) {
        if (modules[row][col]) context.fillRect((col + quiet) * scale, (row + quiet) * scale, scale, scale);
      }
    }
    return canvas;
  }

  return { matrix, svg, drawToCanvas };
});
