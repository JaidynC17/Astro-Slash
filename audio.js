// Astro Slash — short synthesized foley and melodic cues.
window.sfx = (() => {
  let ctx, out, noise, volume = .8, chain = 0, lastGem = -10;
  const times = new Map();

  function unlock() {
    try {
      if (!ctx || ctx.state === 'closed') {
        const Context = window.AudioContext || window.webkitAudioContext;
        if (!Context) return;
        ctx = new Context({latencyHint:'interactive'});
        out = ctx.createGain();
        out.gain.value = volume*.8125;
        out.connect(ctx.destination);
        noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
        times.clear();
      }
      if (ctx.state !== 'running') ctx.resume().catch(() => {});
    } catch (_) { ctx = null; }
  }

  function setVolume(value) {
    volume = value;
    if (ctx && ctx.state !== 'closed') {
      out.gain.setTargetAtTime(volume*.8125, ctx.currentTime, .008);
    }
  }

  // A frequency contour can sweep an oscillator or the center of a noise band.
  function voice(shape, hz, length, level, delay = 0, rise = .005) {
    const t = ctx.currentTime + delay, end = t + length;
    const env = ctx.createGain();
    let source, pitch;
    if (shape === 'air') {
      source = ctx.createBufferSource();
      source.buffer = noise;
      const filter = ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = 1.15;
      pitch = filter.frequency;
      source.connect(filter).connect(env);
    } else {
      source = ctx.createOscillator();
      source.type = shape;
      pitch = source.frequency;
      source.connect(env);
    }
    env.connect(out);
    pitch.setValueAtTime(hz[0], t);
    for (let i = 1; i < hz.length; i++) {
      pitch.exponentialRampToValueAtTime(hz[i], t + length * i / (hz.length - 1));
    }
    env.gain.setValueAtTime(0, t);
    env.gain.linearRampToValueAtTime(level, t + rise);
    env.gain.exponentialRampToValueAtTime(.0001, end);
    source.start(t);
    source.stop(end + .01);
  }

  function chime(f, delay = 0, duration = .35, level = .14) {
    voice('sine', [f * .985, f, f], duration, level, delay);
    voice('sine', [f * 2.005], duration * .45, level * .24, delay);
  }

  function play(name) {
    if (!volume || !ctx || ctx.state === 'closed') return;
    const t = ctx.currentTime;
    if (t - (times.get(name) ?? -10) < (name === 'land' ? .12 : .035)) return;
    times.set(name, t);
    const bend = .86 + Math.random() * .28;
    switch (name) {
      case 'boss':
        voice('triangle',[145,69,110],.85,.33);
        [222,333,444].forEach((hz,i)=>chime(hz,.13*i,.55,.14));
        break;
      case 'arrival':
        voice('sine',[530,290,175],.46,.19);
        break;
      case 'tell':
        voice('triangle',[192,344,697],.59,.12,0,.38);
        voice('air',[520,2400],.59,.15,0,.38);
        break;
      case 'launch':
        voice('air',[380,1720,720],.38,.38);
        voice('triangle',[114,376],.28,.18);
        break;
      case 'slam':
        voice('sine',[180,59,39],.63,.53);
        voice('air',[1710,360,105],.62,.48);
        voice('air',[480,2930,640],.48,.3,.03,.19);
        break;
      case 'impact':
        voice('air',[1800,590,87],.51,.53);
        voice('sine',[145,75,36],.53,.49);
        break;
      case 'claw':
        voice('air',[1300,2950,464],.24,.48);
        voice('triangle',[290,81],.32,.34);
        break;
      case 'laser':
        voice('triangle', [1050, 410, 205], .098, .103);
        voice('sine', [1420, 510], .066, .046);
        break;
      case 'bolt':
        voice('triangle', [660, 220, 106], .26, .15);
        voice('air', [2300, 410], .17, .18);
        break;
      case 'wind':
        voice('sine', [312, 525, 690], .37, .062, 0, .19);
        break;
      case 'hop':
        voice('sine', [175, 607, 448, 970], .21, .133);
        break;
      case 'stomp':
        voice('triangle', [171, 63], .162, .29);
        voice('air', [510, 245], .14, .26);
        voice('air', [760, 2450, 530], .55, .26,.04,.13);
        break;
      case 'spawn':
        chime(854,0,.24,.069);chime(1250,.068,.21,.046);
        break;
      case 'pickup':
        [480,640,960,1280].forEach((f,i)=>chime(f,i*.045,.36,.132));
        break;
      case 'jump':
        voice('sine', [245, 420, 590, 555], .24, .19);
        voice('triangle', [180, 365, 540], .14, .065, .012);
        break;
      case 'land':
        voice('sine', [146, 62], .14, .145);
        voice('air', [790, 240], .105, .15);
        break;
      case 'slash':
        voice('air', [740, 2600 * bend, 1020, 430], .205, .39, 0, .045);
        voice('triangle', [620 * bend, 210, 98], .135, .095, .025, .016);
        voice('sine', [1490 * bend, 1290 * bend], .18, .032, .052);
        break;
      case 'hit':
        voice('air', [1700, 410], .105, .38);
        voice('triangle', [235, 58], .18, .26);
        voice('sine', [555 * bend, 310, 605 * bend], .125, .11, .028);
        break;
      case 'pop':
        voice('sine', [182, 560 * bend, 276, 765 * bend, 338], .25, .22, 0, .018);
        voice('triangle', [310 * bend, 830 * bend, 280], .15, .095, .068);
        voice('air', [1300, 470], .12, .21, .11);
        break;
      case 'hurt':
        voice('triangle', [302, 116, 196, 72], .315, .24);
        voice('air', [950, 280], .185, .25);
        break;
      case 'fall':
        voice('sine', [536, 597, 330, 183, 86], .55, .18, 0, .05);
        voice('triangle', [402, 443, 247, 132, 61], .5, .105, 0, .05);
        break;
      case 'gem':
        chain = t - lastGem < 1 ? (chain + 1) % 6 : 0;
        lastGem = t;
        chime([523, 587, 659, 784, 880, 1047][chain]);
        break;
      case 'gate':
        [330, 494, 659, 988].forEach((f, i) => chime(f, .087 * i, .56));
        voice('air', [340, 1260], .52, .16, 0, .17);
        break;
      case 'win':
        [392, 523, 659, 784, 659, 1047].forEach((f, i) => chime(f, .117 * i, i === 5 ? .91 : .4));
        [262, 330, 392, 523].forEach(f => voice('triangle', [f], .89, .065, .585, .035));
        break;
      case 'lose':
        [392, 330, 294, 196].forEach((f, i) => voice('triangle', [f, f * .97], .5, .16, .16 * i, .014));
        break;
      case 'click':
        voice('sine', [450, 680], .089, .11);
        break;
      case 'warp':
        voice('air', [320, 1650, 390], .6, .26, 0, .19);
        voice('sine', [190, 250, 575, 1170], .6, .14, 0, .18);
        voice('triangle', [132, 175, 402, 816], .62, .09, 0, .16);
        break;
      case 'dash':
        voice('air', [1900, 690, 260], .245, .38, 0, .025);
        voice('sine', [230, 87], .16, .13);
        break;
    }
  }
  return {unlock, setVolume, play};
})();
