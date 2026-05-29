export const AUTH_NICKNAME_MIN_LENGTH = 2
export const AUTH_NICKNAME_MAX_LENGTH = 10

export function limitAuthNicknameInput(nickname: string) {
  return nickname.slice(0, AUTH_NICKNAME_MAX_LENGTH)
}

export function getAuthNicknameValidationMessage(nickname: string) {
  const trimmedNickname = nickname.trim()

  if (trimmedNickname.length < AUTH_NICKNAME_MIN_LENGTH || trimmedNickname.length > AUTH_NICKNAME_MAX_LENGTH) {
    return '닉네임은 2자 이상 10자 이하로 입력해주세요.'
  }

  return null
}

export function getPinValidationMessage(password: string) {
  if (!/^[0-9]{4}$/.test(password)) {
    return '비밀번호는 숫자 4자리로 입력해주세요.'
  }

  return null
}

export function getPostSignupLoginMessage(state: unknown) {
  if (
    typeof state === 'object' &&
    state !== null &&
    'signupMessage' in state &&
    typeof state.signupMessage === 'string'
  ) {
    return state.signupMessage
  }

  return null
}
