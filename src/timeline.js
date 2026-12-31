// Pure logic: scene timeline, text layout and firework schedule. No DOM access.
(function (root) {
  'use strict';

  function toCount(value) {
    var n = Math.floor(Number(value));
    return Number.isFinite(n) && n > 0 ? Math.min(n, 999) : 0;
  }

  function positive(value, fallback) {
    var n = Number(value);
    return Number.isFinite(n) && n > 0 ? n : fallback;
  }

  // List of scenes in playing order. The last scene never ends.
  function buildTimeline(config) {
    var durations = config.durations || {};
    var scenes = [];
    var start = 0;
    function add(type, text, duration) {
      scenes.push({ type: type, text: text, start: start, duration: duration });
      start += duration;
    }
    for (var n = toCount(config.countFrom); n >= 1; n--) {
      add('count', String(n), n === 1
        ? positive(durations.lastNumber, 1.5)
        : positive(durations.number, 1.3));
    }
    (config.messages || []).map(String).forEach(function (text) {
      if (text.trim()) add('message', text.trim(), positive(durations.message, 3.8));
    });
    if (scenes.length) scenes[scenes.length - 1].duration = Infinity;
    return scenes;
  }

  // Index of the scene showing `elapsed` seconds after the countdown started.
  function sceneIndexAt(scenes, elapsed) {
    var index = 0;
    for (var i = 1; i < scenes.length; i++) {
      if (elapsed >= scenes[i].start) index = i;
    }
    return index;
  }

  // Line breaking: 4 words -> 2+2, 5 words -> 3+2, otherwise greedy wrap.
  function splitLines(text, maxWidth, measure) {
    var words = text.split(/\s+/).filter(Boolean);
    if (words.length === 4 || words.length === 5) {
      var cut = words.length === 4 ? 2 : 3;
      return [words.slice(0, cut).join(' '), words.slice(cut).join(' ')];
    }
    var lines = [];
    words.forEach(function (word) {
      var last = lines[lines.length - 1];
      if (last !== undefined && measure(last + ' ' + word) <= maxWidth) {
        lines[lines.length - 1] = last + ' ' + word;
      } else {
        lines.push(word);
      }
    });
    return lines;
  }

  // Largest font size (up to the scene's base size) that keeps the text inside 90% of the screen.
  // measure(text, size) returns the rendered width in px.
  function fitText(scene, width, height, measure) {
    var isCount = scene.type === 'count';
    // Messages are also capped by the width so portrait screens get several words per line.
    var size = isCount ? height * 0.46 : Math.min(height * 0.27, width * 0.17);
    var maxWidth = width * 0.9;
    for (;;) {
      var at = function (text) { return measure(text, size); };
      var lines = isCount ? [scene.text] : splitLines(scene.text, maxWidth, at);
      var lineHeight = size * 1.1;
      var fits = lines.every(function (line) { return at(line) <= maxWidth; }) &&
        lines.length * lineHeight <= height * 0.9 &&
        // Like the video: short messages take at most 2 lines on landscape screens.
        (height >= width || lines.length <= 2 || scene.text.split(/\s+/).length > 8);
      if (fits || size <= 8) return { size: size, lines: lines, lineHeight: lineHeight };
      size *= 0.95;
    }
  }

  function needsRotateHint(width, height) {
    return height > width && width <= 1024;
  }

  // Scripted launches: offsets are px from the horizontal center.
  var OPENING = [
    { at: 0.5, offsets: [0, -300, 300], color: '#FFC929' },
    { at: 2.5, offsets: [-300, 300], color: '#FF1A1A' },
    { at: 4.5, offsets: [0], color: '#FF1A1A' },
    { at: 6, offsets: [-200, 200, -400, 400], color: '#FFC929' },
    { at: 7.5, offsets: [-400, 400], color: '#FF1A1A', ring: true },
    { at: 11, offsets: [0, -100, 100, -300, 300], color: '#FF1A1A' }
  ];

  // Launches with `from < at <= to` (seconds since the countdown started).
  function shotsBetween(from, to) {
    var shots = [];
    function inRange(at) { return at > from && at <= to; }
    OPENING.forEach(function (volley) {
      if (!inRange(volley.at)) return;
      volley.offsets.forEach(function (offset) {
        shots.push({ at: volley.at, offset: offset, color: volley.color, ring: !!volley.ring });
      });
    });
    // Random volleys of 15: at 9 s, then every 2 s from 13 s.
    function volley(start) {
      for (var i = 0; i < 15; i++) {
        var at = start + i * 0.2;
        if (inRange(at)) shots.push({ at: at, random: true });
      }
    }
    volley(9);
    var first = 13 + 2 * Math.max(0, Math.floor((from - 16) / 2));
    for (var start = first; start <= to; start += 2) volley(start);
    return shots;
  }

  var api = {
    buildTimeline: buildTimeline,
    sceneIndexAt: sceneIndexAt,
    splitLines: splitLines,
    fitText: fitText,
    needsRotateHint: needsRotateHint,
    shotsBetween: shotsBetween
  };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Timeline = api;
})(this);
