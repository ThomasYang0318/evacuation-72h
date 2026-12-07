'use strict';
const CHIP_SCORES = {
  home: chipScore(84, 'soft', [
    ['o4 r8 a8 b4 f#4 e8 r8', 'o4 d2 r2',                 'o3 d2 a4 r4'],
    ['o4 f#4 e8 d8 r4 a4',    'o4 r4 d4 c#4 r4',           'o2 b2 o3 f#2'],
    ['o4 r8 g8 a4 d4 b8 a8',  'o4 b2 r4 g4',               'o2 g2 o3 d4 r4'],
    ['o4 e2 r4 c#4',          'o4 a4 r4 e2',               'o2 a2 e4 a4'],
    ['o4 r8 a8 b4 o5 d4 o4 a4','o4 f#2 r2',                'o3 f#2 a4 r4'],
    ['o4 g4 e4 r4 d4',        'o4 b4 r4 g2',               'o2 g2 o3 d4 r4'],
    ['o4 f#4. e8 d4 c#4',     'o4 r4 g4 a4 g4',            'o3 e2 o2 a2'],
    ['o4 d2. r4',             'o4 a4 f#4 e4 r4',           'o3 d2 a4 r4']
  ]),
  prep: chipScore(124, 'pulse', [
    ['o4 r4 a8 b8 f#4 r4',      'o4 r8 c#8 r4 r8 c#8 e8 r8',  'o3 f#8 r8 f#8 a8 c#4 f#4', 'o5 r4 n8 r8 r4 n8 r8'],
    ['o4 r8 f#8 e4 c#4 r4',     'o3 r8 a8 o4 c#8 r8 e4 r4',   'o3 d4 r8 d8 a4 d4',    'o5 r4 n8 r4 r8 n8 r8'],
    ['o4 r4 a8 b8 d4 e4',       'o4 r8 d8 r4 r8 d8 f#8 r8',   'o2 b4 r8 b8 o3 f#4 d4','o5 r4 n8 r8 r4 n8 r8'],
    ['o4 f#8 e8 c#4 r2',        'o4 r8 e8 r4 c#8 e8 g#8 r8',  'o3 c#4 r8 c#8 g#4 e4', 'o5 r4 n8 r8 r8 n8 r8 n8'],
    ['o4 a8 r8 b4 c#8 e8 r4',   'o4 c#4 r8 e8 r4 c#4',       'o3 f#4 r8 f#8 c#4 f#4','o5 r4 n8 r8 r4 n8 r8'],
    ['o4 d4 c#8 a8 r4 e4',      'o3 a8 o4 d8 r4 f#8 r8 e8 r8','o3 d4 r8 d8 a4 f#4',   'o5 r4 n8 r8 r4 n8 r8'],
    ['o4 b4 r8 a8 f#4 d4',      'o4 r8 d8 r8 f#8 r4 d4',     'o2 b4 r8 b8 o3 f#4 e4','o5 r4 n8 r8 r4 n8 r8'],
    ['o4 c#4 e8 r8 r2',         'o3 g#8 o4 c#8 e4 r2',       'o3 c#4 r4 c#4 r4',     'o5 r4 n8 r8 r2']
  ]),
  escape: chipScore(94, 'pulse', [
    ['o4 r8 a8 b4 f4 e4',       'o4 d2 r2',               'o3 d4. a8 r4 d4', 'o4 r4 r8 n8 r2'],
    ['o4 d4 r4 r8 a8 g4',       'o4 r4 c4 d4 r4',         'o2 f2 o3 c4 r4'],
    ['o4 e8 g8 a2 r4',          'o4 c2 r4 g4',            'o3 c4. g8 r4 c4', 'o4 r4 r8 n8 r2'],
    ['o4 r4 g4 d4 r4',          'o3 b4 r4 o4 d4 f4',      'o2 g2 o3 d4 r4'],
    ['o4 r8 a8 b4 o5 d4 o4 a4', 'o4 f2 r2',               'o3 d4. a8 r4 d4', 'o4 r4 r8 n8 r2'],
    ['o4 g4 f8 e8 r4 c4',       'o4 e4 r4 c2',            'o3 c2 g4 r4'],
    ['o4 d4 f4 a4 g4',          'o4 r4 d4 c4 r4',         'o2 a4. o3 e8 r4 c4','o4 r4 r8 n8 r2'],
    ['o4 e4 c#4 r2',            'o4 a2 r2',               'o2 a2 e4 r4']
  ]),
  shelter: chipScore(70, 'soft', [
    ['o4 r4 a8 b8 g2',        'o4 d2 r2',            'o2 g2 o3 d2'],
    ['o4 e4. d8 b4 r4',       'o4 b2 r2',            'o3 e2 o2 b4 r4'],
    ['o4 r4 g8 a8 e4 d4',     'o4 e2 r4 g4',         'o3 c2 g2'],
    ['o4 f#2 r2',             'o4 d4 r4 a2',          'o3 d2 a4 r4'],
    ['o4 r4 a8 b8 o5 d2',     'o4 g2 r2',            'o2 b2 o3 d2'],
    ['o4 b4 a8 g8 e2',        'o4 e2 r4 g4',         'o3 c2 g4 r4'],
    ['o4 d4 g8 a8 f#2',       'o4 r4 e4 d2',         'o2 a2 o3 d2'],
    ['o4 g2. r4',             'o4 b4 a4 g4 r4',      'o2 g2 o3 d4 r4']
  ]),
  ending: chipScore(76, 'soft', [
    ['o4 r8 a8 b4 o5 d2',     'o4 f#2 a4 r4',       'o3 d2 a4 r4'],
    ['o5 c#4 o4 a4 f#4 r4',   'o4 d2 r4 f#4',       'o2 b2 o3 f#2'],
    ['o4 g4 a8 b8 o5 e2',     'o4 b2 r4 g4',        'o2 g2 o3 d2'],
    ['o5 d4 c#8 o4 b8 a2',    'o4 e4 r4 g2',        'o2 a2 o3 e4 r4'],
    ['o4 a8 b8 o5 d4 f#4 e4', 'o4 a2 r2',           'o3 f#2 a4 r4'],
    ['o5 d4 o4 b4 a2',        'o4 g4 r4 d2',        'o2 g2 o3 d2'],
    ['o4 g4 e4 f#4 c#4',      'o4 r4 d4 e2',        'o3 e2 o2 a2'],
    ['o4 d2. r4',             'o4 a4 f#4 d4 r4',    'o3 d2. r4']
  ]),
  loss: chipScore(60, 'soft', [
    ['o4 r4 a4 f4 e4',  'o4 d2 r2',          'o3 d2. r4'],
    ['o4 d2. r4',       'o3 a2 r2',          'o2 b-2. r4'],
    ['o4 r4 f4 e4 c4',  'o3 a2 r2',          'o2 f2. r4'],
    ['o4 d2 r2',        'o3 a4 e4 r2',       'o2 a2. r4']
  ])
};

function chipScore(bpm, melodyWave, parts) {
  const waves = [melodyWave, melodyWave === 'pulse' ? 'soft' : 'pulse', 'triangle', 'noise'];
  const levels = [0.42, 0.16, 0.53, 0.17];
  const gates = [0.83, 0.72, 0.85, 0.13];
  const pitches = {c:0, d:2, e:4, f:5, g:7, a:9, b:11};
  const bars = parts.map(strings => {
    const beats = Array.from({length:8}, () => []);
    strings.forEach((part, channel) => {
      let octave = 4, beat = 0;
      for (const token of part.split(/\s+/)) {
        if (token.startsWith('o')) { octave = Number(token.slice(1)); continue; }
        const [, note, accidental, length, dot] = /^([a-grn])([#-]?)([1248])(\.?)$/.exec(token);
        const duration = (8 / Number(length)) * (dot ? 1.5 : 1);
        if (note !== 'r') {
          const pitch = 12 * (octave + 1) + (pitches[note] ?? 0)
            + (accidental === '#' ? 1 : accidental === '-' ? -1 : 0);
          beats[beat].push([waves[channel], pitch, duration * gates[channel], levels[channel]]);
        }
        beat += duration;
      }
      if (beat !== 8) throw new Error('Expected eight eighth notes: ' + part);
    });
    return beats;
  });
  return {bpm, bars};
}

function scoreBeat(name, step, voice) {
  const {bars} = CHIP_SCORES[name];
  const bar = bars[Math.floor(step / 8) % bars.length];
  for (const note of bar[step % 8]) voice(...note);
}

// One-shot cues: [wave, MIDI note, duration in seconds, level, optional delay, optional ending pitch].
const CHIP_CUES = {
  tapeLow:[['triangle',55,.23,.46]],tapeMid:[['triangle',62,.23,.46]],tapeHigh:[['triangle',70,.23,.46]],
  stationSignal:[['triangle',77,.07,.36],['soft',84,.074,.30,.048]],
  pickup:   [['soft',78,.055,.53], ['pulse',85,.115,.40,.072]],
  drop:     [['soft',70,.10,.41,0,63], ['noise',64,.027,.23,.098], ['triangle',55,.10,.48,.10]],
  bag:      [['noise',75,.028,.25], ['triangle',65,.075,.42,.030], ['soft',70,.050,.29,.096]],
  decision: [['triangle',62,.095,.50], ['soft',69,.15,.38,.085]],
  step:     [['soft',74,.062,.30], ['triangle',81,.060,.36,.07]],
  notify:   [['soft',73,.085,.45], ['soft',80,.14,.43,.15]],
  quakeNotice:[['triangle',50,.12,.48],['soft',60,.09,.34,.13],['triangle',48,.13,.45,.27],['soft',65,.12,.32,.41]],
  count:    [['noise',81,.012,.24], ['pulse',76,.058,.45]],
  powerCut: [['noise',86,.045,.42], ['pulse',61,.20,.40,.012,38], ['triangle',43,.15,.34,.14,35]],
  bulletin: [['soft',69,.082,.42], ['soft',76,.12,.39,.115], ['triangle',81,.20,.47,.25]],
  attention:[['triangle',62,.11,.52], ['pulse',71,.07,.37,.055], ['soft',66,.12,.42,.17]],
  arrival:  [['triangle',57,.23,.52], ['soft',66,.085,.43,.048], ['soft',69,.084,.43,.16], ['soft',74,.20,.46,.275]],
  ending:   [['triangle',62,.36,.48], ['soft',69,.105,.48,.06], ['soft',71,.11,.44,.21], ['pulse',78,.24,.36,.38]],
  loss:     [['triangle',50,.35,.43], ['soft',69,.14,.30,.035], ['soft',65,.18,.27,.20], ['triangle',62,.28,.36,.39]]
};
function cueNotes(name, voice) {
  for (const note of CHIP_CUES[name] || []) voice(...note);
}

// One audio clock for the score, UI effects and short character phrases.
const RADIO_LINES={"prepare": "請立即就近避難。", "evacuate": "防空警報。請停止收拾，聽從現場指示，就近避難。", "quake": "地震演練。趴下、掩護、穩住，保護頭頸。身旁有堅固桌子，就在桌下握住桌腳，等搖晃停止。", "shelter": "演練廣播。防空警報解除。請到集合點，跟工作人員前往體育館。", "courtyard": "演練廣播。中庭開始點名。請依工作人員指引，到中庭集合。", "delivery": "安置站廣播。補給車延後到站，需要飲水或餐食，請到服務台登記。", "signal": "安置站廣播。目前網路不穩，最新消息請看公告欄。需要聯絡家人，可以到服務台登記。"};
const gameAudio = (() => {
  const key = 'evac72-audio-v1';
  const prefs = {muted:false, music:55, effects:75, voice:70, vibration:true};
  const levels = {music:.33, effects:.43, voice:.42};
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    for (const name of ['muted','vibration']) if(typeof saved?.[name]==='boolean') prefs[name]=saved[name];
    for (const bus of Object.keys(levels)) {
      if (Number.isFinite(saved?.[bus])) prefs[bus] = Math.min(100, Math.max(0, saved[bus]));
    }
  } catch {} // Private browsing can disable persistent storage.

  let context, master, duck, noise;
  let receiverDistance=null, receiverNoise=null;
  const buses = {}, waves = {};
  const notes = {music:new Set(), effects:new Set(), voice:new Set()};
  let playing = false, track = '', timer = 0, step = 0, nextTime = 0;
  let lastPickup = -10, foregroundUntil = 0;

  function save() {
    try { localStorage.setItem(key, JSON.stringify(prefs)); } catch {}
  }

  function chipWave(duty, softness) {
    const real = new Float32Array(25), imag = new Float32Array(25);
    for (let h = 1; h < real.length; h++) {
      const angle = 2 * Math.PI * duty * h;
      const divisor = Math.PI * h * (1 + softness*h*h);
      real[h] = Math.sin(angle) / divisor;
      imag[h] = (1 - Math.cos(angle)) / divisor;
    }
    return context.createPeriodicWave(real, imag);
  }

  function gainTo(node, value, time = .014) {
    const now = context.currentTime;
    node.gain.cancelScheduledValues(now);
    node.gain.setTargetAtTime(value, now, time);
  }

  function applyLevels() {
    if (!context) return;
    gainTo(master, prefs.muted || document.hidden ? 0 : .88);
    for (const bus of Object.keys(buses)) {
      gainTo(buses[bus], levels[bus] * prefs[bus] / 100);
    }
  }

  function initialize() {
    if (context) return true;
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (!Audio) return false;
    try {
      context = new Audio();
      master = context.createGain();
      master.gain.value = 0;
      master.connect(context.destination);
      duck = context.createGain();
      duck.connect(master);
      for (const name of Object.keys(levels)) {
        const bus = context.createGain();
        bus.gain.value = levels[name] * prefs[name] / 100;
        const tone = context.createBiquadFilter();
        tone.type = 'lowpass';
        tone.frequency.value = name === 'music' ? 3450 : 4250;
        tone.Q.value = .65;
        bus.connect(tone);
        tone.connect(name === 'music' ? duck : master);
        buses[name] = bus;
      }
      waves.pulse = chipWave(.25, .001);
      waves.soft = chipWave(.5, .025);
      noise = context.createBuffer(1, Math.ceil(context.sampleRate * .5), context.sampleRate);
      const samples = noise.getChannelData(0);
      let seed = 0x581391;
      for (let i=0; i<samples.length; i++) {
        seed = (Math.imul(seed,1664525)+1013904223) >>> 0;
        samples[i] = seed / 2147483648 - 1;
      }
      context.onstatechange = () => {
        if (context.state === 'running') sync();
        else if (context.state === 'interrupted' || document.hidden) silence();
      };
      applyLevels();
      return true;
    } catch {
      if (context) context.close().catch(() => {});
      context = null;
      return false;
    }
  }

  function emit(bus, wave, midi, length, level, start, endMidi) {
    if (!(length > 0 && level > 0)) return;
    const frequency = pitch => 440 * Math.pow(2, (pitch-69) / 12);
    const end = start + length;
    const envelope = context.createGain();
    let source, filter;
    if (wave === 'noise') {
      source = context.createBufferSource();
      source.buffer = noise;
      source.loop = true;
      filter = context.createBiquadFilter();
      filter.type = 'bandpass';
      filter.Q.value = .85;
      filter.frequency.value = Math.max(180, Math.min(6000, frequency(midi)));
      source.connect(filter);
      filter.connect(envelope);
    } else {
      source = context.createOscillator();
      if (wave === 'triangle') source.type = 'triangle';
      else source.setPeriodicWave(waves[wave] || waves.soft);
      source.frequency.setValueAtTime(frequency(midi), start);
      if (Number.isFinite(endMidi)) source.frequency.exponentialRampToValueAtTime(frequency(endMidi), end);
      source.connect(envelope);
    }
    const peak = Math.max(.001, Math.min(1, level));
    const attack = Math.min(.008, length*.22), release = Math.min(.045, length*.42);
    envelope.gain.setValueAtTime(0,start);
    envelope.gain.linearRampToValueAtTime(peak,start+attack);
    envelope.gain.linearRampToValueAtTime(peak*.78,end-release);
    envelope.gain.exponentialRampToValueAtTime(.0001,end);
    envelope.connect(buses[bus]);
    const note = {source,envelope};
    notes[bus].add(note);
    source.onended = () => {
      source.disconnect();
      if (filter) filter.disconnect();
      envelope.disconnect();
      notes[bus].delete(note);
    };
    source.start(start);
    source.stop(end+.009);
    return note;
  }

  function stopNotes(bus) {
    if (!context) return;
    const now = context.currentTime;
    for (const {source,envelope} of notes[bus]) {
      envelope.gain.cancelScheduledValues(now);
      envelope.gain.setTargetAtTime(0, now, .003);
      try { source.stop(now+.014); } catch {}
    }
    notes[bus].clear();
  }

  const alertNotes = [];
  function cancelNoticeCue() {
    if (context) {
      const now = context.currentTime;
      for (const note of alertNotes) {
        if (!notes.effects.has(note)) continue;
        note.envelope.gain.cancelScheduledValues(now);
        note.envelope.gain.setTargetAtTime(0, now, .004);
        try { note.source.stop(now + .018); } catch {}
      }
    }
    alertNotes.length = 0;
  }

  function noticeCue(name) {
    cancelNoticeCue();
    cue(name, alertNotes);
  }

  // Two detuned rotor tones wind up together and coast down. A short, finite
  // cue can be acknowledged or silenced at any point through the effects bus.
  function airRaidSiren(start, collected) {
    // The game compresses one long and two short blasts into four seconds.
    const curve = [[0,230], [.8,495], [1.05,630], [1.27,630], [1.90,230],
                   [2.15,230], [2.44,565], [2.53,565], [2.90,230],
                   [3.21,230], [3.49,565], [3.60,565], [4.00,228]];
    const contour = [[.12,.32], [.80,.84], [1.05,1], [1.27,.96], [1.76,.27], [1.90,0],
                     [2.15,0], [2.23,.42], [2.44,.88], [2.53,.85], [2.80,.24], [2.90,0],
                     [3.21,0], [3.29,.42], [3.49,.88], [3.60,.85], [3.90,.24], [4.00,0]];
    for (const [wave, ratio, level] of [['soft', 1, .58], ['triangle', 1.21, .35]]) {
      const duration = curve[curve.length - 1][0];
      const note = emit('effects', wave, 60, duration, level, start);
      const pitch = note.source.frequency;
      pitch.cancelScheduledValues(start);
      pitch.setValueAtTime(curve[0][1] * ratio, start);
      for (const [offset, hz] of curve.slice(1)) {
        pitch.exponentialRampToValueAtTime(hz * ratio, start + offset);
      }
      const volume = note.envelope.gain;
      volume.cancelScheduledValues(start);
      volume.setValueAtTime(0, start);
      for (const [offset, strength] of contour) {
        volume.linearRampToValueAtTime(level * strength, start + offset);
      }
      if (collected) collected.push(note);
    }
  }

  function setVibration(enabled) {
    prefs.vibration = Boolean(enabled);
    if (!prefs.vibration) stopAlertVibration();
    save();
    reflectAudioControls();
  }

  function stopTalk() {
    stopNotes('voice');
    foregroundUntil = 0;
    if (duck) gainTo(duck, 1, .06);
  }

  function stopReceiverNoise() {
    if (!receiverNoise) return;
    const {source,gain}=receiverNoise;
    receiverNoise=null;
    gainTo(gain,0,.006);
    source.stop(context.currentTime+.04);
  }

  function syncReceiver() {
    if (receiverDistance===null || receiverDistance===0 || !audible('effects') || context.state!=='running') {
      stopReceiverNoise();
      return;
    }
    if (receiverNoise?.distance===receiverDistance) return;
    if (!receiverNoise) {
      const source=context.createBufferSource();
      const filter=context.createBiquadFilter();
      const gain=context.createGain();
      source.buffer=noise;
      source.loop=true;
      filter.type='bandpass';
      filter.Q.value=.68;
      gain.gain.value=0;
      source.connect(filter);
      filter.connect(gain);
      gain.connect(buses.effects);
      source.onended=()=>{source.disconnect();filter.disconnect();gain.disconnect()};
      source.start();
      receiverNoise={source,filter,gain,distance:null};
    }
    const detuning=Math.min(receiverDistance/9,1);
    receiverNoise.filter.frequency.setTargetAtTime(1050+1300*detuning,context.currentTime,.03);
    gainTo(receiverNoise.gain,.27+.48*detuning,.025);
    receiverNoise.distance=receiverDistance;
  }

  function tuneReceiver(distance) {
    receiverDistance=distance;
    syncReceiver();
  }

  function stopScore() {
    clearInterval(timer);
    timer = 0;
    track = '';
    stopNotes('music');
  }

  function silence() {
    stopReceiverNoise();
    cancelNoticeCue();
    stopScore();
    stopTalk();
    stopNotes('effects');
  }

  function wake() {
    if (!playing || document.hidden || prefs.muted || !initialize()) return;
    applyLevels();
    if (context.state !== 'running') context.resume().then(sync, () => {});
    else sync();
  }

  function start() {
    playing = true;
    wake();
  }

  function enterTitle() {
    receiverDistance=null;
    playing = false;
    silence();
  }

  function scene() {
    if (S.phase === 'end') return ['未能抵達明天','下一站：醫療照護'].includes(S.outcome) ? 'loss' : 'ending';
    if (S.phase === 'tutorial') return 'home';
    if (S.phase === 'prep') return 'prep';
    if (S.phase === 'evacuate' || mode === 'hall' || mode === 'stairs') return 'escape';
    if (mode === 'final') return 'ending';
    return 'shelter';
  }

  function schedule() {
    if (!track || context.state !== 'running' || document.hidden || prefs.muted) return;
    const now = context.currentTime;
    const beat = 30 / CHIP_SCORES[track].bpm;
    if (nextTime < now) nextTime = now+.012;
    while (nextTime <= now+.13) {
      const at = nextTime;
      scoreBeat(track, step, (wave,midi,duration,amplitude,offset=0,endMidi=null) =>
        emit('music',wave,midi,duration*beat,amplitude,at+offset*beat,endMidi));
      nextTime += beat;
      step = (step+1) % (CHIP_SCORES[track].bars.length*8);
    }
  }

  function sync() {
    syncReceiver();
    if (!S || !playing || !context || context.state !== 'running' || document.hidden || prefs.muted || !prefs.music) {
      if (track) stopScore();
      return;
    }
    if (modalType === 'prepNotice') {
      if (track) stopScore();
      return;
    }
    const desired = scene();
    if (desired === track) return;
    stopScore();
    track = desired;
    step = 0;
    nextTime = context.currentTime+.025;
    schedule();
    timer = setInterval(schedule,35);
  }

  function audible(bus) {
    return playing && context && !document.hidden && !prefs.muted && prefs[bus] > 0;
  }

  function cue(name, collected) {
    if (!audible('effects') || context.state === 'interrupted') return;
    const now = context.currentTime;
    if (name === 'airRaidSiren') {
      airRaidSiren(now + .008, collected);
      return;
    }
    if (name === 'pickup') lastPickup = now;
    if (name === 'step' && now-lastPickup < .15) return;
    cueNotes(name,(wave,midi,sec,amp,delay=0,endMidi=null) => {
      const note=emit('effects',wave,midi,sec,amp,now+.008+delay,endMidi);
      if(collected && note)collected.push(note);
    });
  }

  function talk(speaker, text, options={}) {
    if (!audible('voice') || context.state !== 'running' || !text) return;
    const now = context.currentTime;
    if (options.ambient && now < foregroundUntil) return;
    stopTalk();
    let end = now;
    speakChipLine(speaker,text,(wave,midi,sec,amp,delay=0,endMidi=null) => {
      const at = now+.012+delay;
      end = Math.max(end,at+sec);
      emit('voice',wave,midi,sec,amp*(options.ambient ? .69 : 1),at,endMidi);
    });
    if (end > now) {
      if (!options.ambient) foregroundUntil = end;
      gainTo(duck,options.ambient ? .72 : .48,.018);
      duck.gain.setTargetAtTime(1,end,.085);
    }
  }

  function setMuted(muted) {
    prefs.muted = muted;
    save();
    if (muted) { applyLevels(); silence(); }
    else wake();
    reflectAudioControls();
  }

  function setLevel(bus, value) {
    if (!(bus in levels)) return;
    prefs[bus] = Math.min(100, Math.max(0, Number(value)||0));
    save();
    if (!prefs[bus]) {
      if (bus === 'voice') stopTalk();
      else stopNotes(bus);
    }
    applyLevels();
    sync();
    reflectAudioControls();
  }

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      silence();
      if (context) {
        applyLevels();
        context.suspend().catch(() => {});
      }
    } else wake();
  });
  window.addEventListener('pagehide', () => {
    silence();
    if (context) context.suspend().catch(() => {});
  });
  window.addEventListener('pageshow', wake);
  function recover() {
    if (playing && context && context.state !== 'running' && !prefs.muted) wake();
  }
  document.addEventListener('pointerup',recover,{capture:true,passive:true});
  document.addEventListener('keydown',recover,true);
  return {prefs,start,enterTitle,sync,talk,stopTalk,cue,setLevel,setMuted,noticeCue,cancelNoticeCue,setVibration,tuneReceiver};
})();

const mixLabels = {music:'背景音樂', effects:'遊戲音效', voice:'角色電子音'};

function reflectAudioControls() {
  const values = gameAudio.prefs;
  $('sound').textContent = values.muted ? '聲音設定（靜音）' : '聲音設定';
  if (!$('mix-master')) return;
  $('mix-vibration').checked=values.vibration;
  $('mix-preview-siren').disabled=values.muted || values.effects === 0;
  $('mix-master').textContent = values.muted ? '全部靜音中・開啟聲音' : '聲音已開啟・全部靜音';
  $('mix-master').setAttribute('aria-pressed', String(values.muted));
  for (const name of Object.keys(mixLabels)) {
    $('mix-'+name).value = values[name];
    $('mix-level-'+name).textContent = values[name]+'%';
  }
  $('dialog').querySelectorAll('[data-try-voice]').forEach(button => {
    button.disabled = values.muted || values.voice === 0;
  });
}

function openAudioSettings() {
  const sliders = Object.entries(mixLabels).map(([name,label]) =>
    '<label class="mix-track" for="mix-'+name+'"><span>'+label+'</span>' +
    '<output id="mix-level-'+name+'" for="mix-'+name+'"></output>' +
    '<input id="mix-'+name+'" data-mix="'+name+'" type="range" min="0" max="100" step="1"></label>'
  ).join('');
  openDialog('<h2 id="dialogTitle">聲音設定</h2><div class="mix-panel"><button id="mix-master" aria-label="全部靜音" type="button"></button>'+
    sliders+'<div class="mix-notices"><label><input id="mix-vibration" type="checkbox">'+(typeof navigator.vibrate==='function'?'事件震動':'警報畫面震動')+'</label><button id="mix-preview-siren" type="button">試聽警報聲</button></div><div class="mix-preview"><span>試聽角色電子音</span><button data-try-voice="manager">周管理員</button><button data-try-voice="kid">小晴</button></div></div>'+
    '<div class="foot"><button class="primary" data-action="close">返回遊戲</button></div>','audio');
  reflectAudioControls();
  $('mix-vibration').onchange=e=>gameAudio.setVibration(e.target.checked);
  $('mix-preview-siren').onclick=()=>gameAudio.noticeCue('airRaidSiren');
  $('mix-master').onclick = () => gameAudio.setMuted(!gameAudio.prefs.muted);
  for (const input of $('dialog').querySelectorAll('[data-mix]')) {
    input.oninput = () => gameAudio.setLevel(input.dataset.mix, input.value);
    if (input.dataset.mix === 'effects') input.onchange = () => playCue('pickup');
  }
  for (const button of $('dialog').querySelectorAll('[data-try-voice]')) {
    button.onclick = () => gameAudio.talk(button.dataset.tryVoice, button.dataset.tryVoice === 'kid' ? '你看見我的熊了嗎？' : '大家都到了嗎？');
  }
}

const RADIO_EVENTS={
  prepare:{cue:'airRaidSiren',pulse:[180,105,200,120,240],ms:5700},
  evacuate:{cue:'airRaidSiren',pulse:[200,120,240],ms:6100},
  quake:{cue:'quakeNotice',pulse:[85,60,120,75,85],ms:10300},
  shelter:{cue:'bulletin',pulse:[65,75,55],ms:7900},
  courtyard:{cue:'bulletin',pulse:[65,75,55],ms:7400},
  delivery:{cue:'bulletin',pulse:[60],ms:8400},
  signal:{cue:'bulletin',pulse:[60],ms:10000}
};
let radioCaptionTimer=0, vibratingUntil=0;

function stopAlertVibration() {
  if(vibratingUntil>performance.now() && typeof navigator.vibrate==='function'){
    try {navigator.vibrate(0)} catch {}
  }
  vibratingUntil=0;
}
function alertVibration(pattern) {
  if (!gameAudio.prefs.vibration || document.hidden || typeof navigator.vibrate!=='function') return;
  try {
    if (navigator.vibrate(pattern)) vibratingUntil=performance.now()+pattern.reduce((sum,n)=>sum+n,0);
  } catch {}
}
function stopBroadcast() {
  clearTimeout(radioCaptionTimer);
  radioCaptionTimer=0;
  gameAudio.cancelNoticeCue();
  stopAlertVibration();
  $('fieldBulletin').hidden=true;
}
function radioCall(id) {
  const event=RADIO_EVENTS[id];
  if(!event || document.hidden)return;
  stopBroadcast();
  const inline=!$('overlay').hidden && $('dialog').querySelector('[data-broadcast-slot]');
  const card=inline || $('fieldBulletin');
  card.textContent=RADIO_LINES[id];
  card.hidden=false;
  if(!inline)radioCaptionTimer=setTimeout(()=>{card.hidden=true;radioCaptionTimer=0},event.ms);
  gameAudio.noticeCue(event.cue);
  alertVibration(event.pulse);
}
function announceInDialog(id) {
  if(!$('overlay').hidden && !$('dialog').querySelector('[data-broadcast-slot]')){
    const caption=document.createElement('p');
    caption.className='broadcast-quote';
    caption.setAttribute('data-broadcast-slot','');
    caption.setAttribute('role','status');
    const heading=$('dialog').querySelector('#dialogTitle') || $('dialog').firstElementChild;
    if(heading)heading.after(caption);
    else $('dialog').append(caption);
  }
  const slot=$('dialog').querySelector('[data-broadcast-slot]');
  if(slot?.dataset.announced===id)return;
  if(slot)slot.dataset.announced=id;
  radioCall(id);
}
function notifyQuake(){announceInDialog('quake')}
function notifyStationNotice(id){
  const notice=RADIO_EVENTS[id];
  if(!notice||document.hidden)return;
  gameAudio.noticeCue(notice.cue);alertVibration(notice.pulse);
}

function openPrepNotice(practice) {
  if(S.phase!=='tutorial' || modalType!=='intro')return;
  gameAudio.start();
  const action=practice?'進入操作教學':'開始 60 秒整備';
  const timing=practice?'這是情境預告。先練習操作，再倒回警報前一分鐘；真實警報響起時應立即避難。':'這是情境預告：時間將倒回 21:21，讓你練習提前整備；現實中警報響起後不可再找物資，應立即避難。';
  openDialog(`<section class="prep-phone" data-prep-notice>
    <div class="phone-status"><span>遊戲演練</span><i class="phone-hardware" aria-hidden="true"></i><i class="phone-battery" aria-hidden="true"></i></div>
    <div class="phone-clock"><span>星期五</span><time datetime="21:22">21:22</time></div>
    <div class="phone-note">
      <div class="phone-note-meta"><i class="phone-warning-glyph" aria-hidden="true">!</i><span>緊急通知</span><time datetime="21:22">剛剛</time></div>
      <div class="phone-title-row"><h2 id="dialogTitle">防空警報</h2>${noteLink(rememberNote({id:'phone_alarm',topic:'alarm',title:'聽見警報',fact:'現實中聽見防空警報時，立即依指引就近避難。物資要在平時備好。',source:sourceMnd}))}</div><p data-broadcast-slot role="status"></p>
    </div>
    <div class="phone-action"><p id="prepTimeShift">${timing}</p><button type="button" data-ack-prep="${practice?'practice':'timed'}" aria-describedby="prepTimeShift">${action}</button></div>
  </section>`,'prepNotice');
  gameAudio.sync();
  radioCall('prepare');
}
$('dialog').addEventListener('click',e=>{
  const start=e.target.closest('[data-ack-prep]');
  if(!start || modalType!=='prepNotice' || S.phase!=='tutorial')return;
  closeDialog();
  if(start.dataset.ackPrep==='timed'){tutorialStep=7;startPrep()}
  else {renderUI();$('practiceMovement').focus({preventScroll:true});gameAudio.sync()}
});
window.addEventListener('pagehide',stopBroadcast);
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopBroadcast()});

function playCue(name){gameAudio.cue(name)}

// Narrow pulse, mellow triangle and short vowel glides give each resident a recognizable voice.
