import { createRequire } from 'node:module'

type SharpMetadata = {
  width?: number
  height?: number
}

type SharpChannelStats = {
  min: number
}

type SharpStats = {
  channels: SharpChannelStats[]
}

type SharpInstance = {
  metadata(): Promise<SharpMetadata>
  stats(): Promise<SharpStats>
}

type SharpModule = (input: string) => SharpInstance

type LoadSharpOptions = {
  requirePaths?: string[]
}

const require = createRequire(import.meta.url)

const defaultRequirePaths = [
  'sharp',
  '../../../backend/scripts/node_modules/sharp',
]

export function loadSharpForAssetTests(
  options: LoadSharpOptions = {},
): SharpModule | null {
  const requirePaths = options.requirePaths ?? defaultRequirePaths

  for (const requirePath of requirePaths) {
    try {
      return require(requirePath) as SharpModule
    } catch (error) {
      if (
        error instanceof Error &&
        'code' in error &&
        (error as NodeJS.ErrnoException).code === 'MODULE_NOT_FOUND'
      ) {
        continue
      }

      throw error
    }
  }

  return null
}
