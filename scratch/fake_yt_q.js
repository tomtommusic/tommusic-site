window.YT = { Player: function (id, o) {
  const el = document.getElementById(id), a = document.createElement('audio'); window.__fakeAudio = a; a.src = '/tonality/_test.wav'; a.preservesPitch = true; el.appendChild(a);
  const self = this; let rate = 1;
  Object.assign(this, {
    getCurrentTime: () => { const now = performance.now(); if (!self.__q || now - self.__qt > 250) { self.__q = a.currentTime; self.__qt = now; } return self.__q; }, getDuration: () => a.duration || 0, getPlayerState: () => a.paused ? 2 : 1,
    playVideo: () => a.play(), pauseVideo: () => a.pause(), seekTo: t => { a.currentTime = t; },
    getVideoData: () => ({ title: 'TOM - Chanson Test (Official Video)', author: 'TOM' }),
    setPlaybackRate: r => { rate = [0.5, 0.75, 1, 1.25, 1.5].reduce((x, y) => Math.abs(y - r) < Math.abs(x - r) ? y : x); a.playbackRate = rate; },
    getPlaybackRate: () => rate, getAvailablePlaybackRates: () => [0.25, 0.5, 0.75, 1, 1.25, 1.5, 2], loadVideoById: () => {}, destroy: () => a.remove()
  });
  a.addEventListener('loadedmetadata', () => o.events.onReady && o.events.onReady({ target: self }));
  a.addEventListener('play', () => o.events.onStateChange && o.events.onStateChange({ data: 1 }));
} };
setTimeout(() => window.onYouTubeIframeAPIReady(), 50);
