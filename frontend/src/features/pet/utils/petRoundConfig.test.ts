import { describe, expect, it } from 'vitest'

import { toTrainOptions } from './petRoundConfig'

describe('petRoundConfig', () => {
  it('keeps PET training visible by running the planned epochs without early stopping', () => {
    expect(toTrainOptions('round1')).toMatchObject({ epochs: 20, earlyStopAcc: null })
    expect(toTrainOptions('round2')).toMatchObject({ epochs: 50, earlyStopAcc: null })
  })
})
