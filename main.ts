import { cp, mkdir, writeFile } from 'node:fs/promises'
import { resolve } from 'node:path'
import { buildDossier, DossierError, GAME_PATH_MAX_BYTES } from './vendor/makefun-game.ts'

const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output')
const KiB = 1024
const limits = {
  game_max_bytes: 48 * KiB ** 2,
  game_max_files: 1000 - 7,
  game_path_max_bytes: GAME_PATH_MAX_BYTES,
  screenshots: { max_bytes: 256 * KiB, max: 4 },
  text_max_bytes: 160 * KiB
}

async function handInVoyage() {
  await mkdir(destination, { recursive: true })
  for (const folder of ['game', 'screenshots']) {
    await cp(resolve(import.meta.dirname, folder), resolve(destination, folder), { recursive: true })
  }
  const bytes = buildDossier(destination, limits)
  if (bytes.length > 1536 * KiB) throw new Error('The dossier exceeds 1.5 MiB')
  await writeFile(resolve(destination, 'dossier.json'), bytes)
}

try {
  await handInVoyage()
} catch (failure) {
  if (!(failure instanceof DossierError)) throw failure
  console.error('Brinewake hand-in refused.', failure.message)
  process.exitCode = 1
}
