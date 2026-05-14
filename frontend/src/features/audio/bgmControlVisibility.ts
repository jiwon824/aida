const HIDDEN_BGM_CONTROL_PATHS = new Set(['/login', '/signup'])

export function shouldShowBgmControl(pathname: string): boolean {
  return !HIDDEN_BGM_CONTROL_PATHS.has(pathname)
}
