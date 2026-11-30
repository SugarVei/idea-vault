export function createSoundscape() {
  let context, master, noise, streams;
  let enabled = false;
  let revision = 0;
  let muteTimer;
  let nextMix = 0, nextBird = 0, nextCricket = 0, nextThunder = 0;

  const between = (lo, hi) => lo + Math.random() * (hi - lo);
  const clip = (v) => Math.min(1, Math.max(0, v || 0));

  function noiseSource(loop) {
    const source = context.createBufferSource();
    source.buffer = noise;
    source.loop = loop;
    return source;
  }

  function filter(type, frequency, resonance = 0.6) {
    const node = context.createBiquadFilter();
    node.type = type;
    node.frequency.value = frequency;
    node.Q.value = resonance;
    return node;
  }

  function stream(type, frequency, resonance, pan, offset) {
    const source = noiseSource(true);
    const tone = filter(type, frequency, resonance);
    const volume = context.createGain();
    volume.gain.value = 0;
    source.connect(tone).connect(volume);
    if (context.createStereoPanner) {
      const space = context.createStereoPanner();
      space.pan.value = pan;
      volume.connect(space).connect(master);
    } else {
      volume.connect(master);
    }
    source.start(0, offset);
    return {tone, volume};
  }

  function initialize() {
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return false;
    context = new Audio();
    master = context.createGain();
    master.gain.value = 0;
    master.connect(context.destination);
    const samples = Math.floor(context.sampleRate * 4.7);
    noise = context.createBuffer(2, samples, context.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const channel = noise.getChannelData(ch);
      for (let i = 0; i < samples; i++) channel[i] = Math.random() * 2 - 1;
    }
    streams = {
      falls: stream('bandpass', 1150, .48, -.21, 0),
      water: stream('bandpass', 3250, .58, -.26, 1.61),
      air: stream('lowpass', 580, .65, .18, .83),
      rain: stream('highpass', 2700, .58, .07, 2.47)
    };
    return true;
  }

  function smooth(param, target, now, time) {
    if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(now);
    else param.cancelScheduledValues(now);
    param.setTargetAtTime(target, now, time);
  }

  async function toggle() {
    const turn = ++revision;
    clearTimeout(muteTimer);
    if (enabled) {
      enabled = false;
      smooth(master.gain, 0, context.currentTime, .036);
      muteTimer = setTimeout(() => {
        if (turn === revision && !enabled && context.state === 'running') context.suspend().catch(() => {});
      }, 240);
      return false;
    }
    try {
      if (!context && !initialize()) return false;
      enabled = true;
      await context.resume();
      if (turn !== revision) return enabled;
      const now = context.currentTime;
      smooth(master.gain, .33, now, .12);
      nextMix = now;
      nextBird = now + between(.8, 2.1);
      nextCricket = now + between(.4, 1.2);
    } catch {
      if (turn === revision) enabled = false;
    }
    return enabled;
  }

  function chirp(start, duration, pitch, peak, end, volume, pan, type = 'sine') {
    const source = context.createOscillator();
    source.type = type;
    source.frequency.setValueAtTime(pitch, start);
    source.frequency.exponentialRampToValueAtTime(peak, start + duration * .38);
    source.frequency.exponentialRampToValueAtTime(end, start + duration);
    const envelope = context.createGain();
    envelope.gain.setValueAtTime(.00001, start);
    envelope.gain.exponentialRampToValueAtTime(volume, start + duration * .20);
    envelope.gain.exponentialRampToValueAtTime(.00001, start + duration);
    source.connect(envelope);
    const spatial = context.createStereoPanner?.();
    if (spatial) {
      spatial.pan.value = pan;
      envelope.connect(spatial).connect(master);
    } else {
      envelope.connect(master);
    }
    source.onended = () => {
      source.disconnect();
      envelope.disconnect();
      spatial?.disconnect();
    };
    source.start(start);
    source.stop(start + duration + .025);
  }

  function birds(now) {
    const pitch = between(1780, 2690), pan = between(-.72, .72);
    const syllables = Math.random() < .44 ? 3 : 2;
    for (let i = 0; i < syllables; i++) {
      const start = now + .016 + i * .19;
      const duration = between(.085, .15), tune = pitch * (1 + i * .075);
      chirp(start, duration, tune, tune * between(1.24, 1.45), tune * 1.09, .042, pan);
      chirp(start, duration * .86, tune * 2.00, tune * 2.42, tune * 2.09, .005, pan);
    }
  }

  function crickets(now, level) {
    const pitch = between(3390, 3850);
    const pan = between(-.68, .63);
    for (let i = 0; i < 4; i++) {
      chirp(now + .01 + i * .083, .052, pitch, pitch * 1.056, pitch * 1.019, .022 * level, pan, 'triangle');
    }
  }

  function update(env, t) {
    if (!enabled || context.state !== 'running') return;
    const now = context.currentTime;
    if (now < nextMix) return;
    nextMix = now + .15;
    const daylight = clip(env.daylight ?? 1), wet = clip(env.rain), wind = clip(env.wind);
    const winter = env.season === 3, snow = clip(env.snow);
    const breeze = .5 + .5 * Math.sin(t * .52 + Math.sin(t * .19));
    const water = winter ? .65 : 1;
    smooth(streams.falls.volume.gain, water * (.18 + wet * .11), now, .55);
    smooth(streams.water.volume.gain, water * (.028 + wet * .045), now, .52);
    smooth(streams.air.volume.gain, .019 + wind * (.19 + .09 * breeze), now, .42);
    smooth(streams.air.tone.frequency, 380 + wind * (510 + 660 * breeze), now, .49);
    smooth(streams.rain.volume.gain, wet * (.15 - snow * .09), now, .43);
    if (now >= nextBird) {
      if (daylight > .50 && wet < .48 && wind < .80 && (!winter || Math.random() < .25)) birds(now);
      nextBird = now + between(3.2, 8.8);
    }
    if (now >= nextCricket) {
      if (!winter && daylight < .45 && wet < .70) crickets(now, (1 - daylight) * (1 - wet * .6));
      nextCricket = now + between(.72, 2.2);
    }
  }

  function thunder() {
    if (!enabled || context.state !== 'running') return;
    const now = context.currentTime;
    if (now < nextThunder) return;
    nextThunder = now + .48;
    const start = now + .075;
    const source = noiseSource(true), tone = filter('lowpass', 760, .70);
    tone.frequency.setValueAtTime(760, start);
    tone.frequency.exponentialRampToValueAtTime(145, start + 1.80);
    const envelope = context.createGain();
    envelope.gain.value = .00001;
    envelope.gain.setValueAtTime(.00001, start);
    envelope.gain.exponentialRampToValueAtTime(1.14, start + .035);
    envelope.gain.exponentialRampToValueAtTime(.43, start + .16);
    envelope.gain.exponentialRampToValueAtTime(.83, start + .29);
    envelope.gain.exponentialRampToValueAtTime(.0001, start + 2.64);
    source.connect(tone).connect(envelope).connect(master);
    source.onended = () => { source.disconnect(); tone.disconnect(); envelope.disconnect(); };
    source.start(start, between(0, 3));
    source.stop(start + 2.72);
    chirp(start + .025, 1.20, 68, 54, 38, .30, .04);
  }

  return {get enabled() {return enabled;}, toggle, update, thunder};
}
