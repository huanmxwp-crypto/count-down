// Wires the timeline to the canvas: rotate hint, scene changes and the animation loop.
(function () {
  'use strict';
  var config = window.COUNTDOWN_CONFIG;
  var T = window.Timeline;
  var scenes = T.buildTimeline(config);
  var canvas = document.getElementById('stage');
  var ctx = canvas.getContext('2d');
  var hint = document.getElementById('rotate-hint');
  var live = document.getElementById('live');
  var dots = window.createDots(config.colors);
  var fireworks = window.createFireworks(config.colors.fireworks);

  var width, height, portrait;
  var playing = false;
  var startedAt = 0;
  var lastFrame = 0;
  var lastElapsed = 0;
  var index = -1;
  var hintTimer = null;

  function resize() {
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    portrait = height > width;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function showScene(i, mode) {
    var scene = scenes[i];
    dots.show(T.fitText(scene, width, height, dots.measure), width, height, mode);
    live.textContent = scene.text;
  }

  function transition(from, to) {
    if (from < 0) return 'snap';
    if (scenes[to].type === 'count') return 'shuffle';
    if (to === scenes.length - 1) return 'final';
    return scenes[from].type === 'count' ? 'grow' : 'scatter';
  }

  function play() {
    clearTimeout(hintTimer);
    hint.hidden = true;
    playing = true;
    startedAt = performance.now();
    lastElapsed = 0;
    index = -1;
    dots.clear();
    fireworks.reset();
  }

  function restart() {
    clearTimeout(hintTimer);
    if (!T.needsRotateHint(width, height)) return play();
    playing = false;
    live.textContent = config.rotateText;
    hint.hidden = false;
    var wait = config.rotateHintSeconds;
    if (typeof wait === 'number' && wait >= 0) hintTimer = setTimeout(play, wait * 1000);
  }

  function onResize() {
    var wasPortrait = portrait;
    resize();
    // Turning a phone or tablet starts over; any other resize only re-lays out the text.
    var handheld = T.needsRotateHint(Math.min(width, height), Math.max(width, height));
    if (wasPortrait !== portrait && handheld) restart();
    else if (playing && index >= 0) showScene(index, 'snap');
  }

  function frame(now) {
    var dt = Math.min(0.05, Math.max(0, (now - lastFrame) / 1000));
    lastFrame = now;
    ctx.fillStyle = config.colors.background;
    ctx.fillRect(0, 0, width, height);
    if (playing && scenes.length) {
      var elapsed = Math.max(0, (now - startedAt) / 1000);
      var next = T.sceneIndexAt(scenes, elapsed);
      if (next !== index) {
        showScene(next, transition(index, next));
        // Extra loose dots drift away on the second to last scene.
        if (next === scenes.length - 2 && scenes[next].type === 'message') dots.sprinkle(120);
        index = next;
      }
      // After a hidden tab, skip the launches that were missed.
      var shots = T.shotsBetween(Math.max(lastElapsed, elapsed - 0.5), elapsed);
      lastElapsed = elapsed;
      fireworks.update(dt, shots, width, height);
      dots.update(dt);
      fireworks.draw(ctx, width, height);
      dots.draw(ctx);
    }
    requestAnimationFrame(frame);
  }

  document.body.style.background = config.colors.background;
  hint.style.color = config.colors.text;
  document.getElementById('rotate-text').textContent = config.rotateText;
  window.addEventListener('resize', onResize);
  // Browsers only allow full screen after a tap. iPhone Safari does not offer it at all.
  document.addEventListener('click', function () {
    var root = document.documentElement;
    if (root.requestFullscreen && !document.fullscreenElement) root.requestFullscreen().catch(function () {});
  });
  resize();
  restart();
  lastFrame = performance.now();
  requestAnimationFrame(frame);
})();
