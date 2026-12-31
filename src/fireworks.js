// Background layer: twinkling stars, soft bokeh and fireworks.
(function (root) {
  'use strict';

  function rand(min, max) { return min + Math.random() * (max - min); }

  function createFireworks(palette) {
    var stars = [];
    var bokeh = [];
    var rockets = [];
    var sparks = [];
    var clock = 0;

    // Positions are fractions of the screen so they survive a resize.
    function reset() {
      rockets = [];
      sparks = [];
      stars = Array.from({ length: 50 }, function () {
        return { x: Math.random(), y: Math.random(), phase: rand(0, Math.PI * 2) };
      });
      bokeh = Array.from({ length: 6 }, function () {
        return { x: Math.random(), y: Math.random(), r: rand(12, 40) };
      });
    }

    function launch(shot, width, height) {
      var x = shot.random ? width * rand(0.1, 0.9)
        : width / 2 + shot.offset * Math.min(1, width / 900);
      var targetY = height * (shot.random ? rand(0.1, 0.5) : 0.3);
      rockets.push({
        x: x, y: height, fromY: height, toY: targetY, age: 0, time: rand(1, 1.5),
        color: shot.color || palette[Math.floor(Math.random() * palette.length)],
        ring: shot.random ? Math.random() < 0.2 : shot.ring
      });
    }

    function burst(x, y, color, count, speed, ring, split) {
      for (var i = 0; i < count; i++) {
        var angle = (i / count) * Math.PI * 2;
        var v = ring ? speed : speed * rand(0.35, 1);
        sparks.push({
          x: x, y: y, vx: Math.cos(angle) * v, vy: Math.sin(angle) * v, age: 0,
          life: split || ring ? rand(0.8, 1.4) : rand(0.3, 0.6),
          color: color, split: split && i % 3 === 0
        });
      }
    }

    function update(dt, shots, width, height) {
      clock += dt;
      shots.forEach(function (shot) { launch(shot, width, height); });
      var scale = Math.max(0.6, Math.min(1.3, Math.min(width, height) / 390));
      rockets = rockets.filter(function (r) {
        r.age += dt;
        var p = Math.min(1, r.age / r.time);
        r.y = r.fromY + (r.toY - r.fromY) * (1 - (1 - p) * (1 - p));
        if (p < 1) return true;
        burst(r.x, r.y, r.color, 30, 110 * scale, r.ring, !r.ring);
        return false;
      });
      var dying = [];
      var drag = Math.pow(0.3, dt);
      sparks = sparks.filter(function (s) {
        s.age += dt;
        s.vx *= drag;
        s.vy = s.vy * drag + 25 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        if (s.age < s.life) return true;
        if (s.split) dying.push(s);
        return false;
      });
      dying.forEach(function (s) { burst(s.x, s.y, s.color, 7, 35 * scale, false, false); });
    }

    function dot(ctx, x, y, r) {
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }

    function line(ctx, x1, y1, x2, y2) {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }

    function draw(ctx, width, height) {
      bokeh.forEach(function (b) {
        var x = b.x * width;
        var y = b.y * height;
        var soft = ctx.createRadialGradient(x, y, 0, x, y, b.r);
        soft.addColorStop(0, 'rgba(200,200,200,0.07)');
        soft.addColorStop(1, 'rgba(200,200,200,0)');
        ctx.fillStyle = soft;
        dot(ctx, x, y, b.r);
      });
      ctx.fillStyle = '#fff';
      stars.forEach(function (s) {
        ctx.globalAlpha = 0.4 + 0.4 * Math.sin(clock * Math.PI * 2 / 3 + s.phase);
        dot(ctx, s.x * width, s.y * height, 1);
      });
      ctx.lineWidth = 1;
      rockets.forEach(function (r) {
        ctx.fillStyle = ctx.strokeStyle = r.color;
        ctx.globalAlpha = 0.25;
        line(ctx, r.x, r.y, r.x, Math.min(r.fromY, r.y + 70));
        ctx.globalAlpha = 1;
        dot(ctx, r.x, r.y, 1.8);
      });
      sparks.forEach(function (s) {
        var fade = 1 - s.age / s.life;
        ctx.fillStyle = ctx.strokeStyle = s.color;
        ctx.globalAlpha = fade * 0.65;
        var tail = Math.min(s.age, 0.3); // never reaches back past the burst center
        line(ctx, s.x, s.y, s.x - s.vx * tail, s.y - s.vy * tail);
        ctx.globalAlpha = fade * rand(0.5, 1); // twinkle
        dot(ctx, s.x, s.y, 1.6);
      });
      ctx.globalAlpha = 1;
    }

    reset();
    return { reset: reset, update: update, draw: draw };
  }

  root.createFireworks = createFireworks;
})(this);
