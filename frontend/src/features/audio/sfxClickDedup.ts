// 버튼 클릭 시 global handler와 컴포넌트 manual 호출이 동시에 발생하는 것을 방지
let lastClickMs = 0

export function shouldPlayGlobalClick(): boolean {
  return Date.now() - lastClickMs >= 100
}

export function markGlobalClickPlayed(): void {
  lastClickMs = Date.now()
}
