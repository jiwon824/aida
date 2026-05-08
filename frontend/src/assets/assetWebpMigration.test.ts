import { existsSync, readFileSync, readdirSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'
import { loadSharpForAssetTests } from './loadSharpForAssetTests'

const frontendRoot = path.resolve(import.meta.dirname, '..', '..')
const sharp = loadSharpForAssetTests()
const itWithSharp = sharp ? it : it.skip
const assetRoots = [
  path.join(frontendRoot, 'src', 'assets', 'images'),
  path.join(frontendRoot, 'src', 'assets', 'sprites'),
]
const spriteSheets = [
  { relativePath: 'src/assets/sprites/common/bird-strip4.webp', frameCount: 4 },
  { relativePath: 'src/assets/sprites/common/sheep-strip4.webp', frameCount: 4 },
  { relativePath: 'src/assets/sprites/common/cat-sheet.webp', frameCount: 4 },
  { relativePath: 'src/assets/images/pet-ui/generated/pet-training-sprites.webp', frameCount: 8 },
] as const

function collectFiles(root: string, extension: string): string[] {
  const results: string[] = []

  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const entryPath = path.join(root, entry.name)
    if (entry.isDirectory()) {
      results.push(...collectFiles(entryPath, extension))
      continue
    }

    if (entry.isFile() && entry.name.endsWith(extension)) {
      results.push(entryPath)
    }
  }

  return results.sort()
}

function collectSourceFiles(root: string): string[] {
  const results: string[] = []

  for (const entry of readdirSync(root, { withFileTypes: true })) {
    const entryPath = path.join(root, entry.name)
    if (entry.isDirectory()) {
      results.push(...collectSourceFiles(entryPath))
      continue
    }

    if (entry.isFile() && /\.(css|ts|tsx)$/.test(entry.name) && !entry.name.endsWith('.test.ts')) {
      results.push(entryPath)
    }
  }

  return results.sort()
}

function collectMissingAssetReferences(root: string): Array<{
  file: string
  reference: string
  resolved: string
}> {
  const missing: Array<{ file: string; reference: string; resolved: string }> = []
  const sourceFiles = collectSourceFiles(root)
  const assetAliasPattern = /['"]@\/assets\/([^'")]+)['"]/g
  const cssUrlPattern = /url\((['"]?)(\.\/assets\/[^'")\s]+)\1\)/g

  for (const filePath of sourceFiles) {
    const content = readFileSync(filePath, 'utf-8')
    let match: RegExpExecArray | null

    while ((match = assetAliasPattern.exec(content))) {
      const reference = `@/assets/${match[1]}`
      const resolved = path.join(frontendRoot, 'src', 'assets', ...match[1].split('/'))
      if (!existsSync(resolved)) {
        missing.push({
          file: path.relative(frontendRoot, filePath),
          reference,
          resolved: path.relative(frontendRoot, resolved),
        })
      }
    }

    while ((match = cssUrlPattern.exec(content))) {
      const reference = match[2]
      const resolved = path.join(frontendRoot, 'src', ...match[2].replace(/^\.\//, '').split('/'))
      if (!existsSync(resolved)) {
        missing.push({
          file: path.relative(frontendRoot, filePath),
          reference,
          resolved: path.relative(frontendRoot, resolved),
        })
      }
    }
  }

  return missing
}

describe('asset webp migration', () => {
  it('exposes a frontend conversion script for the asset migration', () => {
    const packageJsonPath = path.join(frontendRoot, 'package.json')
    const packageJson = JSON.parse(readFileSync(packageJsonPath, 'utf-8')) as {
      scripts?: Record<string, string>
    }

    expect(packageJson.scripts?.['convert:assets:webp']).toBeTruthy()
  })

  it('keeps a webp sibling for every png in images and sprites', () => {
    const pngFiles = assetRoots.flatMap((root) => collectFiles(root, '.png'))

    expect(pngFiles.length).toBeGreaterThan(0)

    const missingWebp = pngFiles.filter((pngPath) => !existsSync(pngPath.replace(/\.png$/i, '.webp')))

    expect(missingWebp).toEqual([])
  })

  itWithSharp('keeps image dimensions identical between each png and webp pair', async () => {
    const pngFiles = assetRoots.flatMap((root) => collectFiles(root, '.png'))
    const mismatches: Array<{ file: string; png: string; webp: string }> = []

    for (const pngPath of pngFiles) {
      const webpPath = pngPath.replace(/\.png$/i, '.webp')
      const [pngMeta, webpMeta] = await Promise.all([sharp(pngPath).metadata(), sharp(webpPath).metadata()])

      if (pngMeta.width !== webpMeta.width || pngMeta.height !== webpMeta.height) {
        mismatches.push({
          file: path.relative(frontendRoot, pngPath),
          png: `${pngMeta.width}x${pngMeta.height}`,
          webp: `${webpMeta.width}x${webpMeta.height}`,
        })
      }
    }

    expect(mismatches).toEqual([])
  })

  itWithSharp(
    'keeps transparent pixels on converted assets that used png alpha',
    async () => {
      const pngFiles = assetRoots.flatMap((root) => collectFiles(root, '.png'))
      const missingAlpha: string[] = []

      for (const pngPath of pngFiles) {
        const webpPath = pngPath.replace(/\.png$/i, '.webp')
        const [pngStats, webpStats] = await Promise.all([sharp(pngPath).stats(), sharp(webpPath).stats()])
        const pngAlphaChannel = pngStats.channels[3]
        const webpAlphaChannel = webpStats.channels[3]

        const pngUsesTransparency = pngAlphaChannel ? pngAlphaChannel.min < 255 : false
        const webpUsesTransparency = webpAlphaChannel ? webpAlphaChannel.min < 255 : false

        if (pngUsesTransparency && !webpUsesTransparency) {
          missingAlpha.push(path.relative(frontendRoot, pngPath))
        }
      }

      expect(missingAlpha).toEqual([])
    },
    30000,
  )

  itWithSharp('keeps sprite sheet widths divisible by their frame count', async () => {
    const invalidSheets: Array<{ file: string; width?: number; frameCount: number }> = []

    for (const sheet of spriteSheets) {
      const sheetPath = path.join(frontendRoot, sheet.relativePath)
      const metadata = await sharp(sheetPath).metadata()

      if (!metadata.width || metadata.width % sheet.frameCount !== 0) {
        invalidSheets.push({
          file: sheet.relativePath,
          width: metadata.width,
          frameCount: sheet.frameCount,
        })
      }
    }

    expect(invalidSheets).toEqual([])
  })

  it('uses webp for frontend asset references under images and sprites', () => {
    const sourceFiles = collectSourceFiles(path.join(frontendRoot, 'src'))
    const pngReferencePattern = /assets\/(?:images|sprites)\/[^"'()]+\.png/g
    const pngReferences: Array<{ file: string; matches: string[] }> = []

    for (const filePath of sourceFiles) {
      const content = readFileSync(filePath, 'utf-8')
      const matches = content.match(pngReferencePattern)
      if (matches?.length) {
        pngReferences.push({
          file: path.relative(frontendRoot, filePath),
          matches,
        })
      }
    }

    expect(pngReferences).toEqual([])
  })

  it('keeps local asset references aligned with existing files', () => {
    const missingReferences = collectMissingAssetReferences(path.join(frontendRoot, 'src'))

    expect(missingReferences).toEqual([])
  })
})
