import type { FeatureProfile, TrainOptions } from './petEngine'

export type PetRound = 'round1' | 'round2'

export interface RoundTrainConfig {
  epochs: number
  dropout: number
  learningRate: number
  augment: boolean
  validationSplit: number
  earlyStopAcc: number | null
  seed: number
}

export interface RoundPreprocessConfig {
  useSmartCrop: boolean
}

export interface Round2ReplayConfig {
  stage2Weight: number
  replayWeight: number
  replayCapPerClassKey: number
}

export interface PetRoundConfigItem {
  featureProfile: FeatureProfile
  preprocessConfig: RoundPreprocessConfig
  trainingConfig: RoundTrainConfig
  replayConfig?: Round2ReplayConfig
}

export type PetRoundConfigMap = Record<PetRound, PetRoundConfigItem>

export const PET_ROUND_CONFIG: Readonly<PetRoundConfigMap> = Object.freeze({
  round1: Object.freeze({
    featureProfile: Object.freeze({
      embeddingWeight: 0.0005,
      colorWeight: 60,
    }),
    preprocessConfig: Object.freeze({
      useSmartCrop: true,
    }),
    trainingConfig: Object.freeze({
      epochs: 20,
      dropout: 0,
      learningRate: 0.001,
      augment: true,
      validationSplit: 0,
      earlyStopAcc: null,
      seed: 42,
    }),
  }),
  round2: Object.freeze({
    featureProfile: Object.freeze({
      embeddingWeight: 1.5,
      colorWeight: 0,
    }),
    preprocessConfig: Object.freeze({
      useSmartCrop: false,
    }),
    trainingConfig: Object.freeze({
      epochs: 50,
      dropout: 0.15,
      learningRate: 0.001,
      augment: true,
      validationSplit: 0,
      earlyStopAcc: null,
      seed: 43,
    }),
    replayConfig: Object.freeze({
      stage2Weight: 2,
      replayWeight: 1,
      replayCapPerClassKey: 10,
    }),
  }),
})

export function getRoundConfig(round: PetRound): PetRoundConfigItem {
  return PET_ROUND_CONFIG[round]
}

export function getFeatureProfile(round: PetRound): FeatureProfile {
  return PET_ROUND_CONFIG[round].featureProfile
}

export function getUseSmartCrop(round: PetRound): boolean {
  return PET_ROUND_CONFIG[round].preprocessConfig.useSmartCrop
}

export function toTrainOptions(round: PetRound): TrainOptions {
  const { epochs, dropout, learningRate, validationSplit, earlyStopAcc, seed } =
    PET_ROUND_CONFIG[round].trainingConfig

  return {
    epochs,
    dropout,
    learningRate,
    validationSplit,
    earlyStopAcc,
    seed,
  }
}

export function getRound2ReplayConfig(): Round2ReplayConfig {
  const replayConfig = PET_ROUND_CONFIG.round2.replayConfig
  if (!replayConfig) {
    throw new Error('Round2 replay config is missing.')
  }
  return replayConfig
}

