const audioContext = window.AudioContext ? new AudioContext() : new webkitAudioContext();

const sampleMidi = 60; // middle C
const samplePath = 'c4.mp3';

function midi2rate(midi) {
  const interval = midi - sampleMidi;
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
  // console.log(msg.data);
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
    const buffers = new Map;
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

let sampleBuffer;
loadSamples([samplePath]).then(buffers => {
  sampleBuffer = buffers.get(samplePath);
});

const attackTime = 0.005;
const releaseTime = 0.1;
  
function playSample(rate, volume) {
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
    gainNode.gain.setValueAtTime(gainNode.gain.value, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0, audioContext.currentTime + releaseTime);
}

window.addEventListener(
    'DOMContentLoaded',
    () => { requestMidi(); }
);


