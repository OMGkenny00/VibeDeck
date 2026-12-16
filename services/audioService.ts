const SOUND_MAP: Record<string, string> = {
  packRip: '/sound/PackOpening.m4a?v=2',
  cardShuffle: '/sound/DealingCards.m4a?v=2',
  cardSlide: '/sound/CardSwipe.m4a?v=2',
  cardFlip: '/sound/CardSwipe.m4a?v=2',
  levelUp: '/sound/LevelUp.wav?v=2',
  purchase: '/sound/PurchaselSellComplete.wav?v=2',
  purchaseFailed: '/sound/PurchaselSellFailed.wav?v=2',
  specialNaruto: '/sound/NarutoMusic.mp3?v=2',
  specialCyberpunk: '/sound/CyberpunkMusic.mp3?v=2',
};

const preloadedAudio: Record<string, HTMLAudioElement> = {};

if (typeof window !== 'undefined') {
  Object.entries(SOUND_MAP).forEach(([key, src]) => {
    if (key !== 'specialNaruto' && key !== 'specialCyberpunk') {
      const audio = new Audio(src);
      audio.preload = 'auto';
      preloadedAudio[key] = audio;
    }
  });
}

export function preloadSounds() {
  // handled automatically now
}

let currentMusic: HTMLAudioElement | null = null;
let currentMusicType: string | null = null;

export function stopMusic() {
  if (currentMusic) {
    currentMusic.pause();
    currentMusic.currentTime = 0;
    currentMusic = null;
    currentMusicType = null;
  }
}

export function getAudioSettings() {
  if (typeof window === 'undefined') {
    return { sfxEnabled: true, musicEnabled: true, sfxVolume: 0.7, musicVolume: 0.5 };
  }
  try {
    const sfxEnabled = localStorage.getItem('vibedeck_sfx_enabled') !== 'false';
    const musicEnabled = localStorage.getItem('vibedeck_music_enabled') !== 'false';
    const sfxVolume = parseFloat(localStorage.getItem('vibedeck_sfx_volume') ?? '0.7');
    const musicVolume = parseFloat(localStorage.getItem('vibedeck_music_volume') ?? '0.5');
    return { sfxEnabled, musicEnabled, sfxVolume, musicVolume };
  } catch {
    return { sfxEnabled: true, musicEnabled: true, sfxVolume: 0.7, musicVolume: 0.5 };
  }
}

export function playSynthSound(type: 'packRip' | 'cardShuffle' | 'cardSlide' | 'cardFlip' | 'levelUp' | 'purchase' | 'purchaseFailed' | 'specialNaruto' | 'specialCyberpunk') {
  if (typeof window === 'undefined') return;

  const src = SOUND_MAP[type];
  if (!src) return;

  const settings = getAudioSettings();

  try {
    if (type === 'specialNaruto' || type === 'specialCyberpunk') {
      if (!settings.musicEnabled) {
        stopMusic();
        return;
      }
      if (currentMusicType === type) {
         if (currentMusic) {
            currentMusic.volume = 0.25 * settings.musicVolume;
            if (currentMusic.paused) {
               currentMusic.play().catch(err => console.debug(`Audio play blocked:`, err));
            }
         }
         return; // Already playing
      }
      stopMusic();
      const audio = new Audio(src);
      audio.volume = 0.25 * settings.musicVolume; // Background music volume
      audio.loop = true;
      audio.currentTime = 0;
      currentMusic = audio;
      currentMusicType = type;
      audio.play().catch(err => console.debug(`Audio play blocked:`, err));
    } else {
      if (!settings.sfxEnabled) return;
      const baseAudio = preloadedAudio[type] || new Audio(src);
      const audio = baseAudio.cloneNode() as HTMLAudioElement;
      const baseVol = type === 'packRip' ? 0.9 : type === 'levelUp' ? 0.8 : 0.65;
      audio.volume = baseVol * settings.sfxVolume;
      audio.play().catch(err => {
        console.debug(`Audio play blocked or aborted for ${type}:`, err);
      });
    }
  } catch (err) {
    console.error(`Error playing sound ${type}:`, err);
  }
}

