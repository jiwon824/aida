import { useCallback, useRef } from "react";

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
} as const;

export type SFXType = keyof typeof SFX_PATHS;

type SFXPlaybackOptions = {
  playbackRate?: number;
  stopAfterMs?: number;
};

export function useSFX() {
  // 중복 재생 관리를 위해 Audio 객체들을 저장해둘 수 있는 refs
  const audioRefs = useRef<Record<string, HTMLAudioElement>>({});

  const playSFX = useCallback((
    type: SFXType,
    loop: boolean = false,
    volume: number = 0.5,
    options: SFXPlaybackOptions = {},
  ) => {
    try {
      const src = SFX_PATHS[type];
      const audio = new Audio(src);
      audio.volume = volume;
      audio.loop = loop;
      if (options.playbackRate) {
        audio.playbackRate = options.playbackRate;
      }
      
      // loop가 아닐 경우 재생이 끝나면 객체 정리
      if (!loop) {
        audio.addEventListener('ended', () => {
          delete audioRefs.current[type];
        });
      }

      // 이전 루프 오디오가 있다면 정지
      if (audioRefs.current[type]) {
        audioRefs.current[type].pause();
        audioRefs.current[type].currentTime = 0;
      }

      audioRefs.current[type] = audio;
      if (options.stopAfterMs !== undefined) {
        window.setTimeout(() => {
          if (audioRefs.current[type] !== audio) return;
          audio.pause();
          audio.currentTime = 0;
          delete audioRefs.current[type];
        }, options.stopAfterMs);
      }
      
      // 오디오가 실제로 존재하지 않을 때를 대비해 catch
      audio.play().catch(() => {
        // console.warn(`SFX 재생 실패 (파일이 없을 수 있음): ${type}`, e);
      });
      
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
