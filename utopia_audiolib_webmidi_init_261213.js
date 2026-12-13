const audioContext = window.AudioContext ? new AudioContext() : new webkitAudioContext();

const instruments = {
    'piano': { file: 'Acoustic Grand Piano-60_duration_2.mp3', rootMidi: 60 },
    'violin': { file: 'violin_C4_1_forte_arco-normal.mp3', rootMidi: 60 },
    'guitar': { file: 'guitar_A4_very-long_forte_normal.mp3', rootMidi: 69 },
    'saxophone': { file: 'saxophone_A4_15_forte_normal.mp3', rootMidi: 69 },
    'saxophone_grave': { file: 'saxophone_A3_15_forte_normal.mp3', rootMidi: 57 },
    'cello': { file: 'cello_A3_1_forte_arco-normal.mp3', rootMidi: 57 }
};

let currentInstrument = 'piano';
let currentRootMidi = 60;
const sampleBuffers = new Map();
let sampleBuffer;

function midi2rate(midi) {
  const interval = midi - currentRootMidi;
  return Math.pow(2, interval / 12);
}

let I;

function requestMidi() {
  if (!('requestMIDIAccess' in navigator)) {
    alert('MIDI access not supported in this browser');
  } else {
    navigator.requestMIDIAccess().then(midi => {
      refresh(midi);
      midi.onstatechange = e => refresh(e.target);
    });
  }
}

function refresh(midi) {
  I = midi.inputs.size
    ? midi.inputs.values().next().value
    : void(0);

  console.log( I
    ? 'Status: connected to ' + I.name
    : 'Status: not connected to a MIDI device'
    )

  if (I) {
    I.onmidimessage = msg => {
      onMessage(msg);
    }
  }
}

const currentlyPlaying = {};

const NOTEON = 144;
const NOTEOFF = 128;
const MAX_VELOCITY = 127;

function onMessage(msg) {
  const type = msg.data[0];
  const note = msg.data[1];
  const velocity = msg.data[2];
  if (type === NOTEON) {
    if (velocity === 0) {
      if (currentlyPlaying[note]) {
        stop(currentlyPlaying[note]);
        delete currentlyPlaying[note];
      }
    } else {
      if (thereBeSound && !currentlyPlaying[note]) {
        currentlyPlaying[note] = playSample(midi2rate(note), velocity / 127);
      }
      else if (thereBeSound) {
        stop(currentlyPlaying[note]);
        delete currentlyPlaying[note];
        currentlyPlaying[note] = playSample(midi2rate(note), velocity / 127);
      }
    }
  }
  if (type === NOTEOFF) {
    if (currentlyPlaying[note]) {
      stop(currentlyPlaying[note]);
      delete currentlyPlaying[note];
    }
  }
}

let thereBeSound = true;

function loadSamples(files) {
  return new Promise((resolve, reject) => {
    const buffers = new Map();
    files.forEach(f => {
      fetch(f)
        .then(response => response.arrayBuffer())
        .then(arrayBuffer => {
          return audioContext.decodeAudioData(arrayBuffer);
        })
        .then(audioBuffer => {
          buffers.set(f, audioBuffer);
          if (buffers.size === files.length) {
            resolve(buffers);
          }
        })
        .catch(e => console.log(e));
    });
  });
}

function loadAllInstruments() {
    const paths = Object.values(instruments).map(inst => inst.file);
    loadSamples(paths).then(buffers => {
        Object.keys(instruments).forEach(key => {
            const inst = instruments[key];
            if (buffers.has(inst.file)) {
                sampleBuffers.set(key, buffers.get(inst.file));
            }
        });
        sampleBuffer = sampleBuffers.get(currentInstrument);
        currentRootMidi = instruments[currentInstrument].rootMidi;
        console.log("All instruments preloaded.");
    });
}

loadAllInstruments();

window.setInstrument = function(instrumentName) {
    if (instruments[instrumentName] && sampleBuffers.has(instrumentName)) {
        currentInstrument = instrumentName;
        sampleBuffer = sampleBuffers.get(instrumentName);
        currentRootMidi = instruments[instrumentName].rootMidi;
        console.log("Timbre actif :", instrumentName, "RootMidi:", currentRootMidi);
    } else {
        console.warn("Timbre inconnu ou non chargé :", instrumentName);
    }
};

const attackTime = 0.005;
const releaseTime = 0.1;

function playSample(rate, volume) {
  if (!sampleBuffer) return null;
  const sampleSource = audioContext.createBufferSource();
  sampleSource.buffer = sampleBuffer;
  sampleSource.playbackRate.value = rate;

  const gainNode = audioContext.createGain();
  gainNode.gain.value = volume;
  gainNode.gain.linearRampToValueAtTime(volume, audioContext.currentTime + attackTime);

  sampleSource.connect(gainNode);
  gainNode.connect(audioContext.destination);

  sampleSource.start();
  return gainNode;
}

function stop(gainNode) {
    if (!gainNode) return;
    gainNode.gain.setValueAtTime(gainNode.gain.value, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + releaseTime);
}

window.addEventListener(
    'DOMContentLoaded',
    () => { requestMidi(); }
);
