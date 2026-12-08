// Las muestras de un archivo de sonido, para armar y medir: mono, a MUESTRAS
// por segundo, con ffmpeg.

import { spawnSync } from 'node:child_process'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'

export const MUESTRAS = 44100

export function leer(archivo) {
  const { stdout } = spawnSync('ffmpeg', ['-v', 'quiet', '-i', archivo, '-ac', '1', '-ar', String(MUESTRAS), '-f', 'f32le', '-'], { maxBuffer: 1e8 })
  return new Float32Array(stdout.buffer.slice(stdout.byteOffset, stdout.byteOffset + stdout.length))
}

// Un generador de números de 0 a 1 con semilla (mulberry32): lo que se arma
// con azar sale siempre igual.
export const azarCon = (semilla) => () => {
  semilla = (semilla + 0x6d2b79f5) | 0
  let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla)
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296
}

export const picoDe = (x) => x.reduce((a, b) => Math.max(a, Math.abs(b)), 0)

// Escribe `x` en `archivo` (mp3 a 96 kbps, como los de ElevenLabs), sin pasarse
// de -1 dB.
export function guardar(x, archivo) {
  const escala = 0.89 / picoDe(x)
  mkdirSync(dirname(archivo), { recursive: true })
  spawnSync('ffmpeg', ['-y', '-v', 'error', '-f', 'f32le', '-ar', String(MUESTRAS), '-ac', '1', '-i', '-', '-b:a', '96k', archivo], { input: Buffer.from(x.map((v) => v * escala).buffer) })
}
