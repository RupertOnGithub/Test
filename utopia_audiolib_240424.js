
var OCTAVE = 12;

var C_FLAT_2  = 3 * OCTAVE - 1;
var C_2       = 3 * OCTAVE;
var C_SHARP_2 = 3 * OCTAVE + 1;
var D_FLAT_2  = 3 * OCTAVE + 1;
var D_2       = 3 * OCTAVE + 2;
var D_SHARP_2 = 3 * OCTAVE + 3;
var E_FLAT_2  = 3 * OCTAVE + 3;
var E_2       = 3 * OCTAVE + 4;
var E_SHARP_2 = 3 * OCTAVE + 5;
var F_FLAT_2  = 3 * OCTAVE + 4;
var F_2       = 3 * OCTAVE + 5;
var F_SHARP_2 = 3 * OCTAVE + 6;
var G_FLAT_2  = 3 * OCTAVE + 6;
var G_2       = 3 * OCTAVE + 7;
var G_SHARP_2 = 3 * OCTAVE + 8;
var A_FLAT_2  = 3 * OCTAVE + 8;
var A_2       = 3 * OCTAVE + 9;
var A_SHARP_2 = 3 * OCTAVE + 10;
var B_FLAT_2  = 3 * OCTAVE + 10;
var B_2       = 3 * OCTAVE + 11;
var B_SHARP_2 = 3 * OCTAVE + 11;

var C_FLAT_3  = 4 * OCTAVE - 1;
var C_3       = 4 * OCTAVE;
var C_SHARP_3 = 4 * OCTAVE + 1;
var D_FLAT_3  = 4 * OCTAVE + 1;
var D_3       = 4 * OCTAVE + 2;
var D_SHARP_3 = 4 * OCTAVE + 3;
var E_FLAT_3  = 4 * OCTAVE + 3;
var E_3       = 4 * OCTAVE + 4;
var E_SHARP_3 = 4 * OCTAVE + 5;
var F_FLAT_3  = 4 * OCTAVE + 4;
var F_3       = 4 * OCTAVE + 5;
var F_SHARP_3 = 4 * OCTAVE + 6;
var G_FLAT_3  = 4 * OCTAVE + 6;
var G_3       = 4 * OCTAVE + 7;
var G_SHARP_3 = 4 * OCTAVE + 8;
var A_FLAT_3  = 4 * OCTAVE + 8;
var A_3       = 4 * OCTAVE + 9;
var A_SHARP_3 = 4 * OCTAVE + 10;
var B_FLAT_3  = 4 * OCTAVE + 10;
var B_3       = 4 * OCTAVE + 11;
var B_SHARP_3 = 4 * OCTAVE + 11;

var C_FLAT_4  = 5 * OCTAVE - 1;
var C_4       = 5 * OCTAVE;
var C_SHARP_4 = 5 * OCTAVE + 1;
var D_FLAT_4  = 5 * OCTAVE + 1;
var D_4       = 5 * OCTAVE + 2;
var D_SHARP_4 = 5 * OCTAVE + 3;
var E_FLAT_4  = 5 * OCTAVE + 3;
var E_4       = 5 * OCTAVE + 4;
var E_SHARP_4 = 5 * OCTAVE + 5;
var F_FLAT_4  = 5 * OCTAVE + 4;
var F_4       = 5 * OCTAVE + 5;
var F_SHARP_4 = 5 * OCTAVE + 6;
var G_FLAT_4  = 5 * OCTAVE + 6;
var G_4       = 5 * OCTAVE + 7;
var G_SHARP_4 = 5 * OCTAVE + 8;
var A_FLAT_4  = 5 * OCTAVE + 8;
var A_4       = 5 * OCTAVE + 9;
var A_SHARP_4 = 5 * OCTAVE + 10;
var B_FLAT_4  = 5 * OCTAVE + 10;
var B_4       = 5 * OCTAVE + 11;
var B_SHARP_4 = 5 * OCTAVE + 11;



function lilypond2midi(txt) {
    var notesPitch = {
        "c":C_3,"cis":C_SHARP_3,"des":D_FLAT_3,"d":D_3,"dis":51,"ees":51,"e":52,"eis":53,
        "f":53,"fis":54,"ges":54,"g":55,"gis":56,"aes":56,"a":57,"ais":58,
        "bes":58,"b":59,"bis":60
        };
    var octaves = {",,": -24, ",": -12, "'": 12,"''": 24, "'''": 36};
    var noteRegex = new RegExp("^([a-gis]+)([',]*)([0-9]*\.{0,2})$");

    var notes = (txt.trim()).split(" ");

    // La fonction retourne les notes au format midi sous la forme d'une
    // liste de dictionnaires de format {"pitch": ..., "duration": ...}
    var midi = [];
    var lastDuration = "4";
    for(var i=0;i<notes.length;i++) {
        var decomp = noteRegex.exec(notes[i]);
        var pitch = notesPitch[decomp[1]];
        var duration = lastDuration;
        if (decomp[3] != "") duration = decomp[3];
        lastDuration = duration;
        midi[i] = {"pitch": pitch,"duration":duration};
        if(decomp[2] != "") midi[i]["pitch"]+=octaves[decomp[2]];
        }
    return midi;

    }


function lilypondDuration2Milliseconds(txt, wholeNoteDuration=4000) {
    var duration = wholeNoteDuration / 4;
    // Une whole note est une ronde
    if (txt == "1") duration = wholeNoteDuration;
    if (txt == "1.") duration = wholeNoteDuration * 1.5;
    if (txt == "1..") duration = wholeNoteDuration * 1.75;
    if (txt == "2") duration = wholeNoteDuration / 2;
    if (txt == "2.") duration = wholeNoteDuration * 1.5 / 2;
    if (txt == "2..") duration = wholeNoteDuration * 1.75 / 2;
    if (txt == "4") duration = wholeNoteDuration / 4;
    if (txt == "4.") duration = wholeNoteDuration * 1.5 / 4;
    if (txt == "4..") duration = wholeNoteDuration * 1.75 / 4;
    if (txt == "8") duration = wholeNoteDuration / 8;
    if (txt == "8.") duration = wholeNoteDuration * 1.5 / 8;
    if (txt == "8..") duration = wholeNoteDuration * 1.75 / 8;
    if (txt == "16") duration = wholeNoteDuration / 16;
    if (txt == "16.") duration = wholeNoteDuration * 1.5 / 16;
    if (txt == "16..") duration = wholeNoteDuration * 1.75 / 16;
    if (txt == "32") duration = wholeNoteDuration / 32;
    if (txt == "32.") duration = wholeNoteDuration * 1.5 / 32;
    if (txt == "32..") duration = wholeNoteDuration * 1.75 / 32;
    return duration;
    }


function Keyboard() {

    this.instrument = "Acoustic Grand Piano";
    this.sounds = {};
    this.maxISound = 8;
    this.iSound = {}
    this.tempo = 1; // nombre de secondes correspondant à 4
    this.nextNoteTimeout = null;

    this.getNoteAudioFile = function(pitch,duration) {
        //TODO : le double .ogg !!
        return "sounds/duration"+duration.replace(".","add")+"/"+this.instrument+"-"+pitch+".ogg.ogg";
        }
    this.loadSounds = function(instrument="Acoustic Grand Piano") {
        this.instrument = instrument;
        for(var pitch=60; pitch < 60 + 36; pitch++) {
            this.sounds["pitch" + pitch] = [];
            this.iSound["pitch" + pitch] = 0;
            for(var j=0;j<this.maxISound;j++) {
                var audio_i = document.createElement('audio');
                audio_i.src = this.getNoteAudioFile(pitch, "4");
                audio_i.controls = false;
                audio_i.onended = function() {audio_i.pause(); audio_i.currentTime = 0;}
                audio_i.load();
                this.sounds["pitch" + pitch].push(audio_i);
                }
            }
        }
    this.loadSounds();

    this.playNote = function(pitch, duration) {
        this.sounds["pitch" + pitch][this.iSound["pitch" + pitch]].play();
        this.iSound["pitch" + pitch] = (this.iSound["pitch" + pitch] + 1) % this.maxISound;
        }

    this.subPlayMusic = function(loop) {
        notes = this.loopNotes;
        if (notes.length > 0) {
            var pitches = notes[this.iLoop]["pitches"];
            var duration = lilypondDuration2Milliseconds(notes[this.iLoop]["duration"], 4000); // En millisecondes
            for(var i=0; i<pitches.length; i++) {this.playNote(pitches[i], "2");}
            this.iLoop ++;
            if(this.iLoop == notes.length) {
                if(loop) this.iLoop = 0;
                else this.loopNotes = [];
                }
            var thisObject = this;
            var tempFunc = function() {thisObject.subPlayMusic(loop);}
            this.nextNoteTimeout = setTimeout(tempFunc, duration)
            }
        }

    this.playMusic = function(inputNotes, loop=true) {
        clearTimeout(this.nextNoteTimeout);
        this.loopNotes = JSON.parse(JSON.stringify(inputNotes));
        this.iLoop = 0;
        this.subPlayMusic(loop);
        }

    this.stopLoopMusic = function() {
        this.loopNotes = [];
        clearTimeout(this.nextNoteTimeout);
        }

    }


function Keyboard_WebMidi() {

    this.instrument = "Acoustic Grand Piano";
    this.sounds = {};
    this.maxISound = 8;
    this.iSound = {}
    this.tempo = 1; // nombre de secondes correspondant à 4
    this.nextNoteTimeout = null;

    this.getNoteAudioFile = function(pitch,duration) {
        //TODO : le double .ogg !!
        return "sounds/duration"+duration.replace(".","add")+"/"+this.instrument+"-"+pitch+".ogg.ogg";
        }

    this.playNote = function(pitch, duration, volume=0.5) {
        /*
        volume peut avoir une valeur entre 0 et 1
        */
        onMessage({data: [NOTEON, pitch, volume * MAX_VELOCITY]});
        }

    this.stopNote = function(pitch) {
        onMessage({data: [NOTEOFF, pitch]});
        }

    this.subPlayMusic = function(loop) {
        notes = this.loopNotes;
        if (notes.length > 0) {
            var pitches = notes[this.iLoop]["pitches"];
            var duration = lilypondDuration2Milliseconds(notes[this.iLoop]["duration"], 4000); // En millisecondes
            var volume = notes[this.iLoop]["volume"];
            for(var i=0; i<pitches.length; i++) {this.playNote(pitches[i], "2", volume);}
            this.iLoop ++;
            if(this.iLoop == notes.length) {
                if(loop) this.iLoop = 0;
                else this.loopNotes = [];
                }
            var thisObject = this;
            var tempFunc = function() {thisObject.subPlayMusic(loop);}
            this.nextNoteTimeout = setTimeout(tempFunc, duration)
            }
        }

    this.playMusic = function(inputNotes, loop=true) {
        clearTimeout(this.nextNoteTimeout);
        this.loopNotes = JSON.parse(JSON.stringify(inputNotes));
        this.iLoop = 0;
        this.subPlayMusic(loop);
        }

    this.stopLoopMusic = function() {
        this.loopNotes = [];
        clearTimeout(this.nextNoteTimeout);
        }

    }


function NotePlayer(audioId, audioParent=null) {

    this.audio = document.createElement('audio');
    this.audio.id = audioId;
    this.audio.src = "";

    this.audio.controls = false;
    if (audioParent != null) {
        parent.appendChild(this.audio);
        this.audio.controls = true;
        }

    this.instrument = "Acoustic Grand Piano";
    this.getNoteAudioFile = function(pitch,duration) {
        //TODO : le double .ogg !!
        return "sounds/duration"+duration.replace(".","add")+"/"+this.instrument+"-"+pitch+".ogg.ogg";
        }


    this.notes = [];
    this.iNote = 0;
    this.nextNote = function() {
        if(this.iNote < this.notes.length) {
            this.audio.src=this.getNoteAudioFile(this.notes[this.iNote]["pitch"],this.notes[this.iNote]["duration"]);
            this.iNote++;
            this.audio.play();
            }
        }
    this.playNotes = function(notes) {
        this.notes=notes;
        this.iNote=0;
        this.nextNote();
        }

    // Si on utilise this dans la fonction onended, ça ne marche pas
    thisNotePlayer = this;
    this.audio.onended = function() {
        thisNotePlayer.nextNote();
        };
    }
