const { shuffle } = require('./utils');

/**
 * Creates an AudioManager instance.
 * Accepts an options object so dependencies (Audio constructor, songs list)
 * can be injected for testing.
 */
function createAudioManager(options = {}) {
  const {
    songs = [],
    createAudio = () => new Audio(),
    fadeMs = 500,
    crossMs = 1400,
    volumes = { gallery: 0.40, image: 0.15, video: 0.00 },
  } = options;

  const VOL = volumes;
  const FADE_MS = fadeMs;
  const CROSS_MS = crossMs;

  let audioA = createAudio();
  let audioB = createAudio();
  [audioA, audioB].forEach((a) => {
    a.loop = false;
    a.preload = 'auto';
  });
  let active = audioA;
  let inactive = audioB;

  let playlist = [];
  let playPos = 0;
  let isMuted = false;
  let baseVol = VOL.gallery;
  let volFadeId = null;

  function buildPlaylist() {
    playlist = shuffle([...Array(songs.length).keys()]);
    playPos = 0;
  }

  function nextIndex() {
    playPos++;
    if (playPos >= playlist.length) buildPlaylist();
    return playlist[playPos];
  }

  function fadeEl(el, from, to, ms) {
    const STEPS = 30;
    const delta = (to - from) / STEPS;
    const delay = ms / STEPS;
    let n = 0;
    const id = setInterval(() => {
      n++;
      el.volume = Math.min(1, Math.max(0, from + delta * n));
      if (n >= STEPS) {
        el.volume = Math.max(0, Math.min(1, to));
        clearInterval(id);
      }
    }, delay);
    return id;
  }

  function setVol(vol) {
    baseVol = vol;
    const target = isMuted ? 0 : vol;
    if (volFadeId) clearInterval(volFadeId);
    volFadeId = fadeEl(active, active.volume, target, FADE_MS);
  }

  let _onTrack = null;
  function notifyTrack(src) {
    if (_onTrack) _onTrack(src);
  }

  function crossfadeTo(src) {
    inactive.src = src;
    inactive.volume = 0;
    inactive.currentTime = 0;
    if (inactive.play) inactive.play();

    const target = isMuted ? 0 : baseVol;
    fadeEl(active, active.volume, 0, CROSS_MS);
    fadeEl(inactive, 0, target, CROSS_MS);

    const prev = active;
    active = inactive;
    inactive = prev;
    active.onended = onSongEnd;
    inactive.onended = null;

    setTimeout(() => {
      inactive.pause();
      inactive.src = '';
    }, CROSS_MS + 100);
    notifyTrack(src);
  }

  function onSongEnd() {
    crossfadeTo(songs[nextIndex()]);
  }

  function start() {
    buildPlaylist();
    const src = songs[playlist[playPos]];
    active.src = src;
    active.volume = 0;
    active.onended = onSongEnd;
    if (active.play) active.play();
    fadeEl(active, 0, VOL.gallery, FADE_MS);
    baseVol = VOL.gallery;
    notifyTrack(src);
  }

  function toggleMute() {
    isMuted = !isMuted;
    if (volFadeId) clearInterval(volFadeId);
    volFadeId = fadeEl(active, active.volume, isMuted ? 0 : baseVol, FADE_MS);
    return isMuted;
  }

  return {
    start,
    toggleMute,
    gallery: () => setVol(VOL.gallery),
    image: () => setVol(VOL.image),
    video: () => setVol(VOL.video),
    onTrack: (cb) => {
      _onTrack = cb;
    },
    // Expose internals for testing
    _getState: () => ({
      isMuted,
      baseVol,
      playlist,
      playPos,
      active,
      inactive,
    }),
    _buildPlaylist: buildPlaylist,
    _nextIndex: nextIndex,
  };
}

module.exports = { createAudioManager };
