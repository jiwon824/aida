import { useCallback, useEffect, useRef } from "react";

import { markGlobalClickPlayed } from "@/features/audio/sfxClickDedup";
import { useSfxControls } from "@/features/audio/SfxProvider";

export const SFX_PATHS = {
  click: "/assets/audio/sfx_click.mp3",
  pencil_write: "/assets/audio/sfx_pencil_write.mp3",
  typing: "/assets/audio/sfx_typing.mp3",
  footstep: "/assets/audio/sfx_footstep.mp3",
  village_footsteps: "/assets/audio/sfx_village_footsteps.mp3",
  cappy_running: "/assets/audio/sfx_cappy_running.mp3",
  sweat: "/assets/audio/sfx_sweat.mp3",
  robot: "/assets/audio/sfx_robot.mp3",
  robot_blink: "/assets/audio/sfx_robot_blink.mp3",
  robot_repair: "/assets/audio/sfx_robot_repair.mp3",
  success: "/assets/audio/sfx_success.mp3",
  mnist_correct: "/assets/audio/sfx_mnist_correct.mp3",
  mnist_incorrect: "/assets/audio/sfx_mnist_incorrect.mp3",
  mnist_scan: "/assets/audio/sfx_mnist_scan.mp3",
  mnist_choice_cards: "/assets/audio/sfx_mnist_choice_cards.mp3",
  mnist_star_coin: "/assets/audio/sfx_mnist_star_coin.mp3",
  mnist_read_result: "/assets/audio/sfx_mnist_read_result.mp3",
  mnist_game_recognition_success: "/assets/audio/sfx_mnist_game_recognition_success.mp3",
  mnist_game_recognition_failure: "/assets/audio/sfx_mnist_game_recognition_failure.mp3",
  swoosh: "/assets/audio/sfx_swoosh.mp3",
  pop: "/assets/audio/sfx_pop.mp3",
  dog: "/assets/audio/sfx_dog.mp3",
  cat: "/assets/audio/sfx_cat.mp3",
  card_slide: "/assets/audio/sfx_paper_turn.mp3",
  card_attach: "/assets/audio/sfx_paper_attach_loud.mp3",
  cartoon_jump: "/assets/audio/sfx_cartoon_jump.mp3",
  augment_magic: "/assets/audio/sfx_magic_augment.mp3",
  glitch: "/assets/audio/sfx_glitch.mp3",
  poof: "/assets/audio/sfx_poof.mp3",
  bubble_pop: "/assets/audio/sfx_bubble_pop.mp3",
  paper_attach: "/assets/audio/sfx_paper_attach_loud.mp3",
  disappointing: "/assets/audio/sfx_disappointing.mp3",
  paper_turn: "/assets/audio/sfx_paper_turn.mp3",
  pop_wrong: "/assets/audio/sfx_pop_wrong.mp3",
  twinkle: "/assets/audio/sfx_twinkle.mp3",
  switch: "/assets/audio/sfx_switch_loud.mp3",
  hover: "/assets/audio/sfx_hover.mp3",
  keyboard_typing: "/assets/audio/sfx_keyboard_typing.mp3",
  wonni_run: "/assets/audio/sfx_wonni_run.mp3",
  mnist_calculating: "/assets/audio/sfx_mnist_calculating.mp3",
  mnist_fanfare: "/assets/audio/sfx_mnist_fanfare.mp3",
  letter_fail: "/assets/audio/sfx_letter_fail.mp3",
  discovery_fail_trumpet: "/assets/audio/sfx_discovery_fail_trumpet.mp3",
  robot_squeak: "/assets/audio/sfx_robot_squeak.mp3",
} as const;

export type SFXType = keyof typeof SFX_PATHS;

type SFXPlaybackOptions = {
  playbackRate?: number;
  stopAfterMs?: number;
};

export function useSFX() {
  const audioRefs = useRef<Record<string, HTMLAudioElement>>({});
  const { sfxMuted, sfxVolume } = useSfxControls();

  // refs로 최신 값 유지 (callback 재생성 없이 최신 상태 참조)
  const sfxMutedRef = useRef(sfxMuted);
  const sfxVolumeRef = useRef(sfxVolume);

  useEffect(() => { sfxMutedRef.current = sfxMuted; }, [sfxMuted]);
  useEffect(() => { sfxVolumeRef.current = sfxVolume; }, [sfxVolume]);

  // 뮤트 변경 시 현재 재생 중인 오디오에 반영 (loop 사운드 대응)
  useEffect(() => {
    Object.values(audioRefs.current).forEach((audio) => {
      audio.muted = sfxMuted;
    });
  }, [sfxMuted]);

  const playSFX = useCallback((
    type: SFXType,
    loop: boolean = false,
    volume: number = 0.5,
    options: SFXPlaybackOptions = {},
  ) => {
    if (sfxMutedRef.current) return null;

    // 글로벌 핸들러와 중복 재생 방지
    if (type === 'click') markGlobalClickPlayed();

    try {
      const src = SFX_PATHS[type];
      const audio = new Audio(src);
      audio.volume = volume * sfxVolumeRef.current;
      audio.loop = loop;
      if (options.playbackRate) {
        audio.playbackRate = options.playbackRate;
      }

      // 루프 사운드인 경우에만 이전 재생을 강제 종료
      // (클릭음 등 짧은 효과음은 겹쳐서 자연스럽게 다중 재생되도록 허용)
      if (loop) {
        if (audioRefs.current[type]) {
          audioRefs.current[type].pause();
          audioRefs.current[type].currentTime = 0;
        }
      }

      // stopSFX 등 명시적 제어를 위해 마지막 재생된 객체를 무조건 refs에 등록
      audioRefs.current[type] = audio;

      if (!loop) {
        audio.addEventListener('ended', () => {
          if (audioRefs.current[type] === audio) {
            delete audioRefs.current[type];
          }
        });
      }

      if (options.stopAfterMs !== undefined) {
        window.setTimeout(() => {
          // 타이머를 생성한 해당 audio 객체를 멈춤 (audioRefs에 다른 오디오가 덮어씌워졌더라도 재생 중인 소리를 차단)
          audio.pause();
          audio.currentTime = 0;
          if (audioRefs.current[type] === audio) {
            delete audioRefs.current[type];
          }
        }, options.stopAfterMs);
      }

      audio.play().catch(() => {});

      return audio;
    } catch (e) {
      console.error("SFX 재생 에러", e);
      return null;
    }
  }, []);

  const stopSFX = useCallback((type: SFXType) => {
    if (audioRefs.current[type]) {
      audioRefs.current[type].pause();
      audioRefs.current[type].currentTime = 0;
      delete audioRefs.current[type];
    }
  }, []);

  const stopAllSFX = useCallback(() => {
    Object.values(audioRefs.current).forEach(audio => {
      audio.pause();
      audio.currentTime = 0;
    });
    audioRefs.current = {};
  }, []);

  return { playSFX, stopSFX, stopAllSFX };
}
