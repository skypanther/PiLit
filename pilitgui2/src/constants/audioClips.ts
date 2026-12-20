/*
  Lists the sound files in src/assets/audio_clips at build time. The same files must also
  be on the music player node. Restart or rebuild the app after adding clips.
*/
import type { AnimationOption } from './animations'

const clipUrls = import.meta.glob<string>('../assets/audio_clips/*.{wav,mp3,ogg}', {
  eager: true,
  query: '?url',
  import: 'default',
})

export const audioClips: AnimationOption[] = Object.keys(clipUrls)
  .map((path) => path.split('/').pop() ?? path)
  .sort()
  .map((fileName) => ({
    label: fileName,
    value: fileName,
    description: 'Play the specified sound file',
  }))
