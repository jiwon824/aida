import { describe, expect, it } from 'vitest'

import {
  getAuthNicknameValidationMessage,
  getPinValidationMessage,
  getPostSignupLoginMessage,
  limitAuthNicknameInput,
} from './authForm'

describe('authForm', () => {
  it('validates auth nicknames using trimmed 2 to 10 character bounds', () => {
    expect(getAuthNicknameValidationMessage(' 예 ')).toBe('닉네임은 2자 이상 10자 이하로 입력해주세요.')
    expect(getAuthNicknameValidationMessage('  예지  ')).toBeNull()
    expect(getAuthNicknameValidationMessage('abcdefghij')).toBeNull()
    expect(getAuthNicknameValidationMessage('abcdefghijk')).toBe(
      '닉네임은 2자 이상 10자 이하로 입력해주세요.',
    )
  })

  it('limits typed nickname input to ten characters', () => {
    expect(limitAuthNicknameInput('abcdefghijk')).toBe('abcdefghij')
    expect(limitAuthNicknameInput('안녕       친구들')).toBe('안녕       친')
  })

  it('requires a four digit numeric pin', () => {
    expect(getPinValidationMessage('12')).toBe('비밀번호는 숫자 4자리로 입력해주세요.')
    expect(getPinValidationMessage('12ab')).toBe('비밀번호는 숫자 4자리로 입력해주세요.')
    expect(getPinValidationMessage('1234')).toBeNull()
  })

  it('reads the post-signup re-login message from route state safely', () => {
    expect(getPostSignupLoginMessage(null)).toBeNull()
    expect(getPostSignupLoginMessage({})).toBeNull()
    expect(
      getPostSignupLoginMessage({
        signupMessage: '회원가입은 완료되었습니다. 다시 로그인해주세요.',
      }),
    ).toBe('회원가입은 완료되었습니다. 다시 로그인해주세요.')
  })
})
