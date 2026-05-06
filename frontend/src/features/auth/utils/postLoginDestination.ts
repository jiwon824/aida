function getRedirectedPath(state: unknown) {
  if (
    typeof state === 'object' &&
    state !== null &&
    'from' in state &&
    typeof state.from === 'object' &&
    state.from !== null &&
    'pathname' in state.from &&
    typeof state.from.pathname === 'string'
  ) {
    return state.from.pathname
  }

  return null
}

export async function resolvePostLoginDestination(state: unknown) {
  const redirectedPath = getRedirectedPath(state)
  if (redirectedPath) return redirectedPath

  return '/home'
}
