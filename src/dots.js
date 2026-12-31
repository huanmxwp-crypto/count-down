// Text drawn as a grid of glowing dots that morph from one text to the next.
(function (root) {
  'use strict';
  var FONT = 'px system-ui, Arial, sans-serif';
  var MAX_FREE = 387;

  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }

  function createDots(colors) {
    var offscreen = document.createElement('canvas');
    var off = offscreen.getContext('2d', { willReadFrequently: true });
    var sprite = document.createElement('canvas');
    var spriteSize = 0;
    var dots = [];
    var free = [];
    var targets = [];
    var ease = 0.05; // share of the remaining distance covered per 60 fps frame

    function measure(text, size) {
      off.font = 'bold ' + size + FONT;
      return off.measureText(text).width;
    }

    function makeSprite(diameter) {
      spriteSize = diameter * 2.4;
      sprite.width = sprite.height = 24;
      var ctx = sprite.getContext('2d');
      var glow = ctx.createRadialGradient(12, 12, 0, 12, 12, 12);
      glow.addColorStop(0, colors.glow);
      glow.addColorStop(1, 'transparent');
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, 24, 24);
      ctx.globalAlpha = 1;
      ctx.fillStyle = colors.text;
      ctx.beginPath();
      ctx.arc(12, 12, 5, 0, Math.PI * 2);
      ctx.fill();
    }

    // Grid points covered by the text; `edge` marks points on the outline.
    function sample(layout, width, height) {
      var gap = Math.max(2.5, Math.min(4, layout.size / 30));
      offscreen.width = Math.ceil(width);
      offscreen.height = Math.ceil(height);
      off.font = 'bold ' + layout.size + FONT;
      off.textAlign = 'center';
      off.textBaseline = 'middle';
      off.fillStyle = '#fff';
      var top = height / 2 - (layout.lines.length - 1) * layout.lineHeight / 2;
      layout.lines.forEach(function (line, i) {
        off.fillText(line, width / 2, top + i * layout.lineHeight);
      });
      var w = offscreen.width;
      var data = off.getImageData(0, 0, w, offscreen.height).data;
      function solid(x, y) {
        return data[(Math.floor(y) * w + Math.floor(x)) * 4 + 3] > 128;
      }
      var points = [];
      for (var y = gap; y < offscreen.height - gap; y += gap) {
        for (var x = gap; x < w - gap; x += gap) {
          if (!solid(x, y)) continue;
          var edge = !solid(x - gap, y) || !solid(x + gap, y) || !solid(x, y - gap) || !solid(x, y + gap);
          points.push({ x: x, y: y, edge: edge });
        }
      }
      makeSprite(gap * 0.6);
      return points;
    }

    function addFree(from, speed, life, attract) {
      if (free.length >= MAX_FREE) return;
      var angle = Math.random() * Math.PI * 2;
      var v = speed * (0.3 + Math.random() * 0.7);
      free.push({
        x: from.x, y: from.y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v,
        age: 0, life: life, attract: attract
      });
    }

    // mode: 'snap' | 'shuffle' | 'grow' | 'scatter' | 'final'
    function show(layout, width, height, mode) {
      var old = targets.length ? dots : [];
      var next = sample(layout, width, height);
      // Faster after a scatter so the text still forms in about 1 s (2 s for the last one).
      ease = mode === 'final' ? 0.035 : mode === 'grow' ? 0.05 : 0.065;
      var spread = mode === 'shuffle' ? layout.size * 0.12 : Math.min(width, height) * 0.2;
      dots = next.map(function (p) {
        var dot = { x: p.x, y: p.y, tx: p.x, ty: p.y, wx: 0, wy: 0, hold: 0 };
        if (mode === 'snap' || !next.length) return dot;
        if (mode === 'grow' || !old.length) {
          dot.x = width / 2 + (p.x - width / 2) * 0.12;
          dot.y = height / 2 + (p.y - height / 2) * 0.12;
        } else {
          var source = pick(old);
          dot.x = source.x;
          dot.y = source.y;
          // Break into a cloud first, then gather into the new text.
          dot.wx = source.x + (Math.random() - 0.5) * spread * 2;
          dot.wy = source.y + (Math.random() - 0.5) * spread;
          dot.hold = mode === 'shuffle' ? 0.1 : 0.2;
        }
        return dot;
      });
      if (mode !== 'snap' && old.length && next.length) {
        var edges = targets.filter(function (p) { return p.edge; });
        var from = mode === 'grow' && edges.length ? edges : old;
        var count = mode === 'shuffle' ? 40 : mode === 'grow' ? 300 : 180;
        for (var i = 0; i < count; i++) {
          addFree(pick(from), 2.5, 1 + Math.random() * 1.5, i % 2 ? pick(next) : null);
        }
      }
      if (mode === 'snap') free = [];
      targets = next;
    }

    function update(dt) {
      var frames = dt * 60;
      var step = 1 - Math.pow(1 - ease, frames);
      var scatter = 1 - Math.pow(0.88, frames);
      dots.forEach(function (d) {
        if (d.hold > 0) {
          d.hold -= dt;
          d.x += (d.wx - d.x) * scatter;
          d.y += (d.wy - d.y) * scatter;
        } else {
          d.x += (d.tx - d.x) * step;
          d.y += (d.ty - d.y) * step;
        }
      });
      free = free.filter(function (p) {
        p.age += dt;
        p.x += p.vx * frames;
        p.y += p.vy * frames;
        if (p.attract && p.age > 0.5) {
          p.vx *= Math.pow(0.9, frames);
          p.vy *= Math.pow(0.9, frames);
          p.x += (p.attract.x - p.x) * step;
          p.y += (p.attract.y - p.y) * step;
        }
        return p.age < p.life;
      });
    }

    function draw(ctx) {
      var half = spriteSize / 2;
      dots.forEach(function (d) {
        ctx.drawImage(sprite, d.x - half, d.y - half, spriteSize, spriteSize);
      });
      free.forEach(function (p) {
        ctx.globalAlpha = Math.max(0, 1 - p.age / p.life);
        ctx.drawImage(sprite, p.x - half, p.y - half, spriteSize, spriteSize);
      });
      ctx.globalAlpha = 1;
    }

    // Loose dots drifting far away from the current text.
    function sprinkle(count) {
      if (!targets.length) return;
      for (var i = 0; i < count; i++) addFree(pick(targets), 2.5, 2 + Math.random() * 1.5, null);
    }

    function clear() { dots = []; free = []; targets = []; }

    return { measure: measure, show: show, update: update, draw: draw, sprinkle: sprinkle, clear: clear };
  }

  root.createDots = createDots;
})(this);
