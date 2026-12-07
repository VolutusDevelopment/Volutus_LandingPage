// La música de Operación Venganza y de /nosotros, con ElevenLabs Music: solo
// instrumental. Cada pieza va en public/operacion-venganza/musica y suena
// donde la pide el juego: la carga, cada nivel, el ataque de la escena 10,
// cada final de la 12 y la llegada de la flota a /nosotros. Se repiten
// fundiéndose consigo mismas, así que no necesitan empalmar.
//
// Como los sonidos (sonidos.mjs), la clave va en .env.local y los mp3 se
// commitean: sin nombres, pide las que faltan; con nombres, rehace esas.
//
//   node --env-file=.env.local scripts/operacion-venganza/musica.mjs [nombre…]

import { existsSync } from 'node:fs'
import { mkdir, writeFile } from 'node:fs/promises'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { ElevenLabsClient } from '@elevenlabs/elevenlabs-js'

const PUBLICO = fileURLToPath(new URL('../../public', import.meta.url))

export const rutaDeMusica = (nombre) => `/operacion-venganza/musica/${nombre}.mp3`

// El juego es pixel art con cinemáticas de 32 bits y un humor serio: la
// música es la de un juego retro que se toma muy en serio a unos patos.
export const MUSICA = {
  carga: {
    nivel: 'suave',
    segundos: 40,
    cuando: 'La pantalla de carga, después de aceptar el sonido.',
    texto: 'A playful 16-bit chiptune military march for a retro video game loading screen: crisp snare rolls, a bouncy square-wave melody and a cheeky heroic brass-like lead, 110 BPM, instrumental',
  },
  'combate-1': {
    nivel: 'suave',
    segundos: 90,
    cuando: 'El nivel 1, contra Duck-One.',
    texto: 'A retro 16-bit arcade dogfight battle theme: energetic chiptune with driving drums, a fast electric bass line and a heroic but slightly clumsy, comedic square-wave melody, 140 BPM, instrumental',
  },
  'combate-2': {
    nivel: 'suave',
    segundos: 90,
    cuando: 'El nivel 2, contra Moby-Duck y Duke.',
    texto: 'An intense 16-bit boss battle theme for an aerial dogfight against two jets: heavier and faster chiptune with a distorted synth bass, punchy brass stabs and pounding drums, 150 BPM, instrumental',
  },
  'combate-3': {
    nivel: 'suave',
    segundos: 90,
    cuando: 'El nivel 3, contra Duky.',
    texto: 'An epic final boss chiptune battle theme against an experimental stealth jet: dark, futuristic and relentless, fast arpeggiated synths, eerie choir pads and pounding drums, 160 BPM, instrumental',
  },
  ataque: {
    nivel: 'suave',
    segundos: 60,
    cuando: 'La pelea de la escena 10, hasta que duky se retira.',
    texto: 'A tense cinematic action cue for a retro game cutscene of an aerial attack: pulsing low strings, war drums and a rising synth ostinato, building urgency, instrumental',
  },
  'final-hundir': {
    nivel: 'suave',
    segundos: 60,
    cuando: 'El final en que se hunde el Sitting Ducks.',
    texto: 'A tragic, over-the-top dramatic orchestral finale as a giant ship sinks: slow mournful strings, solemn brass and a lonely piano, deeply melancholic with a hint of irony, instrumental',
  },
  'final-vivir': {
    nivel: 'suave',
    segundos: 60,
    cuando: 'El final en que la flota se va.',
    texto: 'A warm, gentle, hopeful orchestral cue at sunset as ships sail away: soft strings, light woodwinds and harp, a peaceful resolution, instrumental',
  },
  llegada: {
    nivel: 'suave',
    segundos: 70,
    cuando: 'La llegada de la flota a /nosotros.',
    texto: 'A slow, majestic naval fanfare as a huge aircraft carrier appears on the horizon at sunset: deep brass, timpani rolls and swelling strings, epic and a little humorous, instrumental',
  },
}

if (import.meta.main) {
  const nombres = process.argv.slice(2)
  const cliente = new ElevenLabsClient()
  for (const [nombre, { segundos, texto }] of Object.entries(MUSICA)) {
    const archivo = PUBLICO + rutaDeMusica(nombre)
    if (nombres.length ? !nombres.includes(nombre) : existsSync(archivo)) continue
    await mkdir(dirname(archivo), { recursive: true })
    const musica = await cliente.music.compose({ prompt: texto, musicLengthMs: segundos * 1000, forceInstrumental: true, outputFormat: 'mp3_44100_96' })
    await writeFile(archivo, musica)
    console.log(nombre)
  }
}
