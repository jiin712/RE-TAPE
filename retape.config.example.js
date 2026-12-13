// OPTIONAL — copy this file to "retape.config.js" (same folder as index.html).
// Without it, RE:TAPE uses YouTube oEmbed for title/channel, the official player for duration,
// and short synthesized placeholders for the mechanical sounds.
window.RETAPE_CONFIG = Object.assign(window.RETAPE_CONFIG || {}, {
  // YouTube Data API v3 (never commit your real key; restrict it to HTTP referrers + YouTube Data API v3 only)
  youtubeApiKey: '',   // e.g. 'AIza...'

  // Mechanical sounds: put your own WAV/MP3 files in ./assets/sounds/ and turn this on.
  // sounds: { useFiles: true },
  // …or map events to files yourself (any missing event keeps its placeholder):
  // sounds: { useFiles: true, basePath: './assets/sounds/', files: { cassette_insert: 'insert.mp3', lid_close: 'lid.mp3' } },
});
