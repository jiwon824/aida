import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs'
import path from 'node:path'

import { describe, expect, it } from 'vitest'

const frontendRoot = path.resolve(import.meta.dirname, '..', '..')
const assetRoots = [
  path.join(frontendRoot, 'src', 'assets', 'images'),
  path.join(frontendRoot, 'src', 'assets', 'sprites'),
]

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
})
