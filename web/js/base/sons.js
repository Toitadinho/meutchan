/* ===== Sons do Meu Tchan: efeitos sintetizados na hora (sem arquivos) ===== */
(function () {
  let ctx = null, master = null;
  const on = () => { try { return localStorage.getItem('mt_snd') !== '0'; } catch (e) { return true; } };
  function ac() { if (!ctx) { const C = window.AudioContext || window.webkitAudioContext; if (!C) return null; ctx = new C(); master = ctx.createGain(); master.gain.value = .55; master.connect(ctx.destination); } if (ctx.state === 'suspended') ctx.resume(); return ctx; }
  ['pointerdown', 'touchstart', 'keydown'].forEach(ev => window.addEventListener(ev, () => { if (on()) ac(); }, { passive: true, capture: true }));
  /* nota: tipo, freq inicial, freq final, duração, volume, atraso */
  function tone(type, f0, f1, dur, vol, delay) { const c = ac(); if (!c) return; const t = c.currentTime + (delay || 0), o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || .3, t + Math.min(.02, dur / 4)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .02); }
  function noise(dur, vol, delay, hp, lp) { const c = ac(); if (!c) return; const t = c.currentTime + (delay || 0), n = Math.floor(c.sampleRate * dur), b = c.createBuffer(1, n, c.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = Math.random() * 2 - 1; const s = c.createBufferSource(); s.buffer = b; const g = c.createGain(); g.gain.setValueAtTime(vol || .2, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = s; if (hp) { const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = hp; node.connect(f); node = f; } if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; node.connect(f); node = f; }
    node.connect(g); g.connect(master); s.start(t); s.stop(t + dur + .02); }
  const arp = (notes, step, type, vol, dur) => notes.forEach((f, i) => tone(type || 'triangle', f, f, dur || step * 1.6, vol || .22, i * step));
  const N = { C5: 523, D5: 587, E5: 659, F5: 698, G5: 784, A5: 880, B5: 988, C6: 1047, E6: 1319, G6: 1568, C4: 262, E4: 330, G4: 392, A4: 440 };
  const S = {
    tap: () => tone('sine', 900, 700, .05, .12),
    coin: () => { tone('square', 988, 988, .07, .12); tone('square', 1319, 1319, .22, .12, .07); },
    buy: () => { tone('square', 784, 784, .06, .1); tone('square', 1047, 1047, .06, .1, .06); tone('square', 1319, 1319, .18, .1, .12); },
    eat: () => { for (let i = 0; i < 3; i++) { noise(.06, .25, i * .22, 400, 2500); tone('square', 180, 120, .06, .08, i * .22); } },
    drink: () => { for (let i = 0; i < 3; i++) tone('sine', 300 + i * 60, 500 + i * 60, .12, .18, i * .2); },
    bath: () => { noise(1.2, .12, 0, 1500, 6000); for (let i = 0; i < 6; i++) tone('sine', 600 + Math.random() * 700, 1200 + Math.random() * 600, .08, .12, .3 + i * .13); },
    zap: () => { tone('sawtooth', 1200, 300, .18, .12, .25); tone('square', 220, 160, .15, .12, .45); },
    pill: () => { tone('sine', 500, 900, .12, .2, .2); tone('sine', 900, 400, .1, .15, .45); },
    study: () => { tone('triangle', 440, 440, .1, .15); tone('triangle', 494, 494, .1, .15, .5); tone('triangle', 523, 1046, .35, .2, 1.5); },
    happy: () => arp([N.C5, N.E5, N.G5, N.C6], .07, 'triangle', .2),
    sad: () => arp([N.G4, N.E4, N.C4], .22, 'sine', .22, .4),
    evolve: () => { arp([N.C5, N.E5, N.G5, N.C6, N.E6, N.G6], .09, 'square', .1); tone('triangle', N.C6, N.C6, .6, .18, .55); },
    hatch: () => { noise(.12, .3, 0, 800, 4000); noise(.12, .3, .25, 800, 4000); arp([N.G5, N.C6, N.E6], .08, 'triangle', .18); },
    hit: () => { noise(.05, .35, 0, 200, 3000); tone('square', 300, 120, .1, .15); },
    miss: () => tone('sine', 300, 180, .15, .15),
    pop: () => tone('sine', 400, 900, .08, .2),
    win: () => arp([N.C5, N.E5, N.G5, N.C6, N.G5, N.C6], .1, 'square', .1),
    lose: () => arp([N.E5, N.D5, N.C5], .18, 'triangle', .18, .3),
    tick: () => tone('square', 1700, 1700, .02, .06),
    spinWin: () => { arp([N.G5, N.C6, N.E6], .08, 'triangle', .2); tone('triangle', N.G6, N.G6, .5, .15, .25); },
    knob: () => { for (let i = 0; i < 5; i++) { noise(.03, .25, i * .09, 1200, 5000); tone('square', 120, 90, .03, .08, i * .09); } },
    drop: () => { tone('sine', 700, 200, .18, .2); tone('sine', 300, 150, .1, .15, .22); tone('sine', 260, 140, .08, .1, .36); },
    open: () => { noise(.15, .3, 0, 1500, 8000); tone('sine', 300, 1200, .2, .2); },
    rarC: () => arp([N.C5, N.G5], .08, 'triangle', .18),
    rarR: () => arp([N.C5, N.E5, N.G5], .08, 'triangle', .2),
    rarE: () => { arp([N.C5, N.E5, N.G5, N.C6], .08, 'triangle', .2); tone('sine', N.E6, N.E6, .6, .1, .35); },
    rarL: () => { arp([N.G4, N.C5, N.E5, N.G5, N.C6, N.E6, N.G6], .07, 'square', .1); tone('triangle', N.C6, N.C6, .9, .16, .5); tone('triangle', N.E6, N.E6, .9, .12, .5); },
    heart: (i) => tone('sine', 520 + Math.min(i || 0, 24) * 28, 900 + Math.min(i || 0, 24) * 28, .07, .16),
    send: () => tone('sine', 500, 1100, .09, .12),
    notif: () => { tone('sine', 880, 880, .1, .15); tone('sine', 1320, 1320, .18, .15, .1); }
  };
  window.SFX = { play(n, a) { if (!on() || !S[n]) return; try { S[n](a); } catch (e) {} }, on, set(v) { try { localStorage.setItem('mt_snd', v ? '1' : '0'); } catch (e) {} if (v) ac(); } };
})();
