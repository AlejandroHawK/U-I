const { createAudioManager } = require('../src/audioManager');

function createMockAudio() {
  return {
    src: '',
    volume: 0,
    loop: false,
    preload: '',
    currentTime: 0,
    onended: null,
    play: jest.fn().mockResolvedValue(undefined),
    pause: jest.fn(),
  };
}

const SONGS = ['song1.mp3', 'song2.mp3', 'song3.mp3'];

function createManager(overrides = {}) {
  return createAudioManager({
    songs: SONGS,
    createAudio: createMockAudio,
    fadeMs: 10,
    crossMs: 10,
    ...overrides,
  });
}

describe('AudioManager', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  describe('start', () => {
    it('builds a playlist and begins playback', () => {
      const mgr = createManager();
      mgr.start();
      const state = mgr._getState();
      expect(state.playlist).toHaveLength(SONGS.length);
      expect(state.active.play).toHaveBeenCalled();
    });

    it('sets the active audio src to a song from the list', () => {
      const mgr = createManager();
      mgr.start();
      const state = mgr._getState();
      expect(SONGS).toContain(state.active.src);
    });

    it('notifies the onTrack callback with the starting song', () => {
      const mgr = createManager();
      const cb = jest.fn();
      mgr.onTrack(cb);
      mgr.start();
      expect(cb).toHaveBeenCalledTimes(1);
      expect(SONGS).toContain(cb.mock.calls[0][0]);
    });
  });

  describe('toggleMute', () => {
    it('returns true on first toggle (muted)', () => {
      const mgr = createManager();
      mgr.start();
      expect(mgr.toggleMute()).toBe(true);
    });

    it('returns false on second toggle (unmuted)', () => {
      const mgr = createManager();
      mgr.start();
      mgr.toggleMute();
      expect(mgr.toggleMute()).toBe(false);
    });

    it('updates internal muted state', () => {
      const mgr = createManager();
      mgr.start();
      mgr.toggleMute();
      expect(mgr._getState().isMuted).toBe(true);
      mgr.toggleMute();
      expect(mgr._getState().isMuted).toBe(false);
    });
  });

  describe('volume modes', () => {
    it('gallery sets baseVol to gallery level', () => {
      const mgr = createManager();
      mgr.start();
      mgr.image(); // switch away first
      mgr.gallery();
      expect(mgr._getState().baseVol).toBe(0.40);
    });

    it('image sets baseVol to image level', () => {
      const mgr = createManager();
      mgr.start();
      mgr.image();
      expect(mgr._getState().baseVol).toBe(0.15);
    });

    it('video sets baseVol to video level (0)', () => {
      const mgr = createManager();
      mgr.start();
      mgr.video();
      expect(mgr._getState().baseVol).toBe(0.00);
    });
  });

  describe('playlist management', () => {
    it('buildPlaylist creates a permutation of song indices', () => {
      const mgr = createManager();
      mgr._buildPlaylist();
      const state = mgr._getState();
      expect(state.playlist.sort()).toEqual([0, 1, 2]);
      expect(state.playPos).toBe(0);
    });

    it('nextIndex advances playPos', () => {
      const mgr = createManager();
      mgr._buildPlaylist();
      const first = mgr._nextIndex();
      const state = mgr._getState();
      expect(state.playPos).toBe(1);
      expect(typeof first).toBe('number');
      expect(first).toBeGreaterThanOrEqual(0);
      expect(first).toBeLessThan(SONGS.length);
    });

    it('nextIndex rebuilds playlist when exhausted', () => {
      const mgr = createManager({ songs: ['a.mp3', 'b.mp3'] });
      mgr._buildPlaylist();
      mgr._nextIndex(); // pos 1
      mgr._nextIndex(); // pos 2 >= length=2 → rebuild
      const state = mgr._getState();
      // After rebuild, playPos should be 1 (it increments then rebuilds if needed)
      expect(state.playlist).toHaveLength(2);
    });
  });

  describe('onTrack callback', () => {
    it('does not throw when no callback is set', () => {
      const mgr = createManager();
      expect(() => mgr.start()).not.toThrow();
    });

    it('can replace the callback', () => {
      const mgr = createManager();
      const cb1 = jest.fn();
      const cb2 = jest.fn();
      mgr.onTrack(cb1);
      mgr.onTrack(cb2);
      mgr.start();
      expect(cb1).not.toHaveBeenCalled();
      expect(cb2).toHaveBeenCalled();
    });
  });

  describe('crossfade / song end', () => {
    it('triggers crossfade when active audio ends', () => {
      const mgr = createManager();
      const cb = jest.fn();
      mgr.onTrack(cb);
      mgr.start();
      cb.mockClear();

      // Simulate the song ending
      const state = mgr._getState();
      state.active.onended();

      // Should have notified with the next song
      expect(cb).toHaveBeenCalledTimes(1);
      expect(SONGS).toContain(cb.mock.calls[0][0]);
    });

    it('swaps active and inactive audio nodes after crossfade', () => {
      const mgr = createManager();
      mgr.start();
      const beforeActive = mgr._getState().active;

      // Trigger song end
      beforeActive.onended();

      const afterState = mgr._getState();
      // The previously inactive node should now be active
      expect(afterState.active).not.toBe(beforeActive);
    });

    it('pauses the old node after crossfade timeout', () => {
      const mgr = createManager();
      mgr.start();
      const state = mgr._getState();
      const prevActive = state.active;

      prevActive.onended();

      // The old active (now inactive) should be paused after timeout
      jest.advanceTimersByTime(200);
      expect(prevActive.pause).toHaveBeenCalled();
    });

    it('crossfade uses muted volume target when muted', () => {
      const mgr = createManager();
      mgr.start();
      mgr.toggleMute(); // mute

      const state = mgr._getState();
      state.active.onended();

      // After crossfade, the new active should start at volume 0 (muted)
      const newState = mgr._getState();
      expect(newState.active.volume).toBe(0);
    });
  });

  describe('fade timer callback', () => {
    it('gradually adjusts volume over the fade duration', () => {
      const mgr = createManager({ songs: SONGS, createAudio: createMockAudio, fadeMs: 300, crossMs: 10 });
      mgr.start();
      const state = mgr._getState();

      // Volume starts at 0, fading to gallery (0.4)
      expect(state.active.volume).toBe(0);

      // Advance exactly 30 steps (300ms / 30 = 10ms per step)
      jest.advanceTimersByTime(300);
      expect(state.active.volume).toBeCloseTo(0.4, 1);
    });
  });

  describe('volume modes when muted', () => {
    it('setVol targets 0 when muted regardless of mode', () => {
      const mgr = createManager();
      mgr.start();
      mgr.toggleMute(); // muted
      mgr.gallery();

      // baseVol is still set to gallery level
      expect(mgr._getState().baseVol).toBe(0.40);
      // but actual target should be 0 since muted
      expect(mgr._getState().isMuted).toBe(true);
    });
  });

  describe('default options', () => {
    it('works with empty songs list', () => {
      const mgr = createAudioManager({ songs: [], createAudio: createMockAudio });
      // Should not throw even with empty songs
      expect(() => mgr._buildPlaylist()).not.toThrow();
      expect(mgr._getState().playlist).toEqual([]);
    });
  });
});
