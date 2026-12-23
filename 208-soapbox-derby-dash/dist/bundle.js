(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-AEjuUP/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-AEjuUP/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/howler/dist/howler.js
  var require_howler = __commonJS({
    "../home/sandbox/node_modules/howler/dist/howler.js"(exports) {
      (function() {
        "use strict";
        var HowlerGlobal2 = function() {
          this.init();
        };
        HowlerGlobal2.prototype = {
          /**
           * Initialize the global Howler object.
           * @return {Howler}
           */
          init: function() {
            var self = this || Howler3;
            self._counter = 1e3;
            self._html5AudioPool = [];
            self.html5PoolSize = 10;
            self._codecs = {};
            self._howls = [];
            self._muted = false;
            self._volume = 1;
            self._canPlayEvent = "canplaythrough";
            self._navigator = typeof window !== "undefined" && window.navigator ? window.navigator : null;
            self.masterGain = null;
            self.noAudio = false;
            self.usingWebAudio = true;
            self.autoSuspend = true;
            self.ctx = null;
            self.autoUnlock = true;
            self._setup();
            return self;
          },
          /**
           * Get/set the global volume for all sounds.
           * @param  {Float} vol Volume from 0.0 to 1.0.
           * @return {Howler/Float}     Returns self or current volume.
           */
          volume: function(vol) {
            var self = this || Howler3;
            vol = parseFloat(vol);
            if (!self.ctx) {
              setupAudioContext();
            }
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              self._volume = vol;
              if (self._muted) {
                return self;
              }
              if (self.usingWebAudio) {
                self.masterGain.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node) {
                      sound._node.volume = sound._volume * vol;
                    }
                  }
                }
              }
              return self;
            }
            return self._volume;
          },
          /**
           * Handle muting and unmuting globally.
           * @param  {Boolean} muted Is muted or not.
           */
          mute: function(muted) {
            var self = this || Howler3;
            if (!self.ctx) {
              setupAudioContext();
            }
            self._muted = muted;
            if (self.usingWebAudio) {
              self.masterGain.gain.setValueAtTime(muted ? 0 : self._volume, Howler3.ctx.currentTime);
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (!self._howls[i]._webAudio) {
                var ids = self._howls[i]._getSoundIds();
                for (var j = 0; j < ids.length; j++) {
                  var sound = self._howls[i]._soundById(ids[j]);
                  if (sound && sound._node) {
                    sound._node.muted = muted ? true : sound._muted;
                  }
                }
              }
            }
            return self;
          },
          /**
           * Handle stopping all sounds globally.
           */
          stop: function() {
            var self = this || Howler3;
            for (var i = 0; i < self._howls.length; i++) {
              self._howls[i].stop();
            }
            return self;
          },
          /**
           * Unload and destroy all currently loaded Howl objects.
           * @return {Howler}
           */
          unload: function() {
            var self = this || Howler3;
            for (var i = self._howls.length - 1; i >= 0; i--) {
              self._howls[i].unload();
            }
            if (self.usingWebAudio && self.ctx && typeof self.ctx.close !== "undefined") {
              self.ctx.close();
              self.ctx = null;
              setupAudioContext();
            }
            return self;
          },
          /**
           * Check for codec support of specific extension.
           * @param  {String} ext Audio file extention.
           * @return {Boolean}
           */
          codecs: function(ext) {
            return (this || Howler3)._codecs[ext.replace(/^x-/, "")];
          },
          /**
           * Setup various state values for global tracking.
           * @return {Howler}
           */
          _setup: function() {
            var self = this || Howler3;
            self.state = self.ctx ? self.ctx.state || "suspended" : "suspended";
            self._autoSuspend();
            if (!self.usingWebAudio) {
              if (typeof Audio !== "undefined") {
                try {
                  var test = new Audio();
                  if (typeof test.oncanplaythrough === "undefined") {
                    self._canPlayEvent = "canplay";
                  }
                } catch (e) {
                  self.noAudio = true;
                }
              } else {
                self.noAudio = true;
              }
            }
            try {
              var test = new Audio();
              if (test.muted) {
                self.noAudio = true;
              }
            } catch (e) {
            }
            if (!self.noAudio) {
              self._setupCodecs();
            }
            return self;
          },
          /**
           * Check for browser support for various codecs and cache the results.
           * @return {Howler}
           */
          _setupCodecs: function() {
            var self = this || Howler3;
            var audioTest = null;
            try {
              audioTest = typeof Audio !== "undefined" ? new Audio() : null;
            } catch (err) {
              return self;
            }
            if (!audioTest || typeof audioTest.canPlayType !== "function") {
              return self;
            }
            var mpegTest = audioTest.canPlayType("audio/mpeg;").replace(/^no$/, "");
            var ua = self._navigator ? self._navigator.userAgent : "";
            var checkOpera = ua.match(/OPR\/(\d+)/g);
            var isOldOpera = checkOpera && parseInt(checkOpera[0].split("/")[1], 10) < 33;
            var checkSafari = ua.indexOf("Safari") !== -1 && ua.indexOf("Chrome") === -1;
            var safariVersion = ua.match(/Version\/(.*?) /);
            var isOldSafari = checkSafari && safariVersion && parseInt(safariVersion[1], 10) < 15;
            self._codecs = {
              mp3: !!(!isOldOpera && (mpegTest || audioTest.canPlayType("audio/mp3;").replace(/^no$/, ""))),
              mpeg: !!mpegTest,
              opus: !!audioTest.canPlayType('audio/ogg; codecs="opus"').replace(/^no$/, ""),
              ogg: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              oga: !!audioTest.canPlayType('audio/ogg; codecs="vorbis"').replace(/^no$/, ""),
              wav: !!(audioTest.canPlayType('audio/wav; codecs="1"') || audioTest.canPlayType("audio/wav")).replace(/^no$/, ""),
              aac: !!audioTest.canPlayType("audio/aac;").replace(/^no$/, ""),
              caf: !!audioTest.canPlayType("audio/x-caf;").replace(/^no$/, ""),
              m4a: !!(audioTest.canPlayType("audio/x-m4a;") || audioTest.canPlayType("audio/m4a;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              m4b: !!(audioTest.canPlayType("audio/x-m4b;") || audioTest.canPlayType("audio/m4b;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              mp4: !!(audioTest.canPlayType("audio/x-mp4;") || audioTest.canPlayType("audio/mp4;") || audioTest.canPlayType("audio/aac;")).replace(/^no$/, ""),
              weba: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              webm: !!(!isOldSafari && audioTest.canPlayType('audio/webm; codecs="vorbis"').replace(/^no$/, "")),
              dolby: !!audioTest.canPlayType('audio/mp4; codecs="ec-3"').replace(/^no$/, ""),
              flac: !!(audioTest.canPlayType("audio/x-flac;") || audioTest.canPlayType("audio/flac;")).replace(/^no$/, "")
            };
            return self;
          },
          /**
           * Some browsers/devices will only allow audio to be played after a user interaction.
           * Attempt to automatically unlock audio on the first user interaction.
           * Concept from: http://paulbakaus.com/tutorials/html5/web-audio-on-ios/
           * @return {Howler}
           */
          _unlockAudio: function() {
            var self = this || Howler3;
            if (self._audioUnlocked || !self.ctx) {
              return;
            }
            self._audioUnlocked = false;
            self.autoUnlock = false;
            if (!self._mobileUnloaded && self.ctx.sampleRate !== 44100) {
              self._mobileUnloaded = true;
              self.unload();
            }
            self._scratchBuffer = self.ctx.createBuffer(1, 1, 22050);
            var unlock = function(e) {
              while (self._html5AudioPool.length < self.html5PoolSize) {
                try {
                  var audioNode = new Audio();
                  audioNode._unlocked = true;
                  self._releaseHtml5Audio(audioNode);
                } catch (e2) {
                  self.noAudio = true;
                  break;
                }
              }
              for (var i = 0; i < self._howls.length; i++) {
                if (!self._howls[i]._webAudio) {
                  var ids = self._howls[i]._getSoundIds();
                  for (var j = 0; j < ids.length; j++) {
                    var sound = self._howls[i]._soundById(ids[j]);
                    if (sound && sound._node && !sound._node._unlocked) {
                      sound._node._unlocked = true;
                      sound._node.load();
                    }
                  }
                }
              }
              self._autoResume();
              var source = self.ctx.createBufferSource();
              source.buffer = self._scratchBuffer;
              source.connect(self.ctx.destination);
              if (typeof source.start === "undefined") {
                source.noteOn(0);
              } else {
                source.start(0);
              }
              if (typeof self.ctx.resume === "function") {
                self.ctx.resume();
              }
              source.onended = function() {
                source.disconnect(0);
                self._audioUnlocked = true;
                document.removeEventListener("touchstart", unlock, true);
                document.removeEventListener("touchend", unlock, true);
                document.removeEventListener("click", unlock, true);
                document.removeEventListener("keydown", unlock, true);
                for (var i2 = 0; i2 < self._howls.length; i2++) {
                  self._howls[i2]._emit("unlock");
                }
              };
            };
            document.addEventListener("touchstart", unlock, true);
            document.addEventListener("touchend", unlock, true);
            document.addEventListener("click", unlock, true);
            document.addEventListener("keydown", unlock, true);
            return self;
          },
          /**
           * Get an unlocked HTML5 Audio object from the pool. If none are left,
           * return a new Audio object and throw a warning.
           * @return {Audio} HTML5 Audio object.
           */
          _obtainHtml5Audio: function() {
            var self = this || Howler3;
            if (self._html5AudioPool.length) {
              return self._html5AudioPool.pop();
            }
            var testPlay = new Audio().play();
            if (testPlay && typeof Promise !== "undefined" && (testPlay instanceof Promise || typeof testPlay.then === "function")) {
              testPlay.catch(function() {
                console.warn("HTML5 Audio pool exhausted, returning potentially locked audio object.");
              });
            }
            return new Audio();
          },
          /**
           * Return an activated HTML5 Audio object to the pool.
           * @return {Howler}
           */
          _releaseHtml5Audio: function(audio) {
            var self = this || Howler3;
            if (audio._unlocked) {
              self._html5AudioPool.push(audio);
            }
            return self;
          },
          /**
           * Automatically suspend the Web Audio AudioContext after no sound has played for 30 seconds.
           * This saves processing/energy and fixes various browser-specific bugs with audio getting stuck.
           * @return {Howler}
           */
          _autoSuspend: function() {
            var self = this;
            if (!self.autoSuspend || !self.ctx || typeof self.ctx.suspend === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            for (var i = 0; i < self._howls.length; i++) {
              if (self._howls[i]._webAudio) {
                for (var j = 0; j < self._howls[i]._sounds.length; j++) {
                  if (!self._howls[i]._sounds[j]._paused) {
                    return self;
                  }
                }
              }
            }
            if (self._suspendTimer) {
              clearTimeout(self._suspendTimer);
            }
            self._suspendTimer = setTimeout(function() {
              if (!self.autoSuspend) {
                return;
              }
              self._suspendTimer = null;
              self.state = "suspending";
              var handleSuspension = function() {
                self.state = "suspended";
                if (self._resumeAfterSuspend) {
                  delete self._resumeAfterSuspend;
                  self._autoResume();
                }
              };
              self.ctx.suspend().then(handleSuspension, handleSuspension);
            }, 3e4);
            return self;
          },
          /**
           * Automatically resume the Web Audio AudioContext when a new sound is played.
           * @return {Howler}
           */
          _autoResume: function() {
            var self = this;
            if (!self.ctx || typeof self.ctx.resume === "undefined" || !Howler3.usingWebAudio) {
              return;
            }
            if (self.state === "running" && self.ctx.state !== "interrupted" && self._suspendTimer) {
              clearTimeout(self._suspendTimer);
              self._suspendTimer = null;
            } else if (self.state === "suspended" || self.state === "running" && self.ctx.state === "interrupted") {
              self.ctx.resume().then(function() {
                self.state = "running";
                for (var i = 0; i < self._howls.length; i++) {
                  self._howls[i]._emit("resume");
                }
              });
              if (self._suspendTimer) {
                clearTimeout(self._suspendTimer);
                self._suspendTimer = null;
              }
            } else if (self.state === "suspending") {
              self._resumeAfterSuspend = true;
            }
            return self;
          }
        };
        var Howler3 = new HowlerGlobal2();
        var Howl3 = function(o) {
          var self = this;
          if (!o.src || o.src.length === 0) {
            console.error("An array of source files must be passed with any new Howl.");
            return;
          }
          self.init(o);
        };
        Howl3.prototype = {
          /**
           * Initialize a new Howl group object.
           * @param  {Object} o Passed in properties for this group.
           * @return {Howl}
           */
          init: function(o) {
            var self = this;
            if (!Howler3.ctx) {
              setupAudioContext();
            }
            self._autoplay = o.autoplay || false;
            self._format = typeof o.format !== "string" ? o.format : [o.format];
            self._html5 = o.html5 || false;
            self._muted = o.mute || false;
            self._loop = o.loop || false;
            self._pool = o.pool || 5;
            self._preload = typeof o.preload === "boolean" || o.preload === "metadata" ? o.preload : true;
            self._rate = o.rate || 1;
            self._sprite = o.sprite || {};
            self._src = typeof o.src !== "string" ? o.src : [o.src];
            self._volume = o.volume !== void 0 ? o.volume : 1;
            self._xhr = {
              method: o.xhr && o.xhr.method ? o.xhr.method : "GET",
              headers: o.xhr && o.xhr.headers ? o.xhr.headers : null,
              withCredentials: o.xhr && o.xhr.withCredentials ? o.xhr.withCredentials : false
            };
            self._duration = 0;
            self._state = "unloaded";
            self._sounds = [];
            self._endTimers = {};
            self._queue = [];
            self._playLock = false;
            self._onend = o.onend ? [{ fn: o.onend }] : [];
            self._onfade = o.onfade ? [{ fn: o.onfade }] : [];
            self._onload = o.onload ? [{ fn: o.onload }] : [];
            self._onloaderror = o.onloaderror ? [{ fn: o.onloaderror }] : [];
            self._onplayerror = o.onplayerror ? [{ fn: o.onplayerror }] : [];
            self._onpause = o.onpause ? [{ fn: o.onpause }] : [];
            self._onplay = o.onplay ? [{ fn: o.onplay }] : [];
            self._onstop = o.onstop ? [{ fn: o.onstop }] : [];
            self._onmute = o.onmute ? [{ fn: o.onmute }] : [];
            self._onvolume = o.onvolume ? [{ fn: o.onvolume }] : [];
            self._onrate = o.onrate ? [{ fn: o.onrate }] : [];
            self._onseek = o.onseek ? [{ fn: o.onseek }] : [];
            self._onunlock = o.onunlock ? [{ fn: o.onunlock }] : [];
            self._onresume = [];
            self._webAudio = Howler3.usingWebAudio && !self._html5;
            if (typeof Howler3.ctx !== "undefined" && Howler3.ctx && Howler3.autoUnlock) {
              Howler3._unlockAudio();
            }
            Howler3._howls.push(self);
            if (self._autoplay) {
              self._queue.push({
                event: "play",
                action: function() {
                  self.play();
                }
              });
            }
            if (self._preload && self._preload !== "none") {
              self.load();
            }
            return self;
          },
          /**
           * Load the audio file.
           * @return {Howler}
           */
          load: function() {
            var self = this;
            var url = null;
            if (Howler3.noAudio) {
              self._emit("loaderror", null, "No audio support.");
              return;
            }
            if (typeof self._src === "string") {
              self._src = [self._src];
            }
            for (var i = 0; i < self._src.length; i++) {
              var ext, str;
              if (self._format && self._format[i]) {
                ext = self._format[i];
              } else {
                str = self._src[i];
                if (typeof str !== "string") {
                  self._emit("loaderror", null, "Non-string found in selected audio sources - ignoring.");
                  continue;
                }
                ext = /^data:audio\/([^;,]+);/i.exec(str);
                if (!ext) {
                  ext = /\.([^.]+)$/.exec(str.split("?", 1)[0]);
                }
                if (ext) {
                  ext = ext[1].toLowerCase();
                }
              }
              if (!ext) {
                console.warn('No file extension was found. Consider using the "format" property or specify an extension.');
              }
              if (ext && Howler3.codecs(ext)) {
                url = self._src[i];
                break;
              }
            }
            if (!url) {
              self._emit("loaderror", null, "No codec support for selected audio sources.");
              return;
            }
            self._src = url;
            self._state = "loading";
            if (window.location.protocol === "https:" && url.slice(0, 5) === "http:") {
              self._html5 = true;
              self._webAudio = false;
            }
            new Sound2(self);
            if (self._webAudio) {
              loadBuffer(self);
            }
            return self;
          },
          /**
           * Play a sound or resume previous playback.
           * @param  {String/Number} sprite   Sprite name for sprite playback or sound id to continue previous.
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Number}          Sound ID.
           */
          play: function(sprite, internal) {
            var self = this;
            var id = null;
            if (typeof sprite === "number") {
              id = sprite;
              sprite = null;
            } else if (typeof sprite === "string" && self._state === "loaded" && !self._sprite[sprite]) {
              return null;
            } else if (typeof sprite === "undefined") {
              sprite = "__default";
              if (!self._playLock) {
                var num = 0;
                for (var i = 0; i < self._sounds.length; i++) {
                  if (self._sounds[i]._paused && !self._sounds[i]._ended) {
                    num++;
                    id = self._sounds[i]._id;
                  }
                }
                if (num === 1) {
                  sprite = null;
                } else {
                  id = null;
                }
              }
            }
            var sound = id ? self._soundById(id) : self._inactiveSound();
            if (!sound) {
              return null;
            }
            if (id && !sprite) {
              sprite = sound._sprite || "__default";
            }
            if (self._state !== "loaded") {
              sound._sprite = sprite;
              sound._ended = false;
              var soundId = sound._id;
              self._queue.push({
                event: "play",
                action: function() {
                  self.play(soundId);
                }
              });
              return soundId;
            }
            if (id && !sound._paused) {
              if (!internal) {
                self._loadQueue("play");
              }
              return sound._id;
            }
            if (self._webAudio) {
              Howler3._autoResume();
            }
            var seek = Math.max(0, sound._seek > 0 ? sound._seek : self._sprite[sprite][0] / 1e3);
            var duration = Math.max(0, (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3 - seek);
            var timeout = duration * 1e3 / Math.abs(sound._rate);
            var start = self._sprite[sprite][0] / 1e3;
            var stop = (self._sprite[sprite][0] + self._sprite[sprite][1]) / 1e3;
            sound._sprite = sprite;
            sound._ended = false;
            var setParams = function() {
              sound._paused = false;
              sound._seek = seek;
              sound._start = start;
              sound._stop = stop;
              sound._loop = !!(sound._loop || self._sprite[sprite][2]);
            };
            if (seek >= stop) {
              self._ended(sound);
              return;
            }
            var node = sound._node;
            if (self._webAudio) {
              var playWebAudio = function() {
                self._playLock = false;
                setParams();
                self._refreshBuffer(sound);
                var vol = sound._muted || self._muted ? 0 : sound._volume;
                node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                sound._playStart = Howler3.ctx.currentTime;
                if (typeof node.bufferSource.start === "undefined") {
                  sound._loop ? node.bufferSource.noteGrainOn(0, seek, 86400) : node.bufferSource.noteGrainOn(0, seek, duration);
                } else {
                  sound._loop ? node.bufferSource.start(0, seek, 86400) : node.bufferSource.start(0, seek, duration);
                }
                if (timeout !== Infinity) {
                  self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                }
                if (!internal) {
                  setTimeout(function() {
                    self._emit("play", sound._id);
                    self._loadQueue();
                  }, 0);
                }
              };
              if (Howler3.state === "running" && Howler3.ctx.state !== "interrupted") {
                playWebAudio();
              } else {
                self._playLock = true;
                self.once("resume", playWebAudio);
                self._clearTimer(sound._id);
              }
            } else {
              var playHtml5 = function() {
                node.currentTime = seek;
                node.muted = sound._muted || self._muted || Howler3._muted || node.muted;
                node.volume = sound._volume * Howler3.volume();
                node.playbackRate = sound._rate;
                try {
                  var play = node.play();
                  if (play && typeof Promise !== "undefined" && (play instanceof Promise || typeof play.then === "function")) {
                    self._playLock = true;
                    setParams();
                    play.then(function() {
                      self._playLock = false;
                      node._unlocked = true;
                      if (!internal) {
                        self._emit("play", sound._id);
                      } else {
                        self._loadQueue();
                      }
                    }).catch(function() {
                      self._playLock = false;
                      self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                      sound._ended = true;
                      sound._paused = true;
                    });
                  } else if (!internal) {
                    self._playLock = false;
                    setParams();
                    self._emit("play", sound._id);
                  }
                  node.playbackRate = sound._rate;
                  if (node.paused) {
                    self._emit("playerror", sound._id, "Playback was unable to start. This is most commonly an issue on mobile devices and Chrome where playback was not within a user interaction.");
                    return;
                  }
                  if (sprite !== "__default" || sound._loop) {
                    self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
                  } else {
                    self._endTimers[sound._id] = function() {
                      self._ended(sound);
                      node.removeEventListener("ended", self._endTimers[sound._id], false);
                    };
                    node.addEventListener("ended", self._endTimers[sound._id], false);
                  }
                } catch (err) {
                  self._emit("playerror", sound._id, err);
                }
              };
              if (node.src === "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA") {
                node.src = self._src;
                node.load();
              }
              var loadedNoReadyState = window && window.ejecta || !node.readyState && Howler3._navigator.isCocoonJS;
              if (node.readyState >= 3 || loadedNoReadyState) {
                playHtml5();
              } else {
                self._playLock = true;
                self._state = "loading";
                var listener = function() {
                  self._state = "loaded";
                  playHtml5();
                  node.removeEventListener(Howler3._canPlayEvent, listener, false);
                };
                node.addEventListener(Howler3._canPlayEvent, listener, false);
                self._clearTimer(sound._id);
              }
            }
            return sound._id;
          },
          /**
           * Pause playback and save current position.
           * @param  {Number} id The sound ID (empty to pause all in group).
           * @return {Howl}
           */
          pause: function(id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "pause",
                action: function() {
                  self.pause(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound && !sound._paused) {
                sound._seek = self.seek(ids[i]);
                sound._rateSeek = 0;
                sound._paused = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (!sound._node.bufferSource) {
                      continue;
                    }
                    if (typeof sound._node.bufferSource.stop === "undefined") {
                      sound._node.bufferSource.noteOff(0);
                    } else {
                      sound._node.bufferSource.stop(0);
                    }
                    self._cleanBuffer(sound._node);
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.pause();
                  }
                }
              }
              if (!arguments[1]) {
                self._emit("pause", sound ? sound._id : null);
              }
            }
            return self;
          },
          /**
           * Stop playback and reset to start.
           * @param  {Number} id The sound ID (empty to stop all in group).
           * @param  {Boolean} internal Internal Use: true prevents event firing.
           * @return {Howl}
           */
          stop: function(id, internal) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "stop",
                action: function() {
                  self.stop(id);
                }
              });
              return self;
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              self._clearTimer(ids[i]);
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._seek = sound._start || 0;
                sound._rateSeek = 0;
                sound._paused = true;
                sound._ended = true;
                self._stopFade(ids[i]);
                if (sound._node) {
                  if (self._webAudio) {
                    if (sound._node.bufferSource) {
                      if (typeof sound._node.bufferSource.stop === "undefined") {
                        sound._node.bufferSource.noteOff(0);
                      } else {
                        sound._node.bufferSource.stop(0);
                      }
                      self._cleanBuffer(sound._node);
                    }
                  } else if (!isNaN(sound._node.duration) || sound._node.duration === Infinity) {
                    sound._node.currentTime = sound._start || 0;
                    sound._node.pause();
                    if (sound._node.duration === Infinity) {
                      self._clearSound(sound._node);
                    }
                  }
                }
                if (!internal) {
                  self._emit("stop", sound._id);
                }
              }
            }
            return self;
          },
          /**
           * Mute/unmute a single sound or all sounds in this Howl group.
           * @param  {Boolean} muted Set to true to mute and false to unmute.
           * @param  {Number} id    The sound ID to update (omit to mute/unmute all).
           * @return {Howl}
           */
          mute: function(muted, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "mute",
                action: function() {
                  self.mute(muted, id);
                }
              });
              return self;
            }
            if (typeof id === "undefined") {
              if (typeof muted === "boolean") {
                self._muted = muted;
              } else {
                return self._muted;
              }
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                sound._muted = muted;
                if (sound._interval) {
                  self._stopFade(sound._id);
                }
                if (self._webAudio && sound._node) {
                  sound._node.gain.setValueAtTime(muted ? 0 : sound._volume, Howler3.ctx.currentTime);
                } else if (sound._node) {
                  sound._node.muted = Howler3._muted ? true : muted;
                }
                self._emit("mute", sound._id);
              }
            }
            return self;
          },
          /**
           * Get/set the volume of this sound or of the Howl group. This method can optionally take 0, 1 or 2 arguments.
           *   volume() -> Returns the group's volume value.
           *   volume(id) -> Returns the sound id's current volume.
           *   volume(vol) -> Sets the volume of all sounds in this Howl group.
           *   volume(vol, id) -> Sets the volume of passed sound id.
           * @return {Howl/Number} Returns self or current volume.
           */
          volume: function() {
            var self = this;
            var args = arguments;
            var vol, id;
            if (args.length === 0) {
              return self._volume;
            } else if (args.length === 1 || args.length === 2 && typeof args[1] === "undefined") {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                vol = parseFloat(args[0]);
              }
            } else if (args.length >= 2) {
              vol = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof vol !== "undefined" && vol >= 0 && vol <= 1) {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "volume",
                  action: function() {
                    self.volume.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._volume = vol;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  sound._volume = vol;
                  if (!args[2]) {
                    self._stopFade(id[i]);
                  }
                  if (self._webAudio && sound._node && !sound._muted) {
                    sound._node.gain.setValueAtTime(vol, Howler3.ctx.currentTime);
                  } else if (sound._node && !sound._muted) {
                    sound._node.volume = vol * Howler3.volume();
                  }
                  self._emit("volume", sound._id);
                }
              }
            } else {
              sound = id ? self._soundById(id) : self._sounds[0];
              return sound ? sound._volume : 0;
            }
            return self;
          },
          /**
           * Fade a currently playing sound between two volumes (if no id is passed, all sounds will fade).
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id (omit to fade all sounds).
           * @return {Howl}
           */
          fade: function(from, to, len, id) {
            var self = this;
            if (self._state !== "loaded" || self._playLock) {
              self._queue.push({
                event: "fade",
                action: function() {
                  self.fade(from, to, len, id);
                }
              });
              return self;
            }
            from = Math.min(Math.max(0, parseFloat(from)), 1);
            to = Math.min(Math.max(0, parseFloat(to)), 1);
            len = parseFloat(len);
            self.volume(from, id);
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              var sound = self._soundById(ids[i]);
              if (sound) {
                if (!id) {
                  self._stopFade(ids[i]);
                }
                if (self._webAudio && !sound._muted) {
                  var currentTime = Howler3.ctx.currentTime;
                  var end = currentTime + len / 1e3;
                  sound._volume = from;
                  sound._node.gain.setValueAtTime(from, currentTime);
                  sound._node.gain.linearRampToValueAtTime(to, end);
                }
                self._startFadeInterval(sound, from, to, len, ids[i], typeof id === "undefined");
              }
            }
            return self;
          },
          /**
           * Starts the internal interval to fade a sound.
           * @param  {Object} sound Reference to sound to fade.
           * @param  {Number} from The value to fade from (0.0 to 1.0).
           * @param  {Number} to   The volume to fade to (0.0 to 1.0).
           * @param  {Number} len  Time in milliseconds to fade.
           * @param  {Number} id   The sound id to fade.
           * @param  {Boolean} isGroup   If true, set the volume on the group.
           */
          _startFadeInterval: function(sound, from, to, len, id, isGroup) {
            var self = this;
            var vol = from;
            var diff = to - from;
            var steps = Math.abs(diff / 0.01);
            var stepLen = Math.max(4, steps > 0 ? len / steps : len);
            var lastTick = Date.now();
            sound._fadeTo = to;
            sound._interval = setInterval(function() {
              var tick = (Date.now() - lastTick) / len;
              lastTick = Date.now();
              vol += diff * tick;
              vol = Math.round(vol * 100) / 100;
              if (diff < 0) {
                vol = Math.max(to, vol);
              } else {
                vol = Math.min(to, vol);
              }
              if (self._webAudio) {
                sound._volume = vol;
              } else {
                self.volume(vol, sound._id, true);
              }
              if (isGroup) {
                self._volume = vol;
              }
              if (to < from && vol <= to || to > from && vol >= to) {
                clearInterval(sound._interval);
                sound._interval = null;
                sound._fadeTo = null;
                self.volume(to, sound._id);
                self._emit("fade", sound._id);
              }
            }, stepLen);
          },
          /**
           * Internal method that stops the currently playing fade when
           * a new fade starts, volume is changed or the sound is stopped.
           * @param  {Number} id The sound id.
           * @return {Howl}
           */
          _stopFade: function(id) {
            var self = this;
            var sound = self._soundById(id);
            if (sound && sound._interval) {
              if (self._webAudio) {
                sound._node.gain.cancelScheduledValues(Howler3.ctx.currentTime);
              }
              clearInterval(sound._interval);
              sound._interval = null;
              self.volume(sound._fadeTo, id);
              sound._fadeTo = null;
              self._emit("fade", id);
            }
            return self;
          },
          /**
           * Get/set the loop parameter on a sound. This method can optionally take 0, 1 or 2 arguments.
           *   loop() -> Returns the group's loop value.
           *   loop(id) -> Returns the sound id's loop value.
           *   loop(loop) -> Sets the loop value for all sounds in this Howl group.
           *   loop(loop, id) -> Sets the loop value of passed sound id.
           * @return {Howl/Boolean} Returns self or current loop value.
           */
          loop: function() {
            var self = this;
            var args = arguments;
            var loop, id, sound;
            if (args.length === 0) {
              return self._loop;
            } else if (args.length === 1) {
              if (typeof args[0] === "boolean") {
                loop = args[0];
                self._loop = loop;
              } else {
                sound = self._soundById(parseInt(args[0], 10));
                return sound ? sound._loop : false;
              }
            } else if (args.length === 2) {
              loop = args[0];
              id = parseInt(args[1], 10);
            }
            var ids = self._getSoundIds(id);
            for (var i = 0; i < ids.length; i++) {
              sound = self._soundById(ids[i]);
              if (sound) {
                sound._loop = loop;
                if (self._webAudio && sound._node && sound._node.bufferSource) {
                  sound._node.bufferSource.loop = loop;
                  if (loop) {
                    sound._node.bufferSource.loopStart = sound._start || 0;
                    sound._node.bufferSource.loopEnd = sound._stop;
                    if (self.playing(ids[i])) {
                      self.pause(ids[i], true);
                      self.play(ids[i], true);
                    }
                  }
                }
              }
            }
            return self;
          },
          /**
           * Get/set the playback rate of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   rate() -> Returns the first sound node's current playback rate.
           *   rate(id) -> Returns the sound id's current playback rate.
           *   rate(rate) -> Sets the playback rate of all sounds in this Howl group.
           *   rate(rate, id) -> Sets the playback rate of passed sound id.
           * @return {Howl/Number} Returns self or the current playback rate.
           */
          rate: function() {
            var self = this;
            var args = arguments;
            var rate, id;
            if (args.length === 0) {
              id = self._sounds[0]._id;
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else {
                rate = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              rate = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            var sound;
            if (typeof rate === "number") {
              if (self._state !== "loaded" || self._playLock) {
                self._queue.push({
                  event: "rate",
                  action: function() {
                    self.rate.apply(self, args);
                  }
                });
                return self;
              }
              if (typeof id === "undefined") {
                self._rate = rate;
              }
              id = self._getSoundIds(id);
              for (var i = 0; i < id.length; i++) {
                sound = self._soundById(id[i]);
                if (sound) {
                  if (self.playing(id[i])) {
                    sound._rateSeek = self.seek(id[i]);
                    sound._playStart = self._webAudio ? Howler3.ctx.currentTime : sound._playStart;
                  }
                  sound._rate = rate;
                  if (self._webAudio && sound._node && sound._node.bufferSource) {
                    sound._node.bufferSource.playbackRate.setValueAtTime(rate, Howler3.ctx.currentTime);
                  } else if (sound._node) {
                    sound._node.playbackRate = rate;
                  }
                  var seek = self.seek(id[i]);
                  var duration = (self._sprite[sound._sprite][0] + self._sprite[sound._sprite][1]) / 1e3 - seek;
                  var timeout = duration * 1e3 / Math.abs(sound._rate);
                  if (self._endTimers[id[i]] || !sound._paused) {
                    self._clearTimer(id[i]);
                    self._endTimers[id[i]] = setTimeout(self._ended.bind(self, sound), timeout);
                  }
                  self._emit("rate", sound._id);
                }
              }
            } else {
              sound = self._soundById(id);
              return sound ? sound._rate : self._rate;
            }
            return self;
          },
          /**
           * Get/set the seek position of a sound. This method can optionally take 0, 1 or 2 arguments.
           *   seek() -> Returns the first sound node's current seek position.
           *   seek(id) -> Returns the sound id's current seek position.
           *   seek(seek) -> Sets the seek position of the first sound node.
           *   seek(seek, id) -> Sets the seek position of passed sound id.
           * @return {Howl/Number} Returns self or the current seek position.
           */
          seek: function() {
            var self = this;
            var args = arguments;
            var seek, id;
            if (args.length === 0) {
              if (self._sounds.length) {
                id = self._sounds[0]._id;
              }
            } else if (args.length === 1) {
              var ids = self._getSoundIds();
              var index = ids.indexOf(args[0]);
              if (index >= 0) {
                id = parseInt(args[0], 10);
              } else if (self._sounds.length) {
                id = self._sounds[0]._id;
                seek = parseFloat(args[0]);
              }
            } else if (args.length === 2) {
              seek = parseFloat(args[0]);
              id = parseInt(args[1], 10);
            }
            if (typeof id === "undefined") {
              return 0;
            }
            if (typeof seek === "number" && (self._state !== "loaded" || self._playLock)) {
              self._queue.push({
                event: "seek",
                action: function() {
                  self.seek.apply(self, args);
                }
              });
              return self;
            }
            var sound = self._soundById(id);
            if (sound) {
              if (typeof seek === "number" && seek >= 0) {
                var playing = self.playing(id);
                if (playing) {
                  self.pause(id, true);
                }
                sound._seek = seek;
                sound._ended = false;
                self._clearTimer(id);
                if (!self._webAudio && sound._node && !isNaN(sound._node.duration)) {
                  sound._node.currentTime = seek;
                }
                var seekAndEmit = function() {
                  if (playing) {
                    self.play(id, true);
                  }
                  self._emit("seek", id);
                };
                if (playing && !self._webAudio) {
                  var emitSeek = function() {
                    if (!self._playLock) {
                      seekAndEmit();
                    } else {
                      setTimeout(emitSeek, 0);
                    }
                  };
                  setTimeout(emitSeek, 0);
                } else {
                  seekAndEmit();
                }
              } else {
                if (self._webAudio) {
                  var realTime = self.playing(id) ? Howler3.ctx.currentTime - sound._playStart : 0;
                  var rateSeek = sound._rateSeek ? sound._rateSeek - sound._seek : 0;
                  return sound._seek + (rateSeek + realTime * Math.abs(sound._rate));
                } else {
                  return sound._node.currentTime;
                }
              }
            }
            return self;
          },
          /**
           * Check if a specific sound is currently playing or not (if id is provided), or check if at least one of the sounds in the group is playing or not.
           * @param  {Number}  id The sound id to check. If none is passed, the whole sound group is checked.
           * @return {Boolean} True if playing and false if not.
           */
          playing: function(id) {
            var self = this;
            if (typeof id === "number") {
              var sound = self._soundById(id);
              return sound ? !sound._paused : false;
            }
            for (var i = 0; i < self._sounds.length; i++) {
              if (!self._sounds[i]._paused) {
                return true;
              }
            }
            return false;
          },
          /**
           * Get the duration of this sound. Passing a sound id will return the sprite duration.
           * @param  {Number} id The sound id to check. If none is passed, return full source duration.
           * @return {Number} Audio duration in seconds.
           */
          duration: function(id) {
            var self = this;
            var duration = self._duration;
            var sound = self._soundById(id);
            if (sound) {
              duration = self._sprite[sound._sprite][1] / 1e3;
            }
            return duration;
          },
          /**
           * Returns the current loaded state of this Howl.
           * @return {String} 'unloaded', 'loading', 'loaded'
           */
          state: function() {
            return this._state;
          },
          /**
           * Unload and destroy the current Howl object.
           * This will immediately stop all sound instances attached to this group.
           */
          unload: function() {
            var self = this;
            var sounds = self._sounds;
            for (var i = 0; i < sounds.length; i++) {
              if (!sounds[i]._paused) {
                self.stop(sounds[i]._id);
              }
              if (!self._webAudio) {
                self._clearSound(sounds[i]._node);
                sounds[i]._node.removeEventListener("error", sounds[i]._errorFn, false);
                sounds[i]._node.removeEventListener(Howler3._canPlayEvent, sounds[i]._loadFn, false);
                sounds[i]._node.removeEventListener("ended", sounds[i]._endFn, false);
                Howler3._releaseHtml5Audio(sounds[i]._node);
              }
              delete sounds[i]._node;
              self._clearTimer(sounds[i]._id);
            }
            var index = Howler3._howls.indexOf(self);
            if (index >= 0) {
              Howler3._howls.splice(index, 1);
            }
            var remCache = true;
            for (i = 0; i < Howler3._howls.length; i++) {
              if (Howler3._howls[i]._src === self._src || self._src.indexOf(Howler3._howls[i]._src) >= 0) {
                remCache = false;
                break;
              }
            }
            if (cache && remCache) {
              delete cache[self._src];
            }
            Howler3.noAudio = false;
            self._state = "unloaded";
            self._sounds = [];
            self = null;
            return null;
          },
          /**
           * Listen to a custom event.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @param  {Number}   once  (INTERNAL) Marks event to fire only once.
           * @return {Howl}
           */
          on: function(event, fn, id, once) {
            var self = this;
            var events = self["_on" + event];
            if (typeof fn === "function") {
              events.push(once ? { id, fn, once } : { id, fn });
            }
            return self;
          },
          /**
           * Remove a custom event. Call without parameters to remove all events.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to remove. Leave empty to remove all.
           * @param  {Number}   id    (optional) Only remove events for this sound.
           * @return {Howl}
           */
          off: function(event, fn, id) {
            var self = this;
            var events = self["_on" + event];
            var i = 0;
            if (typeof fn === "number") {
              id = fn;
              fn = null;
            }
            if (fn || id) {
              for (i = 0; i < events.length; i++) {
                var isId = id === events[i].id;
                if (fn === events[i].fn && isId || !fn && isId) {
                  events.splice(i, 1);
                  break;
                }
              }
            } else if (event) {
              self["_on" + event] = [];
            } else {
              var keys = Object.keys(self);
              for (i = 0; i < keys.length; i++) {
                if (keys[i].indexOf("_on") === 0 && Array.isArray(self[keys[i]])) {
                  self[keys[i]] = [];
                }
              }
            }
            return self;
          },
          /**
           * Listen to a custom event and remove it once fired.
           * @param  {String}   event Event name.
           * @param  {Function} fn    Listener to call.
           * @param  {Number}   id    (optional) Only listen to events for this sound.
           * @return {Howl}
           */
          once: function(event, fn, id) {
            var self = this;
            self.on(event, fn, id, 1);
            return self;
          },
          /**
           * Emit all events of a specific type and pass the sound id.
           * @param  {String} event Event name.
           * @param  {Number} id    Sound ID.
           * @param  {Number} msg   Message to go with event.
           * @return {Howl}
           */
          _emit: function(event, id, msg) {
            var self = this;
            var events = self["_on" + event];
            for (var i = events.length - 1; i >= 0; i--) {
              if (!events[i].id || events[i].id === id || event === "load") {
                setTimeout(function(fn) {
                  fn.call(this, id, msg);
                }.bind(self, events[i].fn), 0);
                if (events[i].once) {
                  self.off(event, events[i].fn, events[i].id);
                }
              }
            }
            self._loadQueue(event);
            return self;
          },
          /**
           * Queue of actions initiated before the sound has loaded.
           * These will be called in sequence, with the next only firing
           * after the previous has finished executing (even if async like play).
           * @return {Howl}
           */
          _loadQueue: function(event) {
            var self = this;
            if (self._queue.length > 0) {
              var task = self._queue[0];
              if (task.event === event) {
                self._queue.shift();
                self._loadQueue();
              }
              if (!event) {
                task.action();
              }
            }
            return self;
          },
          /**
           * Fired when playback ends at the end of the duration.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _ended: function(sound) {
            var self = this;
            var sprite = sound._sprite;
            if (!self._webAudio && sound._node && !sound._node.paused && !sound._node.ended && sound._node.currentTime < sound._stop) {
              setTimeout(self._ended.bind(self, sound), 100);
              return self;
            }
            var loop = !!(sound._loop || self._sprite[sprite][2]);
            self._emit("end", sound._id);
            if (!self._webAudio && loop) {
              self.stop(sound._id, true).play(sound._id);
            }
            if (self._webAudio && loop) {
              self._emit("play", sound._id);
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              sound._playStart = Howler3.ctx.currentTime;
              var timeout = (sound._stop - sound._start) * 1e3 / Math.abs(sound._rate);
              self._endTimers[sound._id] = setTimeout(self._ended.bind(self, sound), timeout);
            }
            if (self._webAudio && !loop) {
              sound._paused = true;
              sound._ended = true;
              sound._seek = sound._start || 0;
              sound._rateSeek = 0;
              self._clearTimer(sound._id);
              self._cleanBuffer(sound._node);
              Howler3._autoSuspend();
            }
            if (!self._webAudio && !loop) {
              self.stop(sound._id, true);
            }
            return self;
          },
          /**
           * Clear the end timer for a sound playback.
           * @param  {Number} id The sound ID.
           * @return {Howl}
           */
          _clearTimer: function(id) {
            var self = this;
            if (self._endTimers[id]) {
              if (typeof self._endTimers[id] !== "function") {
                clearTimeout(self._endTimers[id]);
              } else {
                var sound = self._soundById(id);
                if (sound && sound._node) {
                  sound._node.removeEventListener("ended", self._endTimers[id], false);
                }
              }
              delete self._endTimers[id];
            }
            return self;
          },
          /**
           * Return the sound identified by this ID, or return null.
           * @param  {Number} id Sound ID
           * @return {Object}    Sound object or null.
           */
          _soundById: function(id) {
            var self = this;
            for (var i = 0; i < self._sounds.length; i++) {
              if (id === self._sounds[i]._id) {
                return self._sounds[i];
              }
            }
            return null;
          },
          /**
           * Return an inactive sound from the pool or create a new one.
           * @return {Sound} Sound playback object.
           */
          _inactiveSound: function() {
            var self = this;
            self._drain();
            for (var i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                return self._sounds[i].reset();
              }
            }
            return new Sound2(self);
          },
          /**
           * Drain excess inactive sounds from the pool.
           */
          _drain: function() {
            var self = this;
            var limit = self._pool;
            var cnt = 0;
            var i = 0;
            if (self._sounds.length < limit) {
              return;
            }
            for (i = 0; i < self._sounds.length; i++) {
              if (self._sounds[i]._ended) {
                cnt++;
              }
            }
            for (i = self._sounds.length - 1; i >= 0; i--) {
              if (cnt <= limit) {
                return;
              }
              if (self._sounds[i]._ended) {
                if (self._webAudio && self._sounds[i]._node) {
                  self._sounds[i]._node.disconnect(0);
                }
                self._sounds.splice(i, 1);
                cnt--;
              }
            }
          },
          /**
           * Get all ID's from the sounds pool.
           * @param  {Number} id Only return one ID if one is passed.
           * @return {Array}    Array of IDs.
           */
          _getSoundIds: function(id) {
            var self = this;
            if (typeof id === "undefined") {
              var ids = [];
              for (var i = 0; i < self._sounds.length; i++) {
                ids.push(self._sounds[i]._id);
              }
              return ids;
            } else {
              return [id];
            }
          },
          /**
           * Load the sound back into the buffer source.
           * @param  {Sound} sound The sound object to work with.
           * @return {Howl}
           */
          _refreshBuffer: function(sound) {
            var self = this;
            sound._node.bufferSource = Howler3.ctx.createBufferSource();
            sound._node.bufferSource.buffer = cache[self._src];
            if (sound._panner) {
              sound._node.bufferSource.connect(sound._panner);
            } else {
              sound._node.bufferSource.connect(sound._node);
            }
            sound._node.bufferSource.loop = sound._loop;
            if (sound._loop) {
              sound._node.bufferSource.loopStart = sound._start || 0;
              sound._node.bufferSource.loopEnd = sound._stop || 0;
            }
            sound._node.bufferSource.playbackRate.setValueAtTime(sound._rate, Howler3.ctx.currentTime);
            return self;
          },
          /**
           * Prevent memory leaks by cleaning up the buffer source after playback.
           * @param  {Object} node Sound's audio node containing the buffer source.
           * @return {Howl}
           */
          _cleanBuffer: function(node) {
            var self = this;
            var isIOS = Howler3._navigator && Howler3._navigator.vendor.indexOf("Apple") >= 0;
            if (!node.bufferSource) {
              return self;
            }
            if (Howler3._scratchBuffer && node.bufferSource) {
              node.bufferSource.onended = null;
              node.bufferSource.disconnect(0);
              if (isIOS) {
                try {
                  node.bufferSource.buffer = Howler3._scratchBuffer;
                } catch (e) {
                }
              }
            }
            node.bufferSource = null;
            return self;
          },
          /**
           * Set the source to a 0-second silence to stop any downloading (except in IE).
           * @param  {Object} node Audio node to clear.
           */
          _clearSound: function(node) {
            var checkIE = /MSIE |Trident\//.test(Howler3._navigator && Howler3._navigator.userAgent);
            if (!checkIE) {
              node.src = "data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA";
            }
          }
        };
        var Sound2 = function(howl) {
          this._parent = howl;
          this.init();
        };
        Sound2.prototype = {
          /**
           * Initialize a new Sound object.
           * @return {Sound}
           */
          init: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            parent._sounds.push(self);
            self.create();
            return self;
          },
          /**
           * Create and setup a new sound object, whether HTML5 Audio or Web Audio.
           * @return {Sound}
           */
          create: function() {
            var self = this;
            var parent = self._parent;
            var volume = Howler3._muted || self._muted || self._parent._muted ? 0 : self._volume;
            if (parent._webAudio) {
              self._node = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
              self._node.gain.setValueAtTime(volume, Howler3.ctx.currentTime);
              self._node.paused = true;
              self._node.connect(Howler3.masterGain);
            } else if (!Howler3.noAudio) {
              self._node = Howler3._obtainHtml5Audio();
              self._errorFn = self._errorListener.bind(self);
              self._node.addEventListener("error", self._errorFn, false);
              self._loadFn = self._loadListener.bind(self);
              self._node.addEventListener(Howler3._canPlayEvent, self._loadFn, false);
              self._endFn = self._endListener.bind(self);
              self._node.addEventListener("ended", self._endFn, false);
              self._node.src = parent._src;
              self._node.preload = parent._preload === true ? "auto" : parent._preload;
              self._node.volume = volume * Howler3.volume();
              self._node.load();
            }
            return self;
          },
          /**
           * Reset the parameters of this sound to the original state (for recycle).
           * @return {Sound}
           */
          reset: function() {
            var self = this;
            var parent = self._parent;
            self._muted = parent._muted;
            self._loop = parent._loop;
            self._volume = parent._volume;
            self._rate = parent._rate;
            self._seek = 0;
            self._rateSeek = 0;
            self._paused = true;
            self._ended = true;
            self._sprite = "__default";
            self._id = ++Howler3._counter;
            return self;
          },
          /**
           * HTML5 Audio error listener callback.
           */
          _errorListener: function() {
            var self = this;
            self._parent._emit("loaderror", self._id, self._node.error ? self._node.error.code : 0);
            self._node.removeEventListener("error", self._errorFn, false);
          },
          /**
           * HTML5 Audio canplaythrough listener callback.
           */
          _loadListener: function() {
            var self = this;
            var parent = self._parent;
            parent._duration = Math.ceil(self._node.duration * 10) / 10;
            if (Object.keys(parent._sprite).length === 0) {
              parent._sprite = { __default: [0, parent._duration * 1e3] };
            }
            if (parent._state !== "loaded") {
              parent._state = "loaded";
              parent._emit("load");
              parent._loadQueue();
            }
            self._node.removeEventListener(Howler3._canPlayEvent, self._loadFn, false);
          },
          /**
           * HTML5 Audio ended listener callback.
           */
          _endListener: function() {
            var self = this;
            var parent = self._parent;
            if (parent._duration === Infinity) {
              parent._duration = Math.ceil(self._node.duration * 10) / 10;
              if (parent._sprite.__default[1] === Infinity) {
                parent._sprite.__default[1] = parent._duration * 1e3;
              }
              parent._ended(self);
            }
            self._node.removeEventListener("ended", self._endFn, false);
          }
        };
        var cache = {};
        var loadBuffer = function(self) {
          var url = self._src;
          if (cache[url]) {
            self._duration = cache[url].duration;
            loadSound(self);
            return;
          }
          if (/^data:[^;]+;base64,/.test(url)) {
            var data = atob(url.split(",")[1]);
            var dataView = new Uint8Array(data.length);
            for (var i = 0; i < data.length; ++i) {
              dataView[i] = data.charCodeAt(i);
            }
            decodeAudioData(dataView.buffer, self);
          } else {
            var xhr = new XMLHttpRequest();
            xhr.open(self._xhr.method, url, true);
            xhr.withCredentials = self._xhr.withCredentials;
            xhr.responseType = "arraybuffer";
            if (self._xhr.headers) {
              Object.keys(self._xhr.headers).forEach(function(key) {
                xhr.setRequestHeader(key, self._xhr.headers[key]);
              });
            }
            xhr.onload = function() {
              var code = (xhr.status + "")[0];
              if (code !== "0" && code !== "2" && code !== "3") {
                self._emit("loaderror", null, "Failed loading audio file with status: " + xhr.status + ".");
                return;
              }
              decodeAudioData(xhr.response, self);
            };
            xhr.onerror = function() {
              if (self._webAudio) {
                self._html5 = true;
                self._webAudio = false;
                self._sounds = [];
                delete cache[url];
                self.load();
              }
            };
            safeXhrSend(xhr);
          }
        };
        var safeXhrSend = function(xhr) {
          try {
            xhr.send();
          } catch (e) {
            xhr.onerror();
          }
        };
        var decodeAudioData = function(arraybuffer, self) {
          var error = function() {
            self._emit("loaderror", null, "Decoding audio data failed.");
          };
          var success = function(buffer) {
            if (buffer && self._sounds.length > 0) {
              cache[self._src] = buffer;
              loadSound(self, buffer);
            } else {
              error();
            }
          };
          if (typeof Promise !== "undefined" && Howler3.ctx.decodeAudioData.length === 1) {
            Howler3.ctx.decodeAudioData(arraybuffer).then(success).catch(error);
          } else {
            Howler3.ctx.decodeAudioData(arraybuffer, success, error);
          }
        };
        var loadSound = function(self, buffer) {
          if (buffer && !self._duration) {
            self._duration = buffer.duration;
          }
          if (Object.keys(self._sprite).length === 0) {
            self._sprite = { __default: [0, self._duration * 1e3] };
          }
          if (self._state !== "loaded") {
            self._state = "loaded";
            self._emit("load");
            self._loadQueue();
          }
        };
        var setupAudioContext = function() {
          if (!Howler3.usingWebAudio) {
            return;
          }
          try {
            if (typeof AudioContext !== "undefined") {
              Howler3.ctx = new AudioContext();
            } else if (typeof webkitAudioContext !== "undefined") {
              Howler3.ctx = new webkitAudioContext();
            } else {
              Howler3.usingWebAudio = false;
            }
          } catch (e) {
            Howler3.usingWebAudio = false;
          }
          if (!Howler3.ctx) {
            Howler3.usingWebAudio = false;
          }
          var iOS = /iP(hone|od|ad)/.test(Howler3._navigator && Howler3._navigator.platform);
          var appVersion = Howler3._navigator && Howler3._navigator.appVersion.match(/OS (\d+)_(\d+)_?(\d+)?/);
          var version = appVersion ? parseInt(appVersion[1], 10) : null;
          if (iOS && version && version < 9) {
            var safari = /safari/.test(Howler3._navigator && Howler3._navigator.userAgent.toLowerCase());
            if (Howler3._navigator && !safari) {
              Howler3.usingWebAudio = false;
            }
          }
          if (Howler3.usingWebAudio) {
            Howler3.masterGain = typeof Howler3.ctx.createGain === "undefined" ? Howler3.ctx.createGainNode() : Howler3.ctx.createGain();
            Howler3.masterGain.gain.setValueAtTime(Howler3._muted ? 0 : Howler3._volume, Howler3.ctx.currentTime);
            Howler3.masterGain.connect(Howler3.ctx.destination);
          }
          Howler3._setup();
        };
        if (typeof define === "function" && define.amd) {
          define([], function() {
            return {
              Howler: Howler3,
              Howl: Howl3
            };
          });
        }
        if (typeof exports !== "undefined") {
          exports.Howler = Howler3;
          exports.Howl = Howl3;
        }
        if (typeof global !== "undefined") {
          global.HowlerGlobal = HowlerGlobal2;
          global.Howler = Howler3;
          global.Howl = Howl3;
          global.Sound = Sound2;
        } else if (typeof window !== "undefined") {
          window.HowlerGlobal = HowlerGlobal2;
          window.Howler = Howler3;
          window.Howl = Howl3;
          window.Sound = Sound2;
        }
      })();
      (function() {
        "use strict";
        HowlerGlobal.prototype._pos = [0, 0, 0];
        HowlerGlobal.prototype._orientation = [0, 0, -1, 0, 1, 0];
        HowlerGlobal.prototype.stereo = function(pan) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          for (var i = self._howls.length - 1; i >= 0; i--) {
            self._howls[i].stereo(pan);
          }
          return self;
        };
        HowlerGlobal.prototype.pos = function(x, y, z) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          y = typeof y !== "number" ? self._pos[1] : y;
          z = typeof z !== "number" ? self._pos[2] : z;
          if (typeof x === "number") {
            self._pos = [x, y, z];
            if (typeof self.ctx.listener.positionX !== "undefined") {
              self.ctx.listener.positionX.setTargetAtTime(self._pos[0], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionY.setTargetAtTime(self._pos[1], Howler.ctx.currentTime, 0.1);
              self.ctx.listener.positionZ.setTargetAtTime(self._pos[2], Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setPosition(self._pos[0], self._pos[1], self._pos[2]);
            }
          } else {
            return self._pos;
          }
          return self;
        };
        HowlerGlobal.prototype.orientation = function(x, y, z, xUp, yUp, zUp) {
          var self = this;
          if (!self.ctx || !self.ctx.listener) {
            return self;
          }
          var or = self._orientation;
          y = typeof y !== "number" ? or[1] : y;
          z = typeof z !== "number" ? or[2] : z;
          xUp = typeof xUp !== "number" ? or[3] : xUp;
          yUp = typeof yUp !== "number" ? or[4] : yUp;
          zUp = typeof zUp !== "number" ? or[5] : zUp;
          if (typeof x === "number") {
            self._orientation = [x, y, z, xUp, yUp, zUp];
            if (typeof self.ctx.listener.forwardX !== "undefined") {
              self.ctx.listener.forwardX.setTargetAtTime(x, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardY.setTargetAtTime(y, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.forwardZ.setTargetAtTime(z, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upX.setTargetAtTime(xUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upY.setTargetAtTime(yUp, Howler.ctx.currentTime, 0.1);
              self.ctx.listener.upZ.setTargetAtTime(zUp, Howler.ctx.currentTime, 0.1);
            } else {
              self.ctx.listener.setOrientation(x, y, z, xUp, yUp, zUp);
            }
          } else {
            return or;
          }
          return self;
        };
        Howl.prototype.init = /* @__PURE__ */ (function(_super) {
          return function(o) {
            var self = this;
            self._orientation = o.orientation || [1, 0, 0];
            self._stereo = o.stereo || null;
            self._pos = o.pos || null;
            self._pannerAttr = {
              coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : 360,
              coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : 360,
              coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : 0,
              distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : "inverse",
              maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : 1e4,
              panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : "HRTF",
              refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : 1,
              rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : 1
            };
            self._onstereo = o.onstereo ? [{ fn: o.onstereo }] : [];
            self._onpos = o.onpos ? [{ fn: o.onpos }] : [];
            self._onorientation = o.onorientation ? [{ fn: o.onorientation }] : [];
            return _super.call(this, o);
          };
        })(Howl.prototype.init);
        Howl.prototype.stereo = function(pan, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "stereo",
              action: function() {
                self.stereo(pan, id);
              }
            });
            return self;
          }
          var pannerType = typeof Howler.ctx.createStereoPanner === "undefined" ? "spatial" : "stereo";
          if (typeof id === "undefined") {
            if (typeof pan === "number") {
              self._stereo = pan;
              self._pos = [pan, 0, 0];
            } else {
              return self._stereo;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof pan === "number") {
                sound._stereo = pan;
                sound._pos = [pan, 0, 0];
                if (sound._node) {
                  sound._pannerAttr.panningModel = "equalpower";
                  if (!sound._panner || !sound._panner.pan) {
                    setupPanner(sound, pannerType);
                  }
                  if (pannerType === "spatial") {
                    if (typeof sound._panner.positionX !== "undefined") {
                      sound._panner.positionX.setValueAtTime(pan, Howler.ctx.currentTime);
                      sound._panner.positionY.setValueAtTime(0, Howler.ctx.currentTime);
                      sound._panner.positionZ.setValueAtTime(0, Howler.ctx.currentTime);
                    } else {
                      sound._panner.setPosition(pan, 0, 0);
                    }
                  } else {
                    sound._panner.pan.setValueAtTime(pan, Howler.ctx.currentTime);
                  }
                }
                self._emit("stereo", sound._id);
              } else {
                return sound._stereo;
              }
            }
          }
          return self;
        };
        Howl.prototype.pos = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "pos",
              action: function() {
                self.pos(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? 0 : y;
          z = typeof z !== "number" ? -0.5 : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._pos = [x, y, z];
            } else {
              return self._pos;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._pos = [x, y, z];
                if (sound._node) {
                  if (!sound._panner || sound._panner.pan) {
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.positionX !== "undefined") {
                    sound._panner.positionX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.positionY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.positionZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setPosition(x, y, z);
                  }
                }
                self._emit("pos", sound._id);
              } else {
                return sound._pos;
              }
            }
          }
          return self;
        };
        Howl.prototype.orientation = function(x, y, z, id) {
          var self = this;
          if (!self._webAudio) {
            return self;
          }
          if (self._state !== "loaded") {
            self._queue.push({
              event: "orientation",
              action: function() {
                self.orientation(x, y, z, id);
              }
            });
            return self;
          }
          y = typeof y !== "number" ? self._orientation[1] : y;
          z = typeof z !== "number" ? self._orientation[2] : z;
          if (typeof id === "undefined") {
            if (typeof x === "number") {
              self._orientation = [x, y, z];
            } else {
              return self._orientation;
            }
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            var sound = self._soundById(ids[i]);
            if (sound) {
              if (typeof x === "number") {
                sound._orientation = [x, y, z];
                if (sound._node) {
                  if (!sound._panner) {
                    if (!sound._pos) {
                      sound._pos = self._pos || [0, 0, -0.5];
                    }
                    setupPanner(sound, "spatial");
                  }
                  if (typeof sound._panner.orientationX !== "undefined") {
                    sound._panner.orientationX.setValueAtTime(x, Howler.ctx.currentTime);
                    sound._panner.orientationY.setValueAtTime(y, Howler.ctx.currentTime);
                    sound._panner.orientationZ.setValueAtTime(z, Howler.ctx.currentTime);
                  } else {
                    sound._panner.setOrientation(x, y, z);
                  }
                }
                self._emit("orientation", sound._id);
              } else {
                return sound._orientation;
              }
            }
          }
          return self;
        };
        Howl.prototype.pannerAttr = function() {
          var self = this;
          var args = arguments;
          var o, id, sound;
          if (!self._webAudio) {
            return self;
          }
          if (args.length === 0) {
            return self._pannerAttr;
          } else if (args.length === 1) {
            if (typeof args[0] === "object") {
              o = args[0];
              if (typeof id === "undefined") {
                if (!o.pannerAttr) {
                  o.pannerAttr = {
                    coneInnerAngle: o.coneInnerAngle,
                    coneOuterAngle: o.coneOuterAngle,
                    coneOuterGain: o.coneOuterGain,
                    distanceModel: o.distanceModel,
                    maxDistance: o.maxDistance,
                    refDistance: o.refDistance,
                    rolloffFactor: o.rolloffFactor,
                    panningModel: o.panningModel
                  };
                }
                self._pannerAttr = {
                  coneInnerAngle: typeof o.pannerAttr.coneInnerAngle !== "undefined" ? o.pannerAttr.coneInnerAngle : self._coneInnerAngle,
                  coneOuterAngle: typeof o.pannerAttr.coneOuterAngle !== "undefined" ? o.pannerAttr.coneOuterAngle : self._coneOuterAngle,
                  coneOuterGain: typeof o.pannerAttr.coneOuterGain !== "undefined" ? o.pannerAttr.coneOuterGain : self._coneOuterGain,
                  distanceModel: typeof o.pannerAttr.distanceModel !== "undefined" ? o.pannerAttr.distanceModel : self._distanceModel,
                  maxDistance: typeof o.pannerAttr.maxDistance !== "undefined" ? o.pannerAttr.maxDistance : self._maxDistance,
                  refDistance: typeof o.pannerAttr.refDistance !== "undefined" ? o.pannerAttr.refDistance : self._refDistance,
                  rolloffFactor: typeof o.pannerAttr.rolloffFactor !== "undefined" ? o.pannerAttr.rolloffFactor : self._rolloffFactor,
                  panningModel: typeof o.pannerAttr.panningModel !== "undefined" ? o.pannerAttr.panningModel : self._panningModel
                };
              }
            } else {
              sound = self._soundById(parseInt(args[0], 10));
              return sound ? sound._pannerAttr : self._pannerAttr;
            }
          } else if (args.length === 2) {
            o = args[0];
            id = parseInt(args[1], 10);
          }
          var ids = self._getSoundIds(id);
          for (var i = 0; i < ids.length; i++) {
            sound = self._soundById(ids[i]);
            if (sound) {
              var pa = sound._pannerAttr;
              pa = {
                coneInnerAngle: typeof o.coneInnerAngle !== "undefined" ? o.coneInnerAngle : pa.coneInnerAngle,
                coneOuterAngle: typeof o.coneOuterAngle !== "undefined" ? o.coneOuterAngle : pa.coneOuterAngle,
                coneOuterGain: typeof o.coneOuterGain !== "undefined" ? o.coneOuterGain : pa.coneOuterGain,
                distanceModel: typeof o.distanceModel !== "undefined" ? o.distanceModel : pa.distanceModel,
                maxDistance: typeof o.maxDistance !== "undefined" ? o.maxDistance : pa.maxDistance,
                refDistance: typeof o.refDistance !== "undefined" ? o.refDistance : pa.refDistance,
                rolloffFactor: typeof o.rolloffFactor !== "undefined" ? o.rolloffFactor : pa.rolloffFactor,
                panningModel: typeof o.panningModel !== "undefined" ? o.panningModel : pa.panningModel
              };
              var panner = sound._panner;
              if (!panner) {
                if (!sound._pos) {
                  sound._pos = self._pos || [0, 0, -0.5];
                }
                setupPanner(sound, "spatial");
                panner = sound._panner;
              }
              panner.coneInnerAngle = pa.coneInnerAngle;
              panner.coneOuterAngle = pa.coneOuterAngle;
              panner.coneOuterGain = pa.coneOuterGain;
              panner.distanceModel = pa.distanceModel;
              panner.maxDistance = pa.maxDistance;
              panner.refDistance = pa.refDistance;
              panner.rolloffFactor = pa.rolloffFactor;
              panner.panningModel = pa.panningModel;
            }
          }
          return self;
        };
        Sound.prototype.init = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            _super.call(this);
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            }
          };
        })(Sound.prototype.init);
        Sound.prototype.reset = /* @__PURE__ */ (function(_super) {
          return function() {
            var self = this;
            var parent = self._parent;
            self._orientation = parent._orientation;
            self._stereo = parent._stereo;
            self._pos = parent._pos;
            self._pannerAttr = parent._pannerAttr;
            if (self._stereo) {
              parent.stereo(self._stereo);
            } else if (self._pos) {
              parent.pos(self._pos[0], self._pos[1], self._pos[2], self._id);
            } else if (self._panner) {
              self._panner.disconnect(0);
              self._panner = void 0;
              parent._refreshBuffer(self);
            }
            return _super.call(this);
          };
        })(Sound.prototype.reset);
        var setupPanner = function(sound, type) {
          type = type || "spatial";
          if (type === "spatial") {
            sound._panner = Howler.ctx.createPanner();
            sound._panner.coneInnerAngle = sound._pannerAttr.coneInnerAngle;
            sound._panner.coneOuterAngle = sound._pannerAttr.coneOuterAngle;
            sound._panner.coneOuterGain = sound._pannerAttr.coneOuterGain;
            sound._panner.distanceModel = sound._pannerAttr.distanceModel;
            sound._panner.maxDistance = sound._pannerAttr.maxDistance;
            sound._panner.refDistance = sound._pannerAttr.refDistance;
            sound._panner.rolloffFactor = sound._pannerAttr.rolloffFactor;
            sound._panner.panningModel = sound._pannerAttr.panningModel;
            if (typeof sound._panner.positionX !== "undefined") {
              sound._panner.positionX.setValueAtTime(sound._pos[0], Howler.ctx.currentTime);
              sound._panner.positionY.setValueAtTime(sound._pos[1], Howler.ctx.currentTime);
              sound._panner.positionZ.setValueAtTime(sound._pos[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setPosition(sound._pos[0], sound._pos[1], sound._pos[2]);
            }
            if (typeof sound._panner.orientationX !== "undefined") {
              sound._panner.orientationX.setValueAtTime(sound._orientation[0], Howler.ctx.currentTime);
              sound._panner.orientationY.setValueAtTime(sound._orientation[1], Howler.ctx.currentTime);
              sound._panner.orientationZ.setValueAtTime(sound._orientation[2], Howler.ctx.currentTime);
            } else {
              sound._panner.setOrientation(sound._orientation[0], sound._orientation[1], sound._orientation[2]);
            }
          } else {
            sound._panner = Howler.ctx.createStereoPanner();
            sound._panner.pan.setValueAtTime(sound._stereo, Howler.ctx.currentTime);
          }
          sound._panner.connect(sound._node);
          if (!sound._paused) {
            sound._parent.pause(sound._id, true).play(sound._id, true);
          }
        };
      })();
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/DerbyScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/racers.ts
  var RACERS = [
    { id: 1, name: "Red Rocket", shortName: "Red", colorHex: "#e63946", colorNum: 15087942, stripeHex: "#ffffff", chassis: "car_rocket" },
    { id: 2, name: "Blue Bolt", shortName: "Blue", colorHex: "#2b7de9", colorNum: 2850281, stripeHex: "#ffe066", chassis: "car_bullet" },
    { id: 3, name: "Sunny Bee", shortName: "Sunny", colorHex: "#f5b82e", colorNum: 16103470, stripeHex: "#231811", chassis: "car_roadster" },
    { id: 4, name: "Mint Comet", shortName: "Mint", colorHex: "#2ec486", colorNum: 3064966, stripeHex: "#ffffff", chassis: "car_rocket" },
    { id: 5, name: "Berry Zoom", shortName: "Berry", colorHex: "#c4459c", colorNum: 12862876, stripeHex: "#ffe89e", chassis: "car_bullet" },
    { id: 6, name: "Tangerine", shortName: "Tangy", colorHex: "#f47421", colorNum: 16020513, stripeHex: "#ffffff", chassis: "car_roadster" },
    { id: 7, name: "Sky Flyer", shortName: "Sky", colorHex: "#38bdf8", colorNum: 3718648, stripeHex: "#1e3a8a", chassis: "car_rocket" },
    { id: 8, name: "Grape Pop", shortName: "Grape", colorHex: "#7c4dff", colorNum: 8146431, stripeHex: "#fef08a", chassis: "car_bullet" },
    { id: 9, name: "Lime Spark", shortName: "Lime", colorHex: "#7cc623", colorNum: 8177187, stripeHex: "#ffffff", chassis: "car_roadster" },
    { id: 10, name: "Coral Dash", shortName: "Coral", colorHex: "#ff6b6b", colorNum: 16739179, stripeHex: "#fff3b0", chassis: "car_rocket" },
    { id: 11, name: "Teal Flash", shortName: "Teal", colorHex: "#14b8a6", colorNum: 1357990, stripeHex: "#ffffff", chassis: "car_bullet" },
    { id: 12, name: "Gold Star", shortName: "Gold", colorHex: "#eab308", colorNum: 15381256, stripeHex: "#b91c1c", chassis: "car_roadster" },
    { id: 13, name: "Plum Turbo", shortName: "Plum", colorHex: "#9333ea", colorNum: 9647082, stripeHex: "#ffffff", chassis: "car_rocket" },
    { id: 14, name: "Peach Jet", shortName: "Peach", colorHex: "#fb923c", colorNum: 16486972, stripeHex: "#7c2d12", chassis: "car_bullet" },
    { id: 15, name: "Aqua Dart", shortName: "Aqua", colorHex: "#06b6d4", colorNum: 440020, stripeHex: "#ffffff", chassis: "car_roadster" },
    { id: 16, name: "Rose Racer", shortName: "Rose", colorHex: "#f43f5e", colorNum: 16007006, stripeHex: "#fef08a", chassis: "car_rocket" },
    { id: 17, name: "Indigo Kid", shortName: "Indigo", colorHex: "#4f46e5", colorNum: 5195493, stripeHex: "#ffffff", chassis: "car_bullet" },
    { id: 18, name: "Jade Streak", shortName: "Jade", colorHex: "#10b981", colorNum: 1096065, stripeHex: "#fef08a", chassis: "car_roadster" },
    { id: 19, name: "Amber Ace", shortName: "Amber", colorHex: "#d97706", colorNum: 14251782, stripeHex: "#ffffff", chassis: "car_rocket" },
    { id: 20, name: "Cherry Whiz", shortName: "Cherry", colorHex: "#dc2626", colorNum: 14427686, stripeHex: "#fde047", chassis: "car_bullet" }
  ];
  function getRacerById(id) {
    return RACERS.find((r) => r.id === id) ?? RACERS[0];
  }

  // src/data/puzzles.ts
  function formatOrdinal(n) {
    const mod100 = n % 100;
    if (mod100 >= 11 && mod100 <= 13) return `${n}th`;
    switch (n % 10) {
      case 1:
        return `${n}st`;
      case 2:
        return `${n}nd`;
      case 3:
        return `${n}rd`;
      default:
        return `${n}th`;
    }
  }
  function buildRelativeClue(target, totalSlots, anchorSet, seed) {
    const candidates = [];
    if (target === 1) {
      candidates.push({
        targetOrdinal: 1,
        clueHtml: `Crossed in <strong>1st place</strong>!`,
        cluePlain: `Crossed in 1st place!`
      });
    }
    if (target === totalSlots) {
      candidates.push({
        targetOrdinal: target,
        clueHtml: `Finished in <strong>${formatOrdinal(target)}</strong> (last place)!`,
        cluePlain: `Finished in ${formatOrdinal(target)} (last place)!`
      });
    }
    if (anchorSet.has(target + 1)) {
      const ref = formatOrdinal(target + 1);
      candidates.push({
        targetOrdinal: target,
        clueHtml: `<strong>Directly before</strong> the <strong>${ref}</strong> car.`,
        cluePlain: `Directly before the ${ref} car.`
      });
    }
    if (anchorSet.has(target - 1)) {
      const ref = formatOrdinal(target - 1);
      candidates.push({
        targetOrdinal: target,
        clueHtml: `<strong>Directly behind</strong> the <strong>${ref}</strong> car.`,
        cluePlain: `Directly behind the ${ref} car.`
      });
    }
    if (anchorSet.has(target - 1) && anchorSet.has(target + 1)) {
      const before = formatOrdinal(target - 1);
      const after = formatOrdinal(target + 1);
      candidates.push({
        targetOrdinal: target,
        clueHtml: `Right <strong>between ${before} and ${after}</strong>.`,
        cluePlain: `Right between ${before} and ${after}.`
      });
    }
    for (const offset of [2, 3]) {
      if (anchorSet.has(target - offset)) {
        const ref = formatOrdinal(target - offset);
        const ordOff = formatOrdinal(offset);
        candidates.push({
          targetOrdinal: target,
          clueHtml: `<strong>${ordOff} behind</strong> the <strong>${ref}</strong> car.`,
          cluePlain: `${ordOff} behind the ${ref} car.`
        });
      }
    }
    if (anchorSet.has(target + 2)) {
      const ref = formatOrdinal(target + 2);
      candidates.push({
        targetOrdinal: target,
        clueHtml: `<strong>2 spots before</strong> the <strong>${ref}</strong> car.`,
        cluePlain: `2 spots before the ${ref} car.`
      });
    }
    if (candidates.length === 0) {
      return {
        targetOrdinal: target,
        clueHtml: `Finished in <strong>${formatOrdinal(target)}</strong> place.`,
        cluePlain: `Finished in ${formatOrdinal(target)} place.`
      };
    }
    return candidates[Math.abs(seed) % candidates.length];
  }
  function seededShuffle(arr, seed) {
    const out = [...arr];
    let s = seed | 0;
    for (let i = out.length - 1; i > 0; i--) {
      s = s * 1664525 + 1013904223 | 0;
      const j = Math.abs(s) % (i + 1);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  }
  function buildLevelPuzzle(levelIndex) {
    if (levelIndex === 0) {
      return {
        levelIndex: 0,
        heatNumber: 1,
        title: "Warm-Up Heat",
        rangeLabel: "1st\u20135th",
        totalSlots: 5,
        anchors: [
          { racerId: 4, ordinal: 2 },
          { racerId: 5, ordinal: 4 }
        ],
        clues: [
          {
            racerId: 1,
            targetOrdinal: 1,
            clueHtml: `Finished in <strong>1st place</strong> (Winner!).`,
            cluePlain: `Finished in 1st place (Winner!).`
          },
          {
            racerId: 2,
            targetOrdinal: 3,
            clueHtml: `Right <strong>between 2nd and 4th</strong>.`,
            cluePlain: `Right between 2nd and 4th.`
          },
          {
            racerId: 3,
            targetOrdinal: 5,
            clueHtml: `<strong>Directly behind</strong> the <strong>4th</strong> car.`,
            cluePlain: `Directly behind the 4th car.`
          }
        ]
      };
    }
    if (levelIndex === 1) {
      return {
        levelIndex: 1,
        heatNumber: 2,
        title: "Grandstand Sprint",
        rangeLabel: "1st\u201310th",
        totalSlots: 10,
        anchors: [
          { racerId: 5, ordinal: 2 },
          { racerId: 6, ordinal: 3 },
          { racerId: 7, ordinal: 5 },
          { racerId: 8, ordinal: 6 },
          { racerId: 9, ordinal: 7 },
          { racerId: 10, ordinal: 10 }
        ],
        clues: [
          {
            racerId: 1,
            targetOrdinal: 1,
            clueHtml: `<strong>Directly before</strong> the <strong>2nd</strong> car.`,
            cluePlain: `Directly before the 2nd car.`
          },
          {
            racerId: 2,
            targetOrdinal: 4,
            clueHtml: `<strong>2nd behind</strong> the <strong>2nd</strong> car.`,
            cluePlain: `2nd behind the 2nd car.`
          },
          {
            racerId: 3,
            targetOrdinal: 8,
            clueHtml: `<strong>3rd behind</strong> the <strong>5th</strong> car.`,
            cluePlain: `3rd behind the 5th car.`
          },
          {
            racerId: 4,
            targetOrdinal: 9,
            clueHtml: `<strong>Directly before</strong> the <strong>10th</strong> car.`,
            cluePlain: `Directly before the 10th car.`
          }
        ]
      };
    }
    if (levelIndex === 2) {
      const activeOrdinals = /* @__PURE__ */ new Set([2, 6, 11, 13, 15]);
      const anchors2 = [];
      let anchorRacer = 6;
      for (let ord = 1; ord <= 15; ord++) {
        if (!activeOrdinals.has(ord)) {
          anchors2.push({ racerId: anchorRacer++, ordinal: ord });
        }
      }
      return {
        levelIndex: 2,
        heatNumber: 3,
        title: "Soapbox Classic",
        rangeLabel: "1st\u201315th",
        totalSlots: 15,
        anchors: anchors2,
        clues: [
          {
            racerId: 1,
            targetOrdinal: 2,
            clueHtml: `<strong>Directly behind</strong> the <strong>1st</strong> car.`,
            cluePlain: `Directly behind the 1st car.`
          },
          {
            racerId: 2,
            targetOrdinal: 6,
            clueHtml: `<strong>2nd behind</strong> the <strong>4th</strong> car.`,
            cluePlain: `2nd behind the 4th car.`
          },
          {
            racerId: 3,
            targetOrdinal: 11,
            clueHtml: `<strong>Directly before</strong> the <strong>12th</strong> car.`,
            cluePlain: `Directly before the 12th car.`
          },
          {
            racerId: 4,
            targetOrdinal: 13,
            clueHtml: `<strong>3rd behind</strong> the <strong>10th</strong> car.`,
            cluePlain: `3rd behind the 10th car.`
          },
          {
            racerId: 5,
            targetOrdinal: 15,
            clueHtml: `<strong>Directly behind</strong> the <strong>14th</strong> car.`,
            cluePlain: `Directly behind the 14th car.`
          }
        ]
      };
    }
    if (levelIndex === 3) {
      const activeOrdinals = /* @__PURE__ */ new Set([1, 8, 11, 15, 18, 20]);
      const anchors2 = [];
      let anchorRacer = 7;
      for (let ord = 1; ord <= 20; ord++) {
        if (!activeOrdinals.has(ord)) {
          anchors2.push({ racerId: anchorRacer++, ordinal: ord });
        }
      }
      return {
        levelIndex: 3,
        heatNumber: 4,
        title: "Grand Derby Finale",
        rangeLabel: "1st\u201320th",
        totalSlots: 20,
        anchors: anchors2,
        clues: [
          {
            racerId: 1,
            targetOrdinal: 1,
            clueHtml: `Crossed in <strong>1st place</strong> (Champion!).`,
            cluePlain: `Crossed in 1st place (Champion!).`
          },
          {
            racerId: 2,
            targetOrdinal: 8,
            clueHtml: `<strong>3rd behind</strong> the <strong>5th</strong> car.`,
            cluePlain: `3rd behind the 5th car.`
          },
          {
            racerId: 3,
            targetOrdinal: 11,
            clueHtml: `<strong>Directly before</strong> the <strong>12th</strong> car.`,
            cluePlain: `Directly before the 12th car.`
          },
          {
            racerId: 4,
            targetOrdinal: 15,
            clueHtml: `<strong>2nd behind</strong> the <strong>13th</strong> car.`,
            cluePlain: `2nd behind the 13th car.`
          },
          {
            racerId: 5,
            targetOrdinal: 18,
            clueHtml: `Right <strong>between 17th and 19th</strong>.`,
            cluePlain: `Right between 17th and 19th.`
          },
          {
            racerId: 6,
            targetOrdinal: 20,
            clueHtml: `<strong>Directly behind</strong> the <strong>19th</strong> car.`,
            cluePlain: `Directly behind the 19th car.`
          }
        ]
      };
    }
    const seed = (levelIndex + 1) * 7919 + Date.now() % 1e4;
    const totalSlots = 20;
    const activeCount = 6;
    const allOrdinals = Array.from({ length: totalSlots }, (_, i) => i + 1);
    const shuffledOrdinals = seededShuffle(allOrdinals, seed);
    const chosenTargets = shuffledOrdinals.slice(0, activeCount).sort((a, b) => a - b);
    const targetSet = new Set(chosenTargets);
    const anchorSet = new Set(allOrdinals.filter((o) => !targetSet.has(o)));
    const shuffledRacers = seededShuffle(RACERS.map((r) => r.id), seed + 37);
    const activeRacerIds = shuffledRacers.slice(0, activeCount);
    const anchorRacerIds = shuffledRacers.slice(activeCount, totalSlots);
    const anchors = [];
    let ai = 0;
    for (let ord = 1; ord <= totalSlots; ord++) {
      if (anchorSet.has(ord)) {
        anchors.push({ racerId: anchorRacerIds[ai++], ordinal: ord });
      }
    }
    const clues = chosenTargets.map((targetOrd, idx) => {
      const spec = buildRelativeClue(targetOrd, totalSlots, anchorSet, seed + idx * 13);
      return {
        racerId: activeRacerIds[idx],
        targetOrdinal: spec.targetOrdinal,
        clueHtml: spec.clueHtml,
        cluePlain: spec.cluePlain
      };
    });
    return {
      levelIndex,
      heatNumber: levelIndex + 1,
      title: `Derby Remix #${levelIndex - 3}`,
      rangeLabel: "1st\u201320th",
      totalSlots,
      anchors,
      clues
    };
  }

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var DerbyAudioManager = class {
    bgm = null;
    sfx = {};
    unlocked = false;
    muted = false;
    init(initialMuted = false) {
      this.muted = initialMuted;
      import_howler.Howler.mute(this.muted);
      if (!this.bgm) {
        this.bgm = new import_howler.Howl({
          src: ["assets/audio/derby_theme.mp3"],
          loop: true,
          volume: 0.34,
          preload: true
        });
      }
      const sfxMap = {
        snap: { src: "assets/audio/sfx_snap.wav", vol: 0.58 },
        pickup: { src: "assets/audio/sfx_pickup.wav", vol: 0.45 },
        honk: { src: "assets/audio/sfx_honk.wav", vol: 0.48 },
        camera: { src: "assets/audio/sfx_camera.wav", vol: 0.65 },
        error: { src: "assets/audio/sfx_error.wav", vol: 0.55 },
        bird: { src: "assets/audio/sfx_bird.wav", vol: 0.62 },
        victory: { src: "assets/audio/sfx_victory.wav", vol: 0.72 },
        click: { src: "assets/audio/sfx_click.wav", vol: 0.42 }
      };
      Object.keys(sfxMap).forEach((key) => {
        if (!this.sfx[key]) {
          this.sfx[key] = new import_howler.Howl({
            src: [sfxMap[key].src],
            volume: sfxMap[key].vol,
            preload: true
          });
        }
      });
    }
    unlockAndStartMusic() {
      if (!this.unlocked) {
        this.unlocked = true;
        if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
          import_howler.Howler.ctx.resume().catch(() => {
          });
        }
      }
      if (this.bgm && !this.bgm.playing() && !this.muted) {
        this.bgm.play();
      }
    }
    play(name, rate = 1) {
      if (this.muted || !this.unlocked) return;
      const sound = this.sfx[name];
      if (!sound) return;
      const id = sound.play();
      if (rate !== 1) {
        sound.rate(rate, id);
      }
    }
    setMuted(muted) {
      this.muted = muted;
      import_howler.Howler.mute(muted);
      if (!muted && this.unlocked && this.bgm && !this.bgm.playing()) {
        this.bgm.play();
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
  };
  var derbyAudio = new DerbyAudioManager();

  // src/platform.ts
  var STORAGE_KEY = "soapbox_derby_dash_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    highestLevelUnlocked: 0,
    bestScores: {},
    muted: false
  };
  function normalizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, bestScores: {} };
    }
    const parsed = raw;
    return {
      highestLevelUnlocked: typeof parsed.highestLevelUnlocked === "number" ? parsed.highestLevelUnlocked : 0,
      bestScores: parsed.bestScores && typeof parsed.bestScores === "object" ? { ...parsed.bestScores } : {},
      muted: Boolean(parsed.muted)
    };
  }
  async function loadSaveData() {
    if (window.pillowfort?.storage) {
      try {
        const result = await Promise.race([
          window.pillowfort.storage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        return normalizeSave(result ?? memoryFallback.get(STORAGE_KEY));
      } catch {
        return normalizeSave(memoryFallback.get(STORAGE_KEY));
      }
    }
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return normalizeSave(memoryFallback.get(STORAGE_KEY));
      return normalizeSave(JSON.parse(raw));
    } catch {
      return normalizeSave(memoryFallback.get(STORAGE_KEY));
    }
  }
  async function persistSaveData(data) {
    const snapshot = {
      highestLevelUnlocked: data.highestLevelUnlocked,
      bestScores: { ...data.bestScores },
      muted: data.muted
    };
    memoryFallback.set(STORAGE_KEY, snapshot);
    if (window.pillowfort?.storage) {
      try {
        await window.pillowfort.storage.set(STORAGE_KEY, snapshot);
        return;
      } catch {
      }
    }
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
    } catch {
    }
  }
  function vibratePulse(ms = 14) {
    try {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(ms);
      }
    } catch {
    }
  }
  function isCoarsePointer() {
    try {
      return window.matchMedia("(pointer: coarse)").matches;
    } catch {
      return false;
    }
  }

  // src/hud.ts
  var DerbyHud = class {
    titleScreen = document.getElementById("title-screen");
    hudTop = document.getElementById("hud-top");
    clueClipboard = document.getElementById("clue-clipboard");
    clueList = document.getElementById("clue-list");
    levelBadge = document.getElementById("hud-level-badge");
    scoreBadge = document.getElementById("hud-score-badge");
    timerBadge = document.getElementById("hud-timer-badge");
    hintBadge = document.getElementById("hud-hint-badge");
    placedCountEl = document.getElementById("hud-placed-count");
    btnStart = document.getElementById("btn-start-game");
    btnPhotoFinish = document.getElementById("btn-photo-finish");
    btnMute = document.getElementById("btn-mute");
    btnNextHeat = document.getElementById("btn-next-heat");
    controlTip = document.getElementById("control-tip");
    toastEl = document.getElementById("feedback-toast");
    victoryModal = document.getElementById("victory-modal");
    victoryTitle = document.getElementById("victory-title");
    victoryStars = document.getElementById("victory-stars");
    victoryMsg = document.getElementById("victory-msg");
    victoryScore = document.getElementById("victory-score");
    victoryMistakes = document.getElementById("victory-mistakes");
    btnReplay = document.getElementById("btn-replay-level");
    btnNextLevel = document.getElementById("btn-next-level");
    toastTimer = null;
    clueCardMap = /* @__PURE__ */ new Map();
    callbacks;
    constructor(callbacks) {
      this.callbacks = callbacks;
      if (isCoarsePointer()) {
        this.controlTip.textContent = "Drag a car or tap a car, then tap its numbered spot!";
      } else {
        this.controlTip.textContent = "Drag cars or click a car, then click its numbered spot!";
      }
      this.btnStart.addEventListener("click", (e) => {
        e.stopPropagation();
        this.callbacks.onStartGame();
      });
      this.titleScreen.addEventListener("click", () => {
        this.callbacks.onStartGame();
      });
      this.btnPhotoFinish.addEventListener("click", () => this.callbacks.onPhotoFinish());
      this.btnMute.addEventListener("click", () => this.callbacks.onToggleMute());
      this.btnNextHeat.addEventListener("click", () => this.callbacks.onCycleHeat());
      this.levelBadge.addEventListener("click", () => this.callbacks.onCycleHeat());
      this.btnReplay.addEventListener("click", () => this.callbacks.onReplayLevel());
      this.btnNextLevel.addEventListener("click", () => this.callbacks.onNextLevel());
    }
    showTitle() {
      this.titleScreen.classList.remove("hidden");
      this.hudTop.classList.add("hidden");
      this.clueClipboard.classList.add("hidden");
      this.victoryModal.classList.add("hidden");
    }
    showGameplay() {
      this.titleScreen.classList.add("hidden");
      this.hudTop.classList.remove("hidden");
      this.clueClipboard.classList.remove("hidden");
      this.victoryModal.classList.add("hidden");
    }
    getClipboardWidth() {
      if (this.clueClipboard.classList.contains("hidden")) return 0;
      const rect = this.clueClipboard.getBoundingClientRect();
      return rect.width > 0 ? rect.width + 18 : 260;
    }
    setMuted(muted) {
      this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
    }
    renderLevel(puzzle) {
      this.levelBadge.textContent = `HEAT ${puzzle.heatNumber} \xB7 ${puzzle.rangeLabel}`;
      this.clueList.innerHTML = "";
      this.clueCardMap.clear();
      for (const clue of puzzle.clues) {
        const racer = getRacerById(clue.racerId);
        const card = document.createElement("button");
        card.type = "button";
        card.className = "clue-card interactive";
        card.dataset.racerId = String(clue.racerId);
        card.innerHTML = `
        <span class="clue-swatch" style="background:${racer.colorHex};">${racer.id}</span>
        <span class="clue-text-wrap">
          <span class="clue-racer-name">
            <span>${racer.name}</span>
            <span class="clue-status-tag" data-role="tag">Pit</span>
          </span>
          <span class="clue-body">${clue.clueHtml}</span>
        </span>
      `;
        card.addEventListener("click", () => this.callbacks.onSelectClueRacer(clue.racerId));
        this.clueList.appendChild(card);
        this.clueCardMap.set(clue.racerId, card);
      }
    }
    updateStats(params) {
      this.scoreBadge.textContent = `\u2605 ${Math.max(0, Math.round(params.score))}`;
      const totalSec = Math.floor(params.elapsedSec);
      const mins = Math.floor(totalSec / 60);
      const secs = String(totalSec % 60).padStart(2, "0");
      this.timerBadge.textContent = params.penaltySlowdown ? `\u{1F422} ${mins}:${secs}` : `\u23F1 ${mins}:${secs}`;
      const progressToHint = params.mistakes % 3;
      this.hintBadge.textContent = params.hintActive ? "\u{1F426} HINT!" : `\u{1F426} ${progressToHint}/3`;
      this.placedCountEl.textContent = `${params.placedCount} / ${params.requiredCount}`;
      if (params.placedCount >= params.requiredCount && params.requiredCount > 0) {
        this.btnPhotoFinish.classList.add("ready-pulse");
      } else {
        this.btnPhotoFinish.classList.remove("ready-pulse");
      }
    }
    updateClueStates(placements, verifiedIds, selectedRacerId, errorIds) {
      this.clueCardMap.forEach((card, racerId) => {
        const ord = placements.get(racerId) ?? null;
        const isVerified = verifiedIds.has(racerId);
        const isSelected = selectedRacerId === racerId;
        const isError = errorIds.has(racerId);
        card.classList.toggle("selected", isSelected);
        card.classList.toggle("placed", ord !== null && !isVerified);
        card.classList.toggle("verified", isVerified);
        card.classList.toggle("error", isError);
        const tag = card.querySelector('[data-role="tag"]');
        if (tag) {
          if (isVerified && ord !== null) {
            tag.textContent = `\u2713 ${formatOrdinal(ord)}`;
            tag.classList.add("done");
          } else if (ord !== null) {
            tag.textContent = formatOrdinal(ord);
            tag.classList.remove("done");
          } else {
            tag.textContent = "Pit";
            tag.classList.remove("done");
          }
        }
      });
    }
    showToast(message, kind = "info", durationMs = 2200) {
      this.toastEl.textContent = message;
      this.toastEl.className = "show";
      if (kind === "error") this.toastEl.classList.add("toast-error");
      else if (kind === "hint") this.toastEl.classList.add("toast-hint");
      else if (kind === "success") this.toastEl.classList.add("toast-success");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastEl.classList.remove("show");
        this.toastTimer = null;
      }, durationMs);
    }
    showVictory(params) {
      this.victoryTitle.textContent = `HEAT ${params.heatNumber} COMPLETE!`;
      this.victoryStars.textContent = "\u2B50".repeat(params.stars) + "\u2606".repeat(Math.max(0, 3 - params.stars));
      this.victoryMsg.textContent = params.mistakes === 0 ? `Flawless Photo-Finish on ${params.title}! Every racer is in perfect order!` : `Awesome racing on ${params.title}! The trophies are awarded!`;
      this.victoryScore.textContent = String(Math.round(params.score));
      this.victoryMistakes.textContent = String(params.mistakes);
      this.victoryModal.classList.remove("hidden");
    }
    hideVictory() {
      this.victoryModal.classList.add("hidden");
    }
  };

  // src/scenes/DerbyScene.ts
  var DerbyScene = class extends import_phaser.default.Scene {
    hud;
    screen = "title";
    levelIndex = 0;
    puzzle;
    score = 1e3;
    elapsedSec = 0;
    mistakes = 0;
    penaltySlowdownTimer = 0;
    hintActive = false;
    hintTargetOrdinal = null;
    hintRacerId = null;
    celebrating = false;
    selectedRacerId = null;
    draggingRacerId = null;
    marshalWaving = false;
    idleClock = 0;
    // Scene display objects
    bgImage;
    marshalTower;
    trackBannerText;
    pitLabelText;
    slots = [];
    racers = /* @__PURE__ */ new Map();
    celebrationObjects = [];
    flashRect;
    hintBird;
    hintBubble;
    hintBubbleText;
    hintRing;
    trophySprite;
    saveData = { highestLevelUnlocked: 0, bestScores: {}, muted: false };
    resizeHandler;
    errorClueIds = /* @__PURE__ */ new Set();
    constructor() {
      super({ key: "DerbyScene" });
    }
    preload() {
      this.load.image("derby_track", "assets/backgrounds/derby_track.png");
      this.load.image("marshal_tower", "assets/sprites/marshal_tower.png");
      this.load.image("car_bullet", "assets/sprites/car_bullet.png");
      this.load.image("car_roadster", "assets/sprites/car_roadster.png");
      this.load.image("car_rocket", "assets/sprites/car_rocket.png");
      this.load.image("hint_bird", "assets/sprites/hint_bird.png");
      this.load.image("victory_trophy", "assets/sprites/victory_trophy.png");
      this.load.spritesheet("medals", "assets/sprites/medals_sheet_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      this.screen = "title";
      this.levelIndex = 0;
      this.score = 1e3;
      this.elapsedSec = 0;
      this.mistakes = 0;
      this.penaltySlowdownTimer = 0;
      this.hintActive = false;
      this.hintTargetOrdinal = null;
      this.hintRacerId = null;
      this.celebrating = false;
      this.selectedRacerId = null;
      this.draggingRacerId = null;
      this.marshalWaving = false;
      this.idleClock = 0;
      this.slots = [];
      this.racers.clear();
      this.celebrationObjects = [];
      this.errorClueIds.clear();
      if (!this.textures.exists("confetti_dot")) {
        const gfx = this.add.graphics();
        gfx.fillStyle(16777215, 1);
        gfx.fillRoundedRect(0, 0, 14, 10, 3);
        gfx.generateTexture("confetti_dot", 14, 10);
        gfx.destroy();
      }
      this.bgImage = this.add.image(0, 0, "derby_track").setOrigin(0.5, 0.5).setDepth(0);
      this.marshalTower = this.add.image(0, 0, "marshal_tower").setOrigin(0.5, 0.5).setDepth(6);
      this.trackBannerText = this.add.text(0, 0, "FINISH-LINE STANDINGS (1st \u2192 5th)", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#fff7e6",
        stroke: "#3b2110",
        strokeThickness: 5
      }).setOrigin(0, 0.5).setDepth(5);
      this.pitLabelText = this.add.text(0, 0, "PIT PADDOCK \u2014 Slide racers onto the track!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "15px",
        color: "#fff7e6",
        stroke: "#4a2c17",
        strokeThickness: 4
      }).setOrigin(0, 0.5).setDepth(5);
      this.hintRing = this.add.graphics().setDepth(18).setVisible(false);
      this.hintBird = this.add.image(-120, 120, "hint_bird").setDepth(28).setVisible(false).setInteractive({ useHandCursor: true });
      this.hintBird.on("pointerdown", () => {
        if (this.hintActive && this.hintRacerId !== null && this.hintTargetOrdinal !== null) {
          this.placeRacerInSlot(this.hintRacerId, this.hintTargetOrdinal);
          this.dismissHintBird();
        }
      });
      this.hintBubble = this.add.container(0, 0).setDepth(29).setVisible(false);
      const bubbleBg = this.add.graphics();
      bubbleBg.fillStyle(16775142, 1);
      bubbleBg.lineStyle(3, 1861030, 1);
      bubbleBg.fillRoundedRect(-56, -18, 112, 34, 12);
      bubbleBg.strokeRoundedRect(-56, -18, 112, 34, 12);
      this.hintBubbleText = this.add.text(0, -1, "Try 1st!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "16px",
        color: "#164f82"
      }).setOrigin(0.5, 0.5);
      this.hintBubble.add([bubbleBg, this.hintBubbleText]);
      this.trophySprite = this.add.image(-300, -300, "victory_trophy").setDepth(32).setVisible(false);
      this.flashRect = this.add.rectangle(0, 0, 100, 100, 16777215, 0).setOrigin(0, 0).setDepth(40);
      derbyAudio.init(false);
      this.hud = new DerbyHud({
        onStartGame: () => this.startGame(),
        onPhotoFinish: () => this.checkPhotoFinish(),
        onSelectClueRacer: (racerId) => this.selectRacer(racerId),
        onToggleMute: () => this.toggleMute(),
        onCycleHeat: () => this.cycleHeatLevel(),
        onReplayLevel: () => this.loadLevel(this.levelIndex),
        onNextLevel: () => this.loadLevel(this.levelIndex + 1)
      });
      loadSaveData().then((saved) => {
        this.saveData = saved;
        derbyAudio.setMuted(saved.muted);
        this.hud.setMuted(saved.muted);
      });
      this.input.on("dragstart", (_pointer, gameObject) => {
        if (this.screen !== "playing" || this.celebrating) return;
        const racerId = gameObject.getData("racerId");
        if (racerId === void 0) return;
        const ent = this.racers.get(racerId);
        if (!ent || ent.isAnchor || ent.verified) return;
        this.draggingRacerId = racerId;
        this.selectedRacerId = racerId;
        ent.container.setDepth(26);
        this.tweens.add({
          targets: ent.container,
          scaleX: 1.12,
          scaleY: 1.12,
          duration: 90,
          ease: "Back.easeOut"
        });
        derbyAudio.play("pickup");
        vibratePulse(10);
        this.refreshVisualHighlights();
      });
      this.input.on("drag", (_pointer, gameObject, dragX, dragY) => {
        if (this.draggingRacerId === null) return;
        const container = gameObject;
        container.x = dragX;
        container.y = dragY;
        this.highlightHoveredSlot(dragX, dragY);
      });
      this.input.on("dragend", (_pointer, gameObject) => {
        const racerId = gameObject.getData("racerId");
        if (racerId === void 0 || this.draggingRacerId !== racerId) return;
        const ent = this.racers.get(racerId);
        this.draggingRacerId = null;
        if (!ent) return;
        this.tweens.add({
          targets: ent.container,
          scaleX: 1,
          scaleY: 1,
          duration: 100
        });
        const dropSlot = this.findClosestOpenSlot(ent.container.x, ent.container.y);
        if (dropSlot) {
          this.placeRacerInSlot(racerId, dropSlot.ordinal);
        } else if (ent.container.y > this.scale.height * 0.72) {
          this.returnRacerToPit(racerId);
        } else {
          this.snapRacerToCurrentLocation(ent);
        }
        this.clearSlotHoverHighlights();
        this.refreshVisualHighlights();
      });
      this.input.keyboard?.on("keydown-ENTER", () => {
        if (this.screen === "title") this.startGame();
        else if (this.screen === "playing" && !this.celebrating) this.checkPhotoFinish();
      });
      this.input.keyboard?.on("keydown-SPACE", () => {
        if (this.screen === "title") this.startGame();
        else if (this.screen === "playing" && !this.celebrating) this.checkPhotoFinish();
      });
      this.input.keyboard?.on("keydown-M", () => this.toggleMute());
      this.loadLevel(0, true);
      this.hud.showTitle();
      this.resizeHandler = () => this.layoutScene();
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
    }
    startGame() {
      if (this.screen === "playing") return;
      derbyAudio.unlockAndStartMusic();
      derbyAudio.play("honk", 1.08);
      this.screen = "playing";
      this.hud.showGameplay();
      this.loadLevel(this.levelIndex, false);
      this.layoutScene();
      requestAnimationFrame(() => {
        if (this.scene.isActive()) this.layoutScene();
      });
    }
    loadLevel(idx, isTitlePreview = false) {
      this.levelIndex = Math.max(0, idx);
      this.puzzle = buildLevelPuzzle(this.levelIndex);
      this.score = 1e3 + this.levelIndex * 100;
      this.elapsedSec = 0;
      this.mistakes = 0;
      this.penaltySlowdownTimer = 0;
      this.hintActive = false;
      this.hintTargetOrdinal = null;
      this.hintRacerId = null;
      this.celebrating = false;
      this.selectedRacerId = null;
      this.draggingRacerId = null;
      this.marshalWaving = false;
      this.errorClueIds.clear();
      if (!isTitlePreview) {
        this.screen = "playing";
        this.hud.showGameplay();
        this.hud.hideVictory();
      }
      this.clearLevelObjects();
      this.buildSlots();
      this.buildRacers();
      this.hud.renderLevel(this.puzzle);
      this.layoutScene();
      this.syncHud();
    }
    cycleHeatLevel() {
      derbyAudio.play("click");
      const nextIdx = (this.levelIndex + 1) % 5;
      this.loadLevel(nextIdx);
      this.hud.showToast(`Switched to Heat ${this.puzzle.heatNumber}: ${this.puzzle.rangeLabel}!`, "info", 1800);
    }
    toggleMute() {
      const muted = derbyAudio.toggleMute();
      this.hud.setMuted(muted);
      this.saveData.muted = muted;
      persistSaveData(this.saveData);
    }
    clearLevelObjects() {
      for (const s of this.slots) {
        s.container.destroy();
      }
      this.slots = [];
      this.racers.forEach((r) => r.container.destroy());
      this.racers.clear();
      for (const obj of this.celebrationObjects) {
        obj.destroy();
      }
      this.celebrationObjects = [];
      this.dismissHintBird();
      this.trophySprite.setVisible(false);
    }
    buildSlots() {
      const anchorSet = new Set(this.puzzle.anchors.map((a) => a.ordinal));
      for (let ord = 1; ord <= this.puzzle.totalSlots; ord++) {
        const isAnchor = anchorSet.has(ord);
        const container = this.add.container(0, 0).setDepth(4);
        const bgGfx = this.add.graphics();
        const highlightGfx = this.add.graphics();
        const ordinalText = this.add.text(0, 0, formatOrdinal(ord), {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "16px",
          color: ord <= 3 ? "#fff3b0" : "#fff7e6",
          stroke: "#231811",
          strokeThickness: 4
        }).setOrigin(0.5, 0.5);
        container.add([bgGfx, highlightGfx, ordinalText]);
        if (!isAnchor) {
          container.setInteractive(new import_phaser.default.Geom.Rectangle(-40, -28, 80, 56), import_phaser.default.Geom.Rectangle.Contains);
          container.on("pointerdown", () => {
            if (this.screen !== "playing" || this.celebrating) return;
            if (this.selectedRacerId !== null) {
              this.placeRacerInSlot(this.selectedRacerId, ord);
            } else {
              const occupant = this.getRacerInSlot(ord);
              if (occupant && !occupant.isAnchor && !occupant.verified) {
                this.selectRacer(occupant.def.id);
              }
            }
          });
        }
        this.slots.push({
          ordinal: ord,
          x: 0,
          y: 0,
          w: 80,
          h: 56,
          isAnchor,
          container,
          bgGfx,
          ordinalText,
          highlightGfx
        });
      }
    }
    buildRacers() {
      for (const anchor of this.puzzle.anchors) {
        const def = getRacerById(anchor.racerId);
        const ent = this.createRacerEntity(def, true, anchor.ordinal);
        ent.currentOrdinal = anchor.ordinal;
        this.racers.set(def.id, ent);
      }
      for (const clue of this.puzzle.clues) {
        const def = getRacerById(clue.racerId);
        const ent = this.createRacerEntity(def, false, clue.targetOrdinal);
        ent.currentOrdinal = null;
        this.racers.set(def.id, ent);
      }
    }
    createRacerEntity(def, isAnchor, targetOrdinal) {
      const container = this.add.container(0, 0).setDepth(isAnchor ? 9 : 12);
      container.setData("racerId", def.id);
      const shadowEllipse = this.add.ellipse(0, 10, 74, 30, 0, 0.28);
      const selectionRing = this.add.graphics();
      const carSprite = this.add.image(0, 0, def.chassis).setOrigin(0.5, 0.5);
      carSprite.setTint(def.colorNum).setTintMode(import_phaser.default.TintModes.MULTIPLY);
      const badgeCircle = this.add.circle(-12, 0, 11, 16777215, 1).setStrokeStyle(2.5, 2299921);
      const badgeText = this.add.text(-12, 0, String(def.id), {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "12px",
        color: "#231811"
      }).setOrigin(0.5, 0.5);
      const namePlate = this.add.text(0, 26, isAnchor ? `#${def.id}` : def.shortName, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "12px",
        color: "#fff7e6",
        stroke: "#231811",
        strokeThickness: 3.5,
        backgroundColor: isAnchor ? void 0 : "rgba(35,24,17,0.65)",
        padding: isAnchor ? void 0 : { left: 5, right: 5, top: 1, bottom: 1 }
      }).setOrigin(0.5, 0.5);
      const checkMark = this.add.text(24, -18, "\u2713", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#22c55e",
        stroke: "#ffffff",
        strokeThickness: 5
      }).setOrigin(0.5, 0.5).setVisible(false);
      container.add([shadowEllipse, selectionRing, carSprite, badgeCircle, badgeText, namePlate, checkMark]);
      if (!isAnchor) {
        container.setSize(96, 62);
        container.setInteractive({ useHandCursor: true, draggable: true });
        this.input.setDraggable(container);
        container.on("pointerdown", () => {
          if (this.screen !== "playing" || this.celebrating) return;
          const ent = this.racers.get(def.id);
          if (!ent || ent.verified) return;
          this.selectRacer(def.id);
        });
      }
      return {
        def,
        isAnchor,
        targetOrdinal,
        currentOrdinal: null,
        verified: false,
        pitX: 0,
        pitY: 0,
        baseScale: 0.34,
        container,
        carSprite,
        shadowEllipse,
        selectionRing,
        badgeCircle,
        badgeText,
        namePlate,
        checkMark
      };
    }
    layoutScene() {
      const w = this.scale.width;
      const h = this.scale.height;
      const bgTex = this.textures.get("derby_track").getSourceImage();
      const bgScale = Math.max(w / bgTex.width, h / bgTex.height);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
      this.flashRect.setSize(w, h);
      const clipW = this.screen === "playing" ? this.hud.getClipboardWidth() : 0;
      const playLeft = 18;
      const playRight = Math.max(playLeft + 300, w - clipW - 14);
      const playW = playRight - playLeft;
      const topBarH = h < 460 ? 44 : 58;
      const headerBandH = h < 460 ? 28 : 42;
      const pitH = Math.max(76, Math.min(118, h * 0.21));
      const trackTop = topBarH + headerBandH;
      const trackBottom = h - pitH - 10;
      const trackH = Math.max(130, trackBottom - trackTop);
      const towerScale = Math.min(0.42, Math.max(0.24, h * 0.15 / 256));
      const towerHalfW = 256 * towerScale / 2;
      this.marshalTower.setScale(towerScale).setPosition(playRight - towerHalfW - 6, topBarH + Math.max(22, headerBandH * 0.52));
      this.trackBannerText.setText(`FINISH-LINE STANDINGS  (${this.puzzle.rangeLabel})`).setFontSize(h < 460 ? 14 : 18).setPosition(playLeft + 4, topBarH + headerBandH * 0.48);
      this.pitLabelText.setFontSize(h < 460 ? 12 : 15).setPosition(playLeft + 4, trackBottom + 14);
      const total = this.puzzle.totalSlots;
      let cols = 5;
      if (total === 20 && h < 460) {
        cols = 10;
      } else if (total === 15 && h < 460) {
        cols = 5;
      } else if (total === 10 && playW > 650 && h < 480) {
        cols = 5;
      } else {
        cols = 5;
      }
      const rows = Math.ceil(total / cols);
      const gapX = Math.max(6, Math.min(14, playW * 0.014));
      const gapY = Math.max(6, Math.min(14, trackH * 0.035));
      const slotW = Math.min(150, (playW - gapX * (cols - 1)) / cols);
      const slotH = Math.min(96, (trackH - gapY * (rows - 1)) / rows);
      const gridTotalW = cols * slotW + (cols - 1) * gapX;
      const gridTotalH = rows * slotH + (rows - 1) * gapY;
      const startX = playLeft + (playW - gridTotalW) / 2 + slotW / 2;
      const startY = trackTop + (trackH - gridTotalH) / 2 + slotH / 2;
      for (let i = 0; i < this.slots.length; i++) {
        const slot = this.slots[i];
        const col = i % cols;
        const row = Math.floor(i / cols);
        slot.x = startX + col * (slotW + gapX);
        slot.y = startY + row * (slotH + gapY);
        slot.w = slotW;
        slot.h = slotH;
        slot.container.setPosition(slot.x, slot.y);
        this.drawSlotBase(slot);
        const badgeFontSize = Math.max(11, Math.min(17, Math.floor(slotH * 0.25)));
        slot.ordinalText.setFontSize(badgeFontSize).setPosition(0, -slotH / 2 + badgeFontSize * 0.65);
        if (!slot.isAnchor && slot.container.input) {
          const hit = slot.container.input.hitArea;
          hit.setTo(-slotW / 2, -slotH / 2, slotW, slotH);
        }
      }
      const activeRacers = this.puzzle.clues.map((c) => this.racers.get(c.racerId)).filter(Boolean);
      const pitCount = Math.max(1, activeRacers.length);
      const pitZoneY = trackBottom + 28 + (pitH - 28) * 0.48;
      const pitSpacing = Math.min(138, (playW - 24) / pitCount);
      const pitStartX = playLeft + (playW - pitSpacing * (pitCount - 1)) / 2;
      const carBaseScale = Math.min(slotW * 0.78 / 256, slotH * 0.66 / 256, 0.44);
      activeRacers.forEach((ent, idx) => {
        ent.pitX = pitStartX + idx * pitSpacing;
        ent.pitY = pitZoneY;
        ent.baseScale = Math.max(0.2, carBaseScale);
        this.applyRacerScale(ent);
        if (this.draggingRacerId !== ent.def.id) {
          this.snapRacerToCurrentLocation(ent, false);
        }
      });
      this.racers.forEach((ent) => {
        if (ent.isAnchor) {
          ent.baseScale = Math.max(0.2, carBaseScale);
          this.applyRacerScale(ent);
          this.snapRacerToCurrentLocation(ent, false);
        }
      });
      if (this.hintActive && this.hintTargetOrdinal !== null) {
        const slot = this.slots[this.hintTargetOrdinal - 1];
        if (slot) {
          this.drawHintRing(slot);
          this.hintBird.setPosition(slot.x, slot.y - slot.h * 0.52);
          this.hintBubble.setPosition(slot.x, slot.y - slot.h * 0.52 - 38);
        }
      }
      this.refreshVisualHighlights();
    }
    applyRacerScale(ent) {
      const s = ent.baseScale;
      ent.carSprite.setScale(s);
      ent.shadowEllipse.setSize(220 * s, 96 * s).setPosition(0, 22 * s);
      const badgeR = Math.max(8, Math.min(12, 34 * s));
      ent.badgeCircle.setRadius(badgeR).setPosition(-30 * s, 0);
      ent.badgeText.setFontSize(Math.max(10, Math.round(badgeR * 1.15))).setPosition(-30 * s, 0);
      ent.namePlate.setFontSize(Math.max(10, Math.min(13, Math.round(36 * s)))).setPosition(0, 74 * s);
      ent.checkMark.setPosition(62 * s, -42 * s);
      if (!ent.isAnchor && ent.container.input) {
        const hitW = Math.max(66, 250 * s);
        const hitH = Math.max(48, 170 * s);
        ent.container.setSize(hitW, hitH);
      }
    }
    drawSlotBase(slot) {
      const g = slot.bgGfx;
      g.clear();
      const hw = slot.w / 2;
      const hh = slot.h / 2;
      const isPodium = slot.ordinal <= 3;
      if (slot.isAnchor) {
        g.fillStyle(2635072, 0.55);
        g.fillRoundedRect(-hw, -hh, slot.w, slot.h, 10);
        g.lineStyle(2, isPodium ? 16103470 : 13358561, 0.7);
        g.strokeRoundedRect(-hw, -hh, slot.w, slot.h, 10);
      } else {
        g.fillStyle(16775142, 0.24);
        g.fillRoundedRect(-hw, -hh, slot.w, slot.h, 10);
        g.lineStyle(3, isPodium ? 16765286 : 16777215, 0.92);
        g.strokeRoundedRect(-hw, -hh, slot.w, slot.h, 10);
      }
    }
    highlightHoveredSlot(x, y) {
      this.clearSlotHoverHighlights();
      const slot = this.findClosestOpenSlot(x, y);
      if (!slot) return;
      slot.highlightGfx.clear();
      slot.highlightGfx.lineStyle(4, 16765286, 1);
      slot.highlightGfx.fillStyle(16765286, 0.28);
      slot.highlightGfx.fillRoundedRect(-slot.w / 2, -slot.h / 2, slot.w, slot.h, 10);
      slot.highlightGfx.strokeRoundedRect(-slot.w / 2, -slot.h / 2, slot.w, slot.h, 10);
    }
    clearSlotHoverHighlights() {
      for (const s of this.slots) {
        s.highlightGfx.clear();
      }
    }
    findClosestOpenSlot(x, y) {
      let best = null;
      let bestDist = Infinity;
      for (const slot of this.slots) {
        if (slot.isAnchor) continue;
        const occ = this.getRacerInSlot(slot.ordinal);
        if (occ && occ.verified) continue;
        const dx = x - slot.x;
        const dy = y - slot.y;
        const dist = Math.hypot(dx, dy);
        const maxRadius = Math.max(slot.w, slot.h) * 0.78;
        if (dist <= maxRadius && dist < bestDist) {
          bestDist = dist;
          best = slot;
        }
      }
      return best;
    }
    getRacerInSlot(ordinal) {
      for (const ent of this.racers.values()) {
        if (ent.currentOrdinal === ordinal) return ent;
      }
      return null;
    }
    selectRacer(racerId) {
      if (this.screen !== "playing" || this.celebrating) return;
      const ent = this.racers.get(racerId);
      if (!ent || ent.isAnchor || ent.verified) return;
      this.selectedRacerId = this.selectedRacerId === racerId ? null : racerId;
      derbyAudio.play("pickup", 1.05);
      vibratePulse(8);
      this.refreshVisualHighlights();
      this.syncHud();
    }
    placeRacerInSlot(racerId, ordinal) {
      const ent = this.racers.get(racerId);
      const slot = this.slots[ordinal - 1];
      if (!ent || !slot || slot.isAnchor || ent.verified) return;
      const existing = this.getRacerInSlot(ordinal);
      const previousOrdinal = ent.currentOrdinal;
      if (existing && existing.def.id !== racerId) {
        if (existing.verified) {
          this.snapRacerToCurrentLocation(ent);
          return;
        }
        existing.currentOrdinal = previousOrdinal;
        this.snapRacerToCurrentLocation(existing, true);
      }
      ent.currentOrdinal = ordinal;
      this.selectedRacerId = null;
      this.errorClueIds.delete(racerId);
      this.snapRacerToCurrentLocation(ent, true);
      derbyAudio.play("snap");
      vibratePulse(14);
      if (this.hintActive && this.hintRacerId === racerId && this.hintTargetOrdinal === ordinal) {
        this.dismissHintBird();
      }
      this.refreshVisualHighlights();
      this.syncHud();
    }
    returnRacerToPit(racerId) {
      const ent = this.racers.get(racerId);
      if (!ent || ent.isAnchor || ent.verified) return;
      ent.currentOrdinal = null;
      this.snapRacerToCurrentLocation(ent, true);
      derbyAudio.play("click");
      this.syncHud();
    }
    snapRacerToCurrentLocation(ent, animate = true) {
      let tx = ent.pitX;
      let ty = ent.pitY;
      let depth = ent.isAnchor ? 9 : 13;
      if (ent.currentOrdinal !== null) {
        const slot = this.slots[ent.currentOrdinal - 1];
        if (slot) {
          tx = slot.x;
          ty = slot.y + slot.h * 0.12;
          depth = ent.isAnchor ? 9 : 14;
        }
      }
      ent.container.setDepth(depth);
      if (animate) {
        this.tweens.add({
          targets: ent.container,
          x: tx,
          y: ty,
          duration: 180,
          ease: "Back.easeOut"
        });
      } else {
        ent.container.setPosition(tx, ty);
      }
    }
    refreshVisualHighlights() {
      this.racers.forEach((ent) => {
        ent.selectionRing.clear();
        if (this.selectedRacerId === ent.def.id) {
          const r = Math.max(28, 128 * ent.baseScale);
          ent.selectionRing.lineStyle(4, 16765286, 1);
          ent.selectionRing.strokeEllipse(0, 0, r * 1.9, r * 1.15);
        }
        ent.checkMark.setVisible(ent.verified);
      });
    }
    checkPhotoFinish() {
      if (this.screen !== "playing" || this.celebrating) return;
      const placedRacers = this.puzzle.clues.map((c) => this.racers.get(c.racerId)).filter((e) => e && e.currentOrdinal !== null);
      if (placedRacers.length === 0) {
        derbyAudio.play("error");
        this.hud.showToast("Slide at least one racer onto the finish-line track first!", "info", 2e3);
        return;
      }
      derbyAudio.play("camera");
      this.flashRect.setAlpha(0.75);
      this.tweens.add({
        targets: this.flashRect,
        alpha: 0,
        duration: 280,
        ease: "Quad.easeOut"
      });
      this.errorClueIds.clear();
      let wrongCount = 0;
      let newlyVerified = 0;
      for (const clue of this.puzzle.clues) {
        const ent = this.racers.get(clue.racerId);
        if (!ent || ent.verified || ent.currentOrdinal === null) continue;
        if (ent.currentOrdinal === clue.targetOrdinal) {
          ent.verified = true;
          newlyVerified++;
          ent.checkMark.setVisible(true);
          this.tweens.add({
            targets: ent.container,
            scaleX: 1.15,
            scaleY: 1.15,
            duration: 130,
            yoyo: true,
            ease: "Quad.easeOut"
          });
        } else {
          wrongCount++;
          this.errorClueIds.add(ent.def.id);
          this.bounceWrongCar(ent);
        }
      }
      if (wrongCount > 0) {
        this.mistakes += wrongCount;
        this.score = Math.max(0, this.score - wrongCount * 25);
        this.penaltySlowdownTimer = 5;
        derbyAudio.play("error");
        vibratePulse(35);
        this.hud.showToast(
          wrongCount === 1 ? `Oops! 1 racer missed their clue (-25 pts). Try again!` : `Oops! ${wrongCount} racers missed their clues (-${wrongCount * 25} pts).`,
          "error",
          2400
        );
        if (this.mistakes >= 3 && !this.hintActive) {
          this.spawnHintBird();
        }
      } else if (newlyVerified > 0) {
        derbyAudio.play("honk", 1.12);
      }
      const allSolved = this.puzzle.clues.every((c) => this.racers.get(c.racerId)?.verified);
      this.refreshVisualHighlights();
      this.syncHud();
      if (allSolved) {
        this.triggerGrandCelebration();
      } else if (wrongCount === 0 && placedRacers.length < this.puzzle.clues.length) {
        this.hud.showToast("Great start! Place the remaining racers from the pit!", "success", 2e3);
      }
    }
    bounceWrongCar(ent) {
      ent.carSprite.setTint(16726832).setTintMode(import_phaser.default.TintModes.FILL);
      const origX = ent.container.x;
      this.tweens.add({
        targets: ent.container,
        x: origX - 10,
        duration: 55,
        yoyo: true,
        repeat: 3,
        onComplete: () => {
          ent.carSprite.clearTint().setTint(ent.def.colorNum).setTintMode(import_phaser.default.TintModes.MULTIPLY);
          ent.currentOrdinal = null;
          this.snapRacerToCurrentLocation(ent, true);
          this.syncHud();
        }
      });
    }
    spawnHintBird() {
      const targetClue = this.puzzle.clues.find((c) => !this.racers.get(c.racerId)?.verified);
      if (!targetClue) return;
      const slot = this.slots[targetClue.targetOrdinal - 1];
      const racer = getRacerById(targetClue.racerId);
      if (!slot) return;
      this.hintActive = true;
      this.hintRacerId = targetClue.racerId;
      this.hintTargetOrdinal = targetClue.targetOrdinal;
      this.selectedRacerId = targetClue.racerId;
      derbyAudio.play("bird");
      this.hud.showToast(
        `\u{1F426} Mystery Bird Hint: Put ${racer.name} in ${formatOrdinal(targetClue.targetOrdinal)}!`,
        "hint",
        3400
      );
      this.drawHintRing(slot);
      this.hintBird.setVisible(true).setScale(0.24).setPosition(-80, slot.y - 60);
      this.hintBubbleText.setText(`Try ${formatOrdinal(targetClue.targetOrdinal)}!`);
      this.hintBubble.setVisible(false);
      this.tweens.add({
        targets: this.hintBird,
        x: slot.x,
        y: slot.y - slot.h * 0.52,
        duration: 650,
        ease: "Back.easeOut",
        onComplete: () => {
          if (!this.hintActive) return;
          this.hintBubble.setPosition(slot.x, slot.y - slot.h * 0.52 - 38).setVisible(true);
        }
      });
      this.syncHud();
    }
    drawHintRing(slot) {
      this.hintRing.clear().setVisible(true);
      this.hintRing.lineStyle(5, 3718648, 1);
      this.hintRing.strokeRoundedRect(slot.x - slot.w / 2 - 3, slot.y - slot.h / 2 - 3, slot.w + 6, slot.h + 6, 12);
    }
    dismissHintBird() {
      this.hintActive = false;
      this.hintRacerId = null;
      this.hintTargetOrdinal = null;
      this.hintRing.setVisible(false).clear();
      this.hintBird.setVisible(false);
      this.hintBubble.setVisible(false);
    }
    triggerGrandCelebration() {
      this.celebrating = true;
      this.marshalWaving = true;
      this.dismissHintBird();
      derbyAudio.play("victory");
      const prevBest = this.saveData.bestScores[this.levelIndex] ?? 0;
      this.saveData.bestScores[this.levelIndex] = Math.max(prevBest, Math.round(this.score));
      this.saveData.highestLevelUnlocked = Math.max(this.saveData.highestLevelUnlocked, this.levelIndex + 1);
      persistSaveData(this.saveData);
      let idx = 0;
      this.racers.forEach((ent) => {
        const delay = idx * 75;
        idx++;
        this.time.delayedCall(delay, () => {
          if (!this.celebrating) return;
          if (idx % 2 === 1) {
            derbyAudio.play("honk", 0.9 + ent.def.id % 5 * 0.08);
          }
          this.tweens.add({
            targets: ent.container,
            y: ent.container.y - 12,
            duration: 160,
            yoyo: true,
            repeat: 2,
            ease: "Sine.easeInOut"
          });
        });
      });
      [1, 2, 3].forEach((ord, medalFrame) => {
        const slot = this.slots[ord - 1];
        if (!slot) return;
        this.time.delayedCall(260 + medalFrame * 200, () => {
          if (!this.celebrating) return;
          const medal = this.add.image(slot.x + slot.w * 0.24, slot.y - slot.h * 0.14, "medals", medalFrame).setDepth(24).setScale(0.65);
          this.celebrationObjects.push(medal);
          const targetScale = Math.min(0.24, slot.h * 0.62 / 256);
          this.tweens.add({
            targets: medal,
            scale: targetScale,
            duration: 280,
            ease: "Bounce.easeOut"
          });
          derbyAudio.play("snap", 1.25 - medalFrame * 0.1);
        });
      });
      const confettiColors = [16734558, 16763450, 9095462, 1671876, 10182117, 16777215];
      const confetti = this.add.particles(0, -10, "confetti_dot", {
        x: { min: 0, max: this.scale.width },
        lifespan: 2600,
        speedY: { min: 130, max: 280 },
        speedX: { min: -70, max: 70 },
        rotate: { min: 0, max: 360 },
        scale: { start: 1, end: 0.45 },
        tint: confettiColors,
        quantity: 3,
        frequency: 45
      }).setDepth(30);
      this.celebrationObjects.push(confetti);
      for (let f = 0; f < 3; f++) {
        this.time.delayedCall(200 + f * 380, () => {
          if (!this.celebrating) return;
          const fx = this.scale.width * (0.2 + f * 0.25);
          const fy = this.scale.height * (0.22 + f % 2 * 0.15);
          const burst = this.add.particles(fx, fy, "confetti_dot", {
            speed: { min: 70, max: 210 },
            angle: { min: 0, max: 360 },
            scale: { start: 1.1, end: 0 },
            lifespan: 850,
            tint: confettiColors,
            gravityY: 120,
            emitting: false
          }).setDepth(31);
          burst.explode(28);
          this.celebrationObjects.push(burst);
        });
      }
      const clipW = this.hud.getClipboardWidth();
      const openRight = Math.max(360, this.scale.width - clipW - 18);
      const trophyScale = Math.min(0.82, this.scale.height * 0.42 / 256);
      const trophyHalfW = 256 * trophyScale / 2;
      this.trophySprite.setVisible(true).setScale(trophyScale).setPosition(openRight + 140, this.scale.height * 0.5);
      this.tweens.add({
        targets: this.trophySprite,
        x: openRight - trophyHalfW - 12,
        duration: 620,
        ease: "Back.easeOut"
      });
      const stars = this.mistakes === 0 ? 3 : this.mistakes <= 2 ? 2 : 1;
      this.time.delayedCall(900, () => {
        if (!this.celebrating) return;
        this.hud.showVictory({
          heatNumber: this.puzzle.heatNumber,
          title: this.puzzle.title,
          score: this.score,
          mistakes: this.mistakes,
          stars
        });
      });
    }
    autoSolveForTest() {
      if (this.screen === "title") this.startGame();
      for (const clue of this.puzzle.clues) {
        this.placeRacerInSlot(clue.racerId, clue.targetOrdinal);
      }
      this.checkPhotoFinish();
    }
    getHandleState() {
      const placedCount = this.puzzle ? this.puzzle.clues.filter((c) => this.racers.get(c.racerId)?.currentOrdinal !== null).length : 0;
      return {
        screen: this.screen,
        score: Math.round(this.score),
        lives: Math.max(0, 3 - this.mistakes % 3),
        level: this.levelIndex + 1,
        heatTitle: this.puzzle ? this.puzzle.title : "",
        totalSlots: this.puzzle ? this.puzzle.totalSlots : 5,
        mistakes: this.mistakes,
        placedCount,
        requiredCount: this.puzzle ? this.puzzle.clues.length : 0,
        hintActive: this.hintActive,
        muted: derbyAudio.isMuted(),
        player: {
          selectedRacerId: this.selectedRacerId,
          marshalWaving: this.marshalWaving
        }
      };
    }
    stepSim(seconds) {
      this.advanceTime(seconds);
    }
    syncHud() {
      if (!this.puzzle) return;
      const placements = /* @__PURE__ */ new Map();
      const verifiedIds = /* @__PURE__ */ new Set();
      let placedCount = 0;
      for (const clue of this.puzzle.clues) {
        const ent = this.racers.get(clue.racerId);
        const ord = ent?.currentOrdinal ?? null;
        placements.set(clue.racerId, ord);
        if (ord !== null) placedCount++;
        if (ent?.verified) verifiedIds.add(clue.racerId);
      }
      this.hud.updateStats({
        score: this.score,
        elapsedSec: this.elapsedSec,
        mistakes: this.mistakes,
        hintActive: this.hintActive,
        placedCount,
        requiredCount: this.puzzle.clues.length,
        penaltySlowdown: this.penaltySlowdownTimer > 0
      });
      this.hud.updateClueStates(placements, verifiedIds, this.selectedRacerId, this.errorClueIds);
    }
    advanceTime(dt) {
      this.idleClock += dt;
      if (this.marshalTower) {
        const freq = this.marshalWaving ? 11 : 2.6;
        const amp = this.marshalWaving ? 0.08 : 0.025;
        this.marshalTower.setRotation(Math.sin(this.idleClock * freq) * amp);
      }
      if (this.hintActive && this.hintBird.visible && this.hintTargetOrdinal !== null) {
        const slot = this.slots[this.hintTargetOrdinal - 1];
        if (slot) {
          this.hintBird.y = slot.y - slot.h * 0.52 + Math.sin(this.idleClock * 7) * 5;
          this.hintBubble.y = this.hintBird.y - 38;
        }
      }
      this.racers.forEach((ent) => {
        if (this.draggingRacerId === ent.def.id) return;
        ent.carSprite.y = Math.sin(this.idleClock * 6 + ent.def.id) * 1.1;
      });
      if (this.screen === "playing" && !this.celebrating) {
        const timeRate = this.penaltySlowdownTimer > 0 ? 0.5 : 1;
        if (this.penaltySlowdownTimer > 0) {
          this.penaltySlowdownTimer = Math.max(0, this.penaltySlowdownTimer - dt);
        }
        this.elapsedSec += dt * timeRate;
        this.syncHud();
      }
    }
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.advanceTime(dt);
    }
  };

  // src/main.ts
  async function bootGame() {
    try {
      if (document.fonts && document.fonts.ready) {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]);
      }
    } catch {
    }
    const derbyScene = new DerbyScene();
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#2e3b46",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [derbyScene]
    };
    const phaserGame = new import_phaser2.default.Game(config);
    phaserGame.events.once("ready", () => {
      const canvas = phaserGame.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    window.game = {
      get state() {
        return derbyScene.getHandleState();
      },
      sim(seconds) {
        derbyScene.stepSim(seconds);
      },
      pause() {
        phaserGame.scene.pause("DerbyScene");
      },
      resume() {
        phaserGame.scene.resume("DerbyScene");
      },
      startGame() {
        derbyScene.startGame();
      },
      loadLevel(levelIndex) {
        derbyScene.loadLevel(levelIndex);
      },
      checkPhotoFinish() {
        derbyScene.checkPhotoFinish();
      },
      autoSolveForTest() {
        derbyScene.autoSolveForTest();
      }
    };
  }
  bootGame();
})();
/*! Bundled license information:

howler/dist/howler.js:
  (*!
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
  (*!
   *  Spatial Plugin - Adds support for stereo and 3D audio where Web Audio is supported.
   *  
   *  howler.js v2.2.4
   *  howlerjs.com
   *
   *  (c) 2013-2020, James Simpson of GoldFire Studios
   *  goldfirestudios.com
   *
   *  MIT License
   *)
*/
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUFFanVVUC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvRGVyYnlTY2VuZS50cyIsICIuLi9zcmMvZGF0YS9yYWNlcnMudHMiLCAiLi4vc3JjL2RhdGEvcHV6emxlcy50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9odWQudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiLyohXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuIEFsbCBjb250YWluZWQgbWV0aG9kcyBhbmQgcHJvcGVydGllcyBhcHBseVxuICAgKiB0byBhbGwgc291bmRzIHRoYXQgYXJlIGN1cnJlbnRseSBwbGF5aW5nIG9yIHdpbGwgYmUgaW4gdGhlIGZ1dHVyZS5cbiAgICovXG4gIHZhciBIb3dsZXJHbG9iYWwgPSBmdW5jdGlvbigpIHtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBDcmVhdGUgYSBnbG9iYWwgSUQgY291bnRlci5cbiAgICAgIHNlbGYuX2NvdW50ZXIgPSAxMDAwO1xuXG4gICAgICAvLyBQb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMuXG4gICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbCA9IFtdO1xuICAgICAgc2VsZi5odG1sNVBvb2xTaXplID0gMTA7XG5cbiAgICAgIC8vIEludGVybmFsIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7fTtcbiAgICAgIHNlbGYuX2hvd2xzID0gW107XG4gICAgICBzZWxmLl9tdXRlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5fdm9sdW1lID0gMTtcbiAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5dGhyb3VnaCc7XG4gICAgICBzZWxmLl9uYXZpZ2F0b3IgPSAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgd2luZG93Lm5hdmlnYXRvcikgPyB3aW5kb3cubmF2aWdhdG9yIDogbnVsbDtcblxuICAgICAgLy8gUHVibGljIHByb3BlcnRpZXMuXG4gICAgICBzZWxmLm1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgc2VsZi5ub0F1ZGlvID0gZmFsc2U7XG4gICAgICBzZWxmLnVzaW5nV2ViQXVkaW8gPSB0cnVlO1xuICAgICAgc2VsZi5hdXRvU3VzcGVuZCA9IHRydWU7XG4gICAgICBzZWxmLmN0eCA9IG51bGw7XG5cbiAgICAgIC8vIFNldCB0byBmYWxzZSB0byBkaXNhYmxlIHRoZSBhdXRvIGF1ZGlvIHVubG9ja2VyLlxuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gdHJ1ZTtcblxuICAgICAgLy8gU2V0dXAgdGhlIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICBzZWxmLl9zZXR1cCgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgZ2xvYmFsIHZvbHVtZSBmb3IgYWxsIHNvdW5kcy5cbiAgICAgKiBAcGFyYW0gIHtGbG9hdH0gdm9sIFZvbHVtZSBmcm9tIDAuMCB0byAxLjAuXG4gICAgICogQHJldHVybiB7SG93bGVyL0Zsb2F0fSAgICAgUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24odm9sKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdm9sID0gcGFyc2VGbG9hdCh2b2wpO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAvLyBEb24ndCB1cGRhdGUgYW55IG9mIHRoZSBub2RlcyBpZiB3ZSBhcmUgbXV0ZWQuXG4gICAgICAgIGlmIChzZWxmLl9tdXRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB1c2luZyBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBhZGp1c3QgdGhlIG1hc3RlciBnYWluLlxuICAgICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgY2hhbmdlIHZvbHVtZSBmb3IgYWxsIEhUTUw1IGF1ZGlvIG5vZGVzLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoYW5nZSB0aGUgdm9sdW1lcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiB2b2w7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIG11dGluZyBhbmQgdW5tdXRpbmcgZ2xvYmFsbHkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgSXMgbXV0ZWQgb3Igbm90LlxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghc2VsZi5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgLy8gV2l0aCBXZWIgQXVkaW8sIHdlIGp1c3QgbmVlZCB0byBtdXRlIHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgc2VsZi5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc2VsZi5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBtdXRlIGFsbCBIVE1MNSBBdWRpbyBub2Rlcy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIG1hcmsgdGhlIGF1ZGlvIG5vZGUgYXMgbXV0ZWQuXG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSAobXV0ZWQpID8gdHJ1ZSA6IHNvdW5kLl9tdXRlZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBzdG9wcGluZyBhbGwgc291bmRzIGdsb2JhbGx5LlxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgc3RvcCB0aGVtLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnN0b3AoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSBhbGwgY3VycmVudGx5IGxvYWRlZCBIb3dsIG9iamVjdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0udW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgdG8gbWFrZSBzdXJlIGl0IGlzIGZ1bGx5IHJlc2V0LlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbyAmJiBzZWxmLmN0eCAmJiB0eXBlb2Ygc2VsZi5jdHguY2xvc2UgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LmNsb3NlKCk7XG4gICAgICAgIHNlbGYuY3R4ID0gbnVsbDtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBjb2RlYyBzdXBwb3J0IG9mIHNwZWNpZmljIGV4dGVuc2lvbi5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV4dCBBdWRpbyBmaWxlIGV4dGVudGlvbi5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufVxuICAgICAqL1xuICAgIGNvZGVjczogZnVuY3Rpb24oZXh0KSB7XG4gICAgICByZXR1cm4gKHRoaXMgfHwgSG93bGVyKS5fY29kZWNzW2V4dC5yZXBsYWNlKC9eeC0vLCAnJyldO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXR1cCB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXA6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gS2VlcHMgdHJhY2sgb2YgdGhlIHN1c3BlbmQvcmVzdW1lIHN0YXRlIG9mIHRoZSBBdWRpb0NvbnRleHQuXG4gICAgICBzZWxmLnN0YXRlID0gc2VsZi5jdHggPyBzZWxmLmN0eC5zdGF0ZSB8fCAnc3VzcGVuZGVkJyA6ICdzdXNwZW5kZWQnO1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IGJlZ2luIHRoZSAzMC1zZWNvbmQgc3VzcGVuZCBwcm9jZXNzXG4gICAgICBzZWxmLl9hdXRvU3VzcGVuZCgpO1xuXG4gICAgICAvLyBDaGVjayBpZiBhdWRpbyBpcyBhdmFpbGFibGUuXG4gICAgICBpZiAoIXNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAvLyBObyBhdWRpbyBpcyBhdmFpbGFibGUgb24gdGhpcyBzeXN0ZW0gaWYgbm9BdWRpbyBpcyBzZXQgdG8gdHJ1ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlIGNhbnBsYXl0aHJvdWdoIGV2ZW50IGlzIGF2YWlsYWJsZS5cbiAgICAgICAgICAgIGlmICh0eXBlb2YgdGVzdC5vbmNhbnBsYXl0aHJvdWdoID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheSc7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFRlc3QgdG8gbWFrZSBzdXJlIGF1ZGlvIGlzbid0IGRpc2FibGVkIGluIEludGVybmV0IEV4cGxvcmVyLlxuICAgICAgdHJ5IHtcbiAgICAgICAgdmFyIHRlc3QgPSBuZXcgQXVkaW8oKTtcbiAgICAgICAgaWYgKHRlc3QubXV0ZWQpIHtcbiAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICB9XG4gICAgICB9IGNhdGNoIChlKSB7fVxuXG4gICAgICAvLyBDaGVjayBmb3Igc3VwcG9ydGVkIGNvZGVjcy5cbiAgICAgIGlmICghc2VsZi5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX3NldHVwQ29kZWNzKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgYnJvd3NlciBzdXBwb3J0IGZvciB2YXJpb3VzIGNvZGVjcyBhbmQgY2FjaGUgdGhlIHJlc3VsdHMuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cENvZGVjczogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuICAgICAgdmFyIGF1ZGlvVGVzdCA9IG51bGw7XG5cbiAgICAgIC8vIE11c3Qgd3JhcCBpbiBhIHRyeS9jYXRjaCBiZWNhdXNlIElFMTEgaW4gc2VydmVyIG1vZGUgdGhyb3dzIGFuIGVycm9yLlxuICAgICAgdHJ5IHtcbiAgICAgICAgYXVkaW9UZXN0ID0gKHR5cGVvZiBBdWRpbyAhPT0gJ3VuZGVmaW5lZCcpID8gbmV3IEF1ZGlvKCkgOiBudWxsO1xuICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoIWF1ZGlvVGVzdCB8fCB0eXBlb2YgYXVkaW9UZXN0LmNhblBsYXlUeXBlICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICB2YXIgbXBlZ1Rlc3QgPSBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wZWc7JykucmVwbGFjZSgvXm5vJC8sICcnKTtcblxuICAgICAgLy8gT3BlcmEgdmVyc2lvbiA8MzMgaGFzIG1peGVkIE1QMyBzdXBwb3J0LCBzbyB3ZSBuZWVkIHRvIGNoZWNrIGZvciBhbmQgYmxvY2sgaXQuXG4gICAgICB2YXIgdWEgPSBzZWxmLl9uYXZpZ2F0b3IgPyBzZWxmLl9uYXZpZ2F0b3IudXNlckFnZW50IDogJyc7XG4gICAgICB2YXIgY2hlY2tPcGVyYSA9IHVhLm1hdGNoKC9PUFJcXC8oXFxkKykvZyk7XG4gICAgICB2YXIgaXNPbGRPcGVyYSA9IChjaGVja09wZXJhICYmIHBhcnNlSW50KGNoZWNrT3BlcmFbMF0uc3BsaXQoJy8nKVsxXSwgMTApIDwgMzMpO1xuICAgICAgdmFyIGNoZWNrU2FmYXJpID0gdWEuaW5kZXhPZignU2FmYXJpJykgIT09IC0xICYmIHVhLmluZGV4T2YoJ0Nocm9tZScpID09PSAtMTtcbiAgICAgIHZhciBzYWZhcmlWZXJzaW9uID0gdWEubWF0Y2goL1ZlcnNpb25cXC8oLio/KSAvKTtcbiAgICAgIHZhciBpc09sZFNhZmFyaSA9IChjaGVja1NhZmFyaSAmJiBzYWZhcmlWZXJzaW9uICYmIHBhcnNlSW50KHNhZmFyaVZlcnNpb25bMV0sIDEwKSA8IDE1KTtcblxuICAgICAgc2VsZi5fY29kZWNzID0ge1xuICAgICAgICBtcDM6ICEhKCFpc09sZE9wZXJhICYmIChtcGVnVGVzdCB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wMzsnKS5yZXBsYWNlKC9ebm8kLywgJycpKSksXG4gICAgICAgIG1wZWc6ICEhbXBlZ1Rlc3QsXG4gICAgICAgIG9wdXM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cIm9wdXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nZzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2E6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2F2OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdjsgY29kZWNzPVwiMVwiJykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXYnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgYWFjOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGNhZjogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtY2FmOycpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YTogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YTsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRiOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRiOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtcDQ6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdlYmE6ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIHdlYm06ICEhKCFpc09sZFNhZmFyaSAmJiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dlYm07IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSksXG4gICAgICAgIGRvbGJ5OiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OyBjb2RlY3M9XCJlYy0zXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBmbGFjOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtZmxhYzsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2ZsYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJylcbiAgICAgIH07XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTb21lIGJyb3dzZXJzL2RldmljZXMgd2lsbCBvbmx5IGFsbG93IGF1ZGlvIHRvIGJlIHBsYXllZCBhZnRlciBhIHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQXR0ZW1wdCB0byBhdXRvbWF0aWNhbGx5IHVubG9jayBhdWRpbyBvbiB0aGUgZmlyc3QgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBDb25jZXB0IGZyb206IGh0dHA6Ly9wYXVsYmFrYXVzLmNvbS90dXRvcmlhbHMvaHRtbDUvd2ViLWF1ZGlvLW9uLWlvcy9cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3VubG9ja0F1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIE9ubHkgcnVuIHRoaXMgaWYgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZCBhbmQgaXQgaGFzbid0IGFscmVhZHkgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChzZWxmLl9hdWRpb1VubG9ja2VkIHx8ICFzZWxmLmN0eCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTb21lIG1vYmlsZSBkZXZpY2VzL3BsYXRmb3JtcyBoYXZlIGRpc3RvcnRpb24gaXNzdWVzIHdoZW4gb3BlbmluZy9jbG9zaW5nIHRhYnMgYW5kL29yIHdlYiB2aWV3cy5cbiAgICAgIC8vIEJ1Z3MgaW4gdGhlIGJyb3dzZXIgKGVzcGVjaWFsbHkgTW9iaWxlIFNhZmFyaSkgY2FuIGNhdXNlIHRoZSBzYW1wbGVSYXRlIHRvIGNoYW5nZSBmcm9tIDQ0MTAwIHRvIDQ4MDAwLlxuICAgICAgLy8gQnkgY2FsbGluZyBIb3dsZXIudW5sb2FkKCksIHdlIGNyZWF0ZSBhIG5ldyBBdWRpb0NvbnRleHQgd2l0aCB0aGUgY29ycmVjdCBzYW1wbGVSYXRlLlxuICAgICAgaWYgKCFzZWxmLl9tb2JpbGVVbmxvYWRlZCAmJiBzZWxmLmN0eC5zYW1wbGVSYXRlICE9PSA0NDEwMCkge1xuICAgICAgICBzZWxmLl9tb2JpbGVVbmxvYWRlZCA9IHRydWU7XG4gICAgICAgIHNlbGYudW5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNjcmF0Y2ggYnVmZmVyIGZvciBlbmFibGluZyBpT1MgdG8gZGlzcG9zZSBvZiB3ZWIgYXVkaW8gYnVmZmVycyBjb3JyZWN0bHksIGFzIHBlcjpcbiAgICAgIC8vIGh0dHA6Ly9zdGFja292ZXJmbG93LmNvbS9xdWVzdGlvbnMvMjQxMTk2ODRcbiAgICAgIHNlbGYuX3NjcmF0Y2hCdWZmZXIgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXIoMSwgMSwgMjIwNTApO1xuXG4gICAgICAvLyBDYWxsIHRoaXMgbWV0aG9kIG9uIHRvdWNoIHN0YXJ0IHRvIGNyZWF0ZSBhbmQgcGxheSBhIGJ1ZmZlcixcbiAgICAgIC8vIHRoZW4gY2hlY2sgaWYgdGhlIGF1ZGlvIGFjdHVhbGx5IHBsYXllZCB0byBkZXRlcm1pbmUgaWZcbiAgICAgIC8vIGF1ZGlvIGhhcyBub3cgYmVlbiB1bmxvY2tlZCBvbiBpT1MsIEFuZHJvaWQsIGV0Yy5cbiAgICAgIHZhciB1bmxvY2sgPSBmdW5jdGlvbihlKSB7XG4gICAgICAgIC8vIENyZWF0ZSBhIHBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cyB0aGF0IGNhblxuICAgICAgICAvLyBiZSB1c2VkIGZvciBwbGF5aW5nIHNvdW5kcyB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uIEhUTUw1XG4gICAgICAgIC8vIEF1ZGlvIG9iamVjdHMgbXVzdCBiZSBpbmRpdmlkdWFsbHkgdW5sb2NrZWQsIGFzIG9wcG9zZWRcbiAgICAgICAgLy8gdG8gdGhlIFdlYkF1ZGlvIEFQSSB3aGljaCBvbmx5IG5lZWRzIGEgc2luZ2xlIGFjdGl2YXRpb24uXG4gICAgICAgIC8vIFRoaXMgbXVzdCBvY2N1ciBiZWZvcmUgV2ViQXVkaW8gc2V0dXAgb3IgdGhlIHNvdXJjZS5vbmVuZGVkXG4gICAgICAgIC8vIGV2ZW50IHdpbGwgbm90IGZpcmUuXG4gICAgICAgIHdoaWxlIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGggPCBzZWxmLmh0bWw1UG9vbFNpemUpIHtcbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIGF1ZGlvTm9kZSA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBNYXJrIHRoaXMgQXVkaW8gb2JqZWN0IGFzIHVubG9ja2VkIHRvIGVuc3VyZSBpdCBjYW4gZ2V0IHJldHVybmVkXG4gICAgICAgICAgICAvLyB0byB0aGUgdW5sb2NrZWQgcG9vbCB3aGVuIHJlbGVhc2VkLlxuICAgICAgICAgICAgYXVkaW9Ob2RlLl91bmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAgIC8vIEFkZCB0aGUgYXVkaW8gbm9kZSB0byB0aGUgcG9vbC5cbiAgICAgICAgICAgIHNlbGYuX3JlbGVhc2VIdG1sNUF1ZGlvKGF1ZGlvTm9kZSk7XG4gICAgICAgICAgfSBjYXRjaCAoZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbnkgYXNzaWduZWQgYXVkaW8gbm9kZXMgYW5kIHVubG9jayB0aGVtLlxuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIHVubG9jayB0aGUgYXVkaW8gbm9kZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLl91bmxvY2tlZCkge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUubG9hZCgpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRml4IEFuZHJvaWQgY2FuIG5vdCBwbGF5IGluIHN1c3BlbmQgc3RhdGUuXG4gICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcblxuICAgICAgICAvLyBDcmVhdGUgYW4gZW1wdHkgYnVmZmVyLlxuICAgICAgICB2YXIgc291cmNlID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBzZWxmLl9zY3JhdGNoQnVmZmVyO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChzZWxmLmN0eC5kZXN0aW5hdGlvbik7XG5cbiAgICAgICAgLy8gUGxheSB0aGUgZW1wdHkgYnVmZmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzb3VyY2Uubm90ZU9uKDApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNvdXJjZS5zdGFydCgwKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENhbGxpbmcgcmVzdW1lKCkgb24gYSBzdGFjayBpbml0aWF0ZWQgYnkgdXNlciBnZXN0dXJlIGlzIHdoYXQgYWN0dWFsbHkgdW5sb2NrcyB0aGUgYXVkaW8gb24gQW5kcm9pZCBDaHJvbWUgPj0gNTUuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgc2VsZi5jdHgucmVzdW1lKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXR1cCBhIHRpbWVvdXQgdG8gY2hlY2sgdGhhdCB3ZSBhcmUgdW5sb2NrZWQgb24gdGhlIG5leHQgZXZlbnQgbG9vcC5cbiAgICAgICAgc291cmNlLm9uZW5kZWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzb3VyY2UuZGlzY29ubmVjdCgwKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgdW5sb2NrZWQgc3RhdGUgYW5kIHByZXZlbnQgdGhpcyBjaGVjayBmcm9tIGhhcHBlbmluZyBhZ2Fpbi5cbiAgICAgICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFJlbW92ZSB0aGUgdG91Y2ggc3RhcnQgbGlzdGVuZXIuXG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgICAgIC8vIExldCBhbGwgc291bmRzIGtub3cgdGhhdCBhdWRpbyBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCd1bmxvY2snKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhIHRvdWNoIHN0YXJ0IGxpc3RlbmVyIHRvIGF0dGVtcHQgYW4gdW5sb2NrIGluLlxuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hzdGFydCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdW5sb2NrLCB0cnVlKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC4gSWYgbm9uZSBhcmUgbGVmdCxcbiAgICAgKiByZXR1cm4gYSBuZXcgQXVkaW8gb2JqZWN0IGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICogQHJldHVybiB7QXVkaW99IEhUTUw1IEF1ZGlvIG9iamVjdC5cbiAgICAgKi9cbiAgICBfb2J0YWluSHRtbDVBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBSZXR1cm4gdGhlIG5leHQgb2JqZWN0IGZyb20gdGhlIHBvb2wgaWYgb25lIGV4aXN0cy5cbiAgICAgIGlmIChzZWxmLl9odG1sNUF1ZGlvUG9vbC5sZW5ndGgpIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnBvcCgpO1xuICAgICAgfVxuXG4gICAgICAvLy5DaGVjayBpZiB0aGUgYXVkaW8gaXMgbG9ja2VkIGFuZCB0aHJvdyBhIHdhcm5pbmcuXG4gICAgICB2YXIgdGVzdFBsYXkgPSBuZXcgQXVkaW8oKS5wbGF5KCk7XG4gICAgICBpZiAodGVzdFBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmICh0ZXN0UGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHRlc3RQbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgIHRlc3RQbGF5LmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignSFRNTDUgQXVkaW8gcG9vbCBleGhhdXN0ZWQsIHJldHVybmluZyBwb3RlbnRpYWxseSBsb2NrZWQgYXVkaW8gb2JqZWN0LicpO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG5ldyBBdWRpbygpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gYWN0aXZhdGVkIEhUTUw1IEF1ZGlvIG9iamVjdCB0byB0aGUgcG9vbC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3JlbGVhc2VIdG1sNUF1ZGlvOiBmdW5jdGlvbihhdWRpbykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gRG9uJ3QgYWRkIGF1ZGlvIHRvIHRoZSBwb29sIGlmIHdlIGRvbid0IGtub3cgaWYgaXQgaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoYXVkaW8uX3VubG9ja2VkKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sLnB1c2goYXVkaW8pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSBzdXNwZW5kIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IGFmdGVyIG5vIHNvdW5kIGhhcyBwbGF5ZWQgZm9yIDMwIHNlY29uZHMuXG4gICAgICogVGhpcyBzYXZlcyBwcm9jZXNzaW5nL2VuZXJneSBhbmQgZml4ZXMgdmFyaW91cyBicm93c2VyLXNwZWNpZmljIGJ1Z3Mgd2l0aCBhdWRpbyBnZXR0aW5nIHN0dWNrLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1N1c3BlbmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQgfHwgIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5zdXNwZW5kID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBpZiBhbnkgc291bmRzIGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8c2VsZi5faG93bHNbaV0uX3NvdW5kcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fc291bmRzW2pdLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIHNvdW5kIGhhcyBwbGF5ZWQgYWZ0ZXIgMzAgc2Vjb25kcywgc3VzcGVuZCB0aGUgY29udGV4dC5cbiAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGluZyc7XG5cbiAgICAgICAgLy8gSGFuZGxlIHVwZGF0aW5nIHRoZSBzdGF0ZSBvZiB0aGUgYXVkaW8gY29udGV4dCBhZnRlciBzdXNwZW5kaW5nLlxuICAgICAgICB2YXIgaGFuZGxlU3VzcGVuc2lvbiA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAnc3VzcGVuZGVkJztcblxuICAgICAgICAgIGlmIChzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQpIHtcbiAgICAgICAgICAgIGRlbGV0ZSBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQ7XG4gICAgICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIEVpdGhlciB0aGUgc3RhdGUgZ2V0cyBzdXNwZW5kZWQgb3IgaXQgaXMgaW50ZXJydXB0ZWQuXG4gICAgICAgIC8vIEVpdGhlciB3YXksIHdlIG5lZWQgdG8gdXBkYXRlIHRoZSBzdGF0ZSB0byBzdXNwZW5kZWQuXG4gICAgICAgIHNlbGYuY3R4LnN1c3BlbmQoKS50aGVuKGhhbmRsZVN1c3BlbnNpb24sIGhhbmRsZVN1c3BlbnNpb24pO1xuICAgICAgfSwgMzAwMDApO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQXV0b21hdGljYWxseSByZXN1bWUgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgd2hlbiBhIG5ldyBzb3VuZCBpcyBwbGF5ZWQuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvUmVzdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHgucmVzdW1lID09PSAndW5kZWZpbmVkJyB8fCAhSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnICYmIHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgc2VsZi5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIHNlbGYuY3R4LnN0YXRlID09PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdydW5uaW5nJztcblxuICAgICAgICAgIC8vIEVtaXQgdG8gYWxsIEhvd2xzIHRoYXQgdGhlIGF1ZGlvIGhhcyByZXN1bWVkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3Jlc3VtZScpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5zdGF0ZSA9PT0gJ3N1c3BlbmRpbmcnKSB7XG4gICAgICAgIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCA9IHRydWU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cbiAgfTtcblxuICAvLyBTZXR1cCB0aGUgZ2xvYmFsIGF1ZGlvIGNvbnRyb2xsZXIuXG4gIHZhciBIb3dsZXIgPSBuZXcgSG93bGVyR2xvYmFsKCk7XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhbiBhdWRpbyBncm91cCBjb250cm9sbGVyLlxuICAgKiBAcGFyYW0ge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICovXG4gIHZhciBIb3dsID0gZnVuY3Rpb24obykge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFRocm93IGFuIGVycm9yIGlmIG5vIHNvdXJjZSBpcyBwcm92aWRlZC5cbiAgICBpZiAoIW8uc3JjIHx8IG8uc3JjLmxlbmd0aCA9PT0gMCkge1xuICAgICAgY29uc29sZS5lcnJvcignQW4gYXJyYXkgb2Ygc291cmNlIGZpbGVzIG11c3QgYmUgcGFzc2VkIHdpdGggYW55IG5ldyBIb3dsLicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHNlbGYuaW5pdChvKTtcbiAgfTtcbiAgSG93bC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBIb3dsIGdyb3VwIG9iamVjdC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9hdXRvcGxheSA9IG8uYXV0b3BsYXkgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9mb3JtYXQgPSAodHlwZW9mIG8uZm9ybWF0ICE9PSAnc3RyaW5nJykgPyBvLmZvcm1hdCA6IFtvLmZvcm1hdF07XG4gICAgICBzZWxmLl9odG1sNSA9IG8uaHRtbDUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9tdXRlZCA9IG8ubXV0ZSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2xvb3AgPSBvLmxvb3AgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9wb29sID0gby5wb29sIHx8IDU7XG4gICAgICBzZWxmLl9wcmVsb2FkID0gKHR5cGVvZiBvLnByZWxvYWQgPT09ICdib29sZWFuJyB8fCBvLnByZWxvYWQgPT09ICdtZXRhZGF0YScpID8gby5wcmVsb2FkIDogdHJ1ZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBvLnJhdGUgfHwgMTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IG8uc3ByaXRlIHx8IHt9O1xuICAgICAgc2VsZi5fc3JjID0gKHR5cGVvZiBvLnNyYyAhPT0gJ3N0cmluZycpID8gby5zcmMgOiBbby5zcmNdO1xuICAgICAgc2VsZi5fdm9sdW1lID0gby52b2x1bWUgIT09IHVuZGVmaW5lZCA/IG8udm9sdW1lIDogMTtcbiAgICAgIHNlbGYuX3hociA9IHtcbiAgICAgICAgbWV0aG9kOiBvLnhociAmJiBvLnhoci5tZXRob2QgPyBvLnhoci5tZXRob2QgOiAnR0VUJyxcbiAgICAgICAgaGVhZGVyczogby54aHIgJiYgby54aHIuaGVhZGVycyA/IG8ueGhyLmhlYWRlcnMgOiBudWxsLFxuICAgICAgICB3aXRoQ3JlZGVudGlhbHM6IG8ueGhyICYmIG8ueGhyLndpdGhDcmVkZW50aWFscyA/IG8ueGhyLndpdGhDcmVkZW50aWFscyA6IGZhbHNlLFxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYWxsIG90aGVyIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gMDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZi5fZW5kVGltZXJzID0ge307XG4gICAgICBzZWxmLl9xdWV1ZSA9IFtdO1xuICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25lbmQgPSBvLm9uZW5kID8gW3tmbjogby5vbmVuZH1dIDogW107XG4gICAgICBzZWxmLl9vbmZhZGUgPSBvLm9uZmFkZSA/IFt7Zm46IG8ub25mYWRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZCA9IG8ub25sb2FkID8gW3tmbjogby5vbmxvYWR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkZXJyb3IgPSBvLm9ubG9hZGVycm9yID8gW3tmbjogby5vbmxvYWRlcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXllcnJvciA9IG8ub25wbGF5ZXJyb3IgPyBbe2ZuOiBvLm9ucGxheWVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGF1c2UgPSBvLm9ucGF1c2UgPyBbe2ZuOiBvLm9ucGF1c2V9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ID0gby5vbnBsYXkgPyBbe2ZuOiBvLm9ucGxheX1dIDogW107XG4gICAgICBzZWxmLl9vbnN0b3AgPSBvLm9uc3RvcCA/IFt7Zm46IG8ub25zdG9wfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubXV0ZSA9IG8ub25tdXRlID8gW3tmbjogby5vbm11dGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb252b2x1bWUgPSBvLm9udm9sdW1lID8gW3tmbjogby5vbnZvbHVtZX1dIDogW107XG4gICAgICBzZWxmLl9vbnJhdGUgPSBvLm9ucmF0ZSA/IFt7Zm46IG8ub25yYXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc2VlayA9IG8ub25zZWVrID8gW3tmbjogby5vbnNlZWt9XSA6IFtdO1xuICAgICAgc2VsZi5fb251bmxvY2sgPSBvLm9udW5sb2NrID8gW3tmbjogby5vbnVubG9ja31dIDogW107XG4gICAgICBzZWxmLl9vbnJlc3VtZSA9IFtdO1xuXG4gICAgICAvLyBXZWIgQXVkaW8gb3IgSFRNTDUgQXVkaW8/XG4gICAgICBzZWxmLl93ZWJBdWRpbyA9IEhvd2xlci51c2luZ1dlYkF1ZGlvICYmICFzZWxmLl9odG1sNTtcblxuICAgICAgLy8gQXV0b21hdGljYWxseSB0cnkgdG8gZW5hYmxlIGF1ZGlvLlxuICAgICAgaWYgKHR5cGVvZiBIb3dsZXIuY3R4ICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4ICYmIEhvd2xlci5hdXRvVW5sb2NrKSB7XG4gICAgICAgIEhvd2xlci5fdW5sb2NrQXVkaW8oKTtcbiAgICAgIH1cblxuICAgICAgLy8gS2VlcCB0cmFjayBvZiB0aGlzIEhvd2wgZ3JvdXAgaW4gdGhlIGdsb2JhbCBjb250cm9sbGVyLlxuICAgICAgSG93bGVyLl9ob3dscy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBJZiB0aGV5IHNlbGVjdGVkIGF1dG9wbGF5LCBhZGQgYSBwbGF5IGV2ZW50IHRvIHRoZSBsb2FkIHF1ZXVlLlxuICAgICAgaWYgKHNlbGYuX2F1dG9wbGF5KSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdXJjZSBmaWxlIHVubGVzcyBvdGhlcndpc2Ugc3BlY2lmaWVkLlxuICAgICAgaWYgKHNlbGYuX3ByZWxvYWQgJiYgc2VsZi5fcHJlbG9hZCAhPT0gJ25vbmUnKSB7XG4gICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgYXVkaW8gZmlsZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgbG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdXJsID0gbnVsbDtcblxuICAgICAgLy8gSWYgbm8gYXVkaW8gaXMgYXZhaWxhYmxlLCBxdWl0IGltbWVkaWF0ZWx5LlxuICAgICAgaWYgKEhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBhdWRpbyBzdXBwb3J0LicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSBvdXIgc291cmNlIGlzIGluIGFuIGFycmF5LlxuICAgICAgaWYgKHR5cGVvZiBzZWxmLl9zcmMgPT09ICdzdHJpbmcnKSB7XG4gICAgICAgIHNlbGYuX3NyYyA9IFtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggdGhlIHNvdXJjZXMgYW5kIHBpY2sgdGhlIGZpcnN0IG9uZSB0aGF0IGlzIGNvbXBhdGlibGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc3JjLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHZhciBleHQsIHN0cjtcblxuICAgICAgICBpZiAoc2VsZi5fZm9ybWF0ICYmIHNlbGYuX2Zvcm1hdFtpXSkge1xuICAgICAgICAgIC8vIElmIGFuIGV4dGVuc2lvbiB3YXMgc3BlY2lmaWVkLCB1c2UgdGhhdCBpbnN0ZWFkLlxuICAgICAgICAgIGV4dCA9IHNlbGYuX2Zvcm1hdFtpXTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdXJjZSBpcyBhIHN0cmluZy5cbiAgICAgICAgICBzdHIgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgaWYgKHR5cGVvZiBzdHIgIT09ICdzdHJpbmcnKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm9uLXN0cmluZyBmb3VuZCBpbiBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzIC0gaWdub3JpbmcuJyk7XG4gICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBFeHRyYWN0IHRoZSBmaWxlIGV4dGVuc2lvbiBmcm9tIHRoZSBVUkwgb3IgYmFzZTY0IGRhdGEgVVJJLlxuICAgICAgICAgIGV4dCA9IC9eZGF0YTphdWRpb1xcLyhbXjssXSspOy9pLmV4ZWMoc3RyKTtcbiAgICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgICAgZXh0ID0gL1xcLihbXi5dKykkLy5leGVjKHN0ci5zcGxpdCgnPycsIDEpWzBdKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoZXh0KSB7XG4gICAgICAgICAgICBleHQgPSBleHRbMV0udG9Mb3dlckNhc2UoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb2cgYSB3YXJuaW5nIGlmIG5vIGV4dGVuc2lvbiB3YXMgZm91bmQuXG4gICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdObyBmaWxlIGV4dGVuc2lvbiB3YXMgZm91bmQuIENvbnNpZGVyIHVzaW5nIHRoZSBcImZvcm1hdFwiIHByb3BlcnR5IG9yIHNwZWNpZnkgYW4gZXh0ZW5zaW9uLicpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhpcyBleHRlbnNpb24gaXMgYXZhaWxhYmxlLlxuICAgICAgICBpZiAoZXh0ICYmIEhvd2xlci5jb2RlY3MoZXh0KSkge1xuICAgICAgICAgIHVybCA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoIXVybCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gY29kZWMgc3VwcG9ydCBmb3Igc2VsZWN0ZWQgYXVkaW8gc291cmNlcy4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9zcmMgPSB1cmw7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgLy8gSWYgdGhlIGhvc3RpbmcgcGFnZSBpcyBIVFRQUyBhbmQgdGhlIHNvdXJjZSBpc24ndCxcbiAgICAgIC8vIGRyb3AgZG93biB0byBIVE1MNSBBdWRpbyB0byBhdm9pZCBNaXhlZCBDb250ZW50IGVycm9ycy5cbiAgICAgIGlmICh3aW5kb3cubG9jYXRpb24ucHJvdG9jb2wgPT09ICdodHRwczonICYmIHVybC5zbGljZSgwLCA1KSA9PT0gJ2h0dHA6Jykge1xuICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIENyZWF0ZSBhIG5ldyBzb3VuZCBvYmplY3QgYW5kIGFkZCBpdCB0byB0aGUgcG9vbC5cbiAgICAgIG5ldyBTb3VuZChzZWxmKTtcblxuICAgICAgLy8gTG9hZCBhbmQgZGVjb2RlIHRoZSBhdWRpbyBkYXRhIGZvciBwbGF5YmFjay5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBsb2FkQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGxheSBhIHNvdW5kIG9yIHJlc3VtZSBwcmV2aW91cyBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmcvTnVtYmVyfSBzcHJpdGUgICBTcHJpdGUgbmFtZSBmb3Igc3ByaXRlIHBsYXliYWNrIG9yIHNvdW5kIGlkIHRvIGNvbnRpbnVlIHByZXZpb3VzLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7TnVtYmVyfSAgICAgICAgICBTb3VuZCBJRC5cbiAgICAgKi9cbiAgICBwbGF5OiBmdW5jdGlvbihzcHJpdGUsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaWQgPSBudWxsO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgaWYgYSBzcHJpdGUsIHNvdW5kIGlkIG9yIG5vdGhpbmcgd2FzIHBhc3NlZFxuICAgICAgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gc3ByaXRlO1xuICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnc3RyaW5nJyAmJiBzZWxmLl9zdGF0ZSA9PT0gJ2xvYWRlZCcgJiYgIXNlbGYuX3Nwcml0ZVtzcHJpdGVdKSB7XG4gICAgICAgIC8vIElmIHRoZSBwYXNzZWQgc3ByaXRlIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygc3ByaXRlID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBVc2UgdGhlIGRlZmF1bHQgc291bmQgc3ByaXRlIChwbGF5cyB0aGUgZnVsbCBhdWRpbyBsZW5ndGgpLlxuICAgICAgICBzcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHNpbmdsZSBwYXVzZWQgc291bmQgdGhhdCBpc24ndCBlbmRlZC5cbiAgICAgICAgLy8gSWYgdGhlcmUgaXMsIHBsYXkgdGhhdCBzb3VuZC4gSWYgbm90LCBjb250aW51ZSBhcyB1c3VhbC5cbiAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHZhciBudW0gPSAwO1xuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCAmJiAhc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgICAgICBudW0rKztcbiAgICAgICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbaV0uX2lkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChudW0gPT09IDEpIHtcbiAgICAgICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIGlkID0gbnVsbDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzZWxlY3RlZCBub2RlLCBvciBnZXQgb25lIGZyb20gdGhlIHBvb2wuXG4gICAgICB2YXIgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9pbmFjdGl2ZVNvdW5kKCk7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgaWYgKCFzb3VuZCkge1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH1cblxuICAgICAgLy8gU2VsZWN0IHRoZSBzcHJpdGUgZGVmaW5pdGlvbi5cbiAgICAgIGlmIChpZCAmJiAhc3ByaXRlKSB7XG4gICAgICAgIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGUgfHwgJ19fZGVmYXVsdCc7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCB3ZSBtdXN0IHdhaXQgdG8gZ2V0IHRoZSBhdWRpbydzIGR1cmF0aW9uLlxuICAgICAgLy8gV2UgYWxzbyBuZWVkIHRvIHdhaXQgdG8gbWFrZSBzdXJlIHdlIGRvbid0IHJ1biBpbnRvIHJhY2UgY29uZGl0aW9ucyB3aXRoXG4gICAgICAvLyB0aGUgb3JkZXIgb2YgZnVuY3Rpb24gY2FsbHMuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIC8vIFNldCB0aGUgc3ByaXRlIHZhbHVlIG9uIHRoaXMgc291bmQuXG4gICAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgICAgLy8gTWFyayB0aGlzIHNvdW5kIGFzIG5vdCBlbmRlZCBpbiBjYXNlIGFub3RoZXIgc291bmQgaXMgcGxheWVkIGJlZm9yZSB0aGlzIG9uZSBsb2Fkcy5cbiAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgICAgLy8gQWRkIHRoZSBzb3VuZCB0byB0aGUgcXVldWUgdG8gYmUgcGxheWVkIG9uIGxvYWQuXG4gICAgICAgIHZhciBzb3VuZElkID0gc291bmQuX2lkO1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoc291bmRJZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc291bmRJZDtcbiAgICAgIH1cblxuICAgICAgLy8gRG9uJ3QgcGxheSB0aGUgc291bmQgaWYgYW4gaWQgd2FzIHBhc3NlZCBhbmQgaXQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgaWYgKGlkICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgIC8vIFRyaWdnZXIgdGhlIHBsYXkgZXZlbnQsIGluIG9yZGVyIHRvIGtlZXAgaXRlcmF0aW5nIHRocm91Z2ggcXVldWUuXG4gICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoJ3BsYXknKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgQXVkaW9Db250ZXh0IGlzbid0IHN1c3BlbmRlZCwgYW5kIHJlc3VtZSBpdCBpZiBpdCBpcy5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICBIb3dsZXIuX2F1dG9SZXN1bWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGV0ZXJtaW5lIGhvdyBsb25nIHRvIHBsYXkgZm9yIGFuZCB3aGVyZSB0byBzdGFydCBwbGF5aW5nLlxuICAgICAgdmFyIHNlZWsgPSBNYXRoLm1heCgwLCBzb3VuZC5fc2VlayA+IDAgPyBzb3VuZC5fc2VlayA6IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMCk7XG4gICAgICB2YXIgZHVyYXRpb24gPSBNYXRoLm1heCgwLCAoKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrKTtcbiAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICB2YXIgc3RhcnQgPSBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDA7XG4gICAgICB2YXIgc3RvcCA9IChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDA7XG4gICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAvLyBNYXJrIHRoZSBzb3VuZCBhcyBlbmRlZCBpbnN0YW50bHkgc28gdGhhdCB0aGlzIGFzeW5jIHBsYXliYWNrXG4gICAgICAvLyBkb2Vzbid0IGdldCBncmFiYmVkIGJ5IGFub3RoZXIgY2FsbCB0byBwbGF5IHdoaWxlIHRoaXMgb25lIHdhaXRzIHRvIHN0YXJ0LlxuICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyYW1ldGVycyBvZiB0aGUgc291bmQuXG4gICAgICB2YXIgc2V0UGFyYW1zID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICBzb3VuZC5fc3RhcnQgPSBzdGFydDtcbiAgICAgICAgc291bmQuX3N0b3AgPSBzdG9wO1xuICAgICAgICBzb3VuZC5fbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcbiAgICAgIH07XG5cbiAgICAgIC8vIEVuZCB0aGUgc291bmQgaW5zdGFudGx5IGlmIHNlZWsgaXMgYXQgdGhlIGVuZC5cbiAgICAgIGlmIChzZWVrID49IHN0b3ApIHtcbiAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIEJlZ2luIHRoZSBhY3R1YWwgcGxheWJhY2suXG4gICAgICB2YXIgbm9kZSA9IHNvdW5kLl9ub2RlO1xuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIFdlYiBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlXZWJBdWRpbyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgc2VsZi5fcmVmcmVzaEJ1ZmZlcihzb3VuZCk7XG5cbiAgICAgICAgICAvLyBTZXR1cCB0aGUgcGxheWJhY2sgcGFyYW1zLlxuICAgICAgICAgIHZhciB2b2wgPSAoc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkKSA/IDAgOiBzb3VuZC5fdm9sdW1lO1xuICAgICAgICAgIG5vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgICAgLy8gUGxheSB0aGUgc291bmQgdXNpbmcgdGhlIHN1cHBvcnRlZCBtZXRob2QuXG4gICAgICAgICAgaWYgKHR5cGVvZiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uubm90ZUdyYWluT24oMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0KDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTdGFydCBhIG5ldyB0aW1lciBpZiBub25lIGlzIHByZXNlbnQuXG4gICAgICAgICAgaWYgKHRpbWVvdXQgIT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgIH0sIDApO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICBpZiAoSG93bGVyLnN0YXRlID09PSAncnVubmluZycgJiYgSG93bGVyLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICAgIHBsYXlXZWJBdWRpbygpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBhdWRpbyBjb250ZXh0IHRvIHJlc3VtZSBiZWZvcmUgcGxheWluZy5cbiAgICAgICAgICBzZWxmLm9uY2UoJ3Jlc3VtZScsIHBsYXlXZWJBdWRpbyk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEZpcmUgdGhpcyB3aGVuIHRoZSBzb3VuZCBpcyByZWFkeSB0byBwbGF5IHRvIGJlZ2luIEhUTUw1IEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheUh0bWw1ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgbm9kZS5tdXRlZCA9IHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBIb3dsZXIuX211dGVkIHx8IG5vZGUubXV0ZWQ7XG4gICAgICAgICAgbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAvLyBTb21lIGJyb3dzZXJzIHdpbGwgdGhyb3cgYW4gZXJyb3IgaWYgdGhpcyBpcyBjYWxsZWQgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgcGxheSA9IG5vZGUucGxheSgpO1xuXG4gICAgICAgICAgICAvLyBTdXBwb3J0IG9sZGVyIGJyb3dzZXJzIHRoYXQgZG9uJ3Qgc3VwcG9ydCBwcm9taXNlcywgYW5kIHRodXMgZG9uJ3QgaGF2ZSB0aGlzIGlzc3VlLlxuICAgICAgICAgICAgaWYgKHBsYXkgJiYgdHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIChwbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgcGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICAgICAgICAvLyBJbXBsZW1lbnRzIGEgbG9jayB0byBwcmV2ZW50IERPTUV4Y2VwdGlvbjogVGhlIHBsYXkoKSByZXF1ZXN0IHdhcyBpbnRlcnJ1cHRlZCBieSBhIGNhbGwgdG8gcGF1c2UoKS5cbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgICAgIC8vIFNldCBwYXJhbSB2YWx1ZXMgaW1tZWRpYXRlbHkuXG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuXG4gICAgICAgICAgICAgIC8vIFJlbGVhc2VzIHRoZSBsb2NrIGFuZCBleGVjdXRlcyBxdWV1ZWQgYWN0aW9ucy5cbiAgICAgICAgICAgICAgcGxheVxuICAgICAgICAgICAgICAgIC50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIG5vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICB9KVxuICAgICAgICAgICAgICAgIC5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcblxuICAgICAgICAgICAgICAgICAgLy8gUmVzZXQgdGhlIGVuZGVkIGFuZCBwYXVzZWQgdmFsdWVzLlxuICAgICAgICAgICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIH0pO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR0aW5nIHJhdGUgYmVmb3JlIHBsYXlpbmcgd29uJ3Qgd29yayBpbiBJRSwgc28gd2Ugc2V0IGl0IGFnYWluIGhlcmUuXG4gICAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgICAvLyBJZiB0aGUgbm9kZSBpcyBzdGlsbCBwYXVzZWQsIHRoZW4gd2UgY2FuIGFzc3VtZSB0aGVyZSB3YXMgYSBwbGF5YmFjayBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChub2RlLnBhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsICdQbGF5YmFjayB3YXMgdW5hYmxlIHRvIHN0YXJ0LiBUaGlzIGlzIG1vc3QgY29tbW9ubHkgYW4gaXNzdWUgJyArXG4gICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHVwIHRoZSBlbmQgdGltZXIgb24gc3ByaXRlcyBvciBsaXN0ZW4gZm9yIHRoZSBlbmRlZCBldmVudC5cbiAgICAgICAgICAgIGlmIChzcHJpdGUgIT09ICdfX2RlZmF1bHQnIHx8IHNvdW5kLl9sb29wKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgIC8vIEZpcmUgZW5kZWQgb24gdGhpcyBhdWRpbyBub2RlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcblxuICAgICAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICAgIH07XG4gICAgICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCBlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBJZiB0aGlzIGlzIHN0cmVhbWluZyBhdWRpbywgbWFrZSBzdXJlIHRoZSBzcmMgaXMgc2V0IGFuZCBsb2FkIGFnYWluLlxuICAgICAgICBpZiAobm9kZS5zcmMgPT09ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQScpIHtcbiAgICAgICAgICBub2RlLnNyYyA9IHNlbGYuX3NyYztcbiAgICAgICAgICBub2RlLmxvYWQoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFBsYXkgaW1tZWRpYXRlbHkgaWYgcmVhZHksIG9yIHdhaXQgZm9yIHRoZSAnY2FucGxheXRocm91Z2gnZSB2ZW50LlxuICAgICAgICB2YXIgbG9hZGVkTm9SZWFkeVN0YXRlID0gKHdpbmRvdyAmJiB3aW5kb3cuZWplY3RhKSB8fCAoIW5vZGUucmVhZHlTdGF0ZSAmJiBIb3dsZXIuX25hdmlnYXRvci5pc0NvY29vbkpTKTtcbiAgICAgICAgaWYgKG5vZGUucmVhZHlTdGF0ZSA+PSAzIHx8IGxvYWRlZE5vUmVhZHlTdGF0ZSkge1xuICAgICAgICAgIHBsYXlIdG1sNSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkaW5nJztcblxuICAgICAgICAgIHZhciBsaXN0ZW5lciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgICAgIFxuICAgICAgICAgICAgLy8gQmVnaW4gcGxheWJhY2suXG4gICAgICAgICAgICBwbGF5SHRtbDUoKTtcblxuICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcbiAgICAgICAgICB9O1xuICAgICAgICAgIG5vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgbGlzdGVuZXIsIGZhbHNlKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQYXVzZSBwbGF5YmFjayBhbmQgc2F2ZSBjdXJyZW50IHBvc2l0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBwYXVzZSBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgcGF1c2U6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkIG9yIGEgcGxheSgpIHByb21pc2UgaXMgcGVuZGluZywgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHBhdXNlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwYXVzZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHBhdXNlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VsZi5zZWVrKGlkc1tpXSk7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBjb250aW51ZTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpcmUgdGhlIHBhdXNlIGV2ZW50LCB1bmxlc3MgYHRydWVgIGlzIHBhc3NlZCBhcyB0aGUgMm5kIGFyZ3VtZW50LlxuICAgICAgICBpZiAoIWFyZ3VtZW50c1sxXSkge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BhdXNlJywgc291bmQgPyBzb3VuZC5faWQgOiBudWxsKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RvcCBwbGF5YmFjayBhbmQgcmVzZXQgdG8gc3RhcnQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHN0b3AgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oaWQsIGludGVybmFsKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc3RvcCB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc3RvcCcsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc3RvcChpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgc3RvcHBlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZHNbaV0pO1xuXG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFJlc2V0IHRoZSBzZWVrIHBvc2l0aW9uLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCdzIEF1ZGlvQnVmZmVyU291cmNlTm9kZSBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcblxuICAgICAgICAgICAgICAvLyBJZiB0aGlzIGlzIGEgbGl2ZSBzdHJlYW0sIHN0b3AgZG93bmxvYWQgb25jZSB0aGUgYXVkaW8gaXMgc3RvcHBlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc3RvcCcsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBNdXRlL3VubXV0ZSBhIHNpbmdsZSBzb3VuZCBvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBTZXQgdG8gdHJ1ZSB0byBtdXRlIGFuZCBmYWxzZSB0byB1bm11dGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBUaGUgc291bmQgSUQgdG8gdXBkYXRlIChvbWl0IHRvIG11dGUvdW5tdXRlIGFsbCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBtdXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ211dGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLm11dGUobXV0ZWQsIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBhcHBseWluZyBtdXRlL3VubXV0ZSB0byBhbGwgc291bmRzLCB1cGRhdGUgdGhlIGdyb3VwJ3MgdmFsdWUuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICBpZiAodHlwZW9mIG11dGVkID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9tdXRlZDtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBtdXRlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgYWN0aXZlIGZhZGUgYW5kIHNldCB0aGUgdm9sdW1lIHRvIHRoZSBlbmQgdmFsdWUuXG4gICAgICAgICAgaWYgKHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoc291bmQuX2lkKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUobXV0ZWQgPyAwIDogc291bmQuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUubXV0ZWQgPSBIb3dsZXIuX211dGVkID8gdHJ1ZSA6IG11dGVkO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ211dGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSB2b2x1bWUgb2YgdGhpcyBzb3VuZCBvciBvZiB0aGUgSG93bCBncm91cC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgdm9sdW1lKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2b2x1bWUgdmFsdWUuXG4gICAgICogICB2b2x1bWUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCB2b2x1bWUuXG4gICAgICogICB2b2x1bWUodm9sKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICB2b2x1bWUodm9sLCBpZCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqL1xuICAgIHZvbHVtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciB2b2wsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSB2YWx1ZSBvZiB0aGUgZ3JvdXBzJyB2b2x1bWUuXG4gICAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxIHx8IGFyZ3MubGVuZ3RoID09PSAyICYmIHR5cGVvZiBhcmdzWzFdID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgdm9sdW1lLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA+PSAyKSB7XG4gICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdm9sdW1lLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiB2b2wgIT09ICd1bmRlZmluZWQnICYmIHZvbCA+PSAwICYmIHZvbCA8PSAxKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHZvbHVtZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCd8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICd2b2x1bWUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi52b2x1bWUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgdm9sdW1lLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcblxuICAgICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICAgIGlmICghYXJnc1syXSkge1xuICAgICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZFtpXSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSB2b2wgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3ZvbHVtZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX3NvdW5kc1swXTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3ZvbHVtZSA6IDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGYWRlIGEgY3VycmVudGx5IHBsYXlpbmcgc291bmQgYmV0d2VlbiB0d28gdm9sdW1lcyAoaWYgbm8gaWQgaXMgcGFzc2VkLCBhbGwgc291bmRzIHdpbGwgZmFkZSkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgKG9taXQgdG8gZmFkZSBhbGwgc291bmRzKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGZhZGU6IGZ1bmN0aW9uKGZyb20sIHRvLCBsZW4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gZmFkZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnZmFkZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuZmFkZShmcm9tLCB0bywgbGVuLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSB0by9mcm9tL2xlbiB2YWx1ZXMgYXJlIG51bWJlcnMuXG4gICAgICBmcm9tID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdChmcm9tKSksIDEpO1xuICAgICAgdG8gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KHRvKSksIDEpO1xuICAgICAgbGVuID0gcGFyc2VGbG9hdChsZW4pO1xuXG4gICAgICAvLyBTZXQgdGhlIHZvbHVtZSB0byB0aGUgc3RhcnQgcG9zaXRpb24uXG4gICAgICBzZWxmLnZvbHVtZShmcm9tLCBpZCk7XG5cbiAgICAgIC8vIEZhZGUgdGhlIHZvbHVtZSBvZiBvbmUgb3IgYWxsIHNvdW5kcy5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIGxpbmVhciBmYWRlIG9yIGZhbGwgYmFjayB0byB0aW1lb3V0cyB3aXRoIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBTdG9wIHRoZSBwcmV2aW91cyBmYWRlIGlmIG5vIHNwcml0ZSBpcyBiZWluZyB1c2VkIChvdGhlcndpc2UsIHZvbHVtZSBoYW5kbGVzIHRoaXMpLlxuICAgICAgICAgIGlmICghaWQpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbywgbGV0IHRoZSBuYXRpdmUgbWV0aG9kcyBkbyB0aGUgYWN0dWFsIGZhZGUuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgIHZhciBjdXJyZW50VGltZSA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG4gICAgICAgICAgICB2YXIgZW5kID0gY3VycmVudFRpbWUgKyAobGVuIC8gMTAwMCk7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gZnJvbTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUoZnJvbSwgY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0bywgZW5kKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9zdGFydEZhZGVJbnRlcnZhbChzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWRzW2ldLCB0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU3RhcnRzIHRoZSBpbnRlcm5hbCBpbnRlcnZhbCB0byBmYWRlIGEgc291bmQuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBzb3VuZCBSZWZlcmVuY2UgdG8gc291bmQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGlzR3JvdXAgICBJZiB0cnVlLCBzZXQgdGhlIHZvbHVtZSBvbiB0aGUgZ3JvdXAuXG4gICAgICovXG4gICAgX3N0YXJ0RmFkZUludGVydmFsOiBmdW5jdGlvbihzb3VuZCwgZnJvbSwgdG8sIGxlbiwgaWQsIGlzR3JvdXApIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB2b2wgPSBmcm9tO1xuICAgICAgdmFyIGRpZmYgPSB0byAtIGZyb207XG4gICAgICB2YXIgc3RlcHMgPSBNYXRoLmFicyhkaWZmIC8gMC4wMSk7XG4gICAgICB2YXIgc3RlcExlbiA9IE1hdGgubWF4KDQsIChzdGVwcyA+IDApID8gbGVuIC8gc3RlcHMgOiBsZW4pO1xuICAgICAgdmFyIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcblxuICAgICAgLy8gU3RvcmUgdGhlIHZhbHVlIGJlaW5nIGZhZGVkIHRvLlxuICAgICAgc291bmQuX2ZhZGVUbyA9IHRvO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSB2YWx1ZSBvbiBlYWNoIGludGVydmFsIHRpY2suXG4gICAgICBzb3VuZC5faW50ZXJ2YWwgPSBzZXRJbnRlcnZhbChmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgYmFzZWQgb24gdGhlIHRpbWUgc2luY2UgdGhlIGxhc3QgdGljay5cbiAgICAgICAgdmFyIHRpY2sgPSAoRGF0ZS5ub3coKSAtIGxhc3RUaWNrKSAvIGxlbjtcbiAgICAgICAgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuICAgICAgICB2b2wgKz0gZGlmZiAqIHRpY2s7XG5cbiAgICAgICAgLy8gUm91bmQgdG8gd2l0aGluIDIgZGVjaW1hbCBwb2ludHMuXG4gICAgICAgIHZvbCA9IE1hdGgucm91bmQodm9sICogMTAwKSAvIDEwMDtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHZvbHVtZSBpcyBpbiB0aGUgcmlnaHQgYm91bmRzLlxuICAgICAgICBpZiAoZGlmZiA8IDApIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1heCh0bywgdm9sKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBNYXRoLm1pbih0bywgdm9sKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoYW5nZSB0aGUgdm9sdW1lLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYudm9sdW1lKHZvbCwgc291bmQuX2lkLCB0cnVlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAncyB2b2x1bWUuXG4gICAgICAgIGlmIChpc0dyb3VwKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gV2hlbiB0aGUgZmFkZSBpcyBjb21wbGV0ZSwgc3RvcCBpdCBhbmQgZmlyZSBldmVudC5cbiAgICAgICAgaWYgKCh0byA8IGZyb20gJiYgdm9sIDw9IHRvKSB8fCAodG8gPiBmcm9tICYmIHZvbCA+PSB0bykpIHtcbiAgICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh0bywgc291bmQuX2lkKTtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSwgc3RlcExlbik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEludGVybmFsIG1ldGhvZCB0aGF0IHN0b3BzIHRoZSBjdXJyZW50bHkgcGxheWluZyBmYWRlIHdoZW5cbiAgICAgKiBhIG5ldyBmYWRlIHN0YXJ0cywgdm9sdW1lIGlzIGNoYW5nZWQgb3IgdGhlIHNvdW5kIGlzIHN0b3BwZWQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfc3RvcEZhZGU6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQgJiYgc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzKEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICBzZWxmLnZvbHVtZShzb3VuZC5fZmFkZVRvLCBpZCk7XG4gICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICBzZWxmLl9lbWl0KCdmYWRlJywgaWQpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgbG9vcCBwYXJhbWV0ZXIgb24gYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgbG9vcCgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgbG9vcCB2YWx1ZS5cbiAgICAgKiAgIGxvb3AobG9vcCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBmb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICBsb29wKGxvb3AsIGlkKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL0Jvb2xlYW59IFJldHVybnMgc2VsZiBvciBjdXJyZW50IGxvb3AgdmFsdWUuXG4gICAgICovXG4gICAgbG9vcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBsb29wLCBpZCwgc291bmQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGZvciBsb29wIGFuZCBpZC5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIGdyb3UncyBsb29wIHZhbHVlLlxuICAgICAgICByZXR1cm4gc2VsZi5fbG9vcDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnYm9vbGVhbicpIHtcbiAgICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgICBzZWxmLl9sb29wID0gbG9vcDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIGxvb3AgdmFsdWUuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fbG9vcCA6IGZhbHNlO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbG9vcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbG9vcCA9IGxvb3A7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBsb29wO1xuICAgICAgICAgICAgaWYgKGxvb3ApIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wO1xuXG4gICAgICAgICAgICAgIC8vIElmIHBsYXlpbmcsIHJlc3RhcnQgcGxheWJhY2sgdG8gZW5zdXJlIGxvb3BpbmcgdXBkYXRlcy5cbiAgICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZHNbaV0pKSB7XG4gICAgICAgICAgICAgICAgc2VsZi5wYXVzZShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICAgIHNlbGYucGxheShpZHNbaV0sIHRydWUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBwbGF5YmFjayByYXRlIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHJhdGUoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKHJhdGUpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogICByYXRlKHJhdGUsIGlkKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICovXG4gICAgcmF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciByYXRlLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCByYXRlIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyByYXRlIHZhbHVlLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgcmF0ZSA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBsYXliYWNrIHJhdGUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZhbHVlLlxuICAgICAgdmFyIHNvdW5kO1xuICAgICAgaWYgKHR5cGVvZiByYXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwbGF5YmFjayByYXRlIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgICAgZXZlbnQ6ICdyYXRlJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYucmF0ZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCByYXRlLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNlbGYuX3JhdGUgPSByYXRlO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICAvLyBLZWVwIHRyYWNrIG9mIG91ciBwb3NpdGlvbiB3aGVuIHRoZSByYXRlIGNoYW5nZWQgYW5kIHVwZGF0ZSB0aGUgcGxheWJhY2tcbiAgICAgICAgICAgIC8vIHN0YXJ0IHBvc2l0aW9uIHNvIHdlIGNhbiBwcm9wZXJseSBhZGp1c3QgdGhlIHNlZWsgcG9zaXRpb24gZm9yIHRpbWUgZWxhcHNlZC5cbiAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRbaV0pKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBzZWxmLl93ZWJBdWRpbyA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgOiBzb3VuZC5fcGxheVN0YXJ0O1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgc291bmQuX3JhdGUgPSByYXRlO1xuXG4gICAgICAgICAgICAvLyBDaGFuZ2UgdGhlIHBsYXliYWNrIHJhdGUuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUocmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBsYXliYWNrUmF0ZSA9IHJhdGU7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFJlc2V0IHRoZSB0aW1lcnMuXG4gICAgICAgICAgICB2YXIgc2VlayA9IHNlbGYuc2VlayhpZFtpXSk7XG4gICAgICAgICAgICB2YXIgZHVyYXRpb24gPSAoKHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWs7XG4gICAgICAgICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuXG4gICAgICAgICAgICAvLyBTdGFydCBhIG5ldyBlbmQgdGltZXIgaWYgc291bmQgaXMgYWxyZWFkeSBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gfHwgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZFtpXSk7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tpZFtpXV0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgncmF0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9yYXRlIDogc2VsZi5fcmF0ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHNlZWsgcG9zaXRpb24gb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgc2VlaygpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoc2VlaykgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgc291bmQgbm9kZS5cbiAgICAgKiAgIHNlZWsoc2VlaywgaWQpIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKi9cbiAgICBzZWVrOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHNlZWssIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBub2RlLlxuICAgICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2UgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgc2VlayA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGVyZSBpcyBubyBJRCwgYmFpbCBvdXQuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICByZXR1cm4gMDtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzZWVrIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzZWVrJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zZWVrLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiBzZWVrID49IDApIHtcbiAgICAgICAgICAvLyBQYXVzZSB0aGUgc291bmQgYW5kIHVwZGF0ZSBwb3NpdGlvbiBmb3IgcmVzdGFydGluZyBwbGF5YmFjay5cbiAgICAgICAgICB2YXIgcGxheWluZyA9IHNlbGYucGxheWluZyhpZCk7XG4gICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgIHNlbGYucGF1c2UoaWQsIHRydWUpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIE1vdmUgdGhlIHBvc2l0aW9uIG9mIHRoZSB0cmFjayBhbmQgY2FuY2VsIHRpbWVyLlxuICAgICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkKTtcblxuICAgICAgICAgIC8vIFVwZGF0ZSB0aGUgc2VlayBwb3NpdGlvbiBmb3IgSFRNTDUgQXVkaW8uXG4gICAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNlZWs7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU2VlayBhbmQgZW1pdCB3aGVuIHJlYWR5LlxuICAgICAgICAgIHZhciBzZWVrQW5kRW1pdCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgaWYgdGhlIHNvdW5kIHdhcyBwbGF5aW5nLlxuICAgICAgICAgICAgaWYgKHBsYXlpbmcpIHtcbiAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkLCB0cnVlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgnc2VlaycsIGlkKTtcbiAgICAgICAgICB9O1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIHBsYXkgbG9jayB0byBiZSB1bnNldCBiZWZvcmUgZW1pdHRpbmcgKEhUTUw1IEF1ZGlvKS5cbiAgICAgICAgICBpZiAocGxheWluZyAmJiAhc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciBlbWl0U2VlayA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfTtcbiAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIHZhciByZWFsVGltZSA9IHNlbGYucGxheWluZyhpZCkgPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIC0gc291bmQuX3BsYXlTdGFydCA6IDA7XG4gICAgICAgICAgICB2YXIgcmF0ZVNlZWsgPSBzb3VuZC5fcmF0ZVNlZWsgPyBzb3VuZC5fcmF0ZVNlZWsgLSBzb3VuZC5fc2VlayA6IDA7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX3NlZWsgKyAocmF0ZVNlZWsgKyByZWFsVGltZSAqIE1hdGguYWJzKHNvdW5kLl9yYXRlKSk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGlmIGEgc3BlY2lmaWMgc291bmQgaXMgY3VycmVudGx5IHBsYXlpbmcgb3Igbm90IChpZiBpZCBpcyBwcm92aWRlZCksIG9yIGNoZWNrIGlmIGF0IGxlYXN0IG9uZSBvZiB0aGUgc291bmRzIGluIHRoZSBncm91cCBpcyBwbGF5aW5nIG9yIG5vdC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCB0aGUgd2hvbGUgc291bmQgZ3JvdXAgaXMgY2hlY2tlZC5cbiAgICAgKiBAcmV0dXJuIHtCb29sZWFufSBUcnVlIGlmIHBsYXlpbmcgYW5kIGZhbHNlIGlmIG5vdC5cbiAgICAgKi9cbiAgICBwbGF5aW5nOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBDaGVjayB0aGUgcGFzc2VkIHNvdW5kIElEIChpZiBhbnkpLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gIXNvdW5kLl9wYXVzZWQgOiBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gT3RoZXJ3aXNlLCBsb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hlY2sgaWYgYW55IGFyZSBwbGF5aW5nLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoIXNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgdGhlIGR1cmF0aW9uIG9mIHRoaXMgc291bmQuIFBhc3NpbmcgYSBzb3VuZCBpZCB3aWxsIHJldHVybiB0aGUgc3ByaXRlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgcmV0dXJuIGZ1bGwgc291cmNlIGR1cmF0aW9uLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gQXVkaW8gZHVyYXRpb24gaW4gc2Vjb25kcy5cbiAgICAgKi9cbiAgICBkdXJhdGlvbjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBkdXJhdGlvbiA9IHNlbGYuX2R1cmF0aW9uO1xuXG4gICAgICAvLyBJZiB3ZSBwYXNzIGFuIElELCBnZXQgdGhlIHNvdW5kIGFuZCByZXR1cm4gdGhlIHNwcml0ZSBsZW5ndGguXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGR1cmF0aW9uID0gc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdIC8gMTAwMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIGR1cmF0aW9uO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm5zIHRoZSBjdXJyZW50IGxvYWRlZCBzdGF0ZSBvZiB0aGlzIEhvd2wuXG4gICAgICogQHJldHVybiB7U3RyaW5nfSAndW5sb2FkZWQnLCAnbG9hZGluZycsICdsb2FkZWQnXG4gICAgICovXG4gICAgc3RhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHRoaXMuX3N0YXRlO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgdGhlIGN1cnJlbnQgSG93bCBvYmplY3QuXG4gICAgICogVGhpcyB3aWxsIGltbWVkaWF0ZWx5IHN0b3AgYWxsIHNvdW5kIGluc3RhbmNlcyBhdHRhY2hlZCB0byB0aGlzIGdyb3VwLlxuICAgICAqL1xuICAgIHVubG9hZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFN0b3AgcGxheWluZyBhbnkgYWN0aXZlIHNvdW5kcy5cbiAgICAgIHZhciBzb3VuZHMgPSBzZWxmLl9zb3VuZHM7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8c291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIFN0b3AgdGhlIHNvdW5kIGlmIGl0IGlzIGN1cnJlbnRseSBwbGF5aW5nLlxuICAgICAgICBpZiAoIXNvdW5kc1tpXS5fcGF1c2VkKSB7XG4gICAgICAgICAgc2VsZi5zdG9wKHNvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoZSBzb3VyY2Ugb3IgZGlzY29ubmVjdC5cbiAgICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIC8vIFNldCB0aGUgc291cmNlIHRvIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZHNbaV0uX25vZGUpO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIGFueSBldmVudCBsaXN0ZW5lcnMuXG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc291bmRzW2ldLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNvdW5kc1tpXS5fbG9hZEZuLCBmYWxzZSk7XG4gICAgICAgICAgc291bmRzW2ldLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc291bmRzW2ldLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gUmVsZWFzZSB0aGUgQXVkaW8gb2JqZWN0IGJhY2sgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgSG93bGVyLl9yZWxlYXNlSHRtbDVBdWRpbyhzb3VuZHNbaV0uX25vZGUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gRW1wdHkgb3V0IGFsbCBvZiB0aGUgbm9kZXMuXG4gICAgICAgIGRlbGV0ZSBzb3VuZHNbaV0uX25vZGU7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIGFsbCB0aW1lcnMgYXJlIGNsZWFyZWQgb3V0LlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kc1tpXS5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgdGhlIHJlZmVyZW5jZXMgaW4gdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAgdmFyIGluZGV4ID0gSG93bGVyLl9ob3dscy5pbmRleE9mKHNlbGYpO1xuICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgSG93bGVyLl9ob3dscy5zcGxpY2UoaW5kZXgsIDEpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZWxldGUgdGhpcyBzb3VuZCBmcm9tIHRoZSBjYWNoZSAoaWYgbm8gb3RoZXIgSG93bCBpcyB1c2luZyBpdCkuXG4gICAgICB2YXIgcmVtQ2FjaGUgPSB0cnVlO1xuICAgICAgZm9yIChpPTA7IGk8SG93bGVyLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoSG93bGVyLl9ob3dsc1tpXS5fc3JjID09PSBzZWxmLl9zcmMgfHwgc2VsZi5fc3JjLmluZGV4T2YoSG93bGVyLl9ob3dsc1tpXS5fc3JjKSA+PSAwKSB7XG4gICAgICAgICAgcmVtQ2FjaGUgPSBmYWxzZTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoY2FjaGUgJiYgcmVtQ2FjaGUpIHtcbiAgICAgICAgZGVsZXRlIGNhY2hlW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIGdsb2JhbCBlcnJvcnMuXG4gICAgICBIb3dsZXIubm9BdWRpbyA9IGZhbHNlO1xuXG4gICAgICAvLyBDbGVhciBvdXQgYHNlbGZgLlxuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmID0gbnVsbDtcblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIG9uY2UgIChJTlRFUk5BTCkgTWFya3MgZXZlbnQgdG8gZmlyZSBvbmx5IG9uY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCwgb25jZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgZXZlbnRzLnB1c2gob25jZSA/IHtpZDogaWQsIGZuOiBmbiwgb25jZTogb25jZX0gOiB7aWQ6IGlkLCBmbjogZm59KTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlbW92ZSBhIGN1c3RvbSBldmVudC4gQ2FsbCB3aXRob3V0IHBhcmFtZXRlcnMgdG8gcmVtb3ZlIGFsbCBldmVudHMuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIHJlbW92ZS4gTGVhdmUgZW1wdHkgdG8gcmVtb3ZlIGFsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IHJlbW92ZSBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvZmY6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBBbGxvdyBwYXNzaW5nIGp1c3QgYW4gZXZlbnQgYW5kIElELlxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBmbjtcbiAgICAgICAgZm4gPSBudWxsO1xuICAgICAgfVxuXG4gICAgICBpZiAoZm4gfHwgaWQpIHtcbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCByZW1vdmUgdGhlIHBhc3NlZCBmdW5jdGlvbi5cbiAgICAgICAgZm9yIChpPTA7IGk8ZXZlbnRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgdmFyIGlzSWQgPSAoaWQgPT09IGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgaWYgKGZuID09PSBldmVudHNbaV0uZm4gJiYgaXNJZCB8fCAhZm4gJiYgaXNJZCkge1xuICAgICAgICAgICAgZXZlbnRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChldmVudCkge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiB0aGlzIHR5cGUuXG4gICAgICAgIHNlbGZbJ19vbicgKyBldmVudF0gPSBbXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIGV2ZXJ5IHR5cGUuXG4gICAgICAgIHZhciBrZXlzID0gT2JqZWN0LmtleXMoc2VsZik7XG4gICAgICAgIGZvciAoaT0wOyBpPGtleXMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZiAoKGtleXNbaV0uaW5kZXhPZignX29uJykgPT09IDApICYmIEFycmF5LmlzQXJyYXkoc2VsZltrZXlzW2ldXSkpIHtcbiAgICAgICAgICAgIHNlbGZba2V5c1tpXV0gPSBbXTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExpc3RlbiB0byBhIGN1c3RvbSBldmVudCBhbmQgcmVtb3ZlIGl0IG9uY2UgZmlyZWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb25jZTogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLm9uKGV2ZW50LCBmbiwgaWQsIDEpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRW1pdCBhbGwgZXZlbnRzIG9mIGEgc3BlY2lmaWMgdHlwZSBhbmQgcGFzcyB0aGUgc291bmQgaWQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgU291bmQgSUQuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBtc2cgICBNZXNzYWdlIHRvIGdvIHdpdGggZXZlbnQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW1pdDogZnVuY3Rpb24oZXZlbnQsIGlkLCBtc2cpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIGZpcmUgYWxsIGZ1bmN0aW9ucy5cbiAgICAgIGZvciAodmFyIGk9ZXZlbnRzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgLy8gT25seSBmaXJlIHRoZSBsaXN0ZW5lciBpZiB0aGUgY29ycmVjdCBJRCBpcyB1c2VkLlxuICAgICAgICBpZiAoIWV2ZW50c1tpXS5pZCB8fCBldmVudHNbaV0uaWQgPT09IGlkIHx8IGV2ZW50ID09PSAnbG9hZCcpIHtcbiAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKGZuKSB7XG4gICAgICAgICAgICBmbi5jYWxsKHRoaXMsIGlkLCBtc2cpO1xuICAgICAgICAgIH0uYmluZChzZWxmLCBldmVudHNbaV0uZm4pLCAwKTtcblxuICAgICAgICAgIC8vIElmIHRoaXMgZXZlbnQgd2FzIHNldHVwIHdpdGggYG9uY2VgLCByZW1vdmUgaXQuXG4gICAgICAgICAgaWYgKGV2ZW50c1tpXS5vbmNlKSB7XG4gICAgICAgICAgICBzZWxmLm9mZihldmVudCwgZXZlbnRzW2ldLmZuLCBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBQYXNzIHRoZSBldmVudCB0eXBlIGludG8gbG9hZCBxdWV1ZSBzbyB0aGF0IGl0IGNhbiBjb250aW51ZSBzdGVwcGluZy5cbiAgICAgIHNlbGYuX2xvYWRRdWV1ZShldmVudCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBRdWV1ZSBvZiBhY3Rpb25zIGluaXRpYXRlZCBiZWZvcmUgdGhlIHNvdW5kIGhhcyBsb2FkZWQuXG4gICAgICogVGhlc2Ugd2lsbCBiZSBjYWxsZWQgaW4gc2VxdWVuY2UsIHdpdGggdGhlIG5leHQgb25seSBmaXJpbmdcbiAgICAgKiBhZnRlciB0aGUgcHJldmlvdXMgaGFzIGZpbmlzaGVkIGV4ZWN1dGluZyAoZXZlbiBpZiBhc3luYyBsaWtlIHBsYXkpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2xvYWRRdWV1ZTogZnVuY3Rpb24oZXZlbnQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX3F1ZXVlLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdmFyIHRhc2sgPSBzZWxmLl9xdWV1ZVswXTtcblxuICAgICAgICAvLyBSZW1vdmUgdGhpcyB0YXNrIGlmIGEgbWF0Y2hpbmcgZXZlbnQgd2FzIHBhc3NlZC5cbiAgICAgICAgaWYgKHRhc2suZXZlbnQgPT09IGV2ZW50KSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUuc2hpZnQoKTtcbiAgICAgICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgdGFzayBpZiBubyBldmVudCB0eXBlIGlzIHBhc3NlZC5cbiAgICAgICAgaWYgKCFldmVudCkge1xuICAgICAgICAgIHRhc2suYWN0aW9uKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZpcmVkIHdoZW4gcGxheWJhY2sgZW5kcyBhdCB0aGUgZW5kIG9mIHRoZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfZW5kZWQ6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgc3ByaXRlID0gc291bmQuX3Nwcml0ZTtcblxuICAgICAgLy8gSWYgd2UgYXJlIHVzaW5nIElFIGFuZCB0aGVyZSB3YXMgbmV0d29yayBsYXRlbmN5IHdlIG1heSBiZSBjbGlwcGluZ1xuICAgICAgLy8gYXVkaW8gYmVmb3JlIGl0IGNvbXBsZXRlcyBwbGF5aW5nLiBMZXRzIGNoZWNrIHRoZSBub2RlIHRvIG1ha2Ugc3VyZSBpdFxuICAgICAgLy8gYmVsaWV2ZXMgaXQgaGFzIGNvbXBsZXRlZCwgYmVmb3JlIGVuZGluZyB0aGUgcGxheWJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5wYXVzZWQgJiYgIXNvdW5kLl9ub2RlLmVuZGVkICYmIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lIDwgc291bmQuX3N0b3ApIHtcbiAgICAgICAgc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgMTAwKTtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIFNob3VsZCB0aGlzIHNvdW5kIGxvb3A/XG4gICAgICB2YXIgbG9vcCA9ICEhKHNvdW5kLl9sb29wIHx8IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzJdKTtcblxuICAgICAgLy8gRmlyZSB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICBzZWxmLl9lbWl0KCdlbmQnLCBzb3VuZC5faWQpO1xuXG4gICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBmb3IgSFRNTDUgQXVkaW8gbG9vcC5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhpcyB0aW1lciBpZiBvbiBhIFdlYiBBdWRpbyBsb29wLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNvdW5kLl9wbGF5U3RhcnQgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuXG4gICAgICAgIHZhciB0aW1lb3V0ID0gKChzb3VuZC5fc3RvcCAtIHNvdW5kLl9zdGFydCkgKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgIH1cblxuICAgICAgLy8gTWFyayB0aGUgbm9kZSBhcyBwYXVzZWQuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcblxuICAgICAgICAvLyBDbGVhbiB1cCB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuXG4gICAgICAgIC8vIEF0dGVtcHQgdG8gYXV0by1zdXNwZW5kIEF1ZGlvQ29udGV4dCBpZiBubyBzb3VuZHMgYXJlIHN0aWxsIHBsYXlpbmcuXG4gICAgICAgIEhvd2xlci5fYXV0b1N1c3BlbmQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gV2hlbiB1c2luZyBhIHNwcml0ZSwgZW5kIHRoZSB0cmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgIWxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDbGVhciB0aGUgZW5kIHRpbWVyIGZvciBhIHNvdW5kIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElELlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFyVGltZXI6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRdKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSB0aW1lb3V0IG9yIHJlbW92ZSB0aGUgZW5kZWQgbGlzdGVuZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc2VsZi5fZW5kVGltZXJzW2lkXSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9lbmRUaW1lcnNbaWRdKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbaWRdLCBmYWxzZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgZGVsZXRlIHNlbGYuX2VuZFRpbWVyc1tpZF07XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gdGhlIHNvdW5kIGlkZW50aWZpZWQgYnkgdGhpcyBJRCwgb3IgcmV0dXJuIG51bGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBTb3VuZCBJRFxuICAgICAqIEByZXR1cm4ge09iamVjdH0gICAgU291bmQgb2JqZWN0IG9yIG51bGwuXG4gICAgICovXG4gICAgX3NvdW5kQnlJZDogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGZpbmQgdGhlIG9uZSB3aXRoIHRoaXMgSUQuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChpZCA9PT0gc2VsZi5fc291bmRzW2ldLl9pZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV07XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBpbmFjdGl2ZSBzb3VuZCBmcm9tIHRoZSBwb29sIG9yIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICogQHJldHVybiB7U291bmR9IFNvdW5kIHBsYXliYWNrIG9iamVjdC5cbiAgICAgKi9cbiAgICBfaW5hY3RpdmVTb3VuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIHNlbGYuX2RyYWluKCk7XG5cbiAgICAgIC8vIEZpbmQgdGhlIGZpcnN0IGluYWN0aXZlIG5vZGUgdG8gcmVjeWNsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldLnJlc2V0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaW5hY3RpdmUgbm9kZSB3YXMgZm91bmQsIGNyZWF0ZSBhIG5ldyBvbmUuXG4gICAgICByZXR1cm4gbmV3IFNvdW5kKHNlbGYpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBEcmFpbiBleGNlc3MgaW5hY3RpdmUgc291bmRzIGZyb20gdGhlIHBvb2wuXG4gICAgICovXG4gICAgX2RyYWluOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBsaW1pdCA9IHNlbGYuX3Bvb2w7XG4gICAgICB2YXIgY250ID0gMDtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gSWYgdGhlcmUgYXJlIGxlc3Mgc291bmRzIHRoYW4gdGhlIG1heCBwb29sIHNpemUsIHdlIGFyZSBkb25lLlxuICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGggPCBsaW1pdCkge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENvdW50IHRoZSBudW1iZXIgb2YgaW5hY3RpdmUgc291bmRzLlxuICAgICAgZm9yIChpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgY250Kys7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMsIGdvaW5nIGluIHJldmVyc2Ugb3JkZXIuXG4gICAgICBmb3IgKGk9c2VsZi5fc291bmRzLmxlbmd0aCAtIDE7IGk+PTA7IGktLSkge1xuICAgICAgICBpZiAoY250IDw9IGxpbWl0KSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBhdWRpbyBzb3VyY2Ugd2hlbiB1c2luZyBXZWIgQXVkaW8uXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNlbGYuX3NvdW5kc1tpXS5fbm9kZSkge1xuICAgICAgICAgICAgc2VsZi5fc291bmRzW2ldLl9ub2RlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gUmVtb3ZlIHNvdW5kcyB1bnRpbCB3ZSBoYXZlIHRoZSBwb29sIHNpemUuXG4gICAgICAgICAgc2VsZi5fc291bmRzLnNwbGljZShpLCAxKTtcbiAgICAgICAgICBjbnQtLTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYWxsIElEJ3MgZnJvbSB0aGUgc291bmRzIHBvb2wuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBPbmx5IHJldHVybiBvbmUgSUQgaWYgb25lIGlzIHBhc3NlZC5cbiAgICAgKiBAcmV0dXJuIHtBcnJheX0gICAgQXJyYXkgb2YgSURzLlxuICAgICAqL1xuICAgIF9nZXRTb3VuZElkczogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgdmFyIGlkcyA9IFtdO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWRzLnB1c2goc2VsZi5fc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gaWRzO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIFtpZF07XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIHNvdW5kIGJhY2sgaW50byB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgVGhlIHNvdW5kIG9iamVjdCB0byB3b3JrIHdpdGguXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfcmVmcmVzaEJ1ZmZlcjogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGJ1ZmZlciBzb3VyY2UgZm9yIHBsYXliYWNrLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlID0gSG93bGVyLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBjYWNoZVtzZWxmLl9zcmNdO1xuXG4gICAgICAvLyBDb25uZWN0IHRvIHRoZSBjb3JyZWN0IG5vZGUuXG4gICAgICBpZiAoc291bmQuX3Bhbm5lcikge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fcGFubmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9ub2RlKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgbG9vcGluZyBhbmQgcGxheWJhY2sgcmF0ZS5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gc291bmQuX2xvb3A7XG4gICAgICBpZiAoc291bmQuX2xvb3ApIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BTdGFydCA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcEVuZCA9IHNvdW5kLl9zdG9wIHx8IDA7XG4gICAgICB9XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9yYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFByZXZlbnQgbWVtb3J5IGxlYWtzIGJ5IGNsZWFuaW5nIHVwIHRoZSBidWZmZXIgc291cmNlIGFmdGVyIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBTb3VuZCdzIGF1ZGlvIG5vZGUgY29udGFpbmluZyB0aGUgYnVmZmVyIHNvdXJjZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhbkJ1ZmZlcjogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlzSU9TID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudmVuZG9yLmluZGV4T2YoJ0FwcGxlJykgPj0gMDtcblxuICAgICAgaWYgKCFub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKEhvd2xlci5fc2NyYXRjaEJ1ZmZlciAmJiBub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5vbmVuZGVkID0gbnVsbDtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2UuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgaWYgKGlzSU9TKSB7XG4gICAgICAgICAgdHJ5IHsgbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gSG93bGVyLl9zY3JhdGNoQnVmZmVyOyB9IGNhdGNoKGUpIHt9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIG5vZGUuYnVmZmVyU291cmNlID0gbnVsbDtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldCB0aGUgc291cmNlIHRvIGEgMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgQXVkaW8gbm9kZSB0byBjbGVhci5cbiAgICAgKi9cbiAgICBfY2xlYXJTb3VuZDogZnVuY3Rpb24obm9kZSkge1xuICAgICAgdmFyIGNoZWNrSUUgPSAvTVNJRSB8VHJpZGVudFxcLy8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQpO1xuICAgICAgaWYgKCFjaGVja0lFKSB7XG4gICAgICAgIG5vZGUuc3JjID0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJztcbiAgICAgIH1cbiAgICB9XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgc291bmQgb2JqZWN0LCB3aGljaCBlYWNoIG5vZGUgYXR0YWNoZWQgdG8gYSBIb3dsIGdyb3VwIGlzIGNvbnRhaW5lZCBpbi5cbiAgICogQHBhcmFtIHtPYmplY3R9IGhvd2wgVGhlIEhvd2wgcGFyZW50IGdyb3VwLlxuICAgKi9cbiAgdmFyIFNvdW5kID0gZnVuY3Rpb24oaG93bCkge1xuICAgIHRoaXMuX3BhcmVudCA9IGhvd2w7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIFNvdW5kLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IFNvdW5kIG9iamVjdC5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBkZWZhdWx0IHBhcmFtZXRlcnMuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgdW5pcXVlIElEIGZvciB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgLy8gQWRkIGl0c2VsZiB0byB0aGUgcGFyZW50J3MgcG9vbC5cbiAgICAgIHBhcmVudC5fc291bmRzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIENyZWF0ZSB0aGUgbmV3IG5vZGUuXG4gICAgICBzZWxmLmNyZWF0ZSgpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ3JlYXRlIGFuZCBzZXR1cCBhIG5ldyBzb3VuZCBvYmplY3QsIHdoZXRoZXIgSFRNTDUgQXVkaW8gb3IgV2ViIEF1ZGlvLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGNyZWF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuICAgICAgdmFyIHZvbHVtZSA9IChIb3dsZXIuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IHNlbGYuX3BhcmVudC5fbXV0ZWQpID8gMCA6IHNlbGYuX3ZvbHVtZTtcblxuICAgICAgaWYgKHBhcmVudC5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gQ3JlYXRlIHRoZSBnYWluIG5vZGUgZm9yIGNvbnRyb2xsaW5nIHZvbHVtZSAodGhlIHNvdXJjZSB3aWxsIGNvbm5lY3QgdG8gdGhpcykuXG4gICAgICAgIHNlbGYuX25vZGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNlbGYuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzZWxmLl9ub2RlLnBhdXNlZCA9IHRydWU7XG4gICAgICAgIHNlbGYuX25vZGUuY29ubmVjdChIb3dsZXIubWFzdGVyR2Fpbik7XG4gICAgICB9IGVsc2UgaWYgKCFIb3dsZXIubm9BdWRpbykge1xuICAgICAgICAvLyBHZXQgYW4gdW5sb2NrZWQgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuXG4gICAgICAgIHNlbGYuX25vZGUgPSBIb3dsZXIuX29idGFpbkh0bWw1QXVkaW8oKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIGVycm9ycyAoaHR0cDovL2Rldi53My5vcmcvaHRtbDUvc3BlYy1hdXRob3Itdmlldy9zcGVjLmh0bWwjbWVkaWFlcnJvcikuXG4gICAgICAgIHNlbGYuX2Vycm9yRm4gPSBzZWxmLl9lcnJvckxpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciAnY2FucGxheXRocm91Z2gnIGV2ZW50IHRvIGxldCB1cyBrbm93IHRoZSBzb3VuZCBpcyByZWFkeS5cbiAgICAgICAgc2VsZi5fbG9hZEZuID0gc2VsZi5fbG9hZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciB0aGUgJ2VuZGVkJyBldmVudCBvbiB0aGUgc291bmQgdG8gYWNjb3VudCBmb3IgZWRnZS1jYXNlIHdoZXJlXG4gICAgICAgIC8vIGEgZmluaXRlIHNvdW5kIGhhcyBhIGR1cmF0aW9uIG9mIEluZmluaXR5LlxuICAgICAgICBzZWxmLl9lbmRGbiA9IHNlbGYuX2VuZExpc3RlbmVyLmJpbmQoc2VsZik7XG4gICAgICAgIHNlbGYuX25vZGUuYWRkRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIFNldHVwIHRoZSBuZXcgYXVkaW8gbm9kZS5cbiAgICAgICAgc2VsZi5fbm9kZS5zcmMgPSBwYXJlbnQuX3NyYztcbiAgICAgICAgc2VsZi5fbm9kZS5wcmVsb2FkID0gcGFyZW50Ll9wcmVsb2FkID09PSB0cnVlID8gJ2F1dG8nIDogcGFyZW50Ll9wcmVsb2FkO1xuICAgICAgICBzZWxmLl9ub2RlLnZvbHVtZSA9IHZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcblxuICAgICAgICAvLyBCZWdpbiBsb2FkaW5nIHRoZSBzb3VyY2UuXG4gICAgICAgIHNlbGYuX25vZGUubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVzZXQgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZCB0byB0aGUgb3JpZ2luYWwgc3RhdGUgKGZvciByZWN5Y2xlKS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICByZXNldDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgb2YgdGhlIHBhcmFtZXRlcnMgb2YgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3JhdGVTZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSBuZXcgSUQgc28gdGhhdCBpdCBpc24ndCBjb25mdXNlZCB3aXRoIHRoZSBwcmV2aW91cyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlcnJvciBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZXJyb3JMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIEZpcmUgYW4gZXJyb3IgZXZlbnQgYW5kIHBhc3MgYmFjayB0aGUgY29kZS5cbiAgICAgIHNlbGYuX3BhcmVudC5fZW1pdCgnbG9hZGVycm9yJywgc2VsZi5faWQsIHNlbGYuX25vZGUuZXJyb3IgPyBzZWxmLl9ub2RlLmVycm9yLmNvZGUgOiAwKTtcblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gY2FucGxheXRocm91Z2ggbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2xvYWRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgICBpZiAoT2JqZWN0LmtleXMocGFyZW50Ll9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICBwYXJlbnQuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBwYXJlbnQuX2R1cmF0aW9uICogMTAwMF19O1xuICAgICAgfVxuXG4gICAgICBpZiAocGFyZW50Ll9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgcGFyZW50Ll9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICBwYXJlbnQuX2VtaXQoJ2xvYWQnKTtcbiAgICAgICAgcGFyZW50Ll9sb2FkUXVldWUoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZW5kZWQgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2VuZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIE9ubHkgaGFuZGxlIHRoZSBgZW5kZWRgYCBldmVudCBpZiB0aGUgZHVyYXRpb24gaXMgSW5maW5pdHkuXG4gICAgICBpZiAocGFyZW50Ll9kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYXJlbnQgZHVyYXRpb24gdG8gbWF0Y2ggdGhlIHJlYWwgYXVkaW8gZHVyYXRpb24uXG4gICAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHNwcml0ZSB0aGF0IGNvcnJlc3BvbmRzIHRvIHRoZSByZWFsIGR1cmF0aW9uLlxuICAgICAgICBpZiAocGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID09PSBJbmZpbml0eSkge1xuICAgICAgICAgIHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9IHBhcmVudC5fZHVyYXRpb24gKiAxMDAwO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSByZWd1bGFyIGVuZGVkIG1ldGhvZC5cbiAgICAgICAgcGFyZW50Ll9lbmRlZChzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgdGhlIGV2ZW50IGxpc3RlbmVyIHNpbmNlIHRoZSBkdXJhdGlvbiBpcyBub3cgY29ycmVjdC5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRGbiwgZmFsc2UpO1xuICAgIH1cbiAgfTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgdmFyIGNhY2hlID0ge307XG5cbiAgLyoqXG4gICAqIEJ1ZmZlciBhIHNvdW5kIGZyb20gVVJMLCBEYXRhIFVSSSBvciBjYWNoZSBhbmQgZGVjb2RlIHRvIGF1ZGlvIHNvdXJjZSAoV2ViIEF1ZGlvIEFQSSkuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICovXG4gIHZhciBsb2FkQnVmZmVyID0gZnVuY3Rpb24oc2VsZikge1xuICAgIHZhciB1cmwgPSBzZWxmLl9zcmM7XG5cbiAgICAvLyBDaGVjayBpZiB0aGUgYnVmZmVyIGhhcyBhbHJlYWR5IGJlZW4gY2FjaGVkIGFuZCB1c2UgaXQgaW5zdGVhZC5cbiAgICBpZiAoY2FjaGVbdXJsXSkge1xuICAgICAgLy8gU2V0IHRoZSBkdXJhdGlvbiBmcm9tIHRoZSBjYWNoZS5cbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gY2FjaGVbdXJsXS5kdXJhdGlvbjtcblxuICAgICAgLy8gTG9hZCB0aGUgc291bmQgaW50byB0aGlzIEhvd2wuXG4gICAgICBsb2FkU291bmQoc2VsZik7XG5cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoL15kYXRhOlteO10rO2Jhc2U2NCwvLnRlc3QodXJsKSkge1xuICAgICAgLy8gRGVjb2RlIHRoZSBiYXNlNjQgZGF0YSBVUkkgd2l0aG91dCBYSFIsIHNpbmNlIHNvbWUgYnJvd3NlcnMgZG9uJ3Qgc3VwcG9ydCBpdC5cbiAgICAgIHZhciBkYXRhID0gYXRvYih1cmwuc3BsaXQoJywnKVsxXSk7XG4gICAgICB2YXIgZGF0YVZpZXcgPSBuZXcgVWludDhBcnJheShkYXRhLmxlbmd0aCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8ZGF0YS5sZW5ndGg7ICsraSkge1xuICAgICAgICBkYXRhVmlld1tpXSA9IGRhdGEuY2hhckNvZGVBdChpKTtcbiAgICAgIH1cblxuICAgICAgZGVjb2RlQXVkaW9EYXRhKGRhdGFWaWV3LmJ1ZmZlciwgc2VsZik7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIExvYWQgdGhlIGJ1ZmZlciBmcm9tIHRoZSBVUkwuXG4gICAgICB2YXIgeGhyID0gbmV3IFhNTEh0dHBSZXF1ZXN0KCk7XG4gICAgICB4aHIub3BlbihzZWxmLl94aHIubWV0aG9kLCB1cmwsIHRydWUpO1xuICAgICAgeGhyLndpdGhDcmVkZW50aWFscyA9IHNlbGYuX3hoci53aXRoQ3JlZGVudGlhbHM7XG4gICAgICB4aHIucmVzcG9uc2VUeXBlID0gJ2FycmF5YnVmZmVyJztcblxuICAgICAgLy8gQXBwbHkgYW55IGN1c3RvbSBoZWFkZXJzIHRvIHRoZSByZXF1ZXN0LlxuICAgICAgaWYgKHNlbGYuX3hoci5oZWFkZXJzKSB7XG4gICAgICAgIE9iamVjdC5rZXlzKHNlbGYuX3hoci5oZWFkZXJzKS5mb3JFYWNoKGZ1bmN0aW9uKGtleSkge1xuICAgICAgICAgIHhoci5zZXRSZXF1ZXN0SGVhZGVyKGtleSwgc2VsZi5feGhyLmhlYWRlcnNba2V5XSk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICB4aHIub25sb2FkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBnZXQgYSBzdWNjZXNzZnVsIHJlc3BvbnNlIGJhY2suXG4gICAgICAgIHZhciBjb2RlID0gKHhoci5zdGF0dXMgKyAnJylbMF07XG4gICAgICAgIGlmIChjb2RlICE9PSAnMCcgJiYgY29kZSAhPT0gJzInICYmIGNvZGUgIT09ICczJykge1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdGYWlsZWQgbG9hZGluZyBhdWRpbyBmaWxlIHdpdGggc3RhdHVzOiAnICsgeGhyLnN0YXR1cyArICcuJyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgZGVjb2RlQXVkaW9EYXRhKHhoci5yZXNwb25zZSwgc2VsZik7XG4gICAgICB9O1xuICAgICAgeGhyLm9uZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gSWYgdGhlcmUgaXMgYW4gZXJyb3IsIHN3aXRjaCB0byBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICAgICAgZGVsZXRlIGNhY2hlW3VybF07XG4gICAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzYWZlWGhyU2VuZCh4aHIpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2VuZCB0aGUgWEhSIHJlcXVlc3Qgd3JhcHBlZCBpbiBhIHRyeS9jYXRjaC5cbiAgICogQHBhcmFtICB7T2JqZWN0fSB4aHIgWEhSIHRvIHNlbmQuXG4gICAqL1xuICB2YXIgc2FmZVhoclNlbmQgPSBmdW5jdGlvbih4aHIpIHtcbiAgICB0cnkge1xuICAgICAgeGhyLnNlbmQoKTtcbiAgICB9IGNhdGNoIChlKSB7XG4gICAgICB4aHIub25lcnJvcigpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogRGVjb2RlIGF1ZGlvIGRhdGEgZnJvbSBhbiBhcnJheSBidWZmZXIuXG4gICAqIEBwYXJhbSAge0FycmF5QnVmZmVyfSBhcnJheWJ1ZmZlciBUaGUgYXVkaW8gZGF0YS5cbiAgICogQHBhcmFtICB7SG93bH0gICAgICAgIHNlbGZcbiAgICovXG4gIHZhciBkZWNvZGVBdWRpb0RhdGEgPSBmdW5jdGlvbihhcnJheWJ1ZmZlciwgc2VsZikge1xuICAgIC8vIEZpcmUgYSBsb2FkIGVycm9yIGlmIHNvbWV0aGluZyBicm9rZS5cbiAgICB2YXIgZXJyb3IgPSBmdW5jdGlvbigpIHtcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdEZWNvZGluZyBhdWRpbyBkYXRhIGZhaWxlZC4nKTtcbiAgICB9O1xuXG4gICAgLy8gTG9hZCB0aGUgc291bmQgb24gc3VjY2Vzcy5cbiAgICB2YXIgc3VjY2VzcyA9IGZ1bmN0aW9uKGJ1ZmZlcikge1xuICAgICAgaWYgKGJ1ZmZlciAmJiBzZWxmLl9zb3VuZHMubGVuZ3RoID4gMCkge1xuICAgICAgICBjYWNoZVtzZWxmLl9zcmNdID0gYnVmZmVyO1xuICAgICAgICBsb2FkU291bmQoc2VsZiwgYnVmZmVyKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGVycm9yKCk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIC8vIERlY29kZSB0aGUgYnVmZmVyIGludG8gYW4gYXVkaW8gc291cmNlLlxuICAgIGlmICh0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEubGVuZ3RoID09PSAxKSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlcikudGhlbihzdWNjZXNzKS5jYXRjaChlcnJvcik7XG4gICAgfSBlbHNlIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyLCBzdWNjZXNzLCBlcnJvcik7XG4gICAgfVxuICB9XG5cbiAgLyoqXG4gICAqIFNvdW5kIGlzIG5vdyBsb2FkZWQsIHNvIGZpbmlzaCBzZXR0aW5nIGV2ZXJ5dGhpbmcgdXAgYW5kIGZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IGJ1ZmZlciBUaGUgZGVjb2RlZCBidWZmZXIgc291bmQgc291cmNlLlxuICAgKi9cbiAgdmFyIGxvYWRTb3VuZCA9IGZ1bmN0aW9uKHNlbGYsIGJ1ZmZlcikge1xuICAgIC8vIFNldCB0aGUgZHVyYXRpb24uXG4gICAgaWYgKGJ1ZmZlciAmJiAhc2VsZi5fZHVyYXRpb24pIHtcbiAgICAgIHNlbGYuX2R1cmF0aW9uID0gYnVmZmVyLmR1cmF0aW9uO1xuICAgIH1cblxuICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICBpZiAoT2JqZWN0LmtleXMoc2VsZi5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9IHtfX2RlZmF1bHQ6IFswLCBzZWxmLl9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICB9XG5cbiAgICAvLyBGaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgIHNlbGYuX2VtaXQoJ2xvYWQnKTtcbiAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgIH1cbiAgfTtcblxuICAvKipcbiAgICogU2V0dXAgdGhlIGF1ZGlvIGNvbnRleHQgd2hlbiBhdmFpbGFibGUsIG9yIHN3aXRjaCB0byBIVE1MNSBBdWRpbyBtb2RlLlxuICAgKi9cbiAgdmFyIHNldHVwQXVkaW9Db250ZXh0ID0gZnVuY3Rpb24oKSB7XG4gICAgLy8gSWYgd2UgaGF2ZSBhbHJlYWR5IGRldGVjdGVkIHRoYXQgV2ViIEF1ZGlvIGlzbid0IHN1cHBvcnRlZCwgZG9uJ3QgcnVuIHRoaXMgc3RlcCBhZ2Fpbi5cbiAgICBpZiAoIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgd2UgYXJlIHVzaW5nIFdlYiBBdWRpbyBhbmQgc2V0dXAgdGhlIEF1ZGlvQ29udGV4dCBpZiB3ZSBhcmUuXG4gICAgdHJ5IHtcbiAgICAgIGlmICh0eXBlb2YgQXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIGlmICh0eXBlb2Ygd2Via2l0QXVkaW9Db250ZXh0ICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBIb3dsZXIuY3R4ID0gbmV3IHdlYmtpdEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9IGNhdGNoKGUpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIGF1ZGlvIGNvbnRleHQgY3JlYXRpb24gc3RpbGwgZmFpbGVkLCBzZXQgdXNpbmcgd2ViIGF1ZGlvIHRvIGZhbHNlLlxuICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiBhIHdlYnZpZXcgaXMgYmVpbmcgdXNlZCBvbiBpT1M4IG9yIGVhcmxpZXIgKHJhdGhlciB0aGFuIHRoZSBicm93c2VyKS5cbiAgICAvLyBJZiBpdCBpcywgZGlzYWJsZSBXZWIgQXVkaW8gYXMgaXQgY2F1c2VzIGNyYXNoaW5nLlxuICAgIHZhciBpT1MgPSAoL2lQKGhvbmV8b2R8YWQpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnBsYXRmb3JtKSk7XG4gICAgdmFyIGFwcFZlcnNpb24gPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5hcHBWZXJzaW9uLm1hdGNoKC9PUyAoXFxkKylfKFxcZCspXz8oXFxkKyk/Lyk7XG4gICAgdmFyIHZlcnNpb24gPSBhcHBWZXJzaW9uID8gcGFyc2VJbnQoYXBwVmVyc2lvblsxXSwgMTApIDogbnVsbDtcbiAgICBpZiAoaU9TICYmIHZlcnNpb24gJiYgdmVyc2lvbiA8IDkpIHtcbiAgICAgIHZhciBzYWZhcmkgPSAvc2FmYXJpLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudC50b0xvd2VyQ2FzZSgpKTtcbiAgICAgIGlmIChIb3dsZXIuX25hdmlnYXRvciAmJiAhc2FmYXJpKSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIGFuZCBleHBvc2UgdGhlIG1hc3RlciBHYWluTm9kZSB3aGVuIHVzaW5nIFdlYiBBdWRpbyAodXNlZnVsIGZvciBwbHVnaW5zIG9yIGFkdmFuY2VkIHVzYWdlKS5cbiAgICBpZiAoSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShIb3dsZXIuX211dGVkID8gMCA6IEhvd2xlci5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmNvbm5lY3QoSG93bGVyLmN0eC5kZXN0aW5hdGlvbik7XG4gICAgfVxuXG4gICAgLy8gUmUtcnVuIHRoZSBzZXR1cCBvbiBIb3dsZXIuXG4gICAgSG93bGVyLl9zZXR1cCgpO1xuICB9O1xuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBBTUQgKEFzeW5jaHJvbm91cyBNb2R1bGUgRGVmaW5pdGlvbikgbGlicmFyaWVzIHN1Y2ggYXMgcmVxdWlyZS5qcy5cbiAgaWYgKHR5cGVvZiBkZWZpbmUgPT09ICdmdW5jdGlvbicgJiYgZGVmaW5lLmFtZCkge1xuICAgIGRlZmluZShbXSwgZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBIb3dsZXI6IEhvd2xlcixcbiAgICAgICAgSG93bDogSG93bFxuICAgICAgfTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vIEFkZCBzdXBwb3J0IGZvciBDb21tb25KUyBsaWJyYXJpZXMgc3VjaCBhcyBicm93c2VyaWZ5LlxuICBpZiAodHlwZW9mIGV4cG9ydHMgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZXhwb3J0cy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZXhwb3J0cy5Ib3dsID0gSG93bDtcbiAgfVxuXG4gIC8vIEFkZCB0byBnbG9iYWwgaW4gTm9kZS5qcyAoZm9yIHRlc3RpbmcsIGV0YykuXG4gIGlmICh0eXBlb2YgZ2xvYmFsICE9PSAndW5kZWZpbmVkJykge1xuICAgIGdsb2JhbC5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgZ2xvYmFsLkhvd2xlciA9IEhvd2xlcjtcbiAgICBnbG9iYWwuSG93bCA9IEhvd2w7XG4gICAgZ2xvYmFsLlNvdW5kID0gU291bmQ7XG4gIH0gZWxzZSBpZiAodHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcpIHsgIC8vIERlZmluZSBnbG9iYWxseSBpbiBjYXNlIEFNRCBpcyBub3QgYXZhaWxhYmxlIG9yIHVudXNlZC5cbiAgICB3aW5kb3cuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIHdpbmRvdy5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgd2luZG93Lkhvd2wgPSBIb3dsO1xuICAgIHdpbmRvdy5Tb3VuZCA9IFNvdW5kO1xuICB9XG59KSgpO1xuXG5cbi8qIVxuICogIFNwYXRpYWwgUGx1Z2luIC0gQWRkcyBzdXBwb3J0IGZvciBzdGVyZW8gYW5kIDNEIGF1ZGlvIHdoZXJlIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQuXG4gKiAgXG4gKiAgaG93bGVyLmpzIHYyLjIuNFxuICogIGhvd2xlcmpzLmNvbVxuICpcbiAqICAoYykgMjAxMy0yMDIwLCBKYW1lcyBTaW1wc29uIG9mIEdvbGRGaXJlIFN0dWRpb3NcbiAqICBnb2xkZmlyZXN0dWRpb3MuY29tXG4gKlxuICogIE1JVCBMaWNlbnNlXG4gKi9cblxuKGZ1bmN0aW9uKCkge1xuXG4gICd1c2Ugc3RyaWN0JztcblxuICAvLyBTZXR1cCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX3BvcyA9IFswLCAwLCAwXTtcbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fb3JpZW50YXRpb24gPSBbMCwgMCwgLTEsIDAsIDEsIDBdO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogSGVscGVyIG1ldGhvZCB0byB1cGRhdGUgdGhlIHN0ZXJlbyBwYW5uaW5nIHBvc2l0aW9uIG9mIGFsbCBjdXJyZW50IEhvd2xzLlxuICAgKiBGdXR1cmUgSG93bHMgd2lsbCBub3QgdXNlIHRoaXMgdmFsdWUgdW5sZXNzIGV4cGxpY2l0bHkgc2V0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvTnVtYmVyfSAgICAgU2VsZiBvciBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gTG9vcCB0aHJvdWdoIGFsbCBIb3dscyBhbmQgdXBkYXRlIHRoZWlyIHN0ZXJlbyBwYW5uaW5nLlxuICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgc2VsZi5faG93bHNbaV0uc3RlcmVvKHBhbik7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lciBpbiAzRCBjYXJ0ZXNpYW4gc3BhY2UuIFNvdW5kcyB1c2luZ1xuICAgKiAzRCBwb3NpdGlvbiB3aWxsIGJlIHJlbGF0aXZlIHRvIHRoZSBsaXN0ZW5lcidzIHBvc2l0aW9uLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggVGhlIHgtcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgVGhlIHktcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogVGhlIHotcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgU2VsZiBvciBjdXJyZW50IGxpc3RlbmVyIHBvc2l0aW9uLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6KSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1syXSA6IHo7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblguc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25ZLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWi5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0UG9zaXRpb24oc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBzcGFjZS5cbiAgICogQSBmcm9udCBhbmQgdXAgdmVjdG9yIG11c3QgYmUgcHJvdmlkZWQuIFRoZSBmcm9udCBpcyB0aGUgZGlyZWN0aW9uIHRoZVxuICAgKiBmYWNlIG9mIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZywgYW5kIHVwIGlzIHRoZSBkaXJlY3Rpb24gdGhlIHRvcCBvZiB0aGVcbiAgICogbGlzdGVuZXIgaXMgcG9pbnRpbmcuIFRodXMsIHRoZXNlIHZhbHVlcyBhcmUgZXhwZWN0ZWQgdG8gYmUgYXQgcmlnaHQgYW5nbGVzXG4gICAqIGZyb20gZWFjaCBvdGhlci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4VXAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geVVwIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHpVcCBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IG9yaWVudGF0aW9uIHZlY3RvcnMuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgdmFyIG9yID0gc2VsZi5fb3JpZW50YXRpb247XG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gb3JbMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IG9yWzJdIDogejtcbiAgICB4VXAgPSAodHlwZW9mIHhVcCAhPT0gJ251bWJlcicpID8gb3JbM10gOiB4VXA7XG4gICAgeVVwID0gKHR5cGVvZiB5VXAgIT09ICdudW1iZXInKSA/IG9yWzRdIDogeVVwO1xuICAgIHpVcCA9ICh0eXBlb2YgelVwICE9PSAnbnVtYmVyJykgPyBvcls1XSA6IHpVcDtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHosIHhVcCwgeVVwLCB6VXBdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWC5zZXRUYXJnZXRBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFkuc2V0VGFyZ2V0QXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRaLnNldFRhcmdldEF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFguc2V0VGFyZ2V0QXRUaW1lKHhVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBZLnNldFRhcmdldEF0VGltZSh5VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWi5zZXRUYXJnZXRBdFRpbWUoelVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeiwgeFVwLCB5VXAsIHpVcCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHJldHVybiBvcjtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7SG93bH1cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gby5vcmllbnRhdGlvbiB8fCBbMSwgMCwgMF07XG4gICAgICBzZWxmLl9zdGVyZW8gPSBvLnN0ZXJlbyB8fCBudWxsO1xuICAgICAgc2VsZi5fcG9zID0gby5wb3MgfHwgbnVsbDtcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiAwLFxuICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6ICdpbnZlcnNlJyxcbiAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiAxMDAwMCxcbiAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiAnSFJURicsXG4gICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogMSxcbiAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiAxXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbnN0ZXJlbyA9IG8ub25zdGVyZW8gPyBbe2ZuOiBvLm9uc3RlcmVvfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucG9zID0gby5vbnBvcyA/IFt7Zm46IG8ub25wb3N9XSA6IFtdO1xuICAgICAgc2VsZi5fb25vcmllbnRhdGlvbiA9IG8ub25vcmllbnRhdGlvbiA/IFt7Zm46IG8ub25vcmllbnRhdGlvbn1dIDogW107XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSdzIGluaXQgZnVuY3Rpb24uXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcywgbyk7XG4gICAgfTtcbiAgfSkoSG93bC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHN0ZXJlbyBwYW5uaW5nIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgYWxsIGluIHRoZSBncm91cC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHN0ZXJlbyBwYW5uaW5nIHZhbHVlLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuLCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHN0ZXJlbyBwYW4gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3N0ZXJlbycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGVyZW8ocGFuLCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBmb3IgUGFubmVyU3RlcmVvTm9kZSBzdXBwb3J0IGFuZCBmYWxsYmFjayB0byBQYW5uZXJOb2RlIGlmIGl0IGRvZXNuJ3QgZXhpc3QuXG4gICAgdmFyIHBhbm5lclR5cGUgPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyID09PSAndW5kZWZpbmVkJykgPyAnc3BhdGlhbCcgOiAnc3RlcmVvJztcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHN0ZXJlbyBwYW5uaW5nIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9zdGVyZW8gPSBwYW47XG4gICAgICAgIHNlbGYuX3BvcyA9IFtwYW4sIDAsIDBdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3N0ZXJlbztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHN0cmVvIHBhbm5pbmcgb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fc3RlcmVvID0gcGFuO1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbcGFuLCAwLCAwXTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gSWYgd2UgYXJlIGZhbGxpbmcgYmFjaywgbWFrZSBzdXJlIHRoZSBwYW5uaW5nTW9kZWwgaXMgZXF1YWxwb3dlci5cbiAgICAgICAgICAgIHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA9ICdlcXVhbHBvd2VyJztcblxuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8ICFzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgcGFubmVyVHlwZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmIChwYW5uZXJUeXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKDAsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24ocGFuLCAwLCAwKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdzdGVyZW8nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fc3RlcmVvO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIDNEIHNwYXRpYWwgcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBncm91cCByZWxhdGl2ZSB0byB0aGUgZ2xvYmFsIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgcG9zaXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcG9zaXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ3BvcycsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5wb3MoeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IDAgOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IC0wLjUgOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgcG9zaXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyIHx8IHNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdwb3MnLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fcG9zO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIGRpcmVjdGlvbiB0aGUgYXVkaW8gc291cmNlIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gY29vcmRpbmF0ZVxuICAgKiBzcGFjZS4gRGVwZW5kaW5nIG9uIGhvdyBkaXJlY3Rpb24gdGhlIHNvdW5kIGlzLCBiYXNlZCBvbiB0aGUgYGNvbmVgIGF0dHJpYnV0ZXMsXG4gICAqIGEgc291bmQgcG9pbnRpbmcgYXdheSBmcm9tIHRoZSBsaXN0ZW5lciBjYW4gYmUgcXVpZXQgb3Igc2lsZW50LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9BcnJheX0gICAgUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IDNEIHNwYXRpYWwgb3JpZW50YXRpb246IFt4LCB5LCB6XS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLm9yaWVudGF0aW9uID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBvcmllbnRhdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnb3JpZW50YXRpb24nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYub3JpZW50YXRpb24oeCwgeSwgeiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsyXSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGFuZ2UgdGhlIHNwYXRpYWwgb3JpZW50YXRpb24gb2Ygb25lIG9yIGFsbCBzb3VuZHMgaW4gZ3JvdXAuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdvcmllbnRhdGlvbicsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9vcmllbnRhdGlvbjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwYW5uZXIgbm9kZSdzIGF0dHJpYnV0ZXMgZm9yIGEgc291bmQgb3IgZ3JvdXAgb2Ygc291bmRzLlxuICAgKiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxsIHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICogICBwYW5uZXJBdHRyKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyB2YWx1ZXMuXG4gICAqICAgcGFubmVyQXR0cihvKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgKiAgIHBhbm5lckF0dHIobywgaWQpIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgKlxuICAgKiAgIEF0dHJpYnV0ZXM6XG4gICAqICAgICBjb25lSW5uZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIGluc2lkZSBvZiB3aGljaCB0aGVyZSB3aWxsIGJlIG5vIHZvbHVtZSByZWR1Y3Rpb24uXG4gICAqICAgICBjb25lT3V0ZXJBbmdsZSAtICgzNjAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgYW4gYW5nbGUsIGluIGRlZ3JlZXMsXG4gICAqICAgICAgICAgICAgICAgICAgICAgIG91dHNpZGUgb2Ygd2hpY2ggdGhlIHZvbHVtZSB3aWxsIGJlIHJlZHVjZWQgdG8gYSBjb25zdGFudCB2YWx1ZSBvZiBgY29uZU91dGVyR2FpbmAuXG4gICAqICAgICBjb25lT3V0ZXJHYWluIC0gKDAgYnkgZGVmYXVsdCkgQSBwYXJhbWV0ZXIgZm9yIGRpcmVjdGlvbmFsIGF1ZGlvIHNvdXJjZXMsIHRoaXMgaXMgdGhlIGdhaW4gb3V0c2lkZSBvZiB0aGVcbiAgICogICAgICAgICAgICAgICAgICAgICBgY29uZU91dGVyQW5nbGVgLiBJdCBpcyBhIGxpbmVhciB2YWx1ZSBpbiB0aGUgcmFuZ2UgYFswLCAxXWAuXG4gICAqICAgICBkaXN0YW5jZU1vZGVsIC0gKCdpbnZlcnNlJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIGFsZ29yaXRobSB1c2VkIHRvIHJlZHVjZSB2b2x1bWUgYXMgYXVkaW8gbW92ZXMgYXdheSBmcm9tXG4gICAqICAgICAgICAgICAgICAgICAgICAgbGlzdGVuZXIuIENhbiBiZSBgbGluZWFyYCwgYGludmVyc2VgIG9yIGBleHBvbmVudGlhbC5cbiAgICogICAgIG1heERpc3RhbmNlIC0gKDEwMDAwIGJ5IGRlZmF1bHQpIFRoZSBtYXhpbXVtIGRpc3RhbmNlIGJldHdlZW4gc291cmNlIGFuZCBsaXN0ZW5lciwgYWZ0ZXIgd2hpY2ggdGhlIHZvbHVtZVxuICAgKiAgICAgICAgICAgICAgICAgICB3aWxsIG5vdCBiZSByZWR1Y2VkIGFueSBmdXJ0aGVyLlxuICAgKiAgICAgcmVmRGlzdGFuY2UgLSAoMSBieSBkZWZhdWx0KSBBIHJlZmVyZW5jZSBkaXN0YW5jZSBmb3IgcmVkdWNpbmcgdm9sdW1lIGFzIHNvdXJjZSBtb3ZlcyBmdXJ0aGVyIGZyb20gdGhlIGxpc3RlbmVyLlxuICAgKiAgICAgICAgICAgICAgICAgICBUaGlzIGlzIHNpbXBseSBhIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgaGFzIGEgZGlmZmVyZW50IGVmZmVjdCBkZXBlbmRpbmcgb24gd2hpY2ggbW9kZWxcbiAgICogICAgICAgICAgICAgICAgICAgaXMgdXNlZCBhbmQgdGhlIHNjYWxlIG9mIHlvdXIgY29vcmRpbmF0ZXMuIEdlbmVyYWxseSwgdm9sdW1lIHdpbGwgYmUgZXF1YWwgdG8gMSBhdCB0aGlzIGRpc3RhbmNlLlxuICAgKiAgICAgcm9sbG9mZkZhY3RvciAtICgxIGJ5IGRlZmF1bHQpIEhvdyBxdWlja2x5IHRoZSB2b2x1bWUgcmVkdWNlcyBhcyBzb3VyY2UgbW92ZXMgZnJvbSBsaXN0ZW5lci4gVGhpcyBpcyBzaW1wbHkgYVxuICAgKiAgICAgICAgICAgICAgICAgICAgIHZhcmlhYmxlIG9mIHRoZSBkaXN0YW5jZSBtb2RlbCBhbmQgY2FuIGJlIGluIHRoZSByYW5nZSBvZiBgWzAsIDFdYCB3aXRoIGBsaW5lYXJgIGFuZCBgWzAsIFx1MjIxRV1gXG4gICAqICAgICAgICAgICAgICAgICAgICAgd2l0aCBgaW52ZXJzZWAgYW5kIGBleHBvbmVudGlhbGAuXG4gICAqICAgICBwYW5uaW5nTW9kZWwgLSAoJ0hSVEYnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgd2hpY2ggc3BhdGlhbGl6YXRpb24gYWxnb3JpdGhtIGlzIHVzZWQgdG8gcG9zaXRpb24gYXVkaW8uXG4gICAqICAgICAgICAgICAgICAgICAgICAgQ2FuIGJlIGBIUlRGYCBvciBgZXF1YWxwb3dlcmAuXG4gICAqXG4gICAqIEByZXR1cm4ge0hvd2wvT2JqZWN0fSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBwYW5uZXIgYXR0cmlidXRlcy5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnBhbm5lckF0dHIgPSBmdW5jdGlvbigpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgdmFyIG8sIGlkLCBzb3VuZDtcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgIHJldHVybiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgbyA9IGFyZ3NbMF07XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91J3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgaWYgKCFvLnBhbm5lckF0dHIpIHtcbiAgICAgICAgICAgIG8ucGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IG8uY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiBvLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJHYWluOiBvLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IG8uZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgICAgbWF4RGlzdGFuY2U6IG8ubWF4RGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJlZkRpc3RhbmNlOiBvLnJlZkRpc3RhbmNlLFxuICAgICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiBvLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogby5wYW5uaW5nTW9kZWxcbiAgICAgICAgICAgIH07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSA6IHNlbGYuX2NvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlIDogc2VsZi5fY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW4gOiBzZWxmLl9jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsIDogc2VsZi5fZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSA6IHNlbGYuX21heERpc3RhbmNlLFxuICAgICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlIDogc2VsZi5fcmVmRGlzdGFuY2UsXG4gICAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3IgOiBzZWxmLl9yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsIDogc2VsZi5fcGFubmluZ01vZGVsXG4gICAgICAgICAgfTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQocGFyc2VJbnQoYXJnc1swXSwgMTApKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3Bhbm5lckF0dHIgOiBzZWxmLl9wYW5uZXJBdHRyO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgIG8gPSBhcmdzWzBdO1xuICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHRoZSB2YWx1ZXMgb2YgdGhlIHNwZWNpZmllZCBzb3VuZHMuXG4gICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgLy8gTWVyZ2UgdGhlIG5ldyB2YWx1ZXMgaW50byB0aGUgc291bmQuXG4gICAgICAgIHZhciBwYSA9IHNvdW5kLl9wYW5uZXJBdHRyO1xuICAgICAgICBwYSA9IHtcbiAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IHBhLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogcGEuY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8uY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckdhaW4gOiBwYS5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogcGEuZGlzdGFuY2VNb2RlbCxcbiAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IHBhLm1heERpc3RhbmNlLFxuICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJlZkRpc3RhbmNlIDogcGEucmVmRGlzdGFuY2UsXG4gICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnJvbGxvZmZGYWN0b3IgOiBwYS5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogcGEucGFubmluZ01vZGVsXG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGlmIG9uZSBkb2Vzbid0IGFscmVhZHkgZXhpc3QuXG4gICAgICAgIHZhciBwYW5uZXIgPSBzb3VuZC5fcGFubmVyO1xuICAgICAgICBpZiAoIXBhbm5lcikge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICBpZiAoIXNvdW5kLl9wb3MpIHtcbiAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZS5cbiAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICBwYW5uZXIgPSBzb3VuZC5fcGFubmVyXG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhbm5lciB2YWx1ZXMgb3IgY3JlYXRlIGEgbmV3IHBhbm5lciBpZiBub25lIGV4aXN0cy5cbiAgICAgICAgcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gcGEuY29uZUlubmVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHBhLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyR2FpbiA9IHBhLmNvbmVPdXRlckdhaW47XG4gICAgICAgIHBhbm5lci5kaXN0YW5jZU1vZGVsID0gcGEuZGlzdGFuY2VNb2RlbDtcbiAgICAgICAgcGFubmVyLm1heERpc3RhbmNlID0gcGEubWF4RGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yZWZEaXN0YW5jZSA9IHBhLnJlZkRpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucm9sbG9mZkZhY3RvciA9IHBhLnJvbGxvZmZGYWN0b3I7XG4gICAgICAgIHBhbm5lci5wYW5uaW5nTW9kZWwgPSBwYS5wYW5uaW5nTW9kZWw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIFNpbmdsZSBTb3VuZCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgU291bmQgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIFNvdW5kIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlIFNvdW5kJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIF9zdXBlci5jYWxsKHRoaXMpO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfVxuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogT3ZlcnJpZGUgdGhlIFNvdW5kLnJlc2V0IG1ldGhvZCB0byBjbGVhbiB1cCBwcm9wZXJ0aWVzIGZyb20gdGhlIHNwYXRpYWwgcGx1Z2luLlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIFNvdW5kIHJlc2V0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUucmVzZXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIHNwYXRpYWwgcGx1Z2luIHByb3BlcnRpZXMgb24gdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBJZiBhIHN0ZXJlbyBvciBwb3NpdGlvbiB3YXMgc3BlY2lmaWVkLCBzZXQgaXQgdXAuXG4gICAgICBpZiAoc2VsZi5fc3RlcmVvKSB7XG4gICAgICAgIHBhcmVudC5zdGVyZW8oc2VsZi5fc3RlcmVvKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcG9zKSB7XG4gICAgICAgIHBhcmVudC5wb3Moc2VsZi5fcG9zWzBdLCBzZWxmLl9wb3NbMV0sIHNlbGYuX3Bvc1syXSwgc2VsZi5faWQpO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wYW5uZXIpIHtcbiAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgcGFubmVyLlxuICAgICAgICBzZWxmLl9wYW5uZXIuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgc2VsZi5fcGFubmVyID0gdW5kZWZpbmVkO1xuICAgICAgICBwYXJlbnQuX3JlZnJlc2hCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENvbXBsZXRlIHJlc2V0dGluZyBvZiB0aGUgc291bmQuXG4gICAgICByZXR1cm4gX3N1cGVyLmNhbGwodGhpcyk7XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLnJlc2V0KTtcblxuICAvKiogSGVscGVyIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBhbmQgc2F2ZSBpdCBvbiB0aGUgc291bmQuXG4gICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBTcGVjaWZpYyBzb3VuZCB0byBzZXR1cCBwYW5uaW5nIG9uLlxuICAgKiBAcGFyYW0ge1N0cmluZ30gdHlwZSBUeXBlIG9mIHBhbm5lciB0byBjcmVhdGU6ICdzdGVyZW8nIG9yICdzcGF0aWFsJy5cbiAgICovXG4gIHZhciBzZXR1cFBhbm5lciA9IGZ1bmN0aW9uKHNvdW5kLCB0eXBlKSB7XG4gICAgdHlwZSA9IHR5cGUgfHwgJ3NwYXRpYWwnO1xuXG4gICAgLy8gQ3JlYXRlIHRoZSBuZXcgcGFubmVyIG5vZGUuXG4gICAgaWYgKHR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVJbm5lckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZUlubmVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyQW5nbGU7XG4gICAgICBzb3VuZC5fcGFubmVyLmNvbmVPdXRlckdhaW4gPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJHYWluO1xuICAgICAgc291bmQuX3Bhbm5lci5kaXN0YW5jZU1vZGVsID0gc291bmQuX3Bhbm5lckF0dHIuZGlzdGFuY2VNb2RlbDtcbiAgICAgIHNvdW5kLl9wYW5uZXIubWF4RGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5tYXhEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucmVmRGlzdGFuY2UgPSBzb3VuZC5fcGFubmVyQXR0ci5yZWZEaXN0YW5jZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucm9sbG9mZkZhY3RvciA9IHNvdW5kLl9wYW5uZXJBdHRyLnJvbGxvZmZGYWN0b3I7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbm5pbmdNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbDtcblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1swXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oc291bmQuX3Bvc1swXSwgc291bmQuX3Bvc1sxXSwgc291bmQuX3Bvc1syXSk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblswXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9vcmllbnRhdGlvblsyXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHNvdW5kLl9vcmllbnRhdGlvblswXSwgc291bmQuX29yaWVudGF0aW9uWzFdLCBzb3VuZC5fb3JpZW50YXRpb25bMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9zdGVyZW8sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgIH1cblxuICAgIHNvdW5kLl9wYW5uZXIuY29ubmVjdChzb3VuZC5fbm9kZSk7XG5cbiAgICAvLyBVcGRhdGUgdGhlIGNvbm5lY3Rpb25zLlxuICAgIGlmICghc291bmQuX3BhdXNlZCkge1xuICAgICAgc291bmQuX3BhcmVudC5wYXVzZShzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkLCB0cnVlKTtcbiAgICB9XG4gIH07XG59KSgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IERlcmJ5U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9EZXJieVNjZW5lJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdEdhbWUoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIFdhaXQgZm9yIGxvY2FsIE9GTCBmb250cyB0byBsb2FkIGJlZm9yZSByZW5kZXJpbmcgY2FudmFzIHRleHRcbiAgdHJ5IHtcbiAgICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBuZXcgUHJvbWlzZTx2b2lkPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICAgIF0pO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gcHJvY2VlZCB3aXRoIGZhbGxiYWNrIGZvbnRcbiAgfVxuXG4gIGNvbnN0IGRlcmJ5U2NlbmUgPSBuZXcgRGVyYnlTY2VuZSgpO1xuXG4gIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzJlM2I0NicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFtkZXJieVNjZW5lXSxcbiAgfTtcblxuICBjb25zdCBwaGFzZXJHYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gIHBoYXNlckdhbWUuZXZlbnRzLm9uY2UoJ3JlYWR5JywgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IHBoYXNlckdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBFeHBvc2UgdHlwZWQgd2luZG93LmdhbWUgaGFuZGxlIGZvciBkZXRlcm1pbmlzdGljIHRlc3RpbmcgJiBpbnNwZWN0aW9uXG4gIHdpbmRvdy5nYW1lID0ge1xuICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgIHJldHVybiBkZXJieVNjZW5lLmdldEhhbmRsZVN0YXRlKCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBkZXJieVNjZW5lLnN0ZXBTaW0oc2Vjb25kcyk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIHBoYXNlckdhbWUuc2NlbmUucGF1c2UoJ0RlcmJ5U2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIHBoYXNlckdhbWUuc2NlbmUucmVzdW1lKCdEZXJieVNjZW5lJyk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBkZXJieVNjZW5lLnN0YXJ0R2FtZSgpO1xuICAgIH0sXG4gICAgbG9hZExldmVsKGxldmVsSW5kZXg6IG51bWJlcikge1xuICAgICAgZGVyYnlTY2VuZS5sb2FkTGV2ZWwobGV2ZWxJbmRleCk7XG4gICAgfSxcbiAgICBjaGVja1Bob3RvRmluaXNoKCkge1xuICAgICAgZGVyYnlTY2VuZS5jaGVja1Bob3RvRmluaXNoKCk7XG4gICAgfSxcbiAgICBhdXRvU29sdmVGb3JUZXN0KCkge1xuICAgICAgZGVyYnlTY2VuZS5hdXRvU29sdmVGb3JUZXN0KCk7XG4gICAgfSxcbiAgfTtcbn1cblxuYm9vdEdhbWUoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgdHlwZSB7IEdhbWVTY3JlZW4sIExldmVsUHV6emxlLCBSYWNlckRlZiB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IGdldFJhY2VyQnlJZCB9IGZyb20gJy4uL2RhdGEvcmFjZXJzJztcbmltcG9ydCB7IGJ1aWxkTGV2ZWxQdXp6bGUsIGZvcm1hdE9yZGluYWwgfSBmcm9tICcuLi9kYXRhL3B1enpsZXMnO1xuaW1wb3J0IHsgZGVyYnlBdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IERlcmJ5SHVkIH0gZnJvbSAnLi4vaHVkJztcbmltcG9ydCB7IGxvYWRTYXZlRGF0YSwgcGVyc2lzdFNhdmVEYXRhLCB2aWJyYXRlUHVsc2UgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5cbmludGVyZmFjZSBUcmFja1Nsb3Qge1xuICBvcmRpbmFsOiBudW1iZXI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbiAgaXNBbmNob3I6IGJvb2xlYW47XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgYmdHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgb3JkaW5hbFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBoaWdobGlnaHRHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbn1cblxuaW50ZXJmYWNlIFJhY2VyRW50aXR5IHtcbiAgZGVmOiBSYWNlckRlZjtcbiAgaXNBbmNob3I6IGJvb2xlYW47XG4gIHRhcmdldE9yZGluYWw6IG51bWJlciB8IG51bGw7XG4gIGN1cnJlbnRPcmRpbmFsOiBudW1iZXIgfCBudWxsOyAvLyBudWxsID0+IHNpdHRpbmcgaW4gcGl0IHBhZGRvY2tcbiAgdmVyaWZpZWQ6IGJvb2xlYW47XG4gIHBpdFg6IG51bWJlcjtcbiAgcGl0WTogbnVtYmVyO1xuICBiYXNlU2NhbGU6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBjYXJTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgc2hhZG93RWxsaXBzZTogUGhhc2VyLkdhbWVPYmplY3RzLkVsbGlwc2U7XG4gIHNlbGVjdGlvblJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgYmFkZ2VDaXJjbGU6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIGJhZGdlVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIG5hbWVQbGF0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGNoZWNrTWFyazogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG59XG5cbmV4cG9ydCBjbGFzcyBEZXJieVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBodWQhOiBEZXJieUh1ZDtcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIGxldmVsSW5kZXggPSAwO1xuICBwcml2YXRlIHB1enpsZSE6IExldmVsUHV6emxlO1xuXG4gIHByaXZhdGUgc2NvcmUgPSAxMDAwO1xuICBwcml2YXRlIGVsYXBzZWRTZWMgPSAwO1xuICBwcml2YXRlIG1pc3Rha2VzID0gMDtcbiAgcHJpdmF0ZSBwZW5hbHR5U2xvd2Rvd25UaW1lciA9IDA7XG4gIHByaXZhdGUgaGludEFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIGhpbnRUYXJnZXRPcmRpbmFsOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBoaW50UmFjZXJJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY2VsZWJyYXRpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzZWxlY3RlZFJhY2VySWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdnaW5nUmFjZXJJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbWFyc2hhbFdhdmluZyA9IGZhbHNlO1xuICBwcml2YXRlIGlkbGVDbG9jayA9IDA7XG5cbiAgLy8gU2NlbmUgZGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBtYXJzaGFsVG93ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdHJhY2tCYW5uZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcGl0TGFiZWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2xvdHM6IFRyYWNrU2xvdFtdID0gW107XG4gIHByaXZhdGUgcmFjZXJzID0gbmV3IE1hcDxudW1iZXIsIFJhY2VyRW50aXR5PigpO1xuICBwcml2YXRlIGNlbGVicmF0aW9uT2JqZWN0czogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3RbXSA9IFtdO1xuICBwcml2YXRlIGZsYXNoUmVjdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgaGludEJpcmQhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgaGludEJ1YmJsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaGludEJ1YmJsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBoaW50UmluZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0cm9waHlTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG5cbiAgcHJpdmF0ZSBzYXZlRGF0YSA9IHsgaGlnaGVzdExldmVsVW5sb2NrZWQ6IDAsIGJlc3RTY29yZXM6IHt9IGFzIFJlY29yZDxudW1iZXIsIG51bWJlcj4sIG11dGVkOiBmYWxzZSB9O1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG4gIHByaXZhdGUgZXJyb3JDbHVlSWRzID0gbmV3IFNldDxudW1iZXI+KCk7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdEZXJieVNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZGVyYnlfdHJhY2snLCAnYXNzZXRzL2JhY2tncm91bmRzL2RlcmJ5X3RyYWNrLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWFyc2hhbF90b3dlcicsICdhc3NldHMvc3ByaXRlcy9tYXJzaGFsX3Rvd2VyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2FyX2J1bGxldCcsICdhc3NldHMvc3ByaXRlcy9jYXJfYnVsbGV0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2FyX3JvYWRzdGVyJywgJ2Fzc2V0cy9zcHJpdGVzL2Nhcl9yb2Fkc3Rlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nhcl9yb2NrZXQnLCAnYXNzZXRzL3Nwcml0ZXMvY2FyX3JvY2tldC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2hpbnRfYmlyZCcsICdhc3NldHMvc3ByaXRlcy9oaW50X2JpcmQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd2aWN0b3J5X3Ryb3BoeScsICdhc3NldHMvc3ByaXRlcy92aWN0b3J5X3Ryb3BoeS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ21lZGFscycsICdhc3NldHMvc3ByaXRlcy9tZWRhbHNfc2hlZXRfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIFJlc2V0IHBlci1ydW4gc3RhdGUgY2xlYW5seVxuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLmxldmVsSW5kZXggPSAwO1xuICAgIHRoaXMuc2NvcmUgPSAxMDAwO1xuICAgIHRoaXMuZWxhcHNlZFNlYyA9IDA7XG4gICAgdGhpcy5taXN0YWtlcyA9IDA7XG4gICAgdGhpcy5wZW5hbHR5U2xvd2Rvd25UaW1lciA9IDA7XG4gICAgdGhpcy5oaW50QWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5oaW50VGFyZ2V0T3JkaW5hbCA9IG51bGw7XG4gICAgdGhpcy5oaW50UmFjZXJJZCA9IG51bGw7XG4gICAgdGhpcy5jZWxlYnJhdGluZyA9IGZhbHNlO1xuICAgIHRoaXMuc2VsZWN0ZWRSYWNlcklkID0gbnVsbDtcbiAgICB0aGlzLmRyYWdnaW5nUmFjZXJJZCA9IG51bGw7XG4gICAgdGhpcy5tYXJzaGFsV2F2aW5nID0gZmFsc2U7XG4gICAgdGhpcy5pZGxlQ2xvY2sgPSAwO1xuICAgIHRoaXMuc2xvdHMgPSBbXTtcbiAgICB0aGlzLnJhY2Vycy5jbGVhcigpO1xuICAgIHRoaXMuY2VsZWJyYXRpb25PYmplY3RzID0gW107XG4gICAgdGhpcy5lcnJvckNsdWVJZHMuY2xlYXIoKTtcblxuICAgIC8vIEdlbmVyYXRlIHBhcnRpY2xlIHRleHR1cmUgaWYgbmVlZGVkIChndWFyZCBhZ2FpbnN0IGdsb2JhbCB0ZXh0dXJlIHBlcnNpc3RlbmNlIGFjcm9zcyByZXN0YXJ0cylcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdjb25mZXR0aV9kb3QnKSkge1xuICAgICAgY29uc3QgZ2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGdmeC5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgICAgZ2Z4LmZpbGxSb3VuZGVkUmVjdCgwLCAwLCAxNCwgMTAsIDMpO1xuICAgICAgZ2Z4LmdlbmVyYXRlVGV4dHVyZSgnY29uZmV0dGlfZG90JywgMTQsIDEwKTtcbiAgICAgIGdmeC5kZXN0cm95KCk7XG4gICAgfVxuXG4gICAgLy8gQmFja2dyb3VuZFxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdkZXJieV90cmFjaycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBFbGV2YXRlZCBXb29kZW4gTWFyc2hhbCBUb3dlclxuICAgIHRoaXMubWFyc2hhbFRvd2VyID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ21hcnNoYWxfdG93ZXInKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDYpO1xuXG4gICAgLy8gU3VidGxlIHRyYWNrICYgcGl0IGRpZWdldGljIGxhYmVsc1xuICAgIHRoaXMudHJhY2tCYW5uZXJUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnRklOSVNILUxJTkUgU1RBTkRJTkdTICgxc3QgXHUyMTkyIDV0aCknLCB7XG4gICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICBjb2xvcjogJyNmZmY3ZTYnLFxuICAgICAgc3Ryb2tlOiAnIzNiMjExMCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgfSkuc2V0T3JpZ2luKDAsIDAuNSkuc2V0RGVwdGgoNSk7XG5cbiAgICB0aGlzLnBpdExhYmVsVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1BJVCBQQURET0NLIFx1MjAxNCBTbGlkZSByYWNlcnMgb250byB0aGUgdHJhY2shJywge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgY29sb3I6ICcjZmZmN2U2JyxcbiAgICAgIHN0cm9rZTogJyM0YTJjMTcnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgIH0pLnNldE9yaWdpbigwLCAwLjUpLnNldERlcHRoKDUpO1xuXG4gICAgLy8gSGludCBCaXJkICYgU3BlZWNoIEJ1YmJsZSAoaGlkZGVuIHVudGlsIDMgbWlzdGFrZXMpXG4gICAgdGhpcy5oaW50UmluZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTgpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuaGludEJpcmQgPSB0aGlzLmFkZC5pbWFnZSgtMTIwLCAxMjAsICdoaW50X2JpcmQnKS5zZXREZXB0aCgyOCkuc2V0VmlzaWJsZShmYWxzZSkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuaGludEJpcmQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuaGludEFjdGl2ZSAmJiB0aGlzLmhpbnRSYWNlcklkICE9PSBudWxsICYmIHRoaXMuaGludFRhcmdldE9yZGluYWwgIT09IG51bGwpIHtcbiAgICAgICAgdGhpcy5wbGFjZVJhY2VySW5TbG90KHRoaXMuaGludFJhY2VySWQsIHRoaXMuaGludFRhcmdldE9yZGluYWwpO1xuICAgICAgICB0aGlzLmRpc21pc3NIaW50QmlyZCgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5oaW50QnViYmxlID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDI5KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBjb25zdCBidWJibGVCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYnViYmxlQmcuZmlsbFN0eWxlKDB4ZmZmN2U2LCAxKTtcbiAgICBidWJibGVCZy5saW5lU3R5bGUoMywgMHgxYzY1YTYsIDEpO1xuICAgIGJ1YmJsZUJnLmZpbGxSb3VuZGVkUmVjdCgtNTYsIC0xOCwgMTEyLCAzNCwgMTIpO1xuICAgIGJ1YmJsZUJnLnN0cm9rZVJvdW5kZWRSZWN0KC01NiwgLTE4LCAxMTIsIDM0LCAxMik7XG4gICAgdGhpcy5oaW50QnViYmxlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgLTEsICdUcnkgMXN0IScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgIGNvbG9yOiAnIzE2NGY4MicsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLmhpbnRCdWJibGUuYWRkKFtidWJibGVCZywgdGhpcy5oaW50QnViYmxlVGV4dF0pO1xuXG4gICAgLy8gVmljdG9yeSBUcm9waHkgKHNsaWRlcyBpbiBvbiB3aW4pXG4gICAgdGhpcy50cm9waHlTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgtMzAwLCAtMzAwLCAndmljdG9yeV90cm9waHknKS5zZXREZXB0aCgzMikuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBDYW1lcmEgRmxhc2ggT3ZlcmxheVxuICAgIHRoaXMuZmxhc2hSZWN0ID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDEwMCwgMTAwLCAweGZmZmZmZiwgMCkuc2V0T3JpZ2luKDAsIDApLnNldERlcHRoKDQwKTtcblxuICAgIC8vIEluaXRpYWxpemUgQXVkaW8gJiBIVURcbiAgICBkZXJieUF1ZGlvLmluaXQoZmFsc2UpO1xuICAgIHRoaXMuaHVkID0gbmV3IERlcmJ5SHVkKHtcbiAgICAgIG9uU3RhcnRHYW1lOiAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpLFxuICAgICAgb25QaG90b0ZpbmlzaDogKCkgPT4gdGhpcy5jaGVja1Bob3RvRmluaXNoKCksXG4gICAgICBvblNlbGVjdENsdWVSYWNlcjogKHJhY2VySWQpID0+IHRoaXMuc2VsZWN0UmFjZXIocmFjZXJJZCksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHRoaXMudG9nZ2xlTXV0ZSgpLFxuICAgICAgb25DeWNsZUhlYXQ6ICgpID0+IHRoaXMuY3ljbGVIZWF0TGV2ZWwoKSxcbiAgICAgIG9uUmVwbGF5TGV2ZWw6ICgpID0+IHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCksXG4gICAgICBvbk5leHRMZXZlbDogKCkgPT4gdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4ICsgMSksXG4gICAgfSk7XG5cbiAgICAvLyBIeWRyYXRlIHNhdmVkIHByb2dyZXNzIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgYm9vdFxuICAgIGxvYWRTYXZlRGF0YSgpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICB0aGlzLnNhdmVEYXRhID0gc2F2ZWQ7XG4gICAgICBkZXJieUF1ZGlvLnNldE11dGVkKHNhdmVkLm11dGVkKTtcbiAgICAgIHRoaXMuaHVkLnNldE11dGVkKHNhdmVkLm11dGVkKTtcbiAgICB9KTtcblxuICAgIC8vIFBvaW50ZXIgZHJhZyBoYW5kbGVyc1xuICAgIHRoaXMuaW5wdXQub24oJ2RyYWdzdGFydCcsIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIGdhbWVPYmplY3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5HYW1lT2JqZWN0KSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmNlbGVicmF0aW5nKSByZXR1cm47XG4gICAgICBjb25zdCByYWNlcklkID0gZ2FtZU9iamVjdC5nZXREYXRhKCdyYWNlcklkJykgYXMgbnVtYmVyIHwgdW5kZWZpbmVkO1xuICAgICAgaWYgKHJhY2VySWQgPT09IHVuZGVmaW5lZCkgcmV0dXJuO1xuICAgICAgY29uc3QgZW50ID0gdGhpcy5yYWNlcnMuZ2V0KHJhY2VySWQpO1xuICAgICAgaWYgKCFlbnQgfHwgZW50LmlzQW5jaG9yIHx8IGVudC52ZXJpZmllZCkgcmV0dXJuO1xuXG4gICAgICB0aGlzLmRyYWdnaW5nUmFjZXJJZCA9IHJhY2VySWQ7XG4gICAgICB0aGlzLnNlbGVjdGVkUmFjZXJJZCA9IHJhY2VySWQ7XG4gICAgICBlbnQuY29udGFpbmVyLnNldERlcHRoKDI2KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGVudC5jb250YWluZXIsXG4gICAgICAgIHNjYWxlWDogMS4xMixcbiAgICAgICAgc2NhbGVZOiAxLjEyLFxuICAgICAgICBkdXJhdGlvbjogOTAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgICBkZXJieUF1ZGlvLnBsYXkoJ3BpY2t1cCcpO1xuICAgICAgdmlicmF0ZVB1bHNlKDEwKTtcbiAgICAgIHRoaXMucmVmcmVzaFZpc3VhbEhpZ2hsaWdodHMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ2RyYWcnLCAoX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBnYW1lT2JqZWN0OiBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdCwgZHJhZ1g6IG51bWJlciwgZHJhZ1k6IG51bWJlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuZHJhZ2dpbmdSYWNlcklkID09PSBudWxsKSByZXR1cm47XG4gICAgICBjb25zdCBjb250YWluZXIgPSBnYW1lT2JqZWN0IGFzIFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gICAgICBjb250YWluZXIueCA9IGRyYWdYO1xuICAgICAgY29udGFpbmVyLnkgPSBkcmFnWTtcbiAgICAgIHRoaXMuaGlnaGxpZ2h0SG92ZXJlZFNsb3QoZHJhZ1gsIGRyYWdZKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ2RyYWdlbmQnLCAoX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBnYW1lT2JqZWN0OiBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdCkgPT4ge1xuICAgICAgY29uc3QgcmFjZXJJZCA9IGdhbWVPYmplY3QuZ2V0RGF0YSgncmFjZXJJZCcpIGFzIG51bWJlciB8IHVuZGVmaW5lZDtcbiAgICAgIGlmIChyYWNlcklkID09PSB1bmRlZmluZWQgfHwgdGhpcy5kcmFnZ2luZ1JhY2VySWQgIT09IHJhY2VySWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGVudCA9IHRoaXMucmFjZXJzLmdldChyYWNlcklkKTtcbiAgICAgIHRoaXMuZHJhZ2dpbmdSYWNlcklkID0gbnVsbDtcbiAgICAgIGlmICghZW50KSByZXR1cm47XG5cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGVudC5jb250YWluZXIsXG4gICAgICAgIHNjYWxlWDogMSxcbiAgICAgICAgc2NhbGVZOiAxLFxuICAgICAgICBkdXJhdGlvbjogMTAwLFxuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IGRyb3BTbG90ID0gdGhpcy5maW5kQ2xvc2VzdE9wZW5TbG90KGVudC5jb250YWluZXIueCwgZW50LmNvbnRhaW5lci55KTtcbiAgICAgIGlmIChkcm9wU2xvdCkge1xuICAgICAgICB0aGlzLnBsYWNlUmFjZXJJblNsb3QocmFjZXJJZCwgZHJvcFNsb3Qub3JkaW5hbCk7XG4gICAgICB9IGVsc2UgaWYgKGVudC5jb250YWluZXIueSA+IHRoaXMuc2NhbGUuaGVpZ2h0ICogMC43Mikge1xuICAgICAgICB0aGlzLnJldHVyblJhY2VyVG9QaXQocmFjZXJJZCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBTbmFwIGJhY2sgdG8gcHJldmlvdXMgbG9jYXRpb24gKHNsb3Qgb3IgcGl0KVxuICAgICAgICB0aGlzLnNuYXBSYWNlclRvQ3VycmVudExvY2F0aW9uKGVudCk7XG4gICAgICB9XG4gICAgICB0aGlzLmNsZWFyU2xvdEhvdmVySGlnaGxpZ2h0cygpO1xuICAgICAgdGhpcy5yZWZyZXNoVmlzdWFsSGlnaGxpZ2h0cygpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tRU5URVInLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmNlbGVicmF0aW5nKSB0aGlzLmNoZWNrUGhvdG9GaW5pc2goKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgIGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuY2VsZWJyYXRpbmcpIHRoaXMuY2hlY2tQaG90b0ZpbmlzaCgpO1xuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLU0nLCAoKSA9PiB0aGlzLnRvZ2dsZU11dGUoKSk7XG5cbiAgICAvLyBMb2FkIExldmVsIDEgb250byB0aGUgbGl2ZSBiYWNrZ3JvdW5kIHNvIFRpdGxlIFNjcmVlbiBzaG93cyB0aGUgdmlicmFudCBkZXJieSB3b3JsZCFcbiAgICB0aGlzLmxvYWRMZXZlbCgwLCB0cnVlKTtcbiAgICB0aGlzLmh1ZC5zaG93VGl0bGUoKTtcblxuICAgIC8vIFJlc3BvbnNpdmUgbGF5b3V0IGxpc3RlbmVyIHdpdGggY2xlYW51cCBvbiBzaHV0ZG93blxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9ICgpID0+IHRoaXMubGF5b3V0U2NlbmUoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5yZXNpemVIYW5kbGVyID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIGRlcmJ5QXVkaW8udW5sb2NrQW5kU3RhcnRNdXNpYygpO1xuICAgIGRlcmJ5QXVkaW8ucGxheSgnaG9uaycsIDEuMDgpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuaHVkLnNob3dHYW1lcGxheSgpO1xuICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCwgZmFsc2UpO1xuICAgIHRoaXMubGF5b3V0U2NlbmUoKTtcbiAgICByZXF1ZXN0QW5pbWF0aW9uRnJhbWUoKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgdGhpcy5sYXlvdXRTY2VuZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGxvYWRMZXZlbChpZHg6IG51bWJlciwgaXNUaXRsZVByZXZpZXcgPSBmYWxzZSk6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IE1hdGgubWF4KDAsIGlkeCk7XG4gICAgdGhpcy5wdXp6bGUgPSBidWlsZExldmVsUHV6emxlKHRoaXMubGV2ZWxJbmRleCk7XG4gICAgdGhpcy5zY29yZSA9IDEwMDAgKyB0aGlzLmxldmVsSW5kZXggKiAxMDA7XG4gICAgdGhpcy5lbGFwc2VkU2VjID0gMDtcbiAgICB0aGlzLm1pc3Rha2VzID0gMDtcbiAgICB0aGlzLnBlbmFsdHlTbG93ZG93blRpbWVyID0gMDtcbiAgICB0aGlzLmhpbnRBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmhpbnRUYXJnZXRPcmRpbmFsID0gbnVsbDtcbiAgICB0aGlzLmhpbnRSYWNlcklkID0gbnVsbDtcbiAgICB0aGlzLmNlbGVicmF0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5zZWxlY3RlZFJhY2VySWQgPSBudWxsO1xuICAgIHRoaXMuZHJhZ2dpbmdSYWNlcklkID0gbnVsbDtcbiAgICB0aGlzLm1hcnNoYWxXYXZpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmVycm9yQ2x1ZUlkcy5jbGVhcigpO1xuXG4gICAgaWYgKCFpc1RpdGxlUHJldmlldykge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmh1ZC5zaG93R2FtZXBsYXkoKTtcbiAgICAgIHRoaXMuaHVkLmhpZGVWaWN0b3J5KCk7XG4gICAgfVxuXG4gICAgdGhpcy5jbGVhckxldmVsT2JqZWN0cygpO1xuICAgIHRoaXMuYnVpbGRTbG90cygpO1xuICAgIHRoaXMuYnVpbGRSYWNlcnMoKTtcbiAgICB0aGlzLmh1ZC5yZW5kZXJMZXZlbCh0aGlzLnB1enpsZSk7XG4gICAgdGhpcy5sYXlvdXRTY2VuZSgpO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjeWNsZUhlYXRMZXZlbCgpOiB2b2lkIHtcbiAgICBkZXJieUF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgY29uc3QgbmV4dElkeCA9ICh0aGlzLmxldmVsSW5kZXggKyAxKSAlIDU7XG4gICAgdGhpcy5sb2FkTGV2ZWwobmV4dElkeCk7XG4gICAgdGhpcy5odWQuc2hvd1RvYXN0KGBTd2l0Y2hlZCB0byBIZWF0ICR7dGhpcy5wdXp6bGUuaGVhdE51bWJlcn06ICR7dGhpcy5wdXp6bGUucmFuZ2VMYWJlbH0hYCwgJ2luZm8nLCAxODAwKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlTXV0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBtdXRlZCA9IGRlcmJ5QXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIHRoaXMuaHVkLnNldE11dGVkKG11dGVkKTtcbiAgICB0aGlzLnNhdmVEYXRhLm11dGVkID0gbXV0ZWQ7XG4gICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckxldmVsT2JqZWN0cygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zbG90cykge1xuICAgICAgcy5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLnNsb3RzID0gW107XG5cbiAgICB0aGlzLnJhY2Vycy5mb3JFYWNoKChyKSA9PiByLmNvbnRhaW5lci5kZXN0cm95KCkpO1xuICAgIHRoaXMucmFjZXJzLmNsZWFyKCk7XG5cbiAgICBmb3IgKGNvbnN0IG9iaiBvZiB0aGlzLmNlbGVicmF0aW9uT2JqZWN0cykge1xuICAgICAgb2JqLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5jZWxlYnJhdGlvbk9iamVjdHMgPSBbXTtcblxuICAgIHRoaXMuZGlzbWlzc0hpbnRCaXJkKCk7XG4gICAgdGhpcy50cm9waHlTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU2xvdHMoKTogdm9pZCB7XG4gICAgY29uc3QgYW5jaG9yU2V0ID0gbmV3IFNldCh0aGlzLnB1enpsZS5hbmNob3JzLm1hcCgoYSkgPT4gYS5vcmRpbmFsKSk7XG5cbiAgICBmb3IgKGxldCBvcmQgPSAxOyBvcmQgPD0gdGhpcy5wdXp6bGUudG90YWxTbG90czsgb3JkKyspIHtcbiAgICAgIGNvbnN0IGlzQW5jaG9yID0gYW5jaG9yU2V0LmhhcyhvcmQpO1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDQpO1xuICAgICAgY29uc3QgYmdHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgaGlnaGxpZ2h0R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IG9yZGluYWxUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCBmb3JtYXRPcmRpbmFsKG9yZCksIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiBvcmQgPD0gMyA/ICcjZmZmM2IwJyA6ICcjZmZmN2U2JyxcbiAgICAgICAgc3Ryb2tlOiAnIzIzMTgxMScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnRhaW5lci5hZGQoW2JnR2Z4LCBoaWdobGlnaHRHZngsIG9yZGluYWxUZXh0XSk7XG5cbiAgICAgIGlmICghaXNBbmNob3IpIHtcbiAgICAgICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLTQwLCAtMjgsIDgwLCA1NiksIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyk7XG4gICAgICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5jZWxlYnJhdGluZykgcmV0dXJuO1xuICAgICAgICAgIGlmICh0aGlzLnNlbGVjdGVkUmFjZXJJZCAhPT0gbnVsbCkge1xuICAgICAgICAgICAgdGhpcy5wbGFjZVJhY2VySW5TbG90KHRoaXMuc2VsZWN0ZWRSYWNlcklkLCBvcmQpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAvLyBJZiB0aGVyZSdzIGFuIHVudmVyaWZpZWQgcmFjZXIgaW4gdGhpcyBzbG90LCBzZWxlY3QgaXRcbiAgICAgICAgICAgIGNvbnN0IG9jY3VwYW50ID0gdGhpcy5nZXRSYWNlckluU2xvdChvcmQpO1xuICAgICAgICAgICAgaWYgKG9jY3VwYW50ICYmICFvY2N1cGFudC5pc0FuY2hvciAmJiAhb2NjdXBhbnQudmVyaWZpZWQpIHtcbiAgICAgICAgICAgICAgdGhpcy5zZWxlY3RSYWNlcihvY2N1cGFudC5kZWYuaWQpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuc2xvdHMucHVzaCh7XG4gICAgICAgIG9yZGluYWw6IG9yZCxcbiAgICAgICAgeDogMCxcbiAgICAgICAgeTogMCxcbiAgICAgICAgdzogODAsXG4gICAgICAgIGg6IDU2LFxuICAgICAgICBpc0FuY2hvcixcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICBiZ0dmeCxcbiAgICAgICAgb3JkaW5hbFRleHQsXG4gICAgICAgIGhpZ2hsaWdodEdmeCxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRSYWNlcnMoKTogdm9pZCB7XG4gICAgLy8gMS4gQW5jaG9yIHJhY2VycyBwYXJrZWQgb24gdGhlIGZpbmlzaC1saW5lIGdyaWRcbiAgICBmb3IgKGNvbnN0IGFuY2hvciBvZiB0aGlzLnB1enpsZS5hbmNob3JzKSB7XG4gICAgICBjb25zdCBkZWYgPSBnZXRSYWNlckJ5SWQoYW5jaG9yLnJhY2VySWQpO1xuICAgICAgY29uc3QgZW50ID0gdGhpcy5jcmVhdGVSYWNlckVudGl0eShkZWYsIHRydWUsIGFuY2hvci5vcmRpbmFsKTtcbiAgICAgIGVudC5jdXJyZW50T3JkaW5hbCA9IGFuY2hvci5vcmRpbmFsO1xuICAgICAgdGhpcy5yYWNlcnMuc2V0KGRlZi5pZCwgZW50KTtcbiAgICB9XG5cbiAgICAvLyAyLiBBY3RpdmUgcHV6emxlIHJhY2VycyB3YWl0aW5nIGluIHRoZSBwaXQgcGFkZG9ja1xuICAgIGZvciAoY29uc3QgY2x1ZSBvZiB0aGlzLnB1enpsZS5jbHVlcykge1xuICAgICAgY29uc3QgZGVmID0gZ2V0UmFjZXJCeUlkKGNsdWUucmFjZXJJZCk7XG4gICAgICBjb25zdCBlbnQgPSB0aGlzLmNyZWF0ZVJhY2VyRW50aXR5KGRlZiwgZmFsc2UsIGNsdWUudGFyZ2V0T3JkaW5hbCk7XG4gICAgICBlbnQuY3VycmVudE9yZGluYWwgPSBudWxsO1xuICAgICAgdGhpcy5yYWNlcnMuc2V0KGRlZi5pZCwgZW50KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVJhY2VyRW50aXR5KGRlZjogUmFjZXJEZWYsIGlzQW5jaG9yOiBib29sZWFuLCB0YXJnZXRPcmRpbmFsOiBudW1iZXIgfCBudWxsKTogUmFjZXJFbnRpdHkge1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aChpc0FuY2hvciA/IDkgOiAxMik7XG4gICAgY29udGFpbmVyLnNldERhdGEoJ3JhY2VySWQnLCBkZWYuaWQpO1xuXG4gICAgY29uc3Qgc2hhZG93RWxsaXBzZSA9IHRoaXMuYWRkLmVsbGlwc2UoMCwgMTAsIDc0LCAzMCwgMHgwMDAwMDAsIDAuMjgpO1xuICAgIGNvbnN0IHNlbGVjdGlvblJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuXG4gICAgY29uc3QgY2FyU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgZGVmLmNoYXNzaXMpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgY2FyU3ByaXRlLnNldFRpbnQoZGVmLmNvbG9yTnVtKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLk1VTFRJUExZKTtcblxuICAgIC8vIENyaXNwIHJldHJvIHJhY2luZyBudW1iZXIgcm91bmRlbCBvbiBjYXIgaG9vZFxuICAgIGNvbnN0IGJhZGdlQ2lyY2xlID0gdGhpcy5hZGQuY2lyY2xlKC0xMiwgMCwgMTEsIDB4ZmZmZmZmLCAxKS5zZXRTdHJva2VTdHlsZSgyLjUsIDB4MjMxODExKTtcbiAgICBjb25zdCBiYWRnZVRleHQgPSB0aGlzLmFkZC50ZXh0KC0xMiwgMCwgU3RyaW5nKGRlZi5pZCksIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgIGNvbG9yOiAnIzIzMTgxMScsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIGNvbnN0IG5hbWVQbGF0ZSA9IHRoaXMuYWRkLnRleHQoMCwgMjYsIGlzQW5jaG9yID8gYCMke2RlZi5pZH1gIDogZGVmLnNob3J0TmFtZSwge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgY29sb3I6ICcjZmZmN2U2JyxcbiAgICAgIHN0cm9rZTogJyMyMzE4MTEnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLjUsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6IGlzQW5jaG9yID8gdW5kZWZpbmVkIDogJ3JnYmEoMzUsMjQsMTcsMC42NSknLFxuICAgICAgcGFkZGluZzogaXNBbmNob3IgPyB1bmRlZmluZWQgOiB7IGxlZnQ6IDUsIHJpZ2h0OiA1LCB0b3A6IDEsIGJvdHRvbTogMSB9LFxuICAgIH0pLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBjaGVja01hcmsgPSB0aGlzLmFkZC50ZXh0KDI0LCAtMTgsICdcdTI3MTMnLCB7XG4gICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICBjb2xvcjogJyMyMmM1NWUnLFxuICAgICAgc3Ryb2tlOiAnI2ZmZmZmZicsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIGNvbnRhaW5lci5hZGQoW3NoYWRvd0VsbGlwc2UsIHNlbGVjdGlvblJpbmcsIGNhclNwcml0ZSwgYmFkZ2VDaXJjbGUsIGJhZGdlVGV4dCwgbmFtZVBsYXRlLCBjaGVja01hcmtdKTtcblxuICAgIGlmICghaXNBbmNob3IpIHtcbiAgICAgIGNvbnRhaW5lci5zZXRTaXplKDk2LCA2Mik7XG4gICAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlLCBkcmFnZ2FibGU6IHRydWUgfSk7XG4gICAgICB0aGlzLmlucHV0LnNldERyYWdnYWJsZShjb250YWluZXIpO1xuICAgICAgY29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5jZWxlYnJhdGluZykgcmV0dXJuO1xuICAgICAgICBjb25zdCBlbnQgPSB0aGlzLnJhY2Vycy5nZXQoZGVmLmlkKTtcbiAgICAgICAgaWYgKCFlbnQgfHwgZW50LnZlcmlmaWVkKSByZXR1cm47XG4gICAgICAgIHRoaXMuc2VsZWN0UmFjZXIoZGVmLmlkKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHJldHVybiB7XG4gICAgICBkZWYsXG4gICAgICBpc0FuY2hvcixcbiAgICAgIHRhcmdldE9yZGluYWwsXG4gICAgICBjdXJyZW50T3JkaW5hbDogbnVsbCxcbiAgICAgIHZlcmlmaWVkOiBmYWxzZSxcbiAgICAgIHBpdFg6IDAsXG4gICAgICBwaXRZOiAwLFxuICAgICAgYmFzZVNjYWxlOiAwLjM0LFxuICAgICAgY29udGFpbmVyLFxuICAgICAgY2FyU3ByaXRlLFxuICAgICAgc2hhZG93RWxsaXBzZSxcbiAgICAgIHNlbGVjdGlvblJpbmcsXG4gICAgICBiYWRnZUNpcmNsZSxcbiAgICAgIGJhZGdlVGV4dCxcbiAgICAgIG5hbWVQbGF0ZSxcbiAgICAgIGNoZWNrTWFyayxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICAvLyAxLiBTY2FsZSBiYWNrZ3JvdW5kIHRvIGNvdmVyIHZpZXdwb3J0IGNsZWFubHlcbiAgICBjb25zdCBiZ1RleCA9IHRoaXMudGV4dHVyZXMuZ2V0KCdkZXJieV90cmFjaycpLmdldFNvdXJjZUltYWdlKCk7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyBiZ1RleC53aWR0aCwgaCAvIGJnVGV4LmhlaWdodCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyAyLiBGbGFzaCBvdmVybGF5IGNvdmVycyBmdWxsIHZpZXdwb3J0XG4gICAgdGhpcy5mbGFzaFJlY3Quc2V0U2l6ZSh3LCBoKTtcblxuICAgIC8vIDMuIFBsYXlhYmxlIGxlZnQtaGFuZCByYWNlIHpvbmUgKGNsZWFyIG9mIHJpZ2h0LWhhbmQgY2x1ZSBjbGlwYm9hcmQpXG4gICAgY29uc3QgY2xpcFcgPSB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnID8gdGhpcy5odWQuZ2V0Q2xpcGJvYXJkV2lkdGgoKSA6IDA7XG4gICAgY29uc3QgcGxheUxlZnQgPSAxODtcbiAgICBjb25zdCBwbGF5UmlnaHQgPSBNYXRoLm1heChwbGF5TGVmdCArIDMwMCwgdyAtIGNsaXBXIC0gMTQpO1xuICAgIGNvbnN0IHBsYXlXID0gcGxheVJpZ2h0IC0gcGxheUxlZnQ7XG5cbiAgICBjb25zdCB0b3BCYXJIID0gaCA8IDQ2MCA/IDQ0IDogNTg7XG4gICAgY29uc3QgaGVhZGVyQmFuZEggPSBoIDwgNDYwID8gMjggOiA0MjtcbiAgICBjb25zdCBwaXRIID0gTWF0aC5tYXgoNzYsIE1hdGgubWluKDExOCwgaCAqIDAuMjEpKTtcbiAgICBjb25zdCB0cmFja1RvcCA9IHRvcEJhckggKyBoZWFkZXJCYW5kSDtcbiAgICBjb25zdCB0cmFja0JvdHRvbSA9IGggLSBwaXRIIC0gMTA7XG4gICAgY29uc3QgdHJhY2tIID0gTWF0aC5tYXgoMTMwLCB0cmFja0JvdHRvbSAtIHRyYWNrVG9wKTtcblxuICAgIC8vIFBvc2l0aW9uIHdvb2RlbiByYWNlLW1hcnNoYWwgdG93ZXIgb3Zlcmxvb2tpbmcgdG9wLXJpZ2h0IG9mIHRoZSB0cmFjayAoY2xlYXIgb2YgY2xpcGJvYXJkKVxuICAgIGNvbnN0IHRvd2VyU2NhbGUgPSBNYXRoLm1pbigwLjQyLCBNYXRoLm1heCgwLjI0LCAoaCAqIDAuMTUpIC8gMjU2KSk7XG4gICAgY29uc3QgdG93ZXJIYWxmVyA9ICgyNTYgKiB0b3dlclNjYWxlKSAvIDI7XG4gICAgdGhpcy5tYXJzaGFsVG93ZXJcbiAgICAgIC5zZXRTY2FsZSh0b3dlclNjYWxlKVxuICAgICAgLnNldFBvc2l0aW9uKHBsYXlSaWdodCAtIHRvd2VySGFsZlcgLSA2LCB0b3BCYXJIICsgTWF0aC5tYXgoMjIsIGhlYWRlckJhbmRIICogMC41MikpO1xuXG4gICAgLy8gVHJhY2sgaGVhZGVyIGxhYmVsXG4gICAgdGhpcy50cmFja0Jhbm5lclRleHRcbiAgICAgIC5zZXRUZXh0KGBGSU5JU0gtTElORSBTVEFORElOR1MgICgke3RoaXMucHV6emxlLnJhbmdlTGFiZWx9KWApXG4gICAgICAuc2V0Rm9udFNpemUoaCA8IDQ2MCA/IDE0IDogMTgpXG4gICAgICAuc2V0UG9zaXRpb24ocGxheUxlZnQgKyA0LCB0b3BCYXJIICsgaGVhZGVyQmFuZEggKiAwLjQ4KTtcblxuICAgIC8vIFBpdCBsYWJlbFxuICAgIHRoaXMucGl0TGFiZWxUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoaCA8IDQ2MCA/IDEyIDogMTUpXG4gICAgICAuc2V0UG9zaXRpb24ocGxheUxlZnQgKyA0LCB0cmFja0JvdHRvbSArIDE0KTtcblxuICAgIC8vIDQuIENvbXB1dGUgZ3JpZCBjb2x1bW5zICYgcm93cyBmb3Igb3JkaW5hbCBzbG90cyAoMXN0Li5OKVxuICAgIGNvbnN0IHRvdGFsID0gdGhpcy5wdXp6bGUudG90YWxTbG90cztcbiAgICBsZXQgY29scyA9IDU7XG4gICAgaWYgKHRvdGFsID09PSAyMCAmJiBoIDwgNDYwKSB7XG4gICAgICBjb2xzID0gMTA7IC8vIENvbXBhY3QgbGFuZHNjYXBlIG1vYmlsZTogMiByb3dzIG9mIDEwIGZpdHMgY2xlYW5seSFcbiAgICB9IGVsc2UgaWYgKHRvdGFsID09PSAxNSAmJiBoIDwgNDYwKSB7XG4gICAgICBjb2xzID0gNTtcbiAgICB9IGVsc2UgaWYgKHRvdGFsID09PSAxMCAmJiBwbGF5VyA+IDY1MCAmJiBoIDwgNDgwKSB7XG4gICAgICBjb2xzID0gNTtcbiAgICB9IGVsc2Uge1xuICAgICAgY29scyA9IDU7XG4gICAgfVxuICAgIGNvbnN0IHJvd3MgPSBNYXRoLmNlaWwodG90YWwgLyBjb2xzKTtcblxuICAgIGNvbnN0IGdhcFggPSBNYXRoLm1heCg2LCBNYXRoLm1pbigxNCwgcGxheVcgKiAwLjAxNCkpO1xuICAgIGNvbnN0IGdhcFkgPSBNYXRoLm1heCg2LCBNYXRoLm1pbigxNCwgdHJhY2tIICogMC4wMzUpKTtcbiAgICBjb25zdCBzbG90VyA9IE1hdGgubWluKDE1MCwgKHBsYXlXIC0gZ2FwWCAqIChjb2xzIC0gMSkpIC8gY29scyk7XG4gICAgY29uc3Qgc2xvdEggPSBNYXRoLm1pbig5NiwgKHRyYWNrSCAtIGdhcFkgKiAocm93cyAtIDEpKSAvIHJvd3MpO1xuXG4gICAgY29uc3QgZ3JpZFRvdGFsVyA9IGNvbHMgKiBzbG90VyArIChjb2xzIC0gMSkgKiBnYXBYO1xuICAgIGNvbnN0IGdyaWRUb3RhbEggPSByb3dzICogc2xvdEggKyAocm93cyAtIDEpICogZ2FwWTtcbiAgICBjb25zdCBzdGFydFggPSBwbGF5TGVmdCArIChwbGF5VyAtIGdyaWRUb3RhbFcpIC8gMiArIHNsb3RXIC8gMjtcbiAgICBjb25zdCBzdGFydFkgPSB0cmFja1RvcCArICh0cmFja0ggLSBncmlkVG90YWxIKSAvIDIgKyBzbG90SCAvIDI7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc2xvdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNsb3RzW2ldO1xuICAgICAgY29uc3QgY29sID0gaSAlIGNvbHM7XG4gICAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKGkgLyBjb2xzKTtcbiAgICAgIHNsb3QueCA9IHN0YXJ0WCArIGNvbCAqIChzbG90VyArIGdhcFgpO1xuICAgICAgc2xvdC55ID0gc3RhcnRZICsgcm93ICogKHNsb3RIICsgZ2FwWSk7XG4gICAgICBzbG90LncgPSBzbG90VztcbiAgICAgIHNsb3QuaCA9IHNsb3RIO1xuXG4gICAgICBzbG90LmNvbnRhaW5lci5zZXRQb3NpdGlvbihzbG90LngsIHNsb3QueSk7XG4gICAgICB0aGlzLmRyYXdTbG90QmFzZShzbG90KTtcblxuICAgICAgY29uc3QgYmFkZ2VGb250U2l6ZSA9IE1hdGgubWF4KDExLCBNYXRoLm1pbigxNywgTWF0aC5mbG9vcihzbG90SCAqIDAuMjUpKSk7XG4gICAgICBzbG90Lm9yZGluYWxUZXh0XG4gICAgICAgIC5zZXRGb250U2l6ZShiYWRnZUZvbnRTaXplKVxuICAgICAgICAuc2V0UG9zaXRpb24oMCwgLXNsb3RIIC8gMiArIGJhZGdlRm9udFNpemUgKiAwLjY1KTtcblxuICAgICAgaWYgKCFzbG90LmlzQW5jaG9yICYmIHNsb3QuY29udGFpbmVyLmlucHV0KSB7XG4gICAgICAgIGNvbnN0IGhpdCA9IHNsb3QuY29udGFpbmVyLmlucHV0LmhpdEFyZWEgYXMgUGhhc2VyLkdlb20uUmVjdGFuZ2xlO1xuICAgICAgICBoaXQuc2V0VG8oLXNsb3RXIC8gMiwgLXNsb3RIIC8gMiwgc2xvdFcsIHNsb3RIKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA1LiBQb3NpdGlvbiBQaXQgUGFkZG9jayByYWNlcnMgY2xlYW5seSBhbG9uZyBib3R0b20gZ3JhdmVsIGFyZWFcbiAgICBjb25zdCBhY3RpdmVSYWNlcnMgPSB0aGlzLnB1enpsZS5jbHVlcy5tYXAoKGMpID0+IHRoaXMucmFjZXJzLmdldChjLnJhY2VySWQpISkuZmlsdGVyKEJvb2xlYW4pO1xuICAgIGNvbnN0IHBpdENvdW50ID0gTWF0aC5tYXgoMSwgYWN0aXZlUmFjZXJzLmxlbmd0aCk7XG4gICAgY29uc3QgcGl0Wm9uZVkgPSB0cmFja0JvdHRvbSArIDI4ICsgKHBpdEggLSAyOCkgKiAwLjQ4O1xuICAgIGNvbnN0IHBpdFNwYWNpbmcgPSBNYXRoLm1pbigxMzgsIChwbGF5VyAtIDI0KSAvIHBpdENvdW50KTtcbiAgICBjb25zdCBwaXRTdGFydFggPSBwbGF5TGVmdCArIChwbGF5VyAtIHBpdFNwYWNpbmcgKiAocGl0Q291bnQgLSAxKSkgLyAyO1xuXG4gICAgY29uc3QgY2FyQmFzZVNjYWxlID0gTWF0aC5taW4oKHNsb3RXICogMC43OCkgLyAyNTYsIChzbG90SCAqIDAuNjYpIC8gMjU2LCAwLjQ0KTtcblxuICAgIGFjdGl2ZVJhY2Vycy5mb3JFYWNoKChlbnQsIGlkeCkgPT4ge1xuICAgICAgZW50LnBpdFggPSBwaXRTdGFydFggKyBpZHggKiBwaXRTcGFjaW5nO1xuICAgICAgZW50LnBpdFkgPSBwaXRab25lWTtcbiAgICAgIGVudC5iYXNlU2NhbGUgPSBNYXRoLm1heCgwLjIsIGNhckJhc2VTY2FsZSk7XG4gICAgICB0aGlzLmFwcGx5UmFjZXJTY2FsZShlbnQpO1xuICAgICAgaWYgKHRoaXMuZHJhZ2dpbmdSYWNlcklkICE9PSBlbnQuZGVmLmlkKSB7XG4gICAgICAgIHRoaXMuc25hcFJhY2VyVG9DdXJyZW50TG9jYXRpb24oZW50LCBmYWxzZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyA2LiBQb3NpdGlvbiBBbmNob3IgcmFjZXJzIGluIHRoZWlyIGZpeGVkIGZpbmlzaC1saW5lIHNsb3RzXG4gICAgdGhpcy5yYWNlcnMuZm9yRWFjaCgoZW50KSA9PiB7XG4gICAgICBpZiAoZW50LmlzQW5jaG9yKSB7XG4gICAgICAgIGVudC5iYXNlU2NhbGUgPSBNYXRoLm1heCgwLjIsIGNhckJhc2VTY2FsZSk7XG4gICAgICAgIHRoaXMuYXBwbHlSYWNlclNjYWxlKGVudCk7XG4gICAgICAgIHRoaXMuc25hcFJhY2VyVG9DdXJyZW50TG9jYXRpb24oZW50LCBmYWxzZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBSZXBvc2l0aW9uIGhpbnQgYmlyZCBpZiBhY3RpdmVcbiAgICBpZiAodGhpcy5oaW50QWN0aXZlICYmIHRoaXMuaGludFRhcmdldE9yZGluYWwgIT09IG51bGwpIHtcbiAgICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNsb3RzW3RoaXMuaGludFRhcmdldE9yZGluYWwgLSAxXTtcbiAgICAgIGlmIChzbG90KSB7XG4gICAgICAgIHRoaXMuZHJhd0hpbnRSaW5nKHNsb3QpO1xuICAgICAgICB0aGlzLmhpbnRCaXJkLnNldFBvc2l0aW9uKHNsb3QueCwgc2xvdC55IC0gc2xvdC5oICogMC41Mik7XG4gICAgICAgIHRoaXMuaGludEJ1YmJsZS5zZXRQb3NpdGlvbihzbG90LngsIHNsb3QueSAtIHNsb3QuaCAqIDAuNTIgLSAzOCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZWZyZXNoVmlzdWFsSGlnaGxpZ2h0cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseVJhY2VyU2NhbGUoZW50OiBSYWNlckVudGl0eSk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSBlbnQuYmFzZVNjYWxlO1xuICAgIGVudC5jYXJTcHJpdGUuc2V0U2NhbGUocyk7XG4gICAgZW50LnNoYWRvd0VsbGlwc2Uuc2V0U2l6ZSgyMjAgKiBzLCA5NiAqIHMpLnNldFBvc2l0aW9uKDAsIDIyICogcyk7XG4gICAgY29uc3QgYmFkZ2VSID0gTWF0aC5tYXgoOCwgTWF0aC5taW4oMTIsIDM0ICogcykpO1xuICAgIGVudC5iYWRnZUNpcmNsZS5zZXRSYWRpdXMoYmFkZ2VSKS5zZXRQb3NpdGlvbigtMzAgKiBzLCAwKTtcbiAgICBlbnQuYmFkZ2VUZXh0LnNldEZvbnRTaXplKE1hdGgubWF4KDEwLCBNYXRoLnJvdW5kKGJhZGdlUiAqIDEuMTUpKSkuc2V0UG9zaXRpb24oLTMwICogcywgMCk7XG4gICAgZW50Lm5hbWVQbGF0ZVxuICAgICAgLnNldEZvbnRTaXplKE1hdGgubWF4KDEwLCBNYXRoLm1pbigxMywgTWF0aC5yb3VuZCgzNiAqIHMpKSkpXG4gICAgICAuc2V0UG9zaXRpb24oMCwgNzQgKiBzKTtcbiAgICBlbnQuY2hlY2tNYXJrLnNldFBvc2l0aW9uKDYyICogcywgLTQyICogcyk7XG5cbiAgICBpZiAoIWVudC5pc0FuY2hvciAmJiBlbnQuY29udGFpbmVyLmlucHV0KSB7XG4gICAgICBjb25zdCBoaXRXID0gTWF0aC5tYXgoNjYsIDI1MCAqIHMpO1xuICAgICAgY29uc3QgaGl0SCA9IE1hdGgubWF4KDQ4LCAxNzAgKiBzKTtcbiAgICAgIGVudC5jb250YWluZXIuc2V0U2l6ZShoaXRXLCBoaXRIKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTbG90QmFzZShzbG90OiBUcmFja1Nsb3QpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gc2xvdC5iZ0dmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgaHcgPSBzbG90LncgLyAyO1xuICAgIGNvbnN0IGhoID0gc2xvdC5oIC8gMjtcbiAgICBjb25zdCBpc1BvZGl1bSA9IHNsb3Qub3JkaW5hbCA8PSAzO1xuXG4gICAgaWYgKHNsb3QuaXNBbmNob3IpIHtcbiAgICAgIGcuZmlsbFN0eWxlKDB4MjgzNTQwLCAwLjU1KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KC1odywgLWhoLCBzbG90LncsIHNsb3QuaCwgMTApO1xuICAgICAgZy5saW5lU3R5bGUoMiwgaXNQb2RpdW0gPyAweGY1YjgyZSA6IDB4Y2JkNWUxLCAwLjcpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtaHcsIC1oaCwgc2xvdC53LCBzbG90LmgsIDEwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgZy5maWxsU3R5bGUoMHhmZmY3ZTYsIDAuMjQpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoLWh3LCAtaGgsIHNsb3Qudywgc2xvdC5oLCAxMCk7XG4gICAgICBnLmxpbmVTdHlsZSgzLCBpc1BvZGl1bSA/IDB4ZmZkMTY2IDogMHhmZmZmZmYsIDAuOTIpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtaHcsIC1oaCwgc2xvdC53LCBzbG90LmgsIDEwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhpZ2hsaWdodEhvdmVyZWRTbG90KHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhclNsb3RIb3ZlckhpZ2hsaWdodHMoKTtcbiAgICBjb25zdCBzbG90ID0gdGhpcy5maW5kQ2xvc2VzdE9wZW5TbG90KHgsIHkpO1xuICAgIGlmICghc2xvdCkgcmV0dXJuO1xuICAgIHNsb3QuaGlnaGxpZ2h0R2Z4LmNsZWFyKCk7XG4gICAgc2xvdC5oaWdobGlnaHRHZngubGluZVN0eWxlKDQsIDB4ZmZkMTY2LCAxKTtcbiAgICBzbG90LmhpZ2hsaWdodEdmeC5maWxsU3R5bGUoMHhmZmQxNjYsIDAuMjgpO1xuICAgIHNsb3QuaGlnaGxpZ2h0R2Z4LmZpbGxSb3VuZGVkUmVjdCgtc2xvdC53IC8gMiwgLXNsb3QuaCAvIDIsIHNsb3Qudywgc2xvdC5oLCAxMCk7XG4gICAgc2xvdC5oaWdobGlnaHRHZnguc3Ryb2tlUm91bmRlZFJlY3QoLXNsb3QudyAvIDIsIC1zbG90LmggLyAyLCBzbG90LncsIHNsb3QuaCwgMTApO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhclNsb3RIb3ZlckhpZ2hsaWdodHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzIG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgIHMuaGlnaGxpZ2h0R2Z4LmNsZWFyKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5kQ2xvc2VzdE9wZW5TbG90KHg6IG51bWJlciwgeTogbnVtYmVyKTogVHJhY2tTbG90IHwgbnVsbCB7XG4gICAgbGV0IGJlc3Q6IFRyYWNrU2xvdCB8IG51bGwgPSBudWxsO1xuICAgIGxldCBiZXN0RGlzdCA9IEluZmluaXR5O1xuICAgIGZvciAoY29uc3Qgc2xvdCBvZiB0aGlzLnNsb3RzKSB7XG4gICAgICBpZiAoc2xvdC5pc0FuY2hvcikgY29udGludWU7XG4gICAgICAvLyBEb24ndCBkcm9wIG9udG8gYW4gYWxyZWFkeSB2ZXJpZmllZCBjYXJcbiAgICAgIGNvbnN0IG9jYyA9IHRoaXMuZ2V0UmFjZXJJblNsb3Qoc2xvdC5vcmRpbmFsKTtcbiAgICAgIGlmIChvY2MgJiYgb2NjLnZlcmlmaWVkKSBjb250aW51ZTtcblxuICAgICAgY29uc3QgZHggPSB4IC0gc2xvdC54O1xuICAgICAgY29uc3QgZHkgPSB5IC0gc2xvdC55O1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGNvbnN0IG1heFJhZGl1cyA9IE1hdGgubWF4KHNsb3Qudywgc2xvdC5oKSAqIDAuNzg7XG4gICAgICBpZiAoZGlzdCA8PSBtYXhSYWRpdXMgJiYgZGlzdCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZGlzdDtcbiAgICAgICAgYmVzdCA9IHNsb3Q7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRSYWNlckluU2xvdChvcmRpbmFsOiBudW1iZXIpOiBSYWNlckVudGl0eSB8IG51bGwge1xuICAgIGZvciAoY29uc3QgZW50IG9mIHRoaXMucmFjZXJzLnZhbHVlcygpKSB7XG4gICAgICBpZiAoZW50LmN1cnJlbnRPcmRpbmFsID09PSBvcmRpbmFsKSByZXR1cm4gZW50O1xuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHB1YmxpYyBzZWxlY3RSYWNlcihyYWNlcklkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmNlbGVicmF0aW5nKSByZXR1cm47XG4gICAgY29uc3QgZW50ID0gdGhpcy5yYWNlcnMuZ2V0KHJhY2VySWQpO1xuICAgIGlmICghZW50IHx8IGVudC5pc0FuY2hvciB8fCBlbnQudmVyaWZpZWQpIHJldHVybjtcblxuICAgIHRoaXMuc2VsZWN0ZWRSYWNlcklkID0gdGhpcy5zZWxlY3RlZFJhY2VySWQgPT09IHJhY2VySWQgPyBudWxsIDogcmFjZXJJZDtcbiAgICBkZXJieUF1ZGlvLnBsYXkoJ3BpY2t1cCcsIDEuMDUpO1xuICAgIHZpYnJhdGVQdWxzZSg4KTtcbiAgICB0aGlzLnJlZnJlc2hWaXN1YWxIaWdobGlnaHRzKCk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIHBsYWNlUmFjZXJJblNsb3QocmFjZXJJZDogbnVtYmVyLCBvcmRpbmFsOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBlbnQgPSB0aGlzLnJhY2Vycy5nZXQocmFjZXJJZCk7XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuc2xvdHNbb3JkaW5hbCAtIDFdO1xuICAgIGlmICghZW50IHx8ICFzbG90IHx8IHNsb3QuaXNBbmNob3IgfHwgZW50LnZlcmlmaWVkKSByZXR1cm47XG5cbiAgICBjb25zdCBleGlzdGluZyA9IHRoaXMuZ2V0UmFjZXJJblNsb3Qob3JkaW5hbCk7XG4gICAgY29uc3QgcHJldmlvdXNPcmRpbmFsID0gZW50LmN1cnJlbnRPcmRpbmFsO1xuXG4gICAgaWYgKGV4aXN0aW5nICYmIGV4aXN0aW5nLmRlZi5pZCAhPT0gcmFjZXJJZCkge1xuICAgICAgaWYgKGV4aXN0aW5nLnZlcmlmaWVkKSB7XG4gICAgICAgIHRoaXMuc25hcFJhY2VyVG9DdXJyZW50TG9jYXRpb24oZW50KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgLy8gU3dhcCBleGlzdGluZyByYWNlciBiYWNrIHRvIHByZXZpb3VzIHNsb3Qgb3IgcGl0XG4gICAgICBleGlzdGluZy5jdXJyZW50T3JkaW5hbCA9IHByZXZpb3VzT3JkaW5hbDtcbiAgICAgIHRoaXMuc25hcFJhY2VyVG9DdXJyZW50TG9jYXRpb24oZXhpc3RpbmcsIHRydWUpO1xuICAgIH1cblxuICAgIGVudC5jdXJyZW50T3JkaW5hbCA9IG9yZGluYWw7XG4gICAgdGhpcy5zZWxlY3RlZFJhY2VySWQgPSBudWxsO1xuICAgIHRoaXMuZXJyb3JDbHVlSWRzLmRlbGV0ZShyYWNlcklkKTtcbiAgICB0aGlzLnNuYXBSYWNlclRvQ3VycmVudExvY2F0aW9uKGVudCwgdHJ1ZSk7XG4gICAgZGVyYnlBdWRpby5wbGF5KCdzbmFwJyk7XG4gICAgdmlicmF0ZVB1bHNlKDE0KTtcblxuICAgIGlmICh0aGlzLmhpbnRBY3RpdmUgJiYgdGhpcy5oaW50UmFjZXJJZCA9PT0gcmFjZXJJZCAmJiB0aGlzLmhpbnRUYXJnZXRPcmRpbmFsID09PSBvcmRpbmFsKSB7XG4gICAgICB0aGlzLmRpc21pc3NIaW50QmlyZCgpO1xuICAgIH1cblxuICAgIHRoaXMucmVmcmVzaFZpc3VhbEhpZ2hsaWdodHMoKTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmV0dXJuUmFjZXJUb1BpdChyYWNlcklkOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBlbnQgPSB0aGlzLnJhY2Vycy5nZXQocmFjZXJJZCk7XG4gICAgaWYgKCFlbnQgfHwgZW50LmlzQW5jaG9yIHx8IGVudC52ZXJpZmllZCkgcmV0dXJuO1xuICAgIGVudC5jdXJyZW50T3JkaW5hbCA9IG51bGw7XG4gICAgdGhpcy5zbmFwUmFjZXJUb0N1cnJlbnRMb2NhdGlvbihlbnQsIHRydWUpO1xuICAgIGRlcmJ5QXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgc25hcFJhY2VyVG9DdXJyZW50TG9jYXRpb24oZW50OiBSYWNlckVudGl0eSwgYW5pbWF0ZSA9IHRydWUpOiB2b2lkIHtcbiAgICBsZXQgdHggPSBlbnQucGl0WDtcbiAgICBsZXQgdHkgPSBlbnQucGl0WTtcbiAgICBsZXQgZGVwdGggPSBlbnQuaXNBbmNob3IgPyA5IDogMTM7XG5cbiAgICBpZiAoZW50LmN1cnJlbnRPcmRpbmFsICE9PSBudWxsKSB7XG4gICAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90c1tlbnQuY3VycmVudE9yZGluYWwgLSAxXTtcbiAgICAgIGlmIChzbG90KSB7XG4gICAgICAgIHR4ID0gc2xvdC54O1xuICAgICAgICB0eSA9IHNsb3QueSArIHNsb3QuaCAqIDAuMTI7XG4gICAgICAgIGRlcHRoID0gZW50LmlzQW5jaG9yID8gOSA6IDE0O1xuICAgICAgfVxuICAgIH1cblxuICAgIGVudC5jb250YWluZXIuc2V0RGVwdGgoZGVwdGgpO1xuICAgIGlmIChhbmltYXRlKSB7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBlbnQuY29udGFpbmVyLFxuICAgICAgICB4OiB0eCxcbiAgICAgICAgeTogdHksXG4gICAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGVudC5jb250YWluZXIuc2V0UG9zaXRpb24odHgsIHR5KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hWaXN1YWxIaWdobGlnaHRzKCk6IHZvaWQge1xuICAgIHRoaXMucmFjZXJzLmZvckVhY2goKGVudCkgPT4ge1xuICAgICAgZW50LnNlbGVjdGlvblJpbmcuY2xlYXIoKTtcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkUmFjZXJJZCA9PT0gZW50LmRlZi5pZCkge1xuICAgICAgICBjb25zdCByID0gTWF0aC5tYXgoMjgsIDEyOCAqIGVudC5iYXNlU2NhbGUpO1xuICAgICAgICBlbnQuc2VsZWN0aW9uUmluZy5saW5lU3R5bGUoNCwgMHhmZmQxNjYsIDEpO1xuICAgICAgICBlbnQuc2VsZWN0aW9uUmluZy5zdHJva2VFbGxpcHNlKDAsIDAsIHIgKiAxLjksIHIgKiAxLjE1KTtcbiAgICAgIH1cbiAgICAgIGVudC5jaGVja01hcmsuc2V0VmlzaWJsZShlbnQudmVyaWZpZWQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGNoZWNrUGhvdG9GaW5pc2goKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5jZWxlYnJhdGluZykgcmV0dXJuO1xuXG4gICAgY29uc3QgcGxhY2VkUmFjZXJzID0gdGhpcy5wdXp6bGUuY2x1ZXNcbiAgICAgIC5tYXAoKGMpID0+IHRoaXMucmFjZXJzLmdldChjLnJhY2VySWQpISlcbiAgICAgIC5maWx0ZXIoKGUpID0+IGUgJiYgZS5jdXJyZW50T3JkaW5hbCAhPT0gbnVsbCk7XG5cbiAgICBpZiAocGxhY2VkUmFjZXJzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgZGVyYnlBdWRpby5wbGF5KCdlcnJvcicpO1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KCdTbGlkZSBhdCBsZWFzdCBvbmUgcmFjZXIgb250byB0aGUgZmluaXNoLWxpbmUgdHJhY2sgZmlyc3QhJywgJ2luZm8nLCAyMDAwKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDYW1lcmEgc2h1dHRlciArIHdoaXRlIHBob3RvLWZpbmlzaCBmbGFzaCFcbiAgICBkZXJieUF1ZGlvLnBsYXkoJ2NhbWVyYScpO1xuICAgIHRoaXMuZmxhc2hSZWN0LnNldEFscGhhKDAuNzUpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmZsYXNoUmVjdCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDI4MCxcbiAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy5lcnJvckNsdWVJZHMuY2xlYXIoKTtcbiAgICBsZXQgd3JvbmdDb3VudCA9IDA7XG4gICAgbGV0IG5ld2x5VmVyaWZpZWQgPSAwO1xuXG4gICAgZm9yIChjb25zdCBjbHVlIG9mIHRoaXMucHV6emxlLmNsdWVzKSB7XG4gICAgICBjb25zdCBlbnQgPSB0aGlzLnJhY2Vycy5nZXQoY2x1ZS5yYWNlcklkKTtcbiAgICAgIGlmICghZW50IHx8IGVudC52ZXJpZmllZCB8fCBlbnQuY3VycmVudE9yZGluYWwgPT09IG51bGwpIGNvbnRpbnVlO1xuXG4gICAgICBpZiAoZW50LmN1cnJlbnRPcmRpbmFsID09PSBjbHVlLnRhcmdldE9yZGluYWwpIHtcbiAgICAgICAgZW50LnZlcmlmaWVkID0gdHJ1ZTtcbiAgICAgICAgbmV3bHlWZXJpZmllZCsrO1xuICAgICAgICBlbnQuY2hlY2tNYXJrLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIC8vIEhhcHB5IGhvcCBmb3IgdmVyaWZpZWQgY2FyXG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogZW50LmNvbnRhaW5lcixcbiAgICAgICAgICBzY2FsZVg6IDEuMTUsXG4gICAgICAgICAgc2NhbGVZOiAxLjE1LFxuICAgICAgICAgIGR1cmF0aW9uOiAxMzAsXG4gICAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB3cm9uZ0NvdW50Kys7XG4gICAgICAgIHRoaXMuZXJyb3JDbHVlSWRzLmFkZChlbnQuZGVmLmlkKTtcbiAgICAgICAgdGhpcy5ib3VuY2VXcm9uZ0NhcihlbnQpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmICh3cm9uZ0NvdW50ID4gMCkge1xuICAgICAgdGhpcy5taXN0YWtlcyArPSB3cm9uZ0NvdW50O1xuICAgICAgdGhpcy5zY29yZSA9IE1hdGgubWF4KDAsIHRoaXMuc2NvcmUgLSB3cm9uZ0NvdW50ICogMjUpO1xuICAgICAgdGhpcy5wZW5hbHR5U2xvd2Rvd25UaW1lciA9IDUuMDsgLy8gc2xvd3MgYm9udXMgdGltZSBmb3IgNXMgYXMgcGxheWZ1bCBwZW5hbHR5XG4gICAgICBkZXJieUF1ZGlvLnBsYXkoJ2Vycm9yJyk7XG4gICAgICB2aWJyYXRlUHVsc2UoMzUpO1xuXG4gICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoXG4gICAgICAgIHdyb25nQ291bnQgPT09IDFcbiAgICAgICAgICA/IGBPb3BzISAxIHJhY2VyIG1pc3NlZCB0aGVpciBjbHVlICgtMjUgcHRzKS4gVHJ5IGFnYWluIWBcbiAgICAgICAgICA6IGBPb3BzISAke3dyb25nQ291bnR9IHJhY2VycyBtaXNzZWQgdGhlaXIgY2x1ZXMgKC0ke3dyb25nQ291bnQgKiAyNX0gcHRzKS5gLFxuICAgICAgICAnZXJyb3InLFxuICAgICAgICAyNDAwLFxuICAgICAgKTtcblxuICAgICAgLy8gTXlzdGVyeSBIaW50IEJpcmQgYXJyaXZlcyBhZnRlciAzIG1pc3Rha2VzIVxuICAgICAgaWYgKHRoaXMubWlzdGFrZXMgPj0gMyAmJiAhdGhpcy5oaW50QWN0aXZlKSB7XG4gICAgICAgIHRoaXMuc3Bhd25IaW50QmlyZCgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAobmV3bHlWZXJpZmllZCA+IDApIHtcbiAgICAgIGRlcmJ5QXVkaW8ucGxheSgnaG9uaycsIDEuMTIpO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIEFMTCBjbHVlcyBhcmUgbm93IHZlcmlmaWVkIVxuICAgIGNvbnN0IGFsbFNvbHZlZCA9IHRoaXMucHV6emxlLmNsdWVzLmV2ZXJ5KChjKSA9PiB0aGlzLnJhY2Vycy5nZXQoYy5yYWNlcklkKT8udmVyaWZpZWQpO1xuICAgIHRoaXMucmVmcmVzaFZpc3VhbEhpZ2hsaWdodHMoKTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcblxuICAgIGlmIChhbGxTb2x2ZWQpIHtcbiAgICAgIHRoaXMudHJpZ2dlckdyYW5kQ2VsZWJyYXRpb24oKTtcbiAgICB9IGVsc2UgaWYgKHdyb25nQ291bnQgPT09IDAgJiYgcGxhY2VkUmFjZXJzLmxlbmd0aCA8IHRoaXMucHV6emxlLmNsdWVzLmxlbmd0aCkge1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KCdHcmVhdCBzdGFydCEgUGxhY2UgdGhlIHJlbWFpbmluZyByYWNlcnMgZnJvbSB0aGUgcGl0IScsICdzdWNjZXNzJywgMjAwMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBib3VuY2VXcm9uZ0NhcihlbnQ6IFJhY2VyRW50aXR5KTogdm9pZCB7XG4gICAgLy8gUmVkIGdsb3cgZmlsbCBmbGFzaCAoUGhhc2VyIDQgVGludE1vZGVzLkZJTEwpXG4gICAgZW50LmNhclNwcml0ZS5zZXRUaW50KDB4ZmYzYjMwKS5zZXRUaW50TW9kZShQaGFzZXIuVGludE1vZGVzLkZJTEwpO1xuXG4gICAgY29uc3Qgb3JpZ1ggPSBlbnQuY29udGFpbmVyLng7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGVudC5jb250YWluZXIsXG4gICAgICB4OiBvcmlnWCAtIDEwLFxuICAgICAgZHVyYXRpb246IDU1LFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIHJlcGVhdDogMyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgLy8gUmVzdG9yZSB2aWJyYW50IGNhciB0aW50IGNsZWFubHlcbiAgICAgICAgZW50LmNhclNwcml0ZS5jbGVhclRpbnQoKS5zZXRUaW50KGVudC5kZWYuY29sb3JOdW0pLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuTVVMVElQTFkpO1xuICAgICAgICBlbnQuY3VycmVudE9yZGluYWwgPSBudWxsO1xuICAgICAgICB0aGlzLnNuYXBSYWNlclRvQ3VycmVudExvY2F0aW9uKGVudCwgdHJ1ZSk7XG4gICAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgfSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25IaW50QmlyZCgpOiB2b2lkIHtcbiAgICAvLyBQaWNrIGZpcnN0IHVudmVyaWZpZWQgY2x1ZSByYWNlclxuICAgIGNvbnN0IHRhcmdldENsdWUgPSB0aGlzLnB1enpsZS5jbHVlcy5maW5kKChjKSA9PiAhdGhpcy5yYWNlcnMuZ2V0KGMucmFjZXJJZCk/LnZlcmlmaWVkKTtcbiAgICBpZiAoIXRhcmdldENsdWUpIHJldHVybjtcbiAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90c1t0YXJnZXRDbHVlLnRhcmdldE9yZGluYWwgLSAxXTtcbiAgICBjb25zdCByYWNlciA9IGdldFJhY2VyQnlJZCh0YXJnZXRDbHVlLnJhY2VySWQpO1xuICAgIGlmICghc2xvdCkgcmV0dXJuO1xuXG4gICAgdGhpcy5oaW50QWN0aXZlID0gdHJ1ZTtcbiAgICB0aGlzLmhpbnRSYWNlcklkID0gdGFyZ2V0Q2x1ZS5yYWNlcklkO1xuICAgIHRoaXMuaGludFRhcmdldE9yZGluYWwgPSB0YXJnZXRDbHVlLnRhcmdldE9yZGluYWw7XG4gICAgdGhpcy5zZWxlY3RlZFJhY2VySWQgPSB0YXJnZXRDbHVlLnJhY2VySWQ7XG5cbiAgICBkZXJieUF1ZGlvLnBsYXkoJ2JpcmQnKTtcbiAgICB0aGlzLmh1ZC5zaG93VG9hc3QoXG4gICAgICBgXHVEODNEXHVEQzI2IE15c3RlcnkgQmlyZCBIaW50OiBQdXQgJHtyYWNlci5uYW1lfSBpbiAke2Zvcm1hdE9yZGluYWwodGFyZ2V0Q2x1ZS50YXJnZXRPcmRpbmFsKX0hYCxcbiAgICAgICdoaW50JyxcbiAgICAgIDM0MDAsXG4gICAgKTtcblxuICAgIHRoaXMuZHJhd0hpbnRSaW5nKHNsb3QpO1xuICAgIHRoaXMuaGludEJpcmQuc2V0VmlzaWJsZSh0cnVlKS5zZXRTY2FsZSgwLjI0KS5zZXRQb3NpdGlvbigtODAsIHNsb3QueSAtIDYwKTtcbiAgICB0aGlzLmhpbnRCdWJibGVUZXh0LnNldFRleHQoYFRyeSAke2Zvcm1hdE9yZGluYWwodGFyZ2V0Q2x1ZS50YXJnZXRPcmRpbmFsKX0hYCk7XG4gICAgdGhpcy5oaW50QnViYmxlLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuaGludEJpcmQsXG4gICAgICB4OiBzbG90LngsXG4gICAgICB5OiBzbG90LnkgLSBzbG90LmggKiAwLjUyLFxuICAgICAgZHVyYXRpb246IDY1MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICBpZiAoIXRoaXMuaGludEFjdGl2ZSkgcmV0dXJuO1xuICAgICAgICB0aGlzLmhpbnRCdWJibGUuc2V0UG9zaXRpb24oc2xvdC54LCBzbG90LnkgLSBzbG90LmggKiAwLjUyIC0gMzgpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB9LFxuICAgIH0pO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SGludFJpbmcoc2xvdDogVHJhY2tTbG90KTogdm9pZCB7XG4gICAgdGhpcy5oaW50UmluZy5jbGVhcigpLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5oaW50UmluZy5saW5lU3R5bGUoNSwgMHgzOGJkZjgsIDEpO1xuICAgIHRoaXMuaGludFJpbmcuc3Ryb2tlUm91bmRlZFJlY3Qoc2xvdC54IC0gc2xvdC53IC8gMiAtIDMsIHNsb3QueSAtIHNsb3QuaCAvIDIgLSAzLCBzbG90LncgKyA2LCBzbG90LmggKyA2LCAxMik7XG4gIH1cblxuICBwcml2YXRlIGRpc21pc3NIaW50QmlyZCgpOiB2b2lkIHtcbiAgICB0aGlzLmhpbnRBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmhpbnRSYWNlcklkID0gbnVsbDtcbiAgICB0aGlzLmhpbnRUYXJnZXRPcmRpbmFsID0gbnVsbDtcbiAgICB0aGlzLmhpbnRSaW5nLnNldFZpc2libGUoZmFsc2UpLmNsZWFyKCk7XG4gICAgdGhpcy5oaW50QmlyZC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmhpbnRCdWJibGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJHcmFuZENlbGVicmF0aW9uKCk6IHZvaWQge1xuICAgIHRoaXMuY2VsZWJyYXRpbmcgPSB0cnVlO1xuICAgIHRoaXMubWFyc2hhbFdhdmluZyA9IHRydWU7XG4gICAgdGhpcy5kaXNtaXNzSGludEJpcmQoKTtcbiAgICBkZXJieUF1ZGlvLnBsYXkoJ3ZpY3RvcnknKTtcblxuICAgIC8vIFNhdmUgcHJvZ3Jlc3NcbiAgICBjb25zdCBwcmV2QmVzdCA9IHRoaXMuc2F2ZURhdGEuYmVzdFNjb3Jlc1t0aGlzLmxldmVsSW5kZXhdID8/IDA7XG4gICAgdGhpcy5zYXZlRGF0YS5iZXN0U2NvcmVzW3RoaXMubGV2ZWxJbmRleF0gPSBNYXRoLm1heChwcmV2QmVzdCwgTWF0aC5yb3VuZCh0aGlzLnNjb3JlKSk7XG4gICAgdGhpcy5zYXZlRGF0YS5oaWdoZXN0TGV2ZWxVbmxvY2tlZCA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuaGlnaGVzdExldmVsVW5sb2NrZWQsIHRoaXMubGV2ZWxJbmRleCArIDEpO1xuICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcblxuICAgIC8vIDEuIEFsbCByYWNlcnMgaG9uayB0aGVpciBob3JucyBhbmQgYm91bmNlIGluIGEgc3RhZ2dlcmVkIHBhcmFkZSFcbiAgICBsZXQgaWR4ID0gMDtcbiAgICB0aGlzLnJhY2Vycy5mb3JFYWNoKChlbnQpID0+IHtcbiAgICAgIGNvbnN0IGRlbGF5ID0gaWR4ICogNzU7XG4gICAgICBpZHgrKztcbiAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbChkZWxheSwgKCkgPT4ge1xuICAgICAgICBpZiAoIXRoaXMuY2VsZWJyYXRpbmcpIHJldHVybjtcbiAgICAgICAgaWYgKGlkeCAlIDIgPT09IDEpIHtcbiAgICAgICAgICBkZXJieUF1ZGlvLnBsYXkoJ2hvbmsnLCAwLjkgKyAoZW50LmRlZi5pZCAlIDUpICogMC4wOCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBlbnQuY29udGFpbmVyLFxuICAgICAgICAgIHk6IGVudC5jb250YWluZXIueSAtIDEyLFxuICAgICAgICAgIGR1cmF0aW9uOiAxNjAsXG4gICAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgICByZXBlYXQ6IDIsXG4gICAgICAgICAgZWFzZTogJ1NpbmUuZWFzZUluT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIDIuIFN0YW1wIGJpZyBHb2xkLCBTaWx2ZXIsIGFuZCBCcm9uemUgbWVkYWxzIG9udG8gMXN0LCAybmQsIGFuZCAzcmQgcGxhY2UgY2FycyFcbiAgICBbMSwgMiwgM10uZm9yRWFjaCgob3JkLCBtZWRhbEZyYW1lKSA9PiB7XG4gICAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90c1tvcmQgLSAxXTtcbiAgICAgIGlmICghc2xvdCkgcmV0dXJuO1xuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDI2MCArIG1lZGFsRnJhbWUgKiAyMDAsICgpID0+IHtcbiAgICAgICAgaWYgKCF0aGlzLmNlbGVicmF0aW5nKSByZXR1cm47XG4gICAgICAgIGNvbnN0IG1lZGFsID0gdGhpcy5hZGQuaW1hZ2Uoc2xvdC54ICsgc2xvdC53ICogMC4yNCwgc2xvdC55IC0gc2xvdC5oICogMC4xNCwgJ21lZGFscycsIG1lZGFsRnJhbWUpXG4gICAgICAgICAgLnNldERlcHRoKDI0KVxuICAgICAgICAgIC5zZXRTY2FsZSgwLjY1KTtcbiAgICAgICAgdGhpcy5jZWxlYnJhdGlvbk9iamVjdHMucHVzaChtZWRhbCk7XG4gICAgICAgIGNvbnN0IHRhcmdldFNjYWxlID0gTWF0aC5taW4oMC4yNCwgKHNsb3QuaCAqIDAuNjIpIC8gMjU2KTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBtZWRhbCxcbiAgICAgICAgICBzY2FsZTogdGFyZ2V0U2NhbGUsXG4gICAgICAgICAgZHVyYXRpb246IDI4MCxcbiAgICAgICAgICBlYXNlOiAnQm91bmNlLmVhc2VPdXQnLFxuICAgICAgICB9KTtcbiAgICAgICAgZGVyYnlBdWRpby5wbGF5KCdzbmFwJywgMS4yNSAtIG1lZGFsRnJhbWUgKiAwLjEpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICAvLyAzLiBDb25mZXR0aSBTdG9ybSArIEZpcmV3b3JrIEJ1cnN0cyFcbiAgICBjb25zdCBjb25mZXR0aUNvbG9ycyA9IFsweGZmNTk1ZSwgMHhmZmNhM2EsIDB4OGFjOTI2LCAweDE5ODJjNCwgMHg5YjVkZTUsIDB4ZmZmZmZmXTtcbiAgICBjb25zdCBjb25mZXR0aSA9IHRoaXMuYWRkLnBhcnRpY2xlcygwLCAtMTAsICdjb25mZXR0aV9kb3QnLCB7XG4gICAgICB4OiB7IG1pbjogMCwgbWF4OiB0aGlzLnNjYWxlLndpZHRoIH0sXG4gICAgICBsaWZlc3BhbjogMjYwMCxcbiAgICAgIHNwZWVkWTogeyBtaW46IDEzMCwgbWF4OiAyODAgfSxcbiAgICAgIHNwZWVkWDogeyBtaW46IC03MCwgbWF4OiA3MCB9LFxuICAgICAgcm90YXRlOiB7IG1pbjogMCwgbWF4OiAzNjAgfSxcbiAgICAgIHNjYWxlOiB7IHN0YXJ0OiAxLjAsIGVuZDogMC40NSB9LFxuICAgICAgdGludDogY29uZmV0dGlDb2xvcnMsXG4gICAgICBxdWFudGl0eTogMyxcbiAgICAgIGZyZXF1ZW5jeTogNDUsXG4gICAgfSkuc2V0RGVwdGgoMzApO1xuICAgIHRoaXMuY2VsZWJyYXRpb25PYmplY3RzLnB1c2goY29uZmV0dGkpO1xuXG4gICAgLy8gMyBGaXJld29yayBidXJzdHNcbiAgICBmb3IgKGxldCBmID0gMDsgZiA8IDM7IGYrKykge1xuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDIwMCArIGYgKiAzODAsICgpID0+IHtcbiAgICAgICAgaWYgKCF0aGlzLmNlbGVicmF0aW5nKSByZXR1cm47XG4gICAgICAgIGNvbnN0IGZ4ID0gdGhpcy5zY2FsZS53aWR0aCAqICgwLjIgKyBmICogMC4yNSk7XG4gICAgICAgIGNvbnN0IGZ5ID0gdGhpcy5zY2FsZS5oZWlnaHQgKiAoMC4yMiArIChmICUgMikgKiAwLjE1KTtcbiAgICAgICAgY29uc3QgYnVyc3QgPSB0aGlzLmFkZC5wYXJ0aWNsZXMoZngsIGZ5LCAnY29uZmV0dGlfZG90Jywge1xuICAgICAgICAgIHNwZWVkOiB7IG1pbjogNzAsIG1heDogMjEwIH0sXG4gICAgICAgICAgYW5nbGU6IHsgbWluOiAwLCBtYXg6IDM2MCB9LFxuICAgICAgICAgIHNjYWxlOiB7IHN0YXJ0OiAxLjEsIGVuZDogMCB9LFxuICAgICAgICAgIGxpZmVzcGFuOiA4NTAsXG4gICAgICAgICAgdGludDogY29uZmV0dGlDb2xvcnMsXG4gICAgICAgICAgZ3Jhdml0eVk6IDEyMCxcbiAgICAgICAgICBlbWl0dGluZzogZmFsc2UsXG4gICAgICAgIH0pLnNldERlcHRoKDMxKTtcbiAgICAgICAgYnVyc3QuZXhwbG9kZSgyOCk7XG4gICAgICAgIHRoaXMuY2VsZWJyYXRpb25PYmplY3RzLnB1c2goYnVyc3QpO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gNC4gTWFzc2l2ZSBDaGFtcGlvbnNoaXAgVHJvcGh5IHNsaWRlcyBpbnRvIHZpZXcgY2xlYW5seSBpbnNpZGUgdGhlIHRyYWNrIHpvbmUhXG4gICAgY29uc3QgY2xpcFcgPSB0aGlzLmh1ZC5nZXRDbGlwYm9hcmRXaWR0aCgpO1xuICAgIGNvbnN0IG9wZW5SaWdodCA9IE1hdGgubWF4KDM2MCwgdGhpcy5zY2FsZS53aWR0aCAtIGNsaXBXIC0gMTgpO1xuICAgIGNvbnN0IHRyb3BoeVNjYWxlID0gTWF0aC5taW4oMC44MiwgKHRoaXMuc2NhbGUuaGVpZ2h0ICogMC40MikgLyAyNTYpO1xuICAgIGNvbnN0IHRyb3BoeUhhbGZXID0gKDI1NiAqIHRyb3BoeVNjYWxlKSAvIDI7XG4gICAgdGhpcy50cm9waHlTcHJpdGVcbiAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAuc2V0U2NhbGUodHJvcGh5U2NhbGUpXG4gICAgICAuc2V0UG9zaXRpb24ob3BlblJpZ2h0ICsgMTQwLCB0aGlzLnNjYWxlLmhlaWdodCAqIDAuNSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMudHJvcGh5U3ByaXRlLFxuICAgICAgeDogb3BlblJpZ2h0IC0gdHJvcGh5SGFsZlcgLSAxMixcbiAgICAgIGR1cmF0aW9uOiA2MjAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIC8vIDUuIFNob3cgVmljdG9yeSBDYXJkXG4gICAgY29uc3Qgc3RhcnMgPSB0aGlzLm1pc3Rha2VzID09PSAwID8gMyA6IHRoaXMubWlzdGFrZXMgPD0gMiA/IDIgOiAxO1xuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg5MDAsICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5jZWxlYnJhdGluZykgcmV0dXJuO1xuICAgICAgdGhpcy5odWQuc2hvd1ZpY3Rvcnkoe1xuICAgICAgICBoZWF0TnVtYmVyOiB0aGlzLnB1enpsZS5oZWF0TnVtYmVyLFxuICAgICAgICB0aXRsZTogdGhpcy5wdXp6bGUudGl0bGUsXG4gICAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgICBtaXN0YWtlczogdGhpcy5taXN0YWtlcyxcbiAgICAgICAgc3RhcnMsXG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhdXRvU29sdmVGb3JUZXN0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykgdGhpcy5zdGFydEdhbWUoKTtcbiAgICBmb3IgKGNvbnN0IGNsdWUgb2YgdGhpcy5wdXp6bGUuY2x1ZXMpIHtcbiAgICAgIHRoaXMucGxhY2VSYWNlckluU2xvdChjbHVlLnJhY2VySWQsIGNsdWUudGFyZ2V0T3JkaW5hbCk7XG4gICAgfVxuICAgIHRoaXMuY2hlY2tQaG90b0ZpbmlzaCgpO1xuICB9XG5cbiAgcHVibGljIGdldEhhbmRsZVN0YXRlKCkge1xuICAgIGNvbnN0IHBsYWNlZENvdW50ID0gdGhpcy5wdXp6bGVcbiAgICAgID8gdGhpcy5wdXp6bGUuY2x1ZXMuZmlsdGVyKChjKSA9PiB0aGlzLnJhY2Vycy5nZXQoYy5yYWNlcklkKT8uY3VycmVudE9yZGluYWwgIT09IG51bGwpLmxlbmd0aFxuICAgICAgOiAwO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IE1hdGgucm91bmQodGhpcy5zY29yZSksXG4gICAgICBsaXZlczogTWF0aC5tYXgoMCwgMyAtICh0aGlzLm1pc3Rha2VzICUgMykpLFxuICAgICAgbGV2ZWw6IHRoaXMubGV2ZWxJbmRleCArIDEsXG4gICAgICBoZWF0VGl0bGU6IHRoaXMucHV6emxlID8gdGhpcy5wdXp6bGUudGl0bGUgOiAnJyxcbiAgICAgIHRvdGFsU2xvdHM6IHRoaXMucHV6emxlID8gdGhpcy5wdXp6bGUudG90YWxTbG90cyA6IDUsXG4gICAgICBtaXN0YWtlczogdGhpcy5taXN0YWtlcyxcbiAgICAgIHBsYWNlZENvdW50LFxuICAgICAgcmVxdWlyZWRDb3VudDogdGhpcy5wdXp6bGUgPyB0aGlzLnB1enpsZS5jbHVlcy5sZW5ndGggOiAwLFxuICAgICAgaGludEFjdGl2ZTogdGhpcy5oaW50QWN0aXZlLFxuICAgICAgbXV0ZWQ6IGRlcmJ5QXVkaW8uaXNNdXRlZCgpLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHNlbGVjdGVkUmFjZXJJZDogdGhpcy5zZWxlY3RlZFJhY2VySWQsXG4gICAgICAgIG1hcnNoYWxXYXZpbmc6IHRoaXMubWFyc2hhbFdhdmluZyxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYWR2YW5jZVRpbWUoc2Vjb25kcyk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNIdWQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnB1enpsZSkgcmV0dXJuO1xuICAgIGNvbnN0IHBsYWNlbWVudHMgPSBuZXcgTWFwPG51bWJlciwgbnVtYmVyIHwgbnVsbD4oKTtcbiAgICBjb25zdCB2ZXJpZmllZElkcyA9IG5ldyBTZXQ8bnVtYmVyPigpO1xuICAgIGxldCBwbGFjZWRDb3VudCA9IDA7XG5cbiAgICBmb3IgKGNvbnN0IGNsdWUgb2YgdGhpcy5wdXp6bGUuY2x1ZXMpIHtcbiAgICAgIGNvbnN0IGVudCA9IHRoaXMucmFjZXJzLmdldChjbHVlLnJhY2VySWQpO1xuICAgICAgY29uc3Qgb3JkID0gZW50Py5jdXJyZW50T3JkaW5hbCA/PyBudWxsO1xuICAgICAgcGxhY2VtZW50cy5zZXQoY2x1ZS5yYWNlcklkLCBvcmQpO1xuICAgICAgaWYgKG9yZCAhPT0gbnVsbCkgcGxhY2VkQ291bnQrKztcbiAgICAgIGlmIChlbnQ/LnZlcmlmaWVkKSB2ZXJpZmllZElkcy5hZGQoY2x1ZS5yYWNlcklkKTtcbiAgICB9XG5cbiAgICB0aGlzLmh1ZC51cGRhdGVTdGF0cyh7XG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGVsYXBzZWRTZWM6IHRoaXMuZWxhcHNlZFNlYyxcbiAgICAgIG1pc3Rha2VzOiB0aGlzLm1pc3Rha2VzLFxuICAgICAgaGludEFjdGl2ZTogdGhpcy5oaW50QWN0aXZlLFxuICAgICAgcGxhY2VkQ291bnQsXG4gICAgICByZXF1aXJlZENvdW50OiB0aGlzLnB1enpsZS5jbHVlcy5sZW5ndGgsXG4gICAgICBwZW5hbHR5U2xvd2Rvd246IHRoaXMucGVuYWx0eVNsb3dkb3duVGltZXIgPiAwLFxuICAgIH0pO1xuICAgIHRoaXMuaHVkLnVwZGF0ZUNsdWVTdGF0ZXMocGxhY2VtZW50cywgdmVyaWZpZWRJZHMsIHRoaXMuc2VsZWN0ZWRSYWNlcklkLCB0aGlzLmVycm9yQ2x1ZUlkcyk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VUaW1lKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmlkbGVDbG9jayArPSBkdDtcblxuICAgIC8vIEdlbnRsZSBsaXZlbHkgbWFyc2hhbCB0b3dlciBhbmltYXRpb24gKHdhdmVzIGZhc3RlciBkdXJpbmcgdmljdG9yeSEpXG4gICAgaWYgKHRoaXMubWFyc2hhbFRvd2VyKSB7XG4gICAgICBjb25zdCBmcmVxID0gdGhpcy5tYXJzaGFsV2F2aW5nID8gMTEgOiAyLjY7XG4gICAgICBjb25zdCBhbXAgPSB0aGlzLm1hcnNoYWxXYXZpbmcgPyAwLjA4IDogMC4wMjU7XG4gICAgICB0aGlzLm1hcnNoYWxUb3dlci5zZXRSb3RhdGlvbihNYXRoLnNpbih0aGlzLmlkbGVDbG9jayAqIGZyZXEpICogYW1wKTtcbiAgICB9XG5cbiAgICAvLyBHZW50bGUgYmlyZCB3aW5nIGhvdmVyIGJvYiB3aGVuIE15c3RlcnkgSGludCBpcyBhY3RpdmVcbiAgICBpZiAodGhpcy5oaW50QWN0aXZlICYmIHRoaXMuaGludEJpcmQudmlzaWJsZSAmJiB0aGlzLmhpbnRUYXJnZXRPcmRpbmFsICE9PSBudWxsKSB7XG4gICAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90c1t0aGlzLmhpbnRUYXJnZXRPcmRpbmFsIC0gMV07XG4gICAgICBpZiAoc2xvdCkge1xuICAgICAgICB0aGlzLmhpbnRCaXJkLnkgPSBzbG90LnkgLSBzbG90LmggKiAwLjUyICsgTWF0aC5zaW4odGhpcy5pZGxlQ2xvY2sgKiA3KSAqIDU7XG4gICAgICAgIHRoaXMuaGludEJ1YmJsZS55ID0gdGhpcy5oaW50QmlyZC55IC0gMzg7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gR2VudGxlIGVuZ2luZS1pZGxlIGNhciBtaWNyby13b2JibGUgb24gdHJhY2sgJiB0aXRsZSBzY3JlZW5cbiAgICB0aGlzLnJhY2Vycy5mb3JFYWNoKChlbnQpID0+IHtcbiAgICAgIGlmICh0aGlzLmRyYWdnaW5nUmFjZXJJZCA9PT0gZW50LmRlZi5pZCkgcmV0dXJuO1xuICAgICAgZW50LmNhclNwcml0ZS55ID0gTWF0aC5zaW4odGhpcy5pZGxlQ2xvY2sgKiA2ICsgZW50LmRlZi5pZCkgKiAxLjE7XG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5jZWxlYnJhdGluZykge1xuICAgICAgLy8gU2NvcmUvdGltZSBwZW5hbHR5IHNsb3dzIGJvbnVzIHRpbWUgdGlja2luZ1xuICAgICAgY29uc3QgdGltZVJhdGUgPSB0aGlzLnBlbmFsdHlTbG93ZG93blRpbWVyID4gMCA/IDAuNSA6IDEuMDtcbiAgICAgIGlmICh0aGlzLnBlbmFsdHlTbG93ZG93blRpbWVyID4gMCkge1xuICAgICAgICB0aGlzLnBlbmFsdHlTbG93ZG93blRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5wZW5hbHR5U2xvd2Rvd25UaW1lciAtIGR0KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuZWxhcHNlZFNlYyArPSBkdCAqIHRpbWVSYXRlO1xuICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuYWR2YW5jZVRpbWUoZHQpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBSYWNlckRlZiB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFJBQ0VSUzogUmFjZXJEZWZbXSA9IFtcbiAgeyBpZDogMSwgIG5hbWU6ICdSZWQgUm9ja2V0JywgICBzaG9ydE5hbWU6ICdSZWQnLCAgICBjb2xvckhleDogJyNlNjM5NDYnLCBjb2xvck51bTogMHhlNjM5NDYsIHN0cmlwZUhleDogJyNmZmZmZmYnLCBjaGFzc2lzOiAnY2FyX3JvY2tldCcgfSxcbiAgeyBpZDogMiwgIG5hbWU6ICdCbHVlIEJvbHQnLCAgICBzaG9ydE5hbWU6ICdCbHVlJywgICBjb2xvckhleDogJyMyYjdkZTknLCBjb2xvck51bTogMHgyYjdkZTksIHN0cmlwZUhleDogJyNmZmUwNjYnLCBjaGFzc2lzOiAnY2FyX2J1bGxldCcgfSxcbiAgeyBpZDogMywgIG5hbWU6ICdTdW5ueSBCZWUnLCAgICBzaG9ydE5hbWU6ICdTdW5ueScsICBjb2xvckhleDogJyNmNWI4MmUnLCBjb2xvck51bTogMHhmNWI4MmUsIHN0cmlwZUhleDogJyMyMzE4MTEnLCBjaGFzc2lzOiAnY2FyX3JvYWRzdGVyJyB9LFxuICB7IGlkOiA0LCAgbmFtZTogJ01pbnQgQ29tZXQnLCAgIHNob3J0TmFtZTogJ01pbnQnLCAgIGNvbG9ySGV4OiAnIzJlYzQ4NicsIGNvbG9yTnVtOiAweDJlYzQ4Niwgc3RyaXBlSGV4OiAnI2ZmZmZmZicsIGNoYXNzaXM6ICdjYXJfcm9ja2V0JyB9LFxuICB7IGlkOiA1LCAgbmFtZTogJ0JlcnJ5IFpvb20nLCAgIHNob3J0TmFtZTogJ0JlcnJ5JywgIGNvbG9ySGV4OiAnI2M0NDU5YycsIGNvbG9yTnVtOiAweGM0NDU5Yywgc3RyaXBlSGV4OiAnI2ZmZTg5ZScsIGNoYXNzaXM6ICdjYXJfYnVsbGV0JyB9LFxuICB7IGlkOiA2LCAgbmFtZTogJ1RhbmdlcmluZScsICAgIHNob3J0TmFtZTogJ1Rhbmd5JywgIGNvbG9ySGV4OiAnI2Y0NzQyMScsIGNvbG9yTnVtOiAweGY0NzQyMSwgc3RyaXBlSGV4OiAnI2ZmZmZmZicsIGNoYXNzaXM6ICdjYXJfcm9hZHN0ZXInIH0sXG4gIHsgaWQ6IDcsICBuYW1lOiAnU2t5IEZseWVyJywgICAgc2hvcnROYW1lOiAnU2t5JywgICAgY29sb3JIZXg6ICcjMzhiZGY4JywgY29sb3JOdW06IDB4MzhiZGY4LCBzdHJpcGVIZXg6ICcjMWUzYThhJywgY2hhc3NpczogJ2Nhcl9yb2NrZXQnIH0sXG4gIHsgaWQ6IDgsICBuYW1lOiAnR3JhcGUgUG9wJywgICAgc2hvcnROYW1lOiAnR3JhcGUnLCAgY29sb3JIZXg6ICcjN2M0ZGZmJywgY29sb3JOdW06IDB4N2M0ZGZmLCBzdHJpcGVIZXg6ICcjZmVmMDhhJywgY2hhc3NpczogJ2Nhcl9idWxsZXQnIH0sXG4gIHsgaWQ6IDksICBuYW1lOiAnTGltZSBTcGFyaycsICAgc2hvcnROYW1lOiAnTGltZScsICAgY29sb3JIZXg6ICcjN2NjNjIzJywgY29sb3JOdW06IDB4N2NjNjIzLCBzdHJpcGVIZXg6ICcjZmZmZmZmJywgY2hhc3NpczogJ2Nhcl9yb2Fkc3RlcicgfSxcbiAgeyBpZDogMTAsIG5hbWU6ICdDb3JhbCBEYXNoJywgICBzaG9ydE5hbWU6ICdDb3JhbCcsICBjb2xvckhleDogJyNmZjZiNmInLCBjb2xvck51bTogMHhmZjZiNmIsIHN0cmlwZUhleDogJyNmZmYzYjAnLCBjaGFzc2lzOiAnY2FyX3JvY2tldCcgfSxcbiAgeyBpZDogMTEsIG5hbWU6ICdUZWFsIEZsYXNoJywgICBzaG9ydE5hbWU6ICdUZWFsJywgICBjb2xvckhleDogJyMxNGI4YTYnLCBjb2xvck51bTogMHgxNGI4YTYsIHN0cmlwZUhleDogJyNmZmZmZmYnLCBjaGFzc2lzOiAnY2FyX2J1bGxldCcgfSxcbiAgeyBpZDogMTIsIG5hbWU6ICdHb2xkIFN0YXInLCAgICBzaG9ydE5hbWU6ICdHb2xkJywgICBjb2xvckhleDogJyNlYWIzMDgnLCBjb2xvck51bTogMHhlYWIzMDgsIHN0cmlwZUhleDogJyNiOTFjMWMnLCBjaGFzc2lzOiAnY2FyX3JvYWRzdGVyJyB9LFxuICB7IGlkOiAxMywgbmFtZTogJ1BsdW0gVHVyYm8nLCAgIHNob3J0TmFtZTogJ1BsdW0nLCAgIGNvbG9ySGV4OiAnIzkzMzNlYScsIGNvbG9yTnVtOiAweDkzMzNlYSwgc3RyaXBlSGV4OiAnI2ZmZmZmZicsIGNoYXNzaXM6ICdjYXJfcm9ja2V0JyB9LFxuICB7IGlkOiAxNCwgbmFtZTogJ1BlYWNoIEpldCcsICAgIHNob3J0TmFtZTogJ1BlYWNoJywgIGNvbG9ySGV4OiAnI2ZiOTIzYycsIGNvbG9yTnVtOiAweGZiOTIzYywgc3RyaXBlSGV4OiAnIzdjMmQxMicsIGNoYXNzaXM6ICdjYXJfYnVsbGV0JyB9LFxuICB7IGlkOiAxNSwgbmFtZTogJ0FxdWEgRGFydCcsICAgIHNob3J0TmFtZTogJ0FxdWEnLCAgIGNvbG9ySGV4OiAnIzA2YjZkNCcsIGNvbG9yTnVtOiAweDA2YjZkNCwgc3RyaXBlSGV4OiAnI2ZmZmZmZicsIGNoYXNzaXM6ICdjYXJfcm9hZHN0ZXInIH0sXG4gIHsgaWQ6IDE2LCBuYW1lOiAnUm9zZSBSYWNlcicsICAgc2hvcnROYW1lOiAnUm9zZScsICAgY29sb3JIZXg6ICcjZjQzZjVlJywgY29sb3JOdW06IDB4ZjQzZjVlLCBzdHJpcGVIZXg6ICcjZmVmMDhhJywgY2hhc3NpczogJ2Nhcl9yb2NrZXQnIH0sXG4gIHsgaWQ6IDE3LCBuYW1lOiAnSW5kaWdvIEtpZCcsICAgc2hvcnROYW1lOiAnSW5kaWdvJywgY29sb3JIZXg6ICcjNGY0NmU1JywgY29sb3JOdW06IDB4NGY0NmU1LCBzdHJpcGVIZXg6ICcjZmZmZmZmJywgY2hhc3NpczogJ2Nhcl9idWxsZXQnIH0sXG4gIHsgaWQ6IDE4LCBuYW1lOiAnSmFkZSBTdHJlYWsnLCAgc2hvcnROYW1lOiAnSmFkZScsICAgY29sb3JIZXg6ICcjMTBiOTgxJywgY29sb3JOdW06IDB4MTBiOTgxLCBzdHJpcGVIZXg6ICcjZmVmMDhhJywgY2hhc3NpczogJ2Nhcl9yb2Fkc3RlcicgfSxcbiAgeyBpZDogMTksIG5hbWU6ICdBbWJlciBBY2UnLCAgICBzaG9ydE5hbWU6ICdBbWJlcicsICBjb2xvckhleDogJyNkOTc3MDYnLCBjb2xvck51bTogMHhkOTc3MDYsIHN0cmlwZUhleDogJyNmZmZmZmYnLCBjaGFzc2lzOiAnY2FyX3JvY2tldCcgfSxcbiAgeyBpZDogMjAsIG5hbWU6ICdDaGVycnkgV2hpeicsICBzaG9ydE5hbWU6ICdDaGVycnknLCBjb2xvckhleDogJyNkYzI2MjYnLCBjb2xvck51bTogMHhkYzI2MjYsIHN0cmlwZUhleDogJyNmZGUwNDcnLCBjaGFzc2lzOiAnY2FyX2J1bGxldCcgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRSYWNlckJ5SWQoaWQ6IG51bWJlcik6IFJhY2VyRGVmIHtcbiAgcmV0dXJuIFJBQ0VSUy5maW5kKChyKSA9PiByLmlkID09PSBpZCkgPz8gUkFDRVJTWzBdO1xufVxuIiwgImltcG9ydCB0eXBlIHsgQW5jaG9yUGxhY2VtZW50LCBMZXZlbFB1enpsZSwgUHV6emxlQ2x1ZSB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IFJBQ0VSUyB9IGZyb20gJy4vcmFjZXJzJztcblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdE9yZGluYWwobjogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3QgbW9kMTAwID0gbiAlIDEwMDtcbiAgaWYgKG1vZDEwMCA+PSAxMSAmJiBtb2QxMDAgPD0gMTMpIHJldHVybiBgJHtufXRoYDtcbiAgc3dpdGNoIChuICUgMTApIHtcbiAgICBjYXNlIDE6IHJldHVybiBgJHtufXN0YDtcbiAgICBjYXNlIDI6IHJldHVybiBgJHtufW5kYDtcbiAgICBjYXNlIDM6IHJldHVybiBgJHtufXJkYDtcbiAgICBkZWZhdWx0OiByZXR1cm4gYCR7bn10aGA7XG4gIH1cbn1cblxuaW50ZXJmYWNlIENsdWVTcGVjIHtcbiAgdGFyZ2V0T3JkaW5hbDogbnVtYmVyO1xuICBjbHVlSHRtbDogc3RyaW5nO1xuICBjbHVlUGxhaW46IHN0cmluZztcbn1cblxuLyoqXG4gKiBHZW5lcmF0ZXMgYSBjbGVhciwgdW5hbWJpZ3VvdXMgS2luZGVyZ2FydGVuIC8gR3JhZGUgMSBwb3NpdGlvbmFsIGNsdWVcbiAqIHJlZmVyZW5jaW5nIGEgZ2l2ZW4gYW5jaG9yIG9yZGluYWwgKG9yIGRpcmVjdCBwbGFjZSkgdGhhdCByZXNvbHZlcyB0byBgdGFyZ2V0YC5cbiAqL1xuZnVuY3Rpb24gYnVpbGRSZWxhdGl2ZUNsdWUodGFyZ2V0OiBudW1iZXIsIHRvdGFsU2xvdHM6IG51bWJlciwgYW5jaG9yU2V0OiBTZXQ8bnVtYmVyPiwgc2VlZDogbnVtYmVyKTogQ2x1ZVNwZWMge1xuICBjb25zdCBjYW5kaWRhdGVzOiBDbHVlU3BlY1tdID0gW107XG5cbiAgLy8gMS4gRGlyZWN0IG9yZGluYWwgZm9yIDFzdCBvciBsYXN0IHBsYWNlIChncmVhdCBmb3IgZWFybHkgY29uZmlkZW5jZSlcbiAgaWYgKHRhcmdldCA9PT0gMSkge1xuICAgIGNhbmRpZGF0ZXMucHVzaCh7XG4gICAgICB0YXJnZXRPcmRpbmFsOiAxLFxuICAgICAgY2x1ZUh0bWw6IGBDcm9zc2VkIGluIDxzdHJvbmc+MXN0IHBsYWNlPC9zdHJvbmc+IWAsXG4gICAgICBjbHVlUGxhaW46IGBDcm9zc2VkIGluIDFzdCBwbGFjZSFgLFxuICAgIH0pO1xuICB9XG4gIGlmICh0YXJnZXQgPT09IHRvdGFsU2xvdHMpIHtcbiAgICBjYW5kaWRhdGVzLnB1c2goe1xuICAgICAgdGFyZ2V0T3JkaW5hbDogdGFyZ2V0LFxuICAgICAgY2x1ZUh0bWw6IGBGaW5pc2hlZCBpbiA8c3Ryb25nPiR7Zm9ybWF0T3JkaW5hbCh0YXJnZXQpfTwvc3Ryb25nPiAobGFzdCBwbGFjZSkhYCxcbiAgICAgIGNsdWVQbGFpbjogYEZpbmlzaGVkIGluICR7Zm9ybWF0T3JkaW5hbCh0YXJnZXQpfSAobGFzdCBwbGFjZSkhYCxcbiAgICB9KTtcbiAgfVxuXG4gIC8vIDIuIERpcmVjdGx5IGJlZm9yZSBhbiBhbmNob3IgKHRhcmdldCA9IGFuY2hvciAtIDEpXG4gIGlmIChhbmNob3JTZXQuaGFzKHRhcmdldCArIDEpKSB7XG4gICAgY29uc3QgcmVmID0gZm9ybWF0T3JkaW5hbCh0YXJnZXQgKyAxKTtcbiAgICBjYW5kaWRhdGVzLnB1c2goe1xuICAgICAgdGFyZ2V0T3JkaW5hbDogdGFyZ2V0LFxuICAgICAgY2x1ZUh0bWw6IGA8c3Ryb25nPkRpcmVjdGx5IGJlZm9yZTwvc3Ryb25nPiB0aGUgPHN0cm9uZz4ke3JlZn08L3N0cm9uZz4gY2FyLmAsXG4gICAgICBjbHVlUGxhaW46IGBEaXJlY3RseSBiZWZvcmUgdGhlICR7cmVmfSBjYXIuYCxcbiAgICB9KTtcbiAgfVxuXG4gIC8vIDMuIERpcmVjdGx5IGFmdGVyIC8gYmVoaW5kIGFuIGFuY2hvciAodGFyZ2V0ID0gYW5jaG9yICsgMSlcbiAgaWYgKGFuY2hvclNldC5oYXModGFyZ2V0IC0gMSkpIHtcbiAgICBjb25zdCByZWYgPSBmb3JtYXRPcmRpbmFsKHRhcmdldCAtIDEpO1xuICAgIGNhbmRpZGF0ZXMucHVzaCh7XG4gICAgICB0YXJnZXRPcmRpbmFsOiB0YXJnZXQsXG4gICAgICBjbHVlSHRtbDogYDxzdHJvbmc+RGlyZWN0bHkgYmVoaW5kPC9zdHJvbmc+IHRoZSA8c3Ryb25nPiR7cmVmfTwvc3Ryb25nPiBjYXIuYCxcbiAgICAgIGNsdWVQbGFpbjogYERpcmVjdGx5IGJlaGluZCB0aGUgJHtyZWZ9IGNhci5gLFxuICAgIH0pO1xuICB9XG5cbiAgLy8gNC4gUmlnaHQgYmV0d2VlbiB0d28gYW5jaG9ycyAodGFyZ2V0IC0gMSBhbmQgdGFyZ2V0ICsgMSlcbiAgaWYgKGFuY2hvclNldC5oYXModGFyZ2V0IC0gMSkgJiYgYW5jaG9yU2V0Lmhhcyh0YXJnZXQgKyAxKSkge1xuICAgIGNvbnN0IGJlZm9yZSA9IGZvcm1hdE9yZGluYWwodGFyZ2V0IC0gMSk7XG4gICAgY29uc3QgYWZ0ZXIgPSBmb3JtYXRPcmRpbmFsKHRhcmdldCArIDEpO1xuICAgIGNhbmRpZGF0ZXMucHVzaCh7XG4gICAgICB0YXJnZXRPcmRpbmFsOiB0YXJnZXQsXG4gICAgICBjbHVlSHRtbDogYFJpZ2h0IDxzdHJvbmc+YmV0d2VlbiAke2JlZm9yZX0gYW5kICR7YWZ0ZXJ9PC9zdHJvbmc+LmAsXG4gICAgICBjbHVlUGxhaW46IGBSaWdodCBiZXR3ZWVuICR7YmVmb3JlfSBhbmQgJHthZnRlcn0uYCxcbiAgICB9KTtcbiAgfVxuXG4gIC8vIDUuIEsgc3BvdHMgYmVoaW5kIGFuIGFuY2hvciAoMm5kIG9yIDNyZCBiZWhpbmQpXG4gIGZvciAoY29uc3Qgb2Zmc2V0IG9mIFsyLCAzXSkge1xuICAgIGlmIChhbmNob3JTZXQuaGFzKHRhcmdldCAtIG9mZnNldCkpIHtcbiAgICAgIGNvbnN0IHJlZiA9IGZvcm1hdE9yZGluYWwodGFyZ2V0IC0gb2Zmc2V0KTtcbiAgICAgIGNvbnN0IG9yZE9mZiA9IGZvcm1hdE9yZGluYWwob2Zmc2V0KTtcbiAgICAgIGNhbmRpZGF0ZXMucHVzaCh7XG4gICAgICAgIHRhcmdldE9yZGluYWw6IHRhcmdldCxcbiAgICAgICAgY2x1ZUh0bWw6IGA8c3Ryb25nPiR7b3JkT2ZmfSBiZWhpbmQ8L3N0cm9uZz4gdGhlIDxzdHJvbmc+JHtyZWZ9PC9zdHJvbmc+IGNhci5gLFxuICAgICAgICBjbHVlUGxhaW46IGAke29yZE9mZn0gYmVoaW5kIHRoZSAke3JlZn0gY2FyLmAsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICAvLyA2LiBLIHNwb3RzIGJlZm9yZSBhbiBhbmNob3IgKDIgc3BvdHMgYmVmb3JlKVxuICBpZiAoYW5jaG9yU2V0Lmhhcyh0YXJnZXQgKyAyKSkge1xuICAgIGNvbnN0IHJlZiA9IGZvcm1hdE9yZGluYWwodGFyZ2V0ICsgMik7XG4gICAgY2FuZGlkYXRlcy5wdXNoKHtcbiAgICAgIHRhcmdldE9yZGluYWw6IHRhcmdldCxcbiAgICAgIGNsdWVIdG1sOiBgPHN0cm9uZz4yIHNwb3RzIGJlZm9yZTwvc3Ryb25nPiB0aGUgPHN0cm9uZz4ke3JlZn08L3N0cm9uZz4gY2FyLmAsXG4gICAgICBjbHVlUGxhaW46IGAyIHNwb3RzIGJlZm9yZSB0aGUgJHtyZWZ9IGNhci5gLFxuICAgIH0pO1xuICB9XG5cbiAgaWYgKGNhbmRpZGF0ZXMubGVuZ3RoID09PSAwKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHRhcmdldE9yZGluYWw6IHRhcmdldCxcbiAgICAgIGNsdWVIdG1sOiBgRmluaXNoZWQgaW4gPHN0cm9uZz4ke2Zvcm1hdE9yZGluYWwodGFyZ2V0KX08L3N0cm9uZz4gcGxhY2UuYCxcbiAgICAgIGNsdWVQbGFpbjogYEZpbmlzaGVkIGluICR7Zm9ybWF0T3JkaW5hbCh0YXJnZXQpfSBwbGFjZS5gLFxuICAgIH07XG4gIH1cblxuICByZXR1cm4gY2FuZGlkYXRlc1tNYXRoLmFicyhzZWVkKSAlIGNhbmRpZGF0ZXMubGVuZ3RoXTtcbn1cblxuZnVuY3Rpb24gc2VlZGVkU2h1ZmZsZTxUPihhcnI6IFRbXSwgc2VlZDogbnVtYmVyKTogVFtdIHtcbiAgY29uc3Qgb3V0ID0gWy4uLmFycl07XG4gIGxldCBzID0gc2VlZCB8IDA7XG4gIGZvciAobGV0IGkgPSBvdXQubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgIHMgPSAocyAqIDE2NjQ1MjUgKyAxMDEzOTA0MjIzKSB8IDA7XG4gICAgY29uc3QgaiA9IE1hdGguYWJzKHMpICUgKGkgKyAxKTtcbiAgICBbb3V0W2ldLCBvdXRbal1dID0gW291dFtqXSwgb3V0W2ldXTtcbiAgfVxuICByZXR1cm4gb3V0O1xufVxuXG4vKipcbiAqIEN1cmF0ZWQgcHJvZ3Jlc3NpdmUgbGV2ZWxzICgxXHUyMDEzNCkgc2NhbGluZyBmcm9tIDFzdFx1MjAxMzV0aCB1cCB0byAxc3RcdTIwMTMyMHRoLFxuICogcGx1cyBlbmRsZXNzIHJhbmRvbWl6ZWQgMXN0XHUyMDEzMjB0aCBDaGFtcGlvbnNoaXAgUmVtaXggaGVhdHMgZm9yIGxldmVsSW5kZXggPj0gNC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGJ1aWxkTGV2ZWxQdXp6bGUobGV2ZWxJbmRleDogbnVtYmVyKTogTGV2ZWxQdXp6bGUge1xuICBpZiAobGV2ZWxJbmRleCA9PT0gMCkge1xuICAgIC8vIEhlYXQgMTogMXN0XHUyMDEzNXRoICgzIGFjdGl2ZSBjYXJzLCAyIGFuY2hvcnMgYXQgMm5kIGFuZCA0dGgpXG4gICAgcmV0dXJuIHtcbiAgICAgIGxldmVsSW5kZXg6IDAsXG4gICAgICBoZWF0TnVtYmVyOiAxLFxuICAgICAgdGl0bGU6ICdXYXJtLVVwIEhlYXQnLFxuICAgICAgcmFuZ2VMYWJlbDogJzFzdFx1MjAxMzV0aCcsXG4gICAgICB0b3RhbFNsb3RzOiA1LFxuICAgICAgYW5jaG9yczogW1xuICAgICAgICB7IHJhY2VySWQ6IDQsIG9yZGluYWw6IDIgfSxcbiAgICAgICAgeyByYWNlcklkOiA1LCBvcmRpbmFsOiA0IH0sXG4gICAgICBdLFxuICAgICAgY2x1ZXM6IFtcbiAgICAgICAge1xuICAgICAgICAgIHJhY2VySWQ6IDEsXG4gICAgICAgICAgdGFyZ2V0T3JkaW5hbDogMSxcbiAgICAgICAgICBjbHVlSHRtbDogYEZpbmlzaGVkIGluIDxzdHJvbmc+MXN0IHBsYWNlPC9zdHJvbmc+IChXaW5uZXIhKS5gLFxuICAgICAgICAgIGNsdWVQbGFpbjogYEZpbmlzaGVkIGluIDFzdCBwbGFjZSAoV2lubmVyISkuYCxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIHJhY2VySWQ6IDIsXG4gICAgICAgICAgdGFyZ2V0T3JkaW5hbDogMyxcbiAgICAgICAgICBjbHVlSHRtbDogYFJpZ2h0IDxzdHJvbmc+YmV0d2VlbiAybmQgYW5kIDR0aDwvc3Ryb25nPi5gLFxuICAgICAgICAgIGNsdWVQbGFpbjogYFJpZ2h0IGJldHdlZW4gMm5kIGFuZCA0dGguYCxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIHJhY2VySWQ6IDMsXG4gICAgICAgICAgdGFyZ2V0T3JkaW5hbDogNSxcbiAgICAgICAgICBjbHVlSHRtbDogYDxzdHJvbmc+RGlyZWN0bHkgYmVoaW5kPC9zdHJvbmc+IHRoZSA8c3Ryb25nPjR0aDwvc3Ryb25nPiBjYXIuYCxcbiAgICAgICAgICBjbHVlUGxhaW46IGBEaXJlY3RseSBiZWhpbmQgdGhlIDR0aCBjYXIuYCxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgfTtcbiAgfVxuXG4gIGlmIChsZXZlbEluZGV4ID09PSAxKSB7XG4gICAgLy8gSGVhdCAyOiAxc3RcdTIwMTMxMHRoICg0IGFjdGl2ZSBjYXJzOiAxc3QsIDR0aCwgOHRoLCA5dGg7IDYgYW5jaG9yczogMiwzLDUsNiw3LDEwKVxuICAgIHJldHVybiB7XG4gICAgICBsZXZlbEluZGV4OiAxLFxuICAgICAgaGVhdE51bWJlcjogMixcbiAgICAgIHRpdGxlOiAnR3JhbmRzdGFuZCBTcHJpbnQnLFxuICAgICAgcmFuZ2VMYWJlbDogJzFzdFx1MjAxMzEwdGgnLFxuICAgICAgdG90YWxTbG90czogMTAsXG4gICAgICBhbmNob3JzOiBbXG4gICAgICAgIHsgcmFjZXJJZDogNSwgb3JkaW5hbDogMiB9LFxuICAgICAgICB7IHJhY2VySWQ6IDYsIG9yZGluYWw6IDMgfSxcbiAgICAgICAgeyByYWNlcklkOiA3LCBvcmRpbmFsOiA1IH0sXG4gICAgICAgIHsgcmFjZXJJZDogOCwgb3JkaW5hbDogNiB9LFxuICAgICAgICB7IHJhY2VySWQ6IDksIG9yZGluYWw6IDcgfSxcbiAgICAgICAgeyByYWNlcklkOiAxMCwgb3JkaW5hbDogMTAgfSxcbiAgICAgIF0sXG4gICAgICBjbHVlczogW1xuICAgICAgICB7XG4gICAgICAgICAgcmFjZXJJZDogMSxcbiAgICAgICAgICB0YXJnZXRPcmRpbmFsOiAxLFxuICAgICAgICAgIGNsdWVIdG1sOiBgPHN0cm9uZz5EaXJlY3RseSBiZWZvcmU8L3N0cm9uZz4gdGhlIDxzdHJvbmc+Mm5kPC9zdHJvbmc+IGNhci5gLFxuICAgICAgICAgIGNsdWVQbGFpbjogYERpcmVjdGx5IGJlZm9yZSB0aGUgMm5kIGNhci5gLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgcmFjZXJJZDogMixcbiAgICAgICAgICB0YXJnZXRPcmRpbmFsOiA0LFxuICAgICAgICAgIGNsdWVIdG1sOiBgPHN0cm9uZz4ybmQgYmVoaW5kPC9zdHJvbmc+IHRoZSA8c3Ryb25nPjJuZDwvc3Ryb25nPiBjYXIuYCxcbiAgICAgICAgICBjbHVlUGxhaW46IGAybmQgYmVoaW5kIHRoZSAybmQgY2FyLmAsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICByYWNlcklkOiAzLFxuICAgICAgICAgIHRhcmdldE9yZGluYWw6IDgsXG4gICAgICAgICAgY2x1ZUh0bWw6IGA8c3Ryb25nPjNyZCBiZWhpbmQ8L3N0cm9uZz4gdGhlIDxzdHJvbmc+NXRoPC9zdHJvbmc+IGNhci5gLFxuICAgICAgICAgIGNsdWVQbGFpbjogYDNyZCBiZWhpbmQgdGhlIDV0aCBjYXIuYCxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIHJhY2VySWQ6IDQsXG4gICAgICAgICAgdGFyZ2V0T3JkaW5hbDogOSxcbiAgICAgICAgICBjbHVlSHRtbDogYDxzdHJvbmc+RGlyZWN0bHkgYmVmb3JlPC9zdHJvbmc+IHRoZSA8c3Ryb25nPjEwdGg8L3N0cm9uZz4gY2FyLmAsXG4gICAgICAgICAgY2x1ZVBsYWluOiBgRGlyZWN0bHkgYmVmb3JlIHRoZSAxMHRoIGNhci5gLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9O1xuICB9XG5cbiAgaWYgKGxldmVsSW5kZXggPT09IDIpIHtcbiAgICAvLyBIZWF0IDM6IDFzdFx1MjAxMzE1dGggKDUgYWN0aXZlIGNhcnM6IDJuZCwgNnRoLCAxMXRoLCAxM3RoLCAxNXRoOyAxMCBhbmNob3JzKVxuICAgIGNvbnN0IGFjdGl2ZU9yZGluYWxzID0gbmV3IFNldChbMiwgNiwgMTEsIDEzLCAxNV0pO1xuICAgIGNvbnN0IGFuY2hvcnM6IEFuY2hvclBsYWNlbWVudFtdID0gW107XG4gICAgbGV0IGFuY2hvclJhY2VyID0gNjtcbiAgICBmb3IgKGxldCBvcmQgPSAxOyBvcmQgPD0gMTU7IG9yZCsrKSB7XG4gICAgICBpZiAoIWFjdGl2ZU9yZGluYWxzLmhhcyhvcmQpKSB7XG4gICAgICAgIGFuY2hvcnMucHVzaCh7IHJhY2VySWQ6IGFuY2hvclJhY2VyKyssIG9yZGluYWw6IG9yZCB9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHtcbiAgICAgIGxldmVsSW5kZXg6IDIsXG4gICAgICBoZWF0TnVtYmVyOiAzLFxuICAgICAgdGl0bGU6ICdTb2FwYm94IENsYXNzaWMnLFxuICAgICAgcmFuZ2VMYWJlbDogJzFzdFx1MjAxMzE1dGgnLFxuICAgICAgdG90YWxTbG90czogMTUsXG4gICAgICBhbmNob3JzLFxuICAgICAgY2x1ZXM6IFtcbiAgICAgICAge1xuICAgICAgICAgIHJhY2VySWQ6IDEsXG4gICAgICAgICAgdGFyZ2V0T3JkaW5hbDogMixcbiAgICAgICAgICBjbHVlSHRtbDogYDxzdHJvbmc+RGlyZWN0bHkgYmVoaW5kPC9zdHJvbmc+IHRoZSA8c3Ryb25nPjFzdDwvc3Ryb25nPiBjYXIuYCxcbiAgICAgICAgICBjbHVlUGxhaW46IGBEaXJlY3RseSBiZWhpbmQgdGhlIDFzdCBjYXIuYCxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIHJhY2VySWQ6IDIsXG4gICAgICAgICAgdGFyZ2V0T3JkaW5hbDogNixcbiAgICAgICAgICBjbHVlSHRtbDogYDxzdHJvbmc+Mm5kIGJlaGluZDwvc3Ryb25nPiB0aGUgPHN0cm9uZz40dGg8L3N0cm9uZz4gY2FyLmAsXG4gICAgICAgICAgY2x1ZVBsYWluOiBgMm5kIGJlaGluZCB0aGUgNHRoIGNhci5gLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgcmFjZXJJZDogMyxcbiAgICAgICAgICB0YXJnZXRPcmRpbmFsOiAxMSxcbiAgICAgICAgICBjbHVlSHRtbDogYDxzdHJvbmc+RGlyZWN0bHkgYmVmb3JlPC9zdHJvbmc+IHRoZSA8c3Ryb25nPjEydGg8L3N0cm9uZz4gY2FyLmAsXG4gICAgICAgICAgY2x1ZVBsYWluOiBgRGlyZWN0bHkgYmVmb3JlIHRoZSAxMnRoIGNhci5gLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgcmFjZXJJZDogNCxcbiAgICAgICAgICB0YXJnZXRPcmRpbmFsOiAxMyxcbiAgICAgICAgICBjbHVlSHRtbDogYDxzdHJvbmc+M3JkIGJlaGluZDwvc3Ryb25nPiB0aGUgPHN0cm9uZz4xMHRoPC9zdHJvbmc+IGNhci5gLFxuICAgICAgICAgIGNsdWVQbGFpbjogYDNyZCBiZWhpbmQgdGhlIDEwdGggY2FyLmAsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICByYWNlcklkOiA1LFxuICAgICAgICAgIHRhcmdldE9yZGluYWw6IDE1LFxuICAgICAgICAgIGNsdWVIdG1sOiBgPHN0cm9uZz5EaXJlY3RseSBiZWhpbmQ8L3N0cm9uZz4gdGhlIDxzdHJvbmc+MTR0aDwvc3Ryb25nPiBjYXIuYCxcbiAgICAgICAgICBjbHVlUGxhaW46IGBEaXJlY3RseSBiZWhpbmQgdGhlIDE0dGggY2FyLmAsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH07XG4gIH1cblxuICBpZiAobGV2ZWxJbmRleCA9PT0gMykge1xuICAgIC8vIEhlYXQgNDogR3JhbmQgRGVyYnkgRmluYWxlIDFzdFx1MjAxMzIwdGggKDYgYWN0aXZlIGNhcnMsIDE0IGFuY2hvcnMgLT4gYWxsIDIwIHJhY2VycyEpXG4gICAgY29uc3QgYWN0aXZlT3JkaW5hbHMgPSBuZXcgU2V0KFsxLCA4LCAxMSwgMTUsIDE4LCAyMF0pO1xuICAgIGNvbnN0IGFuY2hvcnM6IEFuY2hvclBsYWNlbWVudFtdID0gW107XG4gICAgbGV0IGFuY2hvclJhY2VyID0gNztcbiAgICBmb3IgKGxldCBvcmQgPSAxOyBvcmQgPD0gMjA7IG9yZCsrKSB7XG4gICAgICBpZiAoIWFjdGl2ZU9yZGluYWxzLmhhcyhvcmQpKSB7XG4gICAgICAgIGFuY2hvcnMucHVzaCh7IHJhY2VySWQ6IGFuY2hvclJhY2VyKyssIG9yZGluYWw6IG9yZCB9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHtcbiAgICAgIGxldmVsSW5kZXg6IDMsXG4gICAgICBoZWF0TnVtYmVyOiA0LFxuICAgICAgdGl0bGU6ICdHcmFuZCBEZXJieSBGaW5hbGUnLFxuICAgICAgcmFuZ2VMYWJlbDogJzFzdFx1MjAxMzIwdGgnLFxuICAgICAgdG90YWxTbG90czogMjAsXG4gICAgICBhbmNob3JzLFxuICAgICAgY2x1ZXM6IFtcbiAgICAgICAge1xuICAgICAgICAgIHJhY2VySWQ6IDEsXG4gICAgICAgICAgdGFyZ2V0T3JkaW5hbDogMSxcbiAgICAgICAgICBjbHVlSHRtbDogYENyb3NzZWQgaW4gPHN0cm9uZz4xc3QgcGxhY2U8L3N0cm9uZz4gKENoYW1waW9uISkuYCxcbiAgICAgICAgICBjbHVlUGxhaW46IGBDcm9zc2VkIGluIDFzdCBwbGFjZSAoQ2hhbXBpb24hKS5gLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgcmFjZXJJZDogMixcbiAgICAgICAgICB0YXJnZXRPcmRpbmFsOiA4LFxuICAgICAgICAgIGNsdWVIdG1sOiBgPHN0cm9uZz4zcmQgYmVoaW5kPC9zdHJvbmc+IHRoZSA8c3Ryb25nPjV0aDwvc3Ryb25nPiBjYXIuYCxcbiAgICAgICAgICBjbHVlUGxhaW46IGAzcmQgYmVoaW5kIHRoZSA1dGggY2FyLmAsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICByYWNlcklkOiAzLFxuICAgICAgICAgIHRhcmdldE9yZGluYWw6IDExLFxuICAgICAgICAgIGNsdWVIdG1sOiBgPHN0cm9uZz5EaXJlY3RseSBiZWZvcmU8L3N0cm9uZz4gdGhlIDxzdHJvbmc+MTJ0aDwvc3Ryb25nPiBjYXIuYCxcbiAgICAgICAgICBjbHVlUGxhaW46IGBEaXJlY3RseSBiZWZvcmUgdGhlIDEydGggY2FyLmAsXG4gICAgICAgIH0sXG4gICAgICAgIHtcbiAgICAgICAgICByYWNlcklkOiA0LFxuICAgICAgICAgIHRhcmdldE9yZGluYWw6IDE1LFxuICAgICAgICAgIGNsdWVIdG1sOiBgPHN0cm9uZz4ybmQgYmVoaW5kPC9zdHJvbmc+IHRoZSA8c3Ryb25nPjEzdGg8L3N0cm9uZz4gY2FyLmAsXG4gICAgICAgICAgY2x1ZVBsYWluOiBgMm5kIGJlaGluZCB0aGUgMTN0aCBjYXIuYCxcbiAgICAgICAgfSxcbiAgICAgICAge1xuICAgICAgICAgIHJhY2VySWQ6IDUsXG4gICAgICAgICAgdGFyZ2V0T3JkaW5hbDogMTgsXG4gICAgICAgICAgY2x1ZUh0bWw6IGBSaWdodCA8c3Ryb25nPmJldHdlZW4gMTd0aCBhbmQgMTl0aDwvc3Ryb25nPi5gLFxuICAgICAgICAgIGNsdWVQbGFpbjogYFJpZ2h0IGJldHdlZW4gMTd0aCBhbmQgMTl0aC5gLFxuICAgICAgICB9LFxuICAgICAgICB7XG4gICAgICAgICAgcmFjZXJJZDogNixcbiAgICAgICAgICB0YXJnZXRPcmRpbmFsOiAyMCxcbiAgICAgICAgICBjbHVlSHRtbDogYDxzdHJvbmc+RGlyZWN0bHkgYmVoaW5kPC9zdHJvbmc+IHRoZSA8c3Ryb25nPjE5dGg8L3N0cm9uZz4gY2FyLmAsXG4gICAgICAgICAgY2x1ZVBsYWluOiBgRGlyZWN0bHkgYmVoaW5kIHRoZSAxOXRoIGNhci5gLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9O1xuICB9XG5cbiAgLy8gSGVhdCA1KzogUHJvY2VkdXJhbCAyMC1yYWNlciBDaGFtcGlvbnNoaXAgUmVtaXghXG4gIGNvbnN0IHNlZWQgPSAobGV2ZWxJbmRleCArIDEpICogNzkxOSArIERhdGUubm93KCkgJSAxMDAwMDtcbiAgY29uc3QgdG90YWxTbG90cyA9IDIwO1xuICBjb25zdCBhY3RpdmVDb3VudCA9IDY7XG4gIGNvbnN0IGFsbE9yZGluYWxzID0gQXJyYXkuZnJvbSh7IGxlbmd0aDogdG90YWxTbG90cyB9LCAoXywgaSkgPT4gaSArIDEpO1xuICBjb25zdCBzaHVmZmxlZE9yZGluYWxzID0gc2VlZGVkU2h1ZmZsZShhbGxPcmRpbmFscywgc2VlZCk7XG4gIGNvbnN0IGNob3NlblRhcmdldHMgPSBzaHVmZmxlZE9yZGluYWxzLnNsaWNlKDAsIGFjdGl2ZUNvdW50KS5zb3J0KChhLCBiKSA9PiBhIC0gYik7XG4gIGNvbnN0IHRhcmdldFNldCA9IG5ldyBTZXQoY2hvc2VuVGFyZ2V0cyk7XG4gIGNvbnN0IGFuY2hvclNldCA9IG5ldyBTZXQoYWxsT3JkaW5hbHMuZmlsdGVyKChvKSA9PiAhdGFyZ2V0U2V0LmhhcyhvKSkpO1xuXG4gIGNvbnN0IHNodWZmbGVkUmFjZXJzID0gc2VlZGVkU2h1ZmZsZShSQUNFUlMubWFwKChyKSA9PiByLmlkKSwgc2VlZCArIDM3KTtcbiAgY29uc3QgYWN0aXZlUmFjZXJJZHMgPSBzaHVmZmxlZFJhY2Vycy5zbGljZSgwLCBhY3RpdmVDb3VudCk7XG4gIGNvbnN0IGFuY2hvclJhY2VySWRzID0gc2h1ZmZsZWRSYWNlcnMuc2xpY2UoYWN0aXZlQ291bnQsIHRvdGFsU2xvdHMpO1xuXG4gIGNvbnN0IGFuY2hvcnM6IEFuY2hvclBsYWNlbWVudFtdID0gW107XG4gIGxldCBhaSA9IDA7XG4gIGZvciAobGV0IG9yZCA9IDE7IG9yZCA8PSB0b3RhbFNsb3RzOyBvcmQrKykge1xuICAgIGlmIChhbmNob3JTZXQuaGFzKG9yZCkpIHtcbiAgICAgIGFuY2hvcnMucHVzaCh7IHJhY2VySWQ6IGFuY2hvclJhY2VySWRzW2FpKytdLCBvcmRpbmFsOiBvcmQgfSk7XG4gICAgfVxuICB9XG5cbiAgY29uc3QgY2x1ZXM6IFB1enpsZUNsdWVbXSA9IGNob3NlblRhcmdldHMubWFwKCh0YXJnZXRPcmQsIGlkeCkgPT4ge1xuICAgIGNvbnN0IHNwZWMgPSBidWlsZFJlbGF0aXZlQ2x1ZSh0YXJnZXRPcmQsIHRvdGFsU2xvdHMsIGFuY2hvclNldCwgc2VlZCArIGlkeCAqIDEzKTtcbiAgICByZXR1cm4ge1xuICAgICAgcmFjZXJJZDogYWN0aXZlUmFjZXJJZHNbaWR4XSxcbiAgICAgIHRhcmdldE9yZGluYWw6IHNwZWMudGFyZ2V0T3JkaW5hbCxcbiAgICAgIGNsdWVIdG1sOiBzcGVjLmNsdWVIdG1sLFxuICAgICAgY2x1ZVBsYWluOiBzcGVjLmNsdWVQbGFpbixcbiAgICB9O1xuICB9KTtcblxuICByZXR1cm4ge1xuICAgIGxldmVsSW5kZXgsXG4gICAgaGVhdE51bWJlcjogbGV2ZWxJbmRleCArIDEsXG4gICAgdGl0bGU6IGBEZXJieSBSZW1peCAjJHtsZXZlbEluZGV4IC0gM31gLFxuICAgIHJhbmdlTGFiZWw6ICcxc3RcdTIwMTMyMHRoJyxcbiAgICB0b3RhbFNsb3RzLFxuICAgIGFuY2hvcnMsXG4gICAgY2x1ZXMsXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgSG93bCwgSG93bGVyIH0gZnJvbSAnaG93bGVyJztcblxuZXhwb3J0IHR5cGUgU2Z4TmFtZSA9XG4gIHwgJ3NuYXAnXG4gIHwgJ3BpY2t1cCdcbiAgfCAnaG9uaydcbiAgfCAnY2FtZXJhJ1xuICB8ICdlcnJvcidcbiAgfCAnYmlyZCdcbiAgfCAndmljdG9yeSdcbiAgfCAnY2xpY2snO1xuXG5jbGFzcyBEZXJieUF1ZGlvTWFuYWdlciB7XG4gIHByaXZhdGUgYmdtOiBIb3dsIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2Z4OiBQYXJ0aWFsPFJlY29yZDxTZnhOYW1lLCBIb3dsPj4gPSB7fTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG5cbiAgcHVibGljIGluaXQoaW5pdGlhbE11dGVkID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gaW5pdGlhbE11dGVkO1xuICAgIEhvd2xlci5tdXRlKHRoaXMubXV0ZWQpO1xuXG4gICAgaWYgKCF0aGlzLmJnbSkge1xuICAgICAgdGhpcy5iZ20gPSBuZXcgSG93bCh7XG4gICAgICAgIHNyYzogWydhc3NldHMvYXVkaW8vZGVyYnlfdGhlbWUubXAzJ10sXG4gICAgICAgIGxvb3A6IHRydWUsXG4gICAgICAgIHZvbHVtZTogMC4zNCxcbiAgICAgICAgcHJlbG9hZDogdHJ1ZSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGNvbnN0IHNmeE1hcDogUmVjb3JkPFNmeE5hbWUsIHsgc3JjOiBzdHJpbmc7IHZvbDogbnVtYmVyIH0+ID0ge1xuICAgICAgc25hcDogeyBzcmM6ICdhc3NldHMvYXVkaW8vc2Z4X3NuYXAud2F2Jywgdm9sOiAwLjU4IH0sXG4gICAgICBwaWNrdXA6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3NmeF9waWNrdXAud2F2Jywgdm9sOiAwLjQ1IH0sXG4gICAgICBob25rOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfaG9uay53YXYnLCB2b2w6IDAuNDggfSxcbiAgICAgIGNhbWVyYTogeyBzcmM6ICdhc3NldHMvYXVkaW8vc2Z4X2NhbWVyYS53YXYnLCB2b2w6IDAuNjUgfSxcbiAgICAgIGVycm9yOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfZXJyb3Iud2F2Jywgdm9sOiAwLjU1IH0sXG4gICAgICBiaXJkOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfYmlyZC53YXYnLCB2b2w6IDAuNjIgfSxcbiAgICAgIHZpY3Rvcnk6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3NmeF92aWN0b3J5LndhdicsIHZvbDogMC43MiB9LFxuICAgICAgY2xpY2s6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLCB2b2w6IDAuNDIgfSxcbiAgICB9O1xuXG4gICAgKE9iamVjdC5rZXlzKHNmeE1hcCkgYXMgU2Z4TmFtZVtdKS5mb3JFYWNoKChrZXkpID0+IHtcbiAgICAgIGlmICghdGhpcy5zZnhba2V5XSkge1xuICAgICAgICB0aGlzLnNmeFtrZXldID0gbmV3IEhvd2woe1xuICAgICAgICAgIHNyYzogW3NmeE1hcFtrZXldLnNyY10sXG4gICAgICAgICAgdm9sdW1lOiBzZnhNYXBba2V5XS52b2wsXG4gICAgICAgICAgcHJlbG9hZDogdHJ1ZSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRNdXNpYygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgaWYgKEhvd2xlci5jdHggJiYgSG93bGVyLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5iZ20ucGxheWluZygpICYmICF0aGlzLm11dGVkKSB7XG4gICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXkobmFtZTogU2Z4TmFtZSwgcmF0ZSA9IDEuMCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgY29uc3Qgc291bmQgPSB0aGlzLnNmeFtuYW1lXTtcbiAgICBpZiAoIXNvdW5kKSByZXR1cm47XG4gICAgY29uc3QgaWQgPSBzb3VuZC5wbGF5KCk7XG4gICAgaWYgKHJhdGUgIT09IDEuMCkge1xuICAgICAgc291bmQucmF0ZShyYXRlLCBpZCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIEhvd2xlci5tdXRlKG11dGVkKTtcbiAgICBpZiAoIW11dGVkICYmIHRoaXMudW5sb2NrZWQgJiYgdGhpcy5iZ20gJiYgIXRoaXMuYmdtLnBsYXlpbmcoKSkge1xuICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IGRlcmJ5QXVkaW8gPSBuZXcgRGVyYnlBdWRpb01hbmFnZXIoKTtcbiIsICJpbXBvcnQgdHlwZSB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ3NvYXBib3hfZGVyYnlfZGFzaF92MSc7XG5jb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCBTYXZlRGF0YT4oKTtcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIGhpZ2hlc3RMZXZlbFVubG9ja2VkOiAwLFxuICBiZXN0U2NvcmVzOiB7fSxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuZnVuY3Rpb24gbm9ybWFsaXplU2F2ZShyYXc6IHVua25vd24pOiBTYXZlRGF0YSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFLCBiZXN0U2NvcmVzOiB7fSB9O1xuICB9XG4gIGNvbnN0IHBhcnNlZCA9IHJhdyBhcyBQYXJ0aWFsPFNhdmVEYXRhPjtcbiAgcmV0dXJuIHtcbiAgICBoaWdoZXN0TGV2ZWxVbmxvY2tlZDogdHlwZW9mIHBhcnNlZC5oaWdoZXN0TGV2ZWxVbmxvY2tlZCA9PT0gJ251bWJlcicgPyBwYXJzZWQuaGlnaGVzdExldmVsVW5sb2NrZWQgOiAwLFxuICAgIGJlc3RTY29yZXM6IHBhcnNlZC5iZXN0U2NvcmVzICYmIHR5cGVvZiBwYXJzZWQuYmVzdFNjb3JlcyA9PT0gJ29iamVjdCcgPyB7IC4uLnBhcnNlZC5iZXN0U2NvcmVzIH0gOiB7fSxcbiAgICBtdXRlZDogQm9vbGVhbihwYXJzZWQubXV0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNhdmVEYXRhKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2UuZ2V0PFNhdmVEYXRhIHwgbnVsbD4oU1RPUkFHRV9LRVksIG51bGwpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgICAgcmV0dXJuIG5vcm1hbGl6ZVNhdmUocmVzdWx0ID8/IG1lbW9yeUZhbGxiYWNrLmdldChTVE9SQUdFX0tFWSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG5vcm1hbGl6ZVNhdmUobWVtb3J5RmFsbGJhY2suZ2V0KFNUT1JBR0VfS0VZKSk7XG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKFNUT1JBR0VfS0VZKTtcbiAgICBpZiAoIXJhdykgcmV0dXJuIG5vcm1hbGl6ZVNhdmUobWVtb3J5RmFsbGJhY2suZ2V0KFNUT1JBR0VfS0VZKSk7XG4gICAgcmV0dXJuIG5vcm1hbGl6ZVNhdmUoSlNPTi5wYXJzZShyYXcpKTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIG5vcm1hbGl6ZVNhdmUobWVtb3J5RmFsbGJhY2suZ2V0KFNUT1JBR0VfS0VZKSk7XG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RTYXZlRGF0YShkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzbmFwc2hvdDogU2F2ZURhdGEgPSB7XG4gICAgaGlnaGVzdExldmVsVW5sb2NrZWQ6IGRhdGEuaGlnaGVzdExldmVsVW5sb2NrZWQsXG4gICAgYmVzdFNjb3JlczogeyAuLi5kYXRhLmJlc3RTY29yZXMgfSxcbiAgICBtdXRlZDogZGF0YS5tdXRlZCxcbiAgfTtcbiAgbWVtb3J5RmFsbGJhY2suc2V0KFNUT1JBR0VfS0VZLCBzbmFwc2hvdCk7XG5cbiAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2Uuc2V0KFNUT1JBR0VfS0VZLCBzbmFwc2hvdCk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBrZWVwIGluIG1lbW9yeSBmYWxsYmFja1xuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTVE9SQUdFX0tFWSwgSlNPTi5zdHJpbmdpZnkoc25hcHNob3QpKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gc2FuZGJveGVkIGlmcmFtZSB3aXRob3V0IGxvY2FsU3RvcmFnZVxuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB2aWJyYXRlUHVsc2UobXMgPSAxNCk6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiB0eXBlb2YgbmF2aWdhdG9yLnZpYnJhdGUgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlKG1zKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIGlnbm9yZSB1bnN1cHBvcnRlZCBlbnZpcm9ubWVudHNcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNDb2Fyc2VQb2ludGVyKCk6IGJvb2xlYW4ge1xuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubWF0Y2hNZWRpYSgnKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IExldmVsUHV6emxlIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBnZXRSYWNlckJ5SWQgfSBmcm9tICcuL2RhdGEvcmFjZXJzJztcbmltcG9ydCB7IGZvcm1hdE9yZGluYWwgfSBmcm9tICcuL2RhdGEvcHV6emxlcyc7XG5pbXBvcnQgeyBpc0NvYXJzZVBvaW50ZXIgfSBmcm9tICcuL3BsYXRmb3JtJztcblxuZXhwb3J0IGludGVyZmFjZSBIdWRDYWxsYmFja3Mge1xuICBvblN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgb25QaG90b0ZpbmlzaDogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RDbHVlUmFjZXI6IChyYWNlcklkOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdm9pZDtcbiAgb25DeWNsZUhlYXQ6ICgpID0+IHZvaWQ7XG4gIG9uUmVwbGF5TGV2ZWw6ICgpID0+IHZvaWQ7XG4gIG9uTmV4dExldmVsOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgRGVyYnlIdWQge1xuICBwcml2YXRlIHRpdGxlU2NyZWVuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLXNjcmVlbicpITtcbiAgcHJpdmF0ZSBodWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgcHJpdmF0ZSBjbHVlQ2xpcGJvYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsdWUtY2xpcGJvYXJkJykhO1xuICBwcml2YXRlIGNsdWVMaXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsdWUtbGlzdCcpITtcbiAgcHJpdmF0ZSBsZXZlbEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sZXZlbC1iYWRnZScpITtcbiAgcHJpdmF0ZSBzY29yZUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZS1iYWRnZScpITtcbiAgcHJpdmF0ZSB0aW1lckJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10aW1lci1iYWRnZScpITtcbiAgcHJpdmF0ZSBoaW50QmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWhpbnQtYmFkZ2UnKSE7XG4gIHByaXZhdGUgcGxhY2VkQ291bnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtcGxhY2VkLWNvdW50JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydC1nYW1lJykhO1xuICBwcml2YXRlIGJ0blBob3RvRmluaXNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1waG90by1maW5pc2gnKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpITtcbiAgcHJpdmF0ZSBidG5OZXh0SGVhdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1oZWF0JykhO1xuICBwcml2YXRlIGNvbnRyb2xUaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29udHJvbC10aXAnKSE7XG4gIHByaXZhdGUgdG9hc3RFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay10b2FzdCcpITtcbiAgcHJpdmF0ZSB2aWN0b3J5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1tb2RhbCcpITtcbiAgcHJpdmF0ZSB2aWN0b3J5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS10aXRsZScpITtcbiAgcHJpdmF0ZSB2aWN0b3J5U3RhcnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1zdGFycycpITtcbiAgcHJpdmF0ZSB2aWN0b3J5TXNnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktbXNnJykhO1xuICBwcml2YXRlIHZpY3RvcnlTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LXNjb3JlJykhO1xuICBwcml2YXRlIHZpY3RvcnlNaXN0YWtlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LW1pc3Rha2VzJykhO1xuICBwcml2YXRlIGJ0blJlcGxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5LWxldmVsJykhO1xuICBwcml2YXRlIGJ0bk5leHRMZXZlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1sZXZlbCcpITtcblxuICBwcml2YXRlIHRvYXN0VGltZXI6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGNsdWVDYXJkTWFwID0gbmV3IE1hcDxudW1iZXIsIEhUTUxCdXR0b25FbGVtZW50PigpO1xuICBwcml2YXRlIGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzO1xuXG4gIGNvbnN0cnVjdG9yKGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG5cbiAgICBpZiAoaXNDb2Fyc2VQb2ludGVyKCkpIHtcbiAgICAgIHRoaXMuY29udHJvbFRpcC50ZXh0Q29udGVudCA9ICdEcmFnIGEgY2FyIG9yIHRhcCBhIGNhciwgdGhlbiB0YXAgaXRzIG51bWJlcmVkIHNwb3QhJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jb250cm9sVGlwLnRleHRDb250ZW50ID0gJ0RyYWcgY2FycyBvciBjbGljayBhIGNhciwgdGhlbiBjbGljayBpdHMgbnVtYmVyZWQgc3BvdCEnO1xuICAgIH1cblxuICAgIHRoaXMuYnRuU3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgZS5zdG9wUHJvcGFnYXRpb24oKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhcnRHYW1lKCk7XG4gICAgfSk7XG4gICAgLy8gQWxsb3cgdGFwcGluZyBhbnl3aGVyZSBvbiB0aXRsZSBzY3JlZW4gdG8gc3RhcnQgZm9yIG1vYmlsZSBlcmdvbm9taWNzXG4gICAgdGhpcy50aXRsZVNjcmVlbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uU3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blBob3RvRmluaXNoLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25QaG90b0ZpbmlzaCgpKTtcbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZU11dGUoKSk7XG4gICAgdGhpcy5idG5OZXh0SGVhdC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uQ3ljbGVIZWF0KCkpO1xuICAgIHRoaXMubGV2ZWxCYWRnZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uQ3ljbGVIZWF0KCkpO1xuICAgIHRoaXMuYnRuUmVwbGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25SZXBsYXlMZXZlbCgpKTtcbiAgICB0aGlzLmJ0bk5leHRMZXZlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uTmV4dExldmVsKCkpO1xuICB9XG5cbiAgcHVibGljIHNob3dUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlU2NyZWVuLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMuaHVkVG9wLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuY2x1ZUNsaXBib2FyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnZpY3RvcnlNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93R2FtZXBsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZVNjcmVlbi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmNsdWVDbGlwYm9hcmQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy52aWN0b3J5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgZ2V0Q2xpcGJvYXJkV2lkdGgoKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy5jbHVlQ2xpcGJvYXJkLmNsYXNzTGlzdC5jb250YWlucygnaGlkZGVuJykpIHJldHVybiAwO1xuICAgIGNvbnN0IHJlY3QgPSB0aGlzLmNsdWVDbGlwYm9hcmQuZ2V0Qm91bmRpbmdDbGllbnRSZWN0KCk7XG4gICAgcmV0dXJuIHJlY3Qud2lkdGggPiAwID8gcmVjdC53aWR0aCArIDE4IDogMjYwO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICB9XG5cbiAgcHVibGljIHJlbmRlckxldmVsKHB1enpsZTogTGV2ZWxQdXp6bGUpOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsQmFkZ2UudGV4dENvbnRlbnQgPSBgSEVBVCAke3B1enpsZS5oZWF0TnVtYmVyfSBcdTAwQjcgJHtwdXp6bGUucmFuZ2VMYWJlbH1gO1xuICAgIHRoaXMuY2x1ZUxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgdGhpcy5jbHVlQ2FyZE1hcC5jbGVhcigpO1xuXG4gICAgZm9yIChjb25zdCBjbHVlIG9mIHB1enpsZS5jbHVlcykge1xuICAgICAgY29uc3QgcmFjZXIgPSBnZXRSYWNlckJ5SWQoY2x1ZS5yYWNlcklkKTtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGNhcmQudHlwZSA9ICdidXR0b24nO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAnY2x1ZS1jYXJkIGludGVyYWN0aXZlJztcbiAgICAgIGNhcmQuZGF0YXNldC5yYWNlcklkID0gU3RyaW5nKGNsdWUucmFjZXJJZCk7XG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPHNwYW4gY2xhc3M9XCJjbHVlLXN3YXRjaFwiIHN0eWxlPVwiYmFja2dyb3VuZDoke3JhY2VyLmNvbG9ySGV4fTtcIj4ke3JhY2VyLmlkfTwvc3Bhbj5cbiAgICAgICAgPHNwYW4gY2xhc3M9XCJjbHVlLXRleHQtd3JhcFwiPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2x1ZS1yYWNlci1uYW1lXCI+XG4gICAgICAgICAgICA8c3Bhbj4ke3JhY2VyLm5hbWV9PC9zcGFuPlxuICAgICAgICAgICAgPHNwYW4gY2xhc3M9XCJjbHVlLXN0YXR1cy10YWdcIiBkYXRhLXJvbGU9XCJ0YWdcIj5QaXQ8L3NwYW4+XG4gICAgICAgICAgPC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwiY2x1ZS1ib2R5XCI+JHtjbHVlLmNsdWVIdG1sfTwvc3Bhbj5cbiAgICAgICAgPC9zcGFuPlxuICAgICAgYDtcbiAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblNlbGVjdENsdWVSYWNlcihjbHVlLnJhY2VySWQpKTtcbiAgICAgIHRoaXMuY2x1ZUxpc3QuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgICB0aGlzLmNsdWVDYXJkTWFwLnNldChjbHVlLnJhY2VySWQsIGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVTdGF0cyhwYXJhbXM6IHtcbiAgICBzY29yZTogbnVtYmVyO1xuICAgIGVsYXBzZWRTZWM6IG51bWJlcjtcbiAgICBtaXN0YWtlczogbnVtYmVyO1xuICAgIGhpbnRBY3RpdmU6IGJvb2xlYW47XG4gICAgcGxhY2VkQ291bnQ6IG51bWJlcjtcbiAgICByZXF1aXJlZENvdW50OiBudW1iZXI7XG4gICAgcGVuYWx0eVNsb3dkb3duOiBib29sZWFuO1xuICB9KTogdm9pZCB7XG4gICAgdGhpcy5zY29yZUJhZGdlLnRleHRDb250ZW50ID0gYFx1MjYwNSAke01hdGgubWF4KDAsIE1hdGgucm91bmQocGFyYW1zLnNjb3JlKSl9YDtcbiAgICBjb25zdCB0b3RhbFNlYyA9IE1hdGguZmxvb3IocGFyYW1zLmVsYXBzZWRTZWMpO1xuICAgIGNvbnN0IG1pbnMgPSBNYXRoLmZsb29yKHRvdGFsU2VjIC8gNjApO1xuICAgIGNvbnN0IHNlY3MgPSBTdHJpbmcodG90YWxTZWMgJSA2MCkucGFkU3RhcnQoMiwgJzAnKTtcbiAgICB0aGlzLnRpbWVyQmFkZ2UudGV4dENvbnRlbnQgPSBwYXJhbXMucGVuYWx0eVNsb3dkb3duID8gYFx1RDgzRFx1REMyMiAke21pbnN9OiR7c2Vjc31gIDogYFx1MjNGMSAke21pbnN9OiR7c2Vjc31gO1xuICAgIGNvbnN0IHByb2dyZXNzVG9IaW50ID0gcGFyYW1zLm1pc3Rha2VzICUgMztcbiAgICB0aGlzLmhpbnRCYWRnZS50ZXh0Q29udGVudCA9IHBhcmFtcy5oaW50QWN0aXZlID8gJ1x1RDgzRFx1REMyNiBISU5UIScgOiBgXHVEODNEXHVEQzI2ICR7cHJvZ3Jlc3NUb0hpbnR9LzNgO1xuICAgIHRoaXMucGxhY2VkQ291bnRFbC50ZXh0Q29udGVudCA9IGAke3BhcmFtcy5wbGFjZWRDb3VudH0gLyAke3BhcmFtcy5yZXF1aXJlZENvdW50fWA7XG5cbiAgICBpZiAocGFyYW1zLnBsYWNlZENvdW50ID49IHBhcmFtcy5yZXF1aXJlZENvdW50ICYmIHBhcmFtcy5yZXF1aXJlZENvdW50ID4gMCkge1xuICAgICAgdGhpcy5idG5QaG90b0ZpbmlzaC5jbGFzc0xpc3QuYWRkKCdyZWFkeS1wdWxzZScpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJ0blBob3RvRmluaXNoLmNsYXNzTGlzdC5yZW1vdmUoJ3JlYWR5LXB1bHNlJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZUNsdWVTdGF0ZXMoXG4gICAgcGxhY2VtZW50czogTWFwPG51bWJlciwgbnVtYmVyIHwgbnVsbD4sXG4gICAgdmVyaWZpZWRJZHM6IFNldDxudW1iZXI+LFxuICAgIHNlbGVjdGVkUmFjZXJJZDogbnVtYmVyIHwgbnVsbCxcbiAgICBlcnJvcklkczogU2V0PG51bWJlcj4sXG4gICk6IHZvaWQge1xuICAgIHRoaXMuY2x1ZUNhcmRNYXAuZm9yRWFjaCgoY2FyZCwgcmFjZXJJZCkgPT4ge1xuICAgICAgY29uc3Qgb3JkID0gcGxhY2VtZW50cy5nZXQocmFjZXJJZCkgPz8gbnVsbDtcbiAgICAgIGNvbnN0IGlzVmVyaWZpZWQgPSB2ZXJpZmllZElkcy5oYXMocmFjZXJJZCk7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gc2VsZWN0ZWRSYWNlcklkID09PSByYWNlcklkO1xuICAgICAgY29uc3QgaXNFcnJvciA9IGVycm9ySWRzLmhhcyhyYWNlcklkKTtcblxuICAgICAgY2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdzZWxlY3RlZCcsIGlzU2VsZWN0ZWQpO1xuICAgICAgY2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdwbGFjZWQnLCBvcmQgIT09IG51bGwgJiYgIWlzVmVyaWZpZWQpO1xuICAgICAgY2FyZC5jbGFzc0xpc3QudG9nZ2xlKCd2ZXJpZmllZCcsIGlzVmVyaWZpZWQpO1xuICAgICAgY2FyZC5jbGFzc0xpc3QudG9nZ2xlKCdlcnJvcicsIGlzRXJyb3IpO1xuXG4gICAgICBjb25zdCB0YWcgPSBjYXJkLnF1ZXJ5U2VsZWN0b3IoJ1tkYXRhLXJvbGU9XCJ0YWdcIl0nKSBhcyBIVE1MRWxlbWVudCB8IG51bGw7XG4gICAgICBpZiAodGFnKSB7XG4gICAgICAgIGlmIChpc1ZlcmlmaWVkICYmIG9yZCAhPT0gbnVsbCkge1xuICAgICAgICAgIHRhZy50ZXh0Q29udGVudCA9IGBcdTI3MTMgJHtmb3JtYXRPcmRpbmFsKG9yZCl9YDtcbiAgICAgICAgICB0YWcuY2xhc3NMaXN0LmFkZCgnZG9uZScpO1xuICAgICAgICB9IGVsc2UgaWYgKG9yZCAhPT0gbnVsbCkge1xuICAgICAgICAgIHRhZy50ZXh0Q29udGVudCA9IGZvcm1hdE9yZGluYWwob3JkKTtcbiAgICAgICAgICB0YWcuY2xhc3NMaXN0LnJlbW92ZSgnZG9uZScpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRhZy50ZXh0Q29udGVudCA9ICdQaXQnO1xuICAgICAgICAgIHRhZy5jbGFzc0xpc3QucmVtb3ZlKCdkb25lJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nLCBraW5kOiAnaW5mbycgfCAnZXJyb3InIHwgJ2hpbnQnIHwgJ3N1Y2Nlc3MnID0gJ2luZm8nLCBkdXJhdGlvbk1zID0gMjIwMCk6IHZvaWQge1xuICAgIHRoaXMudG9hc3RFbC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy50b2FzdEVsLmNsYXNzTmFtZSA9ICdzaG93JztcbiAgICBpZiAoa2luZCA9PT0gJ2Vycm9yJykgdGhpcy50b2FzdEVsLmNsYXNzTGlzdC5hZGQoJ3RvYXN0LWVycm9yJyk7XG4gICAgZWxzZSBpZiAoa2luZCA9PT0gJ2hpbnQnKSB0aGlzLnRvYXN0RWwuY2xhc3NMaXN0LmFkZCgndG9hc3QtaGludCcpO1xuICAgIGVsc2UgaWYgKGtpbmQgPT09ICdzdWNjZXNzJykgdGhpcy50b2FzdEVsLmNsYXNzTGlzdC5hZGQoJ3RvYXN0LXN1Y2Nlc3MnKTtcblxuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy50b2FzdEVsLmNsYXNzTGlzdC5yZW1vdmUoJ3Nob3cnKTtcbiAgICAgIHRoaXMudG9hc3RUaW1lciA9IG51bGw7XG4gICAgfSwgZHVyYXRpb25Ncyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1ZpY3RvcnkocGFyYW1zOiB7XG4gICAgaGVhdE51bWJlcjogbnVtYmVyO1xuICAgIHRpdGxlOiBzdHJpbmc7XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICBtaXN0YWtlczogbnVtYmVyO1xuICAgIHN0YXJzOiBudW1iZXI7XG4gIH0pOiB2b2lkIHtcbiAgICB0aGlzLnZpY3RvcnlUaXRsZS50ZXh0Q29udGVudCA9IGBIRUFUICR7cGFyYW1zLmhlYXROdW1iZXJ9IENPTVBMRVRFIWA7XG4gICAgdGhpcy52aWN0b3J5U3RhcnMudGV4dENvbnRlbnQgPSAnXHUyQjUwJy5yZXBlYXQocGFyYW1zLnN0YXJzKSArICdcdTI2MDYnLnJlcGVhdChNYXRoLm1heCgwLCAzIC0gcGFyYW1zLnN0YXJzKSk7XG4gICAgdGhpcy52aWN0b3J5TXNnLnRleHRDb250ZW50ID1cbiAgICAgIHBhcmFtcy5taXN0YWtlcyA9PT0gMFxuICAgICAgICA/IGBGbGF3bGVzcyBQaG90by1GaW5pc2ggb24gJHtwYXJhbXMudGl0bGV9ISBFdmVyeSByYWNlciBpcyBpbiBwZXJmZWN0IG9yZGVyIWBcbiAgICAgICAgOiBgQXdlc29tZSByYWNpbmcgb24gJHtwYXJhbXMudGl0bGV9ISBUaGUgdHJvcGhpZXMgYXJlIGF3YXJkZWQhYDtcbiAgICB0aGlzLnZpY3RvcnlTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhNYXRoLnJvdW5kKHBhcmFtcy5zY29yZSkpO1xuICAgIHRoaXMudmljdG9yeU1pc3Rha2VzLnRleHRDb250ZW50ID0gU3RyaW5nKHBhcmFtcy5taXN0YWtlcyk7XG4gICAgdGhpcy52aWN0b3J5TW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgaGlkZVZpY3RvcnkoKTogdm9pZCB7XG4gICAgdGhpcy52aWN0b3J5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFVQSxPQUFDLFdBQVc7QUFFVjtBQVNBLFlBQUlBLGdCQUFlLFdBQVc7QUFDNUIsZUFBSyxLQUFLO0FBQUEsUUFDWjtBQUNBLFFBQUFBLGNBQWEsWUFBWTtBQUFBO0FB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QUUsSUFBSSxHQUFJLE1BQU0sY0FBZ0IsV0FBVyxTQUFVLFVBQVUsV0FBVyxVQUFVLFVBQVUsV0FBVyxXQUFXLFNBQVMsYUFBYTtBQUFBLElBQzFJLEVBQUUsSUFBSSxHQUFJLE1BQU0sYUFBZ0IsV0FBVyxTQUFVLFVBQVUsV0FBVyxVQUFVLFVBQVUsV0FBVyxXQUFXLFNBQVMsZUFBZTtBQUFBLElBQzVJLEVBQUUsSUFBSSxHQUFJLE1BQU0sYUFBZ0IsV0FBVyxPQUFVLFVBQVUsV0FBVyxVQUFVLFNBQVUsV0FBVyxXQUFXLFNBQVMsYUFBYTtBQUFBLElBQzFJLEVBQUUsSUFBSSxHQUFJLE1BQU0sYUFBZ0IsV0FBVyxTQUFVLFVBQVUsV0FBVyxVQUFVLFNBQVUsV0FBVyxXQUFXLFNBQVMsYUFBYTtBQUFBLElBQzFJLEVBQUUsSUFBSSxHQUFJLE1BQU0sY0FBZ0IsV0FBVyxRQUFVLFVBQVUsV0FBVyxVQUFVLFNBQVUsV0FBVyxXQUFXLFNBQVMsZUFBZTtBQUFBLElBQzVJLEVBQUUsSUFBSSxJQUFJLE1BQU0sY0FBZ0IsV0FBVyxTQUFVLFVBQVUsV0FBVyxVQUFVLFVBQVUsV0FBVyxXQUFXLFNBQVMsYUFBYTtBQUFBLElBQzFJLEVBQUUsSUFBSSxJQUFJLE1BQU0sY0FBZ0IsV0FBVyxRQUFVLFVBQVUsV0FBVyxVQUFVLFNBQVUsV0FBVyxXQUFXLFNBQVMsYUFBYTtBQUFBLElBQzFJLEVBQUUsSUFBSSxJQUFJLE1BQU0sYUFBZ0IsV0FBVyxRQUFVLFVBQVUsV0FBVyxVQUFVLFVBQVUsV0FBVyxXQUFXLFNBQVMsZUFBZTtBQUFBLElBQzVJLEVBQUUsSUFBSSxJQUFJLE1BQU0sY0FBZ0IsV0FBVyxRQUFVLFVBQVUsV0FBVyxVQUFVLFNBQVUsV0FBVyxXQUFXLFNBQVMsYUFBYTtBQUFBLElBQzFJLEVBQUUsSUFBSSxJQUFJLE1BQU0sYUFBZ0IsV0FBVyxTQUFVLFVBQVUsV0FBVyxVQUFVLFVBQVUsV0FBVyxXQUFXLFNBQVMsYUFBYTtBQUFBLElBQzFJLEVBQUUsSUFBSSxJQUFJLE1BQU0sYUFBZ0IsV0FBVyxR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QVMsV0FBVztBQUMxQixVQUFJLFFBQVE7QUFDVixlQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELFlBQUUsZUFBZTtBQUFBLFFBQ25CLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRixDQUFDO0FBR0QsV0FBTyxPQUFPO0FBQUEsTUFDWixJQUFJLFFBQVE7QUFDVixlQUFPLFdBQVcsZUFBZTtBQUFBLE1BQ25DO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLG1CQUFXLFFBQVEsT0FBTztBQUFBLE1BQzVCO0FBQUEsTUFDQSxRQUFRO0FBQ04sbUJBQVcsTUFBTSxNQUFNLFlBQVk7QUFBQSxNQUNyQztBQUFBLE1BQ0EsU0FBUztBQUNQLG1CQUFXLE1BQU0sT0FBTyxZQUFZO0FBQUEsTUFDdEM7QUFBQSxNQUNBLFlBQVk7QUFDVixtQkFBVyxVQUFVO0FBQUEsTUFDdkI7QUFBQSxNQUNBLFVBQVUsWUFBb0I7QUFDNUIsbUJBQVcsVUFBVSxVQUFVO0FBQUEsTUFDakM7QUFBQSxNQUNBLG1CQUFtQjtBQUNqQixtQkFBVyxpQkFBaUI7QUFBQSxNQUM5QjtBQUFBLE1BQ0EsbUJBQW1CO0FBQ2pCLG1CQUFXLGlCQUFpQjtBQUFBLE1BQzlCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxXQUFTOyIsCiAgIm5hbWVzIjogWyJIb3dsZXJHbG9iYWwiLCAiSG93bGVyIiwgImUiLCAiaSIsICJIb3dsIiwgIlNvdW5kIiwgImltcG9ydF9waGFzZXIiLCAiYW5jaG9ycyIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
