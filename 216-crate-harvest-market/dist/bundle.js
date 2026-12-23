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

  // ../tmp/pf-build-phaser-shim-9KUrwq/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-9KUrwq/phaser-global-shim.cjs"(exports, module) {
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

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var AudioManager = class {
    bgm = null;
    sfx = {};
    muted = false;
    unlocked = false;
    constructor(initialMuted = false) {
      this.muted = initialMuted;
      import_howler.Howler.mute(this.muted);
    }
    ensureLoaded() {
      if (this.bgm) return;
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/market_bgm.mp3"],
        loop: true,
        volume: 0.28,
        html5: false
      });
      const sfxFiles = {
        crate_drop: { src: "assets/audio/sfx_crate_drop.wav", volume: 0.7 },
        crate_remove: { src: "assets/audio/sfx_crate_remove.wav", volume: 0.6 },
        click: { src: "assets/audio/sfx_click.wav", volume: 0.45 },
        bell: { src: "assets/audio/sfx_bell.wav", volume: 0.65 },
        success: { src: "assets/audio/sfx_success.wav", volume: 0.65 },
        error: { src: "assets/audio/sfx_error.wav", volume: 0.55 }
      };
      Object.keys(sfxFiles).forEach((key) => {
        const cfg = sfxFiles[key];
        this.sfx[key] = new import_howler.Howl({
          src: [cfg.src],
          volume: cfg.volume
        });
      });
    }
    unlockAndStartBgm() {
      this.ensureLoaded();
      if (!this.unlocked) {
        this.unlocked = true;
        if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
          void import_howler.Howler.ctx.resume().catch(() => {
          });
        }
      }
      if (this.bgm && !this.bgm.playing()) {
        this.bgm.play();
      }
    }
    playSfx(key) {
      if (this.muted) return;
      this.ensureLoaded();
      const sound = this.sfx[key];
      if (sound) {
        sound.play();
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.muted = !this.muted;
      import_howler.Howler.mute(this.muted);
      return this.muted;
    }
    setMuted(muted) {
      this.muted = muted;
      import_howler.Howler.mute(this.muted);
    }
  };

  // src/platform.ts
  var memoryFallback = /* @__PURE__ */ new Map();
  var STORAGE_KEY = "crate_harvest_market_v1";
  var DEFAULT_SAVE = {
    bestScore: 0,
    bestDay: 1,
    muted: false
  };
  function readLocalFallback(key) {
    try {
      return window.localStorage.getItem(key);
    } catch {
      return memoryFallback.get(key) ?? null;
    }
  }
  function writeLocalFallback(key, value) {
    memoryFallback.set(key, value);
    try {
      window.localStorage.setItem(key, value);
    } catch {
    }
  }
  async function loadSaveData() {
    try {
      let parsed = null;
      if (window.pillowfort?.storage) {
        const stored = await Promise.race([
          window.pillowfort.storage.get(STORAGE_KEY, DEFAULT_SAVE),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        if (stored && typeof stored === "object") {
          parsed = stored;
        }
      } else {
        const raw = readLocalFallback(STORAGE_KEY);
        if (raw) parsed = JSON.parse(raw);
      }
      if (!parsed) return { ...DEFAULT_SAVE };
      return {
        bestScore: typeof parsed.bestScore === "number" ? parsed.bestScore : 0,
        bestDay: typeof parsed.bestDay === "number" ? parsed.bestDay : 1,
        muted: Boolean(parsed.muted)
      };
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }
  function saveGameData(data) {
    if (window.pillowfort?.storage) {
      void window.pillowfort.storage.set(STORAGE_KEY, data).catch(() => {
        writeLocalFallback(STORAGE_KEY, JSON.stringify(data));
      });
    } else {
      writeLocalFallback(STORAGE_KEY, JSON.stringify(data));
    }
  }
  function vibrateLight(ms = 12) {
    try {
      navigator.vibrate?.(ms);
    } catch {
    }
  }

  // src/scenes/MarketScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/types.ts
  var FRUITS = {
    apple: {
      id: "apple",
      name: "Apples",
      color: "#d93829",
      colorHex: 14235689,
      lightBg: "#fde8e6",
      crateKey: "crate_apple",
      halfKey: "half_apple",
      iconPath: "assets/sprites/crate_apple.png"
    },
    pear: {
      id: "pear",
      name: "Pears",
      color: "#7da628",
      colorHex: 8234536,
      lightBg: "#f0f7df",
      crateKey: "crate_pear",
      halfKey: "half_pear",
      iconPath: "assets/sprites/crate_pear.png"
    },
    orange: {
      id: "orange",
      name: "Oranges",
      color: "#ea7a17",
      colorHex: 15366679,
      lightBg: "#fef0e0",
      crateKey: "crate_orange",
      halfKey: "half_orange",
      iconPath: "assets/sprites/crate_orange.png"
    },
    berry: {
      id: "berry",
      name: "Berries",
      color: "#5b4bb7",
      colorHex: 5983159,
      lightBg: "#ece9fb",
      crateKey: "crate_berry",
      halfKey: "half_berry",
      iconPath: "assets/sprites/crate_berry.png"
    }
  };

  // src/data/levels.ts
  var MAX_CRATES_PER_COLUMN = 7;
  var BUYER_NAMES = [
    "Baker Ben",
    "Chef Marco",
    "Grandma Clara",
    "Farmer Leo"
  ];
  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  function getDayConfig(dayNumber) {
    if (dayNumber === 1) {
      return {
        dayNumber: 1,
        recommendedScale: 2,
        title: "Morning Harvest",
        tip: "Scale 2: Each Full Crate = 2 fruits, Half Crate = 1 fruit!",
        stalls: [
          { fruit: "apple", target: 8 },
          { fruit: "pear", target: 5 },
          { fruit: "orange", target: 11 }
        ]
      };
    }
    if (dayNumber === 2) {
      return {
        dayNumber: 2,
        recommendedScale: 5,
        title: "Orchard Rush",
        tip: "Try Scale 5 (or Scale 10 with Half Crates = 5)!",
        stalls: [
          { fruit: "apple", target: 20 },
          { fruit: "pear", target: 15 },
          { fruit: "orange", target: 30 },
          { fruit: "berry", target: 10 }
        ]
      };
    }
    if (dayNumber === 3) {
      return {
        dayNumber: 3,
        recommendedScale: 10,
        title: "Bumper Crop",
        tip: "Big harvest! Use Scale 10: Full Crate = 10, Half Crate = 5.",
        stalls: [
          { fruit: "apple", target: 45 },
          { fruit: "pear", target: 30 },
          { fruit: "orange", target: 55 },
          { fruit: "berry", target: 25 }
        ]
      };
    }
    const scales = [2, 5, 10];
    const chosenScale = scales[(dayNumber - 1) % scales.length];
    const fruits = ["apple", "pear", "orange", "berry"];
    let pool;
    let tip;
    let title;
    if (chosenScale === 2) {
      pool = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13];
      title = "Small-Batch Stalls";
      tip = "Scale 2 fits best: Full Crate = 2, Half Crate = 1.";
    } else if (chosenScale === 5) {
      pool = [10, 15, 20, 25, 30, 35];
      title = "Midday Cooperative";
      tip = "Scale 5 (Full = 5) or Scale 10 (Half = 5) both work!";
    } else {
      pool = [20, 25, 30, 35, 40, 45, 50, 55, 60, 65];
      title = "Grand Harvest Day";
      tip = "Scale 10 fits big harvests: Full = 10, Half = 5.";
    }
    const picked = shuffle(pool).slice(0, 4);
    if (chosenScale === 10 && Math.max(...picked) <= 35) {
      picked[0] = 55;
    }
    if (chosenScale === 2 && picked.every((v) => v % 2 === 0)) {
      picked[1] = Math.min(13, picked[1] + 1);
    }
    return {
      dayNumber,
      recommendedScale: chosenScale,
      title,
      tip,
      stalls: fruits.map((fruit, idx) => ({
        fruit,
        target: picked[idx]
      }))
    };
  }
  function buildNumericChoices(correct, scale, extraTrap) {
    const set = /* @__PURE__ */ new Set([correct]);
    const halfStep = scale === 5 ? 5 : scale / 2;
    const candidates = [
      extraTrap,
      correct + scale,
      correct - scale,
      correct + halfStep,
      correct - halfStep,
      correct + scale * 2,
      correct - scale * 2,
      Math.round(correct / scale)
    ].filter((v) => typeof v === "number" && v > 0 && Number.isInteger(v) && v !== correct);
    for (const c of shuffle(candidates)) {
      if (set.size >= 4) break;
      set.add(c);
    }
    let fallback = Math.max(1, correct - 2);
    while (set.size < 4) {
      if (fallback > 0 && !set.has(fallback)) set.add(fallback);
      fallback += Math.max(1, halfStep);
    }
    return shuffle(Array.from(set)).map((v) => ({ label: String(v), value: v }));
  }
  function generateOrdersForDay(stalls, scale, dayNumber) {
    const orders = [];
    const buyers = shuffle([0, 1, 2, 3]);
    const basePatience = Math.max(24, 34 - Math.min(dayNumber - 1, 5) * 1.5);
    const sorted = [...stalls].sort((a, b) => b.target - a.target);
    const highest = sorted[0];
    const lowest = sorted[sorted.length - 1];
    const pair = shuffle([...stalls]).slice(0, 2);
    const [bigger, smaller] = pair[0].target >= pair[1].target ? [pair[0], pair[1]] : [pair[1], pair[0]];
    const diff = bigger.target - smaller.target;
    const askMore = Math.random() > 0.45;
    const fBig = FRUITS[bigger.fruit];
    const fSmall = FRUITS[smaller.fruit];
    const diffPromptHtml = askMore ? `How many <strong>more</strong> <span class="fruit-tag" style="color:${fBig.color}">${fBig.name}</span> than <span class="fruit-tag" style="color:${fSmall.color}">${fSmall.name}</span>?` : `How many <strong>fewer</strong> <span class="fruit-tag" style="color:${fSmall.color}">${fSmall.name}</span> than <span class="fruit-tag" style="color:${fBig.color}">${fBig.name}</span>?`;
    const diffPromptText = askMore ? `How many more ${fBig.name} than ${fSmall.name}?` : `How many fewer ${fSmall.name} than ${fBig.name}?`;
    orders.push({
      id: `day${dayNumber}_ord1`,
      buyerIndex: buyers[0],
      buyerName: BUYER_NAMES[buyers[0]],
      kind: "difference",
      promptHtml: diffPromptHtml,
      promptText: diffPromptText,
      choices: buildNumericChoices(diff, scale, bigger.target + smaller.target),
      correctValue: diff,
      highlightFruits: [bigger.fruit, smaller.fruit],
      maxPatience: basePatience,
      patience: basePatience
    });
    const totalPair = shuffle([...stalls]).slice(0, 2);
    const fA = FRUITS[totalPair[0].fruit];
    const fB = FRUITS[totalPair[1].fruit];
    const sum = totalPair[0].target + totalPair[1].target;
    orders.push({
      id: `day${dayNumber}_ord2`,
      buyerIndex: buyers[1],
      buyerName: BUYER_NAMES[buyers[1]],
      kind: "total",
      promptHtml: `What is the <strong>total</strong> of <span class="fruit-tag" style="color:${fA.color}">${fA.name}</span> and <span class="fruit-tag" style="color:${fB.color}">${fB.name}</span>?`,
      promptText: `What is the total of ${fA.name} and ${fB.name}?`,
      choices: buildNumericChoices(sum, scale, Math.abs(totalPair[0].target - totalPair[1].target)),
      correctValue: sum,
      highlightFruits: [totalPair[0].fruit, totalPair[1].fruit],
      maxPatience: basePatience,
      patience: basePatience
    });
    if (dayNumber % 2 === 1) {
      const picked = stalls[Math.floor(Math.random() * stalls.length)];
      const fruitChoices = shuffle(stalls).map((s) => ({
        label: FRUITS[s.fruit].name,
        value: s.fruit
      }));
      orders.push({
        id: `day${dayNumber}_ord3`,
        buyerIndex: buyers[2],
        buyerName: BUYER_NAMES[buyers[2]],
        kind: "lookup_fruit",
        promptHtml: `Which stall has exactly <strong>${picked.target}</strong> fruits?`,
        promptText: `Which stall has exactly ${picked.target} fruits?`,
        choices: fruitChoices,
        correctValue: picked.fruit,
        highlightFruits: [picked.fruit],
        maxPatience: basePatience,
        patience: basePatience
      });
    } else {
      const extremeDiff = highest.target - lowest.target;
      orders.push({
        id: `day${dayNumber}_ord3`,
        buyerIndex: buyers[2],
        buyerName: BUYER_NAMES[buyers[2]],
        kind: "extreme_diff",
        promptHtml: `What is the difference between the <strong>most</strong> and <strong>least</strong> stocked stalls?`,
        promptText: `What is the difference between the most and least stocked stalls?`,
        choices: buildNumericChoices(extremeDiff, scale, highest.target),
        correctValue: extremeDiff,
        highlightFruits: [highest.fruit, lowest.fruit],
        maxPatience: basePatience,
        patience: basePatience
      });
    }
    return orders;
  }
  function getStackedValue(halfUnits, scale) {
    return halfUnits * scale / 2;
  }
  function formatNumber(val) {
    return Number.isInteger(val) ? String(val) : val.toFixed(1);
  }

  // src/scenes/MarketScene.ts
  var MarketScene = class extends import_phaser.default.Scene {
    eventsBus = new eventemitter3_default();
    audio;
    // Game State
    phase = "title";
    day = 1;
    score = 0;
    coins = 0;
    bestScore = 0;
    lives = 3;
    maxLives = 3;
    scaleVal = 2;
    crateMode = "full";
    dayConfig = getDayConfig(1);
    stalls = [];
    orders = [];
    currentOrderIndex = 0;
    ordersCompletedToday = 0;
    coinsEarnedToday = 0;
    isPaused = false;
    // Comparison / Slice Line state (Orders Phase)
    slicePrimaryCol = null;
    sliceSecondaryCol = null;
    // Layout & Display Objects
    bgImage;
    boardGfx;
    sliceGfx;
    craneBeamGfx;
    craneRopeGfx;
    craneSprite;
    craneTargetX = 640;
    craneX = 640;
    craneRopeExtend = 0;
    hoveredCol = -1;
    axisLabels = [];
    stallLabels = [];
    stallBadges = [];
    crateSprites = [];
    colZones = [];
    feedbackTexts = [];
    sliceLabels = [];
    wrongCols = /* @__PURE__ */ new Set();
    dustMotes = [];
    bounds = {
      x: 380,
      y: 120,
      width: 820,
      height: 460,
      axisX: 430,
      baseY: 540,
      topY: 160,
      unitHeight: 54,
      colWidth: 180,
      colCenters: []
    };
    resizeHandler = null;
    constructor() {
      super({ key: "MarketScene" });
    }
    setAudio(audio) {
      this.audio = audio;
    }
    setBestScore(best) {
      this.bestScore = Math.max(this.bestScore, best);
    }
    init() {
      this.hoveredCol = -1;
      this.wrongCols.clear();
      this.slicePrimaryCol = null;
      this.sliceSecondaryCol = null;
      this.axisLabels = [];
      this.stallLabels = [];
      this.stallBadges = [];
      this.crateSprites = [];
      this.colZones = [];
      this.feedbackTexts = [];
      this.sliceLabels = [];
      this.dustMotes = [];
    }
    preload() {
      this.load.image("market_bg", "assets/backgrounds/market_bg.png");
      this.load.image("crate_apple", "assets/sprites/crate_apple.png");
      this.load.image("crate_pear", "assets/sprites/crate_pear.png");
      this.load.image("crate_orange", "assets/sprites/crate_orange.png");
      this.load.image("crate_berry", "assets/sprites/crate_berry.png");
      this.load.image("half_apple", "assets/sprites/half_apple.png");
      this.load.image("half_pear", "assets/sprites/half_pear.png");
      this.load.image("half_orange", "assets/sprites/half_orange.png");
      this.load.image("half_berry", "assets/sprites/half_berry.png");
      this.load.image("crane_trolley", "assets/sprites/crane_trolley.png");
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.bgImage = this.add.image(w / 2, h / 2, "market_bg").setDepth(0);
      for (let i = 0; i < 18; i++) {
        const mote = this.add.circle(
          import_phaser.default.Math.Between(0, w),
          import_phaser.default.Math.Between(0, h),
          import_phaser.default.Math.FloatBetween(1.8, 3.8),
          16774850,
          import_phaser.default.Math.FloatBetween(0.25, 0.55)
        ).setDepth(2);
        this.dustMotes.push({
          obj: mote,
          vx: import_phaser.default.Math.FloatBetween(6, 16),
          vy: import_phaser.default.Math.FloatBetween(-5, 5),
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
      this.boardGfx = this.add.graphics().setDepth(5);
      this.craneBeamGfx = this.add.graphics().setDepth(24);
      this.craneRopeGfx = this.add.graphics().setDepth(25);
      this.craneSprite = this.add.image(w * 0.65, 110, "crane_trolley").setDepth(26);
      this.sliceGfx = this.add.graphics().setDepth(30);
      this.input.mouse?.disableContextMenu();
      this.input.on("pointermove", (pointer) => {
        if (this.phase !== "build" && this.phase !== "orders") return;
        const col = this.getColumnAtScreenPos(pointer.x, pointer.y);
        if (col !== this.hoveredCol) {
          this.hoveredCol = col;
          if (col >= 0 && col < this.bounds.colCenters.length) {
            this.craneTargetX = this.bounds.colCenters[col];
          }
          this.redrawBoard();
        }
      });
      this.resizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = null;
        }
      });
      this.setupTitleDemo();
      this.layoutScene(w, h);
      this.eventsBus.emit("ready");
      this.emitState();
    }
    setupTitleDemo() {
      this.phase = "title";
      this.day = 1;
      this.scaleVal = 2;
      this.dayConfig = getDayConfig(1);
      this.stalls = [
        { fruit: "apple", target: 8, halfUnits: 8 },
        { fruit: "pear", target: 5, halfUnits: 5 },
        { fruit: "orange", target: 11, halfUnits: 11 },
        { fruit: "berry", target: 6, halfUnits: 6 }
      ];
      this.craneTargetX = this.scale.width * 0.55;
      this.craneX = this.craneTargetX;
    }
    startNewGame() {
      this.audio?.unlockAndStartBgm();
      this.audio?.playSfx("click");
      this.day = 1;
      this.score = 0;
      this.coins = 0;
      this.lives = this.maxLives;
      this.isPaused = false;
      this.startDay(1);
    }
    startDay(dayNumber) {
      this.day = dayNumber;
      this.dayConfig = getDayConfig(dayNumber);
      this.phase = "build";
      this.scaleVal = this.dayConfig.recommendedScale;
      this.crateMode = "full";
      this.orders = [];
      this.currentOrderIndex = 0;
      this.ordersCompletedToday = 0;
      this.coinsEarnedToday = 0;
      this.wrongCols.clear();
      this.slicePrimaryCol = null;
      this.sliceSecondaryCol = null;
      this.clearFeedbackTexts();
      this.stalls = this.dayConfig.stalls.map((s) => ({
        fruit: s.fruit,
        target: s.target,
        halfUnits: 0
      }));
      this.layoutScene(this.scale.width, this.scale.height);
      if (this.bounds.colCenters.length > 0) {
        this.craneTargetX = this.bounds.colCenters[0];
      }
      this.emitState();
      this.eventsBus.emit("toast", {
        text: `Day ${this.day}: ${this.dayConfig.tip}`,
        kind: "info"
      });
    }
    setScaleValue(scale) {
      if (this.phase !== "build") return;
      if (this.scaleVal === scale) return;
      this.audio?.unlockAndStartBgm();
      this.audio?.playSfx("click");
      this.scaleVal = scale;
      this.wrongCols.clear();
      this.clearFeedbackTexts();
      this.updateAxisLabels(true);
      this.redrawBoard();
      this.updateStallBadges();
      this.emitState();
    }
    setCrateMode(mode) {
      if (this.phase !== "build") return;
      this.audio?.unlockAndStartBgm();
      this.audio?.playSfx("click");
      this.crateMode = mode;
      this.emitState();
    }
    clearAllCrates() {
      if (this.phase !== "build") return;
      this.audio?.unlockAndStartBgm();
      this.audio?.playSfx("crate_remove");
      this.wrongCols.clear();
      this.clearFeedbackTexts();
      for (let i = 0; i < this.stalls.length; i++) {
        this.stalls[i].halfUnits = 0;
      }
      this.rebuildAllCrateVisuals();
      this.redrawBoard();
      this.updateStallBadges();
      this.emitState();
    }
    applyCrateAction(colIndex, modeOverride) {
      if (this.phase !== "build") return;
      if (colIndex < 0 || colIndex >= this.stalls.length) return;
      this.audio?.unlockAndStartBgm();
      const mode = modeOverride ?? this.crateMode;
      const stall = this.stalls[colIndex];
      const maxHalfUnits = MAX_CRATES_PER_COLUMN * 2;
      if (colIndex < this.bounds.colCenters.length) {
        this.craneTargetX = this.bounds.colCenters[colIndex];
      }
      this.wrongCols.delete(colIndex);
      this.clearFeedbackTexts();
      if (mode === "remove") {
        if (stall.halfUnits <= 0) {
          this.audio?.playSfx("error");
          return;
        }
        const delta = stall.halfUnits % 2 === 1 ? 1 : 2;
        stall.halfUnits = Math.max(0, stall.halfUnits - delta);
        this.audio?.playSfx("crate_remove");
        vibrateLight(10);
        this.rebuildColumnVisuals(colIndex, false);
        this.updateStallBadges();
        this.redrawBoard();
        this.emitState();
        return;
      }
      const addUnits = mode === "full" ? 2 : 1;
      if (stall.halfUnits + addUnits > maxHalfUnits) {
        this.audio?.playSfx("error");
        this.eventsBus.emit("toast", {
          text: `Column is full (max ${MAX_CRATES_PER_COLUMN} crates)! Try a bigger scale!`,
          kind: "warn"
        });
        this.shakeColumn(colIndex);
        return;
      }
      stall.halfUnits += addUnits;
      this.audio?.playSfx("crate_drop");
      vibrateLight(14);
      this.animateCraneDrop();
      this.rebuildColumnVisuals(colIndex, true);
      this.spawnCrateDust(colIndex);
      this.updateStallBadges();
      this.redrawBoard();
      this.emitState();
    }
    checkGraph() {
      if (this.phase !== "build") return;
      this.audio?.unlockAndStartBgm();
      this.wrongCols.clear();
      this.clearFeedbackTexts();
      const mismatches = [];
      this.stalls.forEach((stall, idx) => {
        const val = getStackedValue(stall.halfUnits, this.scaleVal);
        if (Math.abs(val - stall.target) > 1e-3) {
          this.wrongCols.add(idx);
          mismatches.push({
            col: idx,
            fruit: stall.fruit,
            stacked: val,
            target: stall.target
          });
        }
      });
      if (mismatches.length === 0) {
        this.audio?.playSfx("success");
        vibrateLight(25);
        const bonus = 50 + this.day * 10;
        this.score += bonus;
        this.coins += bonus;
        this.coinsEarnedToday += bonus;
        this.updateBestScore();
        this.spawnCelebrationBurst(this.bounds.x + this.bounds.width / 2, this.bounds.y + this.bounds.height * 0.4);
        this.eventsBus.emit("toast", {
          text: `Graph verified! +${bonus} coins \u2014 Buyers arriving!`,
          kind: "success"
        });
        this.phase = "orders";
        this.orders = generateOrdersForDay(this.stalls, this.scaleVal, this.day);
        this.currentOrderIndex = 0;
        this.slicePrimaryCol = null;
        this.sliceSecondaryCol = null;
        this.layoutScene(this.scale.width, this.scale.height);
        this.emitState();
        return;
      }
      this.audio?.playSfx("error");
      vibrateLight(30);
      this.lives = Math.max(0, this.lives - 1);
      this.redrawBoard();
      mismatches.forEach((m) => {
        this.shakeColumn(m.col);
        const cx = this.bounds.colCenters[m.col];
        const topCrateY = this.getColumnTopY(m.col) - 24;
        const badge = this.add.text(cx, Math.max(this.bounds.topY + 12, topCrateY), `${formatNumber(m.stacked)} \u2260 ${m.target}`, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "18px",
          color: "#ffffff",
          backgroundColor: "#c92a2a",
          padding: { x: 8, y: 4 }
        }).setOrigin(0.5).setDepth(35);
        this.feedbackTexts.push(badge);
      });
      const first = mismatches[0];
      this.eventsBus.emit("toast", {
        text: `${FRUITS[first.fruit].name} shows ${formatNumber(first.stacked)}, but log says ${first.target}! (-1 Ledger)`,
        kind: "error"
      });
      if (this.lives <= 0) {
        this.triggerGameOver("Warehouse ledger ran out of accuracy seals!");
        return;
      }
      this.emitState();
    }
    submitOrderAnswer(choiceValue) {
      if (this.phase !== "orders") return;
      const order = this.orders[this.currentOrderIndex];
      if (!order) return;
      this.audio?.unlockAndStartBgm();
      if (String(choiceValue) === String(order.correctValue)) {
        this.audio?.playSfx("bell");
        vibrateLight(20);
        const speedBonus = Math.round(order.patience / order.maxPatience * 25);
        const earned = 35 + speedBonus;
        this.score += earned;
        this.coins += earned;
        this.coinsEarnedToday += earned;
        this.ordersCompletedToday += 1;
        this.updateBestScore();
        this.spawnCelebrationBurst(this.bounds.x + this.bounds.width * 0.5, this.bounds.y + this.bounds.height * 0.35);
        this.eventsBus.emit("toast", {
          text: `Order filled for ${order.buyerName}! +${earned} coins`,
          kind: "success"
        });
        this.slicePrimaryCol = null;
        this.sliceSecondaryCol = null;
        this.redrawSliceLines();
        this.currentOrderIndex += 1;
        if (this.currentOrderIndex >= this.orders.length) {
          this.phase = "day_complete";
          this.audio?.playSfx("success");
        }
        this.emitState();
      } else {
        this.audio?.playSfx("error");
        vibrateLight(30);
        this.lives = Math.max(0, this.lives - 1);
        order.patience = Math.max(2, order.patience - 5);
        this.eventsBus.emit("toast", {
          text: "Not quite! Tap bars on the graph to compare heights. (-1 Ledger)",
          kind: "error"
        });
        if (this.lives <= 0) {
          this.triggerGameOver("Too many ledger mistakes during buyer orders!");
          return;
        }
        this.emitState();
      }
    }
    nextDay() {
      this.audio?.unlockAndStartBgm();
      this.audio?.playSfx("click");
      this.lives = Math.min(this.maxLives, this.lives + 1);
      this.startDay(this.day + 1);
    }
    toggleSliceColumn(colIndex) {
      if (this.phase !== "orders") return;
      if (colIndex < 0 || colIndex >= this.stalls.length) return;
      this.audio?.unlockAndStartBgm();
      this.audio?.playSfx("click");
      if (this.slicePrimaryCol === colIndex) {
        this.slicePrimaryCol = this.sliceSecondaryCol;
        this.sliceSecondaryCol = null;
      } else if (this.sliceSecondaryCol === colIndex) {
        this.sliceSecondaryCol = null;
      } else if (this.slicePrimaryCol === null) {
        this.slicePrimaryCol = colIndex;
      } else {
        this.sliceSecondaryCol = colIndex;
      }
      this.redrawSliceLines();
      this.redrawBoard();
    }
    getColumnAtScreenPos(screenX, screenY) {
      if (screenX < this.bounds.axisX || screenX > this.bounds.x + this.bounds.width || screenY < this.bounds.topY - 40 || screenY > this.bounds.baseY + 46) {
        return -1;
      }
      const count = this.stalls.length;
      if (count === 0) return -1;
      const relX = screenX - this.bounds.axisX;
      const colIdx = Math.floor(relX / this.bounds.colWidth);
      return import_phaser.default.Math.Clamp(colIdx, 0, count - 1);
    }
    stepSimulation(dtSeconds) {
      if (this.isPaused) return;
      const dt = Math.min(dtSeconds, 0.1);
      if (this.phase === "title") {
        const t = this.time.now * 9e-4;
        const mid = this.bounds.axisX + (this.bounds.width - (this.bounds.axisX - this.bounds.x)) * 0.5;
        this.craneTargetX = mid + Math.sin(t) * Math.min(180, this.bounds.width * 0.25);
      }
      this.craneX = import_phaser.default.Math.Linear(this.craneX, this.craneTargetX, Math.min(1, dt * 10));
      this.craneRopeExtend = import_phaser.default.Math.Linear(this.craneRopeExtend, 0, Math.min(1, dt * 7));
      this.updateCraneTransform();
      const w = this.scale.width;
      const h = this.scale.height;
      for (const m of this.dustMotes) {
        m.phase += dt * 1.4;
        m.obj.x += m.vx * dt;
        m.obj.y += (m.vy + Math.sin(m.phase) * 6) * dt;
        if (m.obj.x > w + 10) m.obj.x = -10;
        if (m.obj.y < -10) m.obj.y = h + 10;
        if (m.obj.y > h + 10) m.obj.y = -10;
      }
      if (this.phase === "orders") {
        const order = this.orders[this.currentOrderIndex];
        if (order) {
          order.patience = Math.max(0, order.patience - dt);
          this.eventsBus.emit("patience", {
            patience: order.patience,
            maxPatience: order.maxPatience
          });
          if (order.patience <= 0) {
            this.audio?.playSfx("error");
            this.lives = Math.max(0, this.lives - 1);
            this.eventsBus.emit("toast", {
              text: `${order.buyerName} couldn't wait any longer! (-1 Ledger)`,
              kind: "error"
            });
            if (this.lives <= 0) {
              this.triggerGameOver("Buyers lost patience waiting for orders!");
              return;
            }
            this.slicePrimaryCol = null;
            this.sliceSecondaryCol = null;
            this.redrawSliceLines();
            this.currentOrderIndex += 1;
            if (this.currentOrderIndex >= this.orders.length) {
              this.phase = "day_complete";
            }
            this.emitState();
          }
        }
      }
    }
    update(_time, delta) {
      this.stepSimulation(delta / 1e3);
    }
    triggerGameOver(reason) {
      this.phase = "gameover";
      this.updateBestScore();
      this.eventsBus.emit("gameover_reason", reason);
      this.emitState();
    }
    updateBestScore() {
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        this.eventsBus.emit("best_score", { bestScore: this.bestScore, bestDay: this.day });
      }
    }
    animateCraneDrop() {
      this.craneRopeExtend = 24;
    }
    updateCraneTransform() {
      if (!this.craneSprite || !this.craneRopeGfx) return;
      const beamY = this.bounds.topY - 38;
      const trolleyScale = import_phaser.default.Math.Clamp(this.bounds.unitHeight / 170, 0.22, 0.36);
      this.craneSprite.setPosition(this.craneX, beamY + 12 + this.craneRopeExtend * 0.45);
      this.craneSprite.setScale(trolleyScale);
      this.craneRopeGfx.clear();
      if (this.craneRopeExtend > 1.5) {
        this.craneRopeGfx.lineStyle(3, 6044190, 0.9);
        this.craneRopeGfx.lineBetween(this.craneX, beamY, this.craneX, this.craneSprite.y - 12);
      }
    }
    getColumnTopY(colIndex) {
      const stall = this.stalls[colIndex];
      if (!stall) return this.bounds.baseY;
      const cratesHeight = stall.halfUnits / 2 * this.bounds.unitHeight;
      return this.bounds.baseY - cratesHeight;
    }
    layoutScene(w, h) {
      if (!this.bgImage) return;
      const tex = this.textures.get("market_bg").getSourceImage();
      const bgScale = Math.max(w / tex.width, h / tex.height);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
      const isCompactHeight = h < 480;
      const isTitle = this.phase === "title";
      const leftReserve = isTitle ? Math.max(24, w * 0.12) : Math.min(340, Math.max(248, w * 0.31));
      const rightMargin = isTitle ? Math.max(24, w * 0.12) : 20;
      const topMargin = isCompactHeight ? 58 : 74;
      const bottomMargin = this.phase === "build" ? isCompactHeight ? 72 : 96 : isCompactHeight ? 22 : 34;
      const boardX = leftReserve + 12;
      const boardY = topMargin;
      const boardW = Math.max(280, w - boardX - rightMargin);
      const boardH = Math.max(200, h - boardY - bottomMargin);
      const axisOffset = isCompactHeight ? 44 : 58;
      const topPad = isCompactHeight ? 42 : 58;
      const bottomPad = isCompactHeight ? 34 : 46;
      const usableH = Math.max(120, boardH - topPad - bottomPad);
      const unitH = usableH / MAX_CRATES_PER_COLUMN;
      const count = Math.max(1, this.stalls.length);
      const plotW = Math.max(180, boardW - axisOffset - 16);
      const colW = plotW / count;
      const colCenters = [];
      for (let i = 0; i < count; i++) {
        colCenters.push(boardX + axisOffset + colW * (i + 0.5));
      }
      this.bounds = {
        x: boardX,
        y: boardY,
        width: boardW,
        height: boardH,
        axisX: boardX + axisOffset,
        baseY: boardY + boardH - bottomPad,
        topY: boardY + topPad,
        unitHeight: unitH,
        colWidth: colW,
        colCenters
      };
      if (colCenters.length > 0 && (this.craneX < boardX || this.craneX > boardX + boardW)) {
        this.craneX = colCenters[0];
        this.craneTargetX = colCenters[0];
      }
      this.rebuildAxisLabels();
      this.rebuildStallLabelsAndZones();
      this.rebuildAllCrateVisuals();
      this.redrawBoard();
      this.redrawCraneBeam();
      this.redrawSliceLines();
      this.updateCraneTransform();
    }
    redrawCraneBeam() {
      this.craneBeamGfx.clear();
      const beamY = this.bounds.topY - 38;
      const x0 = this.bounds.axisX - 8;
      const x1 = this.bounds.x + this.bounds.width - 8;
      this.craneBeamGfx.fillStyle(8013858, 1);
      this.craneBeamGfx.fillRoundedRect(x0, beamY - 6, x1 - x0, 12, 5);
      this.craneBeamGfx.lineStyle(2, 4663313, 1);
      this.craneBeamGfx.strokeRoundedRect(x0, beamY - 6, x1 - x0, 12, 5);
      this.craneBeamGfx.fillStyle(14264138, 0.9);
      this.craneBeamGfx.fillRect(x0 + 6, beamY - 1, x1 - x0 - 12, 3);
    }
    redrawBoard() {
      this.boardGfx.clear();
      const { x, y, width, height, axisX, baseY, topY, unitHeight, colWidth, colCenters } = this.bounds;
      this.boardGfx.fillStyle(16775660, 0.88);
      this.boardGfx.fillRoundedRect(x, y, width, height, 18);
      this.boardGfx.lineStyle(4, 9130536, 1);
      this.boardGfx.strokeRoundedRect(x, y, width, height, 18);
      this.boardGfx.lineStyle(2, 14264170, 0.8);
      this.boardGfx.strokeRoundedRect(x + 4, y + 4, width - 8, height - 8, 14);
      for (let i = 0; i < this.stalls.length; i++) {
        const colX = axisX + i * colWidth;
        const isWrong = this.wrongCols.has(i);
        const isHovered = this.hoveredCol === i && (this.phase === "build" || this.phase === "orders");
        const isSliced = this.slicePrimaryCol === i || this.sliceSecondaryCol === i;
        if (isWrong) {
          this.boardGfx.fillStyle(14692657, 0.16);
          this.boardGfx.fillRoundedRect(colX + 6, topY - 4, colWidth - 12, baseY - topY + 6, 10);
          this.boardGfx.lineStyle(3, 14692657, 0.85);
          this.boardGfx.strokeRoundedRect(colX + 6, topY - 4, colWidth - 12, baseY - topY + 6, 10);
        } else if (isSliced) {
          this.boardGfx.fillStyle(16097024, 0.14);
          this.boardGfx.fillRoundedRect(colX + 6, topY - 4, colWidth - 12, baseY - topY + 6, 10);
        } else if (isHovered) {
          this.boardGfx.fillStyle(FRUITS[this.stalls[i].fruit].colorHex, 0.1);
          this.boardGfx.fillRoundedRect(colX + 6, topY - 4, colWidth - 12, baseY - topY + 6, 10);
        }
      }
      const rightEdge = x + width - 16;
      for (let u = 0; u <= MAX_CRATES_PER_COLUMN; u++) {
        const ly = baseY - u * unitHeight;
        if (u === 0) {
          this.boardGfx.lineStyle(3, 6044190, 0.95);
          this.boardGfx.lineBetween(axisX - 6, ly, rightEdge, ly);
        } else {
          this.boardGfx.lineStyle(1.5, 13218707, 0.85);
          this.boardGfx.lineBetween(axisX - 4, ly, rightEdge, ly);
        }
        if (u < MAX_CRATES_PER_COLUMN) {
          const halfY = ly - unitHeight * 0.5;
          this.boardGfx.lineStyle(1, 14470064, 0.55);
          for (let dx = axisX + 4; dx < rightEdge - 8; dx += 14) {
            this.boardGfx.lineBetween(dx, halfY, Math.min(dx + 6, rightEdge), halfY);
          }
        }
      }
      this.boardGfx.lineStyle(3, 6044190, 0.95);
      this.boardGfx.lineBetween(axisX, topY - 8, axisX, baseY);
      for (let i = 0; i < colCenters.length; i++) {
        const cx = colCenters[i];
        const padW = Math.min(colWidth * 0.72, 118);
        const colorHex = FRUITS[this.stalls[i].fruit].colorHex;
        this.boardGfx.fillStyle(colorHex, 0.22);
        this.boardGfx.fillRoundedRect(cx - padW / 2, baseY - 5, padW, 10, 5);
      }
    }
    rebuildAxisLabels() {
      this.axisLabels.forEach((t) => t.destroy());
      this.axisLabels = [];
      const fontSize = this.scale.height < 480 ? "13px" : "16px";
      for (let u = 0; u <= MAX_CRATES_PER_COLUMN; u++) {
        const ly = this.bounds.baseY - u * this.bounds.unitHeight;
        const val = u * this.scaleVal;
        const txt = this.add.text(this.bounds.axisX - 12, ly, String(val), {
          fontFamily: "LilitaOne, sans-serif",
          fontSize,
          color: "#4e2e14"
        }).setOrigin(1, 0.5).setDepth(10);
        this.axisLabels.push(txt);
      }
    }
    updateAxisLabels(animate = false) {
      this.axisLabels.forEach((txt, u) => {
        txt.setText(String(u * this.scaleVal));
        if (animate) {
          this.tweens.add({
            targets: txt,
            scaleX: { from: 1.35, to: 1 },
            scaleY: { from: 1.35, to: 1 },
            duration: 220,
            ease: "Back.easeOut"
          });
        }
      });
    }
    rebuildStallLabelsAndZones() {
      this.stallLabels.forEach((t) => t.destroy());
      this.stallBadges.forEach((t) => t.destroy());
      this.colZones.forEach((z) => z.destroy());
      this.stallLabels = [];
      this.stallBadges = [];
      this.colZones = [];
      const isCompact = this.scale.height < 480;
      const labelFont = isCompact ? "13px" : "17px";
      const badgeFont = isCompact ? "12px" : "14px";
      for (let i = 0; i < this.stalls.length; i++) {
        const stall = this.stalls[i];
        const meta = FRUITS[stall.fruit];
        const cx = this.bounds.colCenters[i];
        const nameTxt = this.add.text(cx, this.bounds.baseY + (isCompact ? 16 : 22), meta.name, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: labelFont,
          color: meta.color,
          stroke: "#fff9ec",
          strokeThickness: 4
        }).setOrigin(0.5).setDepth(12);
        this.stallLabels.push(nameTxt);
        const badge = this.add.text(cx, this.bounds.topY - 12, "", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: badgeFont,
          color: "#4e2e14",
          backgroundColor: "#fff3d6",
          padding: { x: 7, y: 2 }
        }).setOrigin(0.5).setDepth(29).setVisible(false);
        this.stallBadges.push(badge);
        const zoneW = Math.max(50, this.bounds.colWidth - 8);
        const zoneH = this.bounds.baseY - this.bounds.topY + 46;
        const zone = this.add.zone(cx, this.bounds.topY + zoneH / 2 - 12, zoneW, zoneH).setInteractive({ useHandCursor: true }).setDepth(20);
        zone.on("pointerdown", (pointer) => {
          if (this.phase === "build") {
            if (pointer.rightButtonDown()) {
              this.applyCrateAction(i, "remove");
            } else {
              this.applyCrateAction(i);
            }
          } else if (this.phase === "orders") {
            this.toggleSliceColumn(i);
          }
        });
        this.colZones.push(zone);
      }
      this.updateStallBadges();
    }
    updateStallBadges() {
      for (let i = 0; i < this.stalls.length; i++) {
        const badge = this.stallBadges[i];
        if (!badge) continue;
        const hu = this.stalls[i].halfUnits;
        if (hu <= 0 || this.phase === "title") {
          badge.setVisible(false);
          continue;
        }
        const full = Math.floor(hu / 2);
        const hasHalf = hu % 2 === 1;
        const label = hasHalf ? full > 0 ? `${full}\xBD` : "\xBD" : `${full}`;
        const topY = this.getColumnTopY(i) - 24;
        badge.setText(`${label} crate${hu === 2 ? "" : "s"}`);
        badge.setPosition(this.bounds.colCenters[i], Math.max(this.bounds.topY - 6, topY));
        badge.setVisible(true);
      }
    }
    rebuildAllCrateVisuals() {
      for (const col of this.crateSprites) {
        col.forEach((c) => c.destroy());
      }
      this.crateSprites = this.stalls.map(() => []);
      for (let i = 0; i < this.stalls.length; i++) {
        this.rebuildColumnVisuals(i, false);
      }
    }
    rebuildColumnVisuals(colIndex, animateTop) {
      if (!this.crateSprites[colIndex]) {
        this.crateSprites[colIndex] = [];
      }
      this.crateSprites[colIndex].forEach((c) => c.destroy());
      this.crateSprites[colIndex] = [];
      const stall = this.stalls[colIndex];
      if (!stall) return;
      const meta = FRUITS[stall.fruit];
      const cx = this.bounds.colCenters[colIndex];
      const fullCount = Math.floor(stall.halfUnits / 2);
      const hasHalf = stall.halfUnits % 2 === 1;
      const desiredW = Math.min(this.bounds.colWidth * 0.72, this.bounds.unitHeight * 1.55, 118);
      const fullScale = desiredW / 248;
      const totalVisualItems = fullCount + (hasHalf ? 1 : 0);
      for (let idx = 0; idx < totalVisualItems; idx++) {
        const isHalf = hasHalf && idx === totalVisualItems - 1;
        const targetY = this.bounds.baseY - idx * this.bounds.unitHeight;
        const container = this.add.container(cx, targetY).setDepth(14 + idx);
        const spriteKey = isHalf ? meta.halfKey : meta.crateKey;
        const img = this.add.image(0, 0, spriteKey).setOrigin(0.5, 0.94);
        if (isHalf) {
          img.setScale(fullScale, fullScale * 0.78);
        } else {
          const verticalFit = this.bounds.unitHeight * 1.24 / 235;
          const s = Math.min(fullScale, verticalFit * 1.15);
          img.setScale(s);
        }
        container.add(img);
        if (isHalf) {
          const halfPill = this.add.text(desiredW * 0.34, -this.bounds.unitHeight * 0.36, "\xBD", {
            fontFamily: "LilitaOne, sans-serif",
            fontSize: this.scale.height < 480 ? "13px" : "16px",
            color: "#fff9ec",
            backgroundColor: meta.color,
            padding: { x: 5, y: 1 }
          }).setOrigin(0.5);
          container.add(halfPill);
        }
        if (animateTop && idx === totalVisualItems - 1) {
          container.y = Math.max(this.bounds.topY - 24, targetY - 48);
          container.setScale(0.88, 1.12);
          this.tweens.add({
            targets: container,
            y: targetY,
            scaleX: 1,
            scaleY: 1,
            duration: 210,
            ease: "Bounce.easeOut"
          });
        }
        this.crateSprites[colIndex].push(container);
      }
    }
    redrawSliceLines() {
      this.sliceGfx.clear();
      this.sliceLabels.forEach((t) => t.destroy());
      this.sliceLabels = [];
      if (this.phase !== "orders") return;
      const rightEdge = this.bounds.x + this.bounds.width - 14;
      const drawSlice = (colIdx, colorHex, tagColor) => {
        const y = this.getColumnTopY(colIdx);
        const val = getStackedValue(this.stalls[colIdx].halfUnits, this.scaleVal);
        this.sliceGfx.lineStyle(3, colorHex, 0.95);
        for (let dx = this.bounds.axisX; dx < rightEdge; dx += 16) {
          this.sliceGfx.lineBetween(dx, y, Math.min(dx + 10, rightEdge), y);
        }
        const tag = this.add.text(this.bounds.axisX - 6, y, formatNumber(val), {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "15px",
          color: "#ffffff",
          backgroundColor: tagColor,
          padding: { x: 6, y: 2 }
        }).setOrigin(1, 0.5).setDepth(32);
        this.sliceLabels.push(tag);
      };
      if (this.slicePrimaryCol !== null) {
        drawSlice(this.slicePrimaryCol, 15103744, "#e67700");
      }
      if (this.sliceSecondaryCol !== null) {
        drawSlice(this.sliceSecondaryCol, 1667522, "#1971c2");
      }
      if (this.slicePrimaryCol !== null && this.sliceSecondaryCol !== null) {
        const y1 = this.getColumnTopY(this.slicePrimaryCol);
        const y2 = this.getColumnTopY(this.sliceSecondaryCol);
        const topY = Math.min(y1, y2);
        const botY = Math.max(y1, y2);
        const midX = (this.bounds.colCenters[this.slicePrimaryCol] + this.bounds.colCenters[this.sliceSecondaryCol]) * 0.5;
        this.sliceGfx.lineStyle(4, 2853438, 0.95);
        this.sliceGfx.lineBetween(midX, topY, midX, botY);
        this.sliceGfx.lineBetween(midX - 10, topY, midX + 10, topY);
        this.sliceGfx.lineBetween(midX - 10, botY, midX + 10, botY);
        const diffCrates = Math.abs(
          this.stalls[this.slicePrimaryCol].halfUnits - this.stalls[this.sliceSecondaryCol].halfUnits
        ) / 2;
        const diffLabel = this.add.text(midX, (topY + botY) * 0.5, `\u2195 ${diffCrates} crate${diffCrates === 1 ? "" : "s"}`, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "14px",
          color: "#ffffff",
          backgroundColor: "#2b8a3e",
          padding: { x: 7, y: 3 }
        }).setOrigin(0.5).setDepth(33);
        this.sliceLabels.push(diffLabel);
      }
    }
    shakeColumn(colIndex) {
      const col = this.crateSprites[colIndex];
      if (!col || col.length === 0) return;
      const baseX = this.bounds.colCenters[colIndex];
      col.forEach((c) => {
        this.tweens.add({
          targets: c,
          x: { from: baseX - 7, to: baseX + 7 },
          duration: 55,
          yoyo: true,
          repeat: 3,
          onComplete: () => {
            c.x = baseX;
          }
        });
      });
    }
    spawnCrateDust(colIndex) {
      const cx = this.bounds.colCenters[colIndex];
      const cy = this.getColumnTopY(colIndex) + 8;
      for (let i = 0; i < 6; i++) {
        const p = this.add.circle(cx, cy, import_phaser.default.Math.FloatBetween(3, 6), 15980964, 0.85).setDepth(28);
        const angle = import_phaser.default.Math.FloatBetween(Math.PI * 1.1, Math.PI * 1.9);
        const dist = import_phaser.default.Math.FloatBetween(18, 38);
        this.tweens.add({
          targets: p,
          x: cx + Math.cos(angle) * dist,
          y: cy + Math.sin(angle) * dist * 0.5,
          alpha: 0,
          scale: 0.2,
          duration: 320,
          onComplete: () => p.destroy()
        });
      }
    }
    spawnCelebrationBurst(x, y) {
      const colors = [16766011, 16739179, 5361510, 16749099, 8675063];
      for (let i = 0; i < 22; i++) {
        const color = colors[i % colors.length];
        const p = this.add.circle(x, y, import_phaser.default.Math.FloatBetween(4, 8), color, 1).setDepth(40);
        const angle = Math.PI * 2 * i / 22 + import_phaser.default.Math.FloatBetween(-0.2, 0.2);
        const dist = import_phaser.default.Math.FloatBetween(60, 175);
        this.tweens.add({
          targets: p,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist - 20,
          alpha: 0,
          scale: 0.25,
          duration: import_phaser.default.Math.Between(480, 760),
          ease: "Cubic.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
    clearFeedbackTexts() {
      this.feedbackTexts.forEach((t) => t.destroy());
      this.feedbackTexts = [];
    }
    getStateSnapshot() {
      const screen = this.phase === "title" ? "title" : this.phase === "gameover" ? "gameover" : "playing";
      return {
        screen,
        phase: this.phase,
        day: this.day,
        score: this.score,
        coins: this.coins,
        lives: this.lives,
        maxLives: this.maxLives,
        scale: this.scaleVal,
        crateMode: this.crateMode,
        ordersCompleted: this.ordersCompletedToday,
        ordersTotal: this.orders.length,
        bestScore: this.bestScore,
        stalls: this.stalls.map((s) => ({
          fruit: s.fruit,
          target: s.target,
          stackedValue: getStackedValue(s.halfUnits, this.scaleVal),
          halfUnits: s.halfUnits
        })),
        player: {
          x: Math.round(this.craneX),
          y: Math.round(this.bounds.topY - 38)
        }
      };
    }
    emitState() {
      this.eventsBus.emit("state", {
        snapshot: this.getStateSnapshot(),
        dayConfig: this.dayConfig,
        currentOrder: this.orders[this.currentOrderIndex] ?? null,
        coinsEarnedToday: this.coinsEarnedToday
      });
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    scene;
    audio;
    // DOM elements
    titleOverlay;
    startBtn;
    topHud;
    dayLabel;
    coinsLabel;
    livesWrap;
    phasePill;
    muteBtn;
    clipboardPanel;
    buildSection;
    tallyList;
    scaleBtns;
    scaleLegend;
    checkBtn;
    orderSection;
    buyerAvatar;
    buyerNameEl;
    orderCounterEl;
    patienceFill;
    orderPromptEl;
    choicesGrid;
    supplyDock;
    dockFullBtn;
    dockHalfBtn;
    dockRemoveBtn;
    dockClearBtn;
    dockFullBadge;
    dockHalfBadge;
    modalOverlay;
    modalTitle;
    modalSubtitle;
    modalStats;
    modalActionBtn;
    toastEl;
    dragGhost;
    toastTimer = null;
    draggingMode = null;
    gameOverReason = "Warehouse ledger ran out of accuracy seals!";
    constructor(scene, audio) {
      this.scene = scene;
      this.audio = audio;
      this.titleOverlay = document.getElementById("title-overlay");
      this.startBtn = document.getElementById("start-btn");
      this.topHud = document.getElementById("top-hud");
      this.dayLabel = document.getElementById("hud-day");
      this.coinsLabel = document.getElementById("hud-coins");
      this.livesWrap = document.getElementById("hud-lives");
      this.phasePill = document.getElementById("hud-phase");
      this.muteBtn = document.getElementById("mute-btn");
      this.clipboardPanel = document.getElementById("clipboard-panel");
      this.buildSection = document.getElementById("build-section");
      this.tallyList = document.getElementById("tally-list");
      this.scaleBtns = document.querySelectorAll(".scale-btn");
      this.scaleLegend = document.getElementById("scale-legend");
      this.checkBtn = document.getElementById("check-graph-btn");
      this.orderSection = document.getElementById("order-section");
      this.buyerAvatar = document.getElementById("buyer-avatar");
      this.buyerNameEl = document.getElementById("buyer-name");
      this.orderCounterEl = document.getElementById("order-counter");
      this.patienceFill = document.getElementById("patience-fill");
      this.orderPromptEl = document.getElementById("order-prompt");
      this.choicesGrid = document.getElementById("order-choices");
      this.supplyDock = document.getElementById("supply-dock");
      this.dockFullBtn = document.getElementById("dock-full");
      this.dockHalfBtn = document.getElementById("dock-half");
      this.dockRemoveBtn = document.getElementById("dock-remove");
      this.dockClearBtn = document.getElementById("dock-clear");
      this.dockFullBadge = document.getElementById("dock-full-val");
      this.dockHalfBadge = document.getElementById("dock-half-val");
      this.modalOverlay = document.getElementById("modal-overlay");
      this.modalTitle = document.getElementById("modal-title");
      this.modalSubtitle = document.getElementById("modal-subtitle");
      this.modalStats = document.getElementById("modal-stats");
      this.modalActionBtn = document.getElementById("modal-action-btn");
      this.toastEl = document.getElementById("toast-banner");
      this.dragGhost = document.getElementById("drag-ghost");
      this.bindControls();
      this.bindSceneEvents();
      this.syncMuteIcon();
    }
    bindControls() {
      const triggerStart = () => {
        if (this.scene.phase === "title") {
          this.scene.startNewGame();
        }
      };
      this.startBtn.addEventListener("click", (e) => {
        e.stopPropagation();
        triggerStart();
      });
      this.titleOverlay.addEventListener("click", triggerStart);
      this.muteBtn.addEventListener("click", () => {
        this.audio.toggleMute();
        this.syncMuteIcon();
        this.scene.eventsBus.emit("mute_changed", this.audio.isMuted());
      });
      this.scaleBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          const val = Number(btn.dataset.scale);
          this.scene.setScaleValue(val);
        });
      });
      this.checkBtn.addEventListener("click", () => {
        this.scene.checkGraph();
      });
      this.setupDockButton(this.dockFullBtn, "full");
      this.setupDockButton(this.dockHalfBtn, "half");
      this.dockRemoveBtn.addEventListener("click", () => this.scene.setCrateMode("remove"));
      this.dockClearBtn.addEventListener("click", () => this.scene.clearAllCrates());
      window.addEventListener("pointermove", (e) => {
        if (!this.draggingMode) return;
        this.dragGhost.style.left = `${e.clientX}px`;
        this.dragGhost.style.top = `${e.clientY}px`;
      });
      window.addEventListener("pointerup", (e) => {
        if (!this.draggingMode) return;
        const mode = this.draggingMode;
        this.draggingMode = null;
        this.dragGhost.classList.add("hidden");
        const canvas = this.scene.game.canvas;
        if (canvas) {
          const rect = canvas.getBoundingClientRect();
          const sx = (e.clientX - rect.left) * (this.scene.scale.width / rect.width);
          const sy = (e.clientY - rect.top) * (this.scene.scale.height / rect.height);
          const col = this.scene.getColumnAtScreenPos(sx, sy);
          if (col >= 0) {
            this.scene.applyCrateAction(col, mode);
          }
        }
      });
      this.modalActionBtn.addEventListener("click", () => {
        if (this.scene.phase === "day_complete") {
          this.scene.nextDay();
        } else if (this.scene.phase === "gameover") {
          this.scene.startNewGame();
        }
      });
      window.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          if (this.scene.phase === "title") {
            e.preventDefault();
            this.scene.startNewGame();
            return;
          }
          if (this.scene.phase === "day_complete") {
            e.preventDefault();
            this.scene.nextDay();
            return;
          }
          if (this.scene.phase === "gameover") {
            e.preventDefault();
            this.scene.startNewGame();
            return;
          }
        }
        if (this.scene.phase === "build") {
          if (e.key === "1") this.scene.setScaleValue(2);
          else if (e.key === "2") this.scene.setScaleValue(5);
          else if (e.key === "3") this.scene.setScaleValue(10);
          else if (e.key.toLowerCase() === "f") this.scene.setCrateMode("full");
          else if (e.key.toLowerCase() === "h") this.scene.setCrateMode("half");
          else if (e.key.toLowerCase() === "r") this.scene.setCrateMode("remove");
          else if (e.key === "Enter") this.scene.checkGraph();
        }
      });
    }
    setupDockButton(btn, mode) {
      let startX = 0;
      let startY = 0;
      let activePointer = false;
      btn.addEventListener("pointerdown", (e) => {
        if (this.scene.phase !== "build") return;
        this.scene.setCrateMode(mode);
        startX = e.clientX;
        startY = e.clientY;
        activePointer = true;
        const onMove = (me) => {
          if (!activePointer) return;
          const dist = Math.hypot(me.clientX - startX, me.clientY - startY);
          if (dist > 14 && !this.draggingMode) {
            this.draggingMode = mode;
            this.dragGhost.textContent = mode === "full" ? "\u{1F4E6} Full Crate" : "\u{1F9FA} Half Crate";
            this.dragGhost.style.left = `${me.clientX}px`;
            this.dragGhost.style.top = `${me.clientY}px`;
            this.dragGhost.classList.remove("hidden");
          }
        };
        const onUp = () => {
          activePointer = false;
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
    }
    bindSceneEvents() {
      this.scene.eventsBus.on("ready", () => {
        this.startBtn.disabled = false;
        this.startBtn.textContent = "OPEN MARKET";
      });
      this.scene.eventsBus.on("state", (payload) => {
        this.renderState(payload);
      });
      this.scene.eventsBus.on("patience", ({ patience, maxPatience }) => {
        const pct = Math.max(0, Math.min(100, patience / maxPatience * 100));
        this.patienceFill.style.width = `${pct}%`;
        this.patienceFill.classList.toggle("low", pct < 30);
        this.patienceFill.classList.toggle("mid", pct >= 30 && pct < 60);
      });
      this.scene.eventsBus.on("toast", ({ text, kind }) => {
        this.showToast(text, kind);
      });
      this.scene.eventsBus.on("gameover_reason", (reason) => {
        this.gameOverReason = reason;
      });
    }
    renderState(payload) {
      const { snapshot, dayConfig, currentOrder, coinsEarnedToday } = payload;
      const isTitle = snapshot.phase === "title";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.topHud.classList.toggle("hidden", isTitle);
      this.clipboardPanel.classList.toggle("hidden", isTitle || snapshot.phase === "gameover");
      this.supplyDock.classList.toggle("hidden", snapshot.phase !== "build");
      this.dayLabel.textContent = `Day ${snapshot.day}`;
      this.coinsLabel.textContent = `${snapshot.coins}`;
      this.renderLives(snapshot.lives, snapshot.maxLives);
      if (snapshot.phase === "build") {
        this.phasePill.textContent = "Step 1: Stack Crates";
        this.phasePill.dataset.phase = "build";
      } else if (snapshot.phase === "orders") {
        this.phasePill.textContent = "Step 2: Fill Orders";
        this.phasePill.dataset.phase = "orders";
      } else if (snapshot.phase === "day_complete") {
        this.phasePill.textContent = "Day Complete!";
        this.phasePill.dataset.phase = "complete";
      }
      if (snapshot.phase === "build") {
        this.buildSection.classList.remove("hidden");
        this.orderSection.classList.add("hidden");
        this.renderTallyLog(snapshot);
        this.renderScaleButtons(snapshot.scale);
        this.renderDockState(snapshot.crateMode, snapshot.scale);
      } else if (snapshot.phase === "orders" && currentOrder) {
        this.buildSection.classList.add("hidden");
        this.orderSection.classList.remove("hidden");
        this.renderOrderCard(currentOrder, snapshot);
      }
      if (snapshot.phase === "day_complete") {
        this.modalOverlay.classList.remove("hidden");
        this.modalTitle.textContent = `Day ${snapshot.day} Complete!`;
        this.modalSubtitle.textContent = `${dayConfig.title} \u2014 All ${snapshot.ordersTotal} buyers served!`;
        this.modalStats.innerHTML = `
        <div class="stat-pill"><span>Today's Coins</span><strong>+${coinsEarnedToday}</strong></div>
        <div class="stat-pill"><span>Total Score</span><strong>${snapshot.score}</strong></div>
        <div class="stat-pill"><span>Best Score</span><strong>${snapshot.bestScore}</strong></div>
      `;
        this.modalActionBtn.textContent = `Start Day ${snapshot.day + 1}`;
      } else if (snapshot.phase === "gameover") {
        this.modalOverlay.classList.remove("hidden");
        this.modalTitle.textContent = "Ledger Audit!";
        this.modalSubtitle.textContent = this.gameOverReason;
        this.modalStats.innerHTML = `
        <div class="stat-pill"><span>Reached</span><strong>Day ${snapshot.day}</strong></div>
        <div class="stat-pill"><span>Final Score</span><strong>${snapshot.score}</strong></div>
        <div class="stat-pill"><span>Best Score</span><strong>${snapshot.bestScore}</strong></div>
      `;
        this.modalActionBtn.textContent = "Play Again";
      } else {
        this.modalOverlay.classList.add("hidden");
      }
    }
    renderLives(lives, maxLives) {
      let html = "";
      for (let i = 0; i < maxLives; i++) {
        const filled = i < lives;
        html += `<span class="seal-icon ${filled ? "on" : "off"}" aria-label="${filled ? "Active seal" : "Lost seal"}">\u2605</span>`;
      }
      this.livesWrap.innerHTML = html;
    }
    renderTallyLog(snapshot) {
      const sig = `${snapshot.day}:${snapshot.stalls.map((s) => `${s.fruit}=${s.target}`).join(",")}`;
      if (this.tallyList.dataset.sig === sig) return;
      this.tallyList.dataset.sig = sig;
      const html = snapshot.stalls.map((s) => {
        const meta = FRUITS[s.fruit];
        const tallyStr = this.buildTallyMarks(s.target);
        return `
          <div class="tally-row" style="border-left-color:${meta.color}">
            <img class="tally-icon" src="${meta.iconPath}" alt="${meta.name}" />
            <div class="tally-info">
              <div class="tally-name" style="color:${meta.color}">${meta.name}</div>
              <div class="tally-marks">${tallyStr}</div>
            </div>
            <div class="tally-count" style="background:${meta.color}">${s.target}</div>
          </div>
        `;
      }).join("");
      this.tallyList.innerHTML = html;
    }
    buildTallyMarks(count) {
      if (count > 25) {
        const groups2 = Math.floor(count / 5);
        const rem2 = count % 5;
        return `${groups2}\xD75${rem2 > 0 ? ` + ${rem2}` : ""} logged`;
      }
      const groups = Math.floor(count / 5);
      const rem = count % 5;
      let out = "";
      for (let g = 0; g < groups; g++) {
        out += '<span class="tally-group">\u534C</span> ';
      }
      if (rem > 0) {
        out += `<span class="tally-rem">${"|".repeat(rem)}</span>`;
      }
      return out.trim();
    }
    renderScaleButtons(scale) {
      this.scaleBtns.forEach((btn) => {
        const val = Number(btn.dataset.scale);
        btn.classList.toggle("active", val === scale);
      });
      const halfVal = formatNumber(scale / 2);
      this.scaleLegend.innerHTML = `1 Full Crate = <strong>${scale}</strong> &nbsp;|&nbsp; \xBD Crate = <strong>${halfVal}</strong>`;
    }
    renderDockState(mode, scale) {
      this.dockFullBtn.classList.toggle("active", mode === "full");
      this.dockHalfBtn.classList.toggle("active", mode === "half");
      this.dockRemoveBtn.classList.toggle("active", mode === "remove");
      this.dockFullBadge.textContent = `+${scale}`;
      this.dockHalfBadge.textContent = `+${formatNumber(scale / 2)}`;
    }
    renderOrderCard(order, snapshot) {
      this.buyerAvatar.src = `assets/sprites/buyer_${order.buyerIndex}.png`;
      this.buyerNameEl.textContent = order.buyerName;
      this.orderCounterEl.textContent = `Order ${snapshot.ordersCompleted + 1} / ${snapshot.ordersTotal}`;
      this.orderPromptEl.innerHTML = order.promptHtml;
      const pct = Math.max(0, Math.min(100, order.patience / order.maxPatience * 100));
      this.patienceFill.style.width = `${pct}%`;
      if (this.choicesGrid.dataset.orderId !== order.id) {
        this.choicesGrid.dataset.orderId = order.id;
        this.choicesGrid.innerHTML = "";
        order.choices.forEach((choice) => {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "choice-btn";
          btn.textContent = choice.label;
          btn.addEventListener("click", () => {
            this.scene.submitOrderAnswer(choice.value);
          });
          this.choicesGrid.appendChild(btn);
        });
      }
    }
    showToast(text, kind) {
      this.toastEl.textContent = text;
      this.toastEl.dataset.kind = kind;
      this.toastEl.classList.remove("hidden");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastEl.classList.add("hidden");
        this.toastTimer = null;
      }, 3400);
    }
    syncMuteIcon() {
      const muted = this.audio.isMuted();
      this.muteBtn.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      this.muteBtn.setAttribute("aria-label", muted ? "Unmute audio" : "Mute audio");
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 800))]);
    }
    const audio = new AudioManager(false);
    const marketScene = new MarketScene();
    marketScene.setAudio(audio);
    const hud = new HudController(marketScene, audio);
    void loadSaveData().then((saved) => {
      marketScene.setBestScore(saved.bestScore);
      audio.setMuted(saved.muted);
      hud.syncMuteIcon();
    });
    marketScene.eventsBus.on("best_score", ({ bestScore, bestDay }) => {
      saveGameData({
        bestScore,
        bestDay,
        muted: audio.isMuted()
      });
    });
    marketScene.eventsBus.on("mute_changed", (muted) => {
      saveGameData({
        bestScore: marketScene.bestScore,
        bestDay: marketScene.day,
        muted
      });
    });
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      backgroundColor: "#f4d9a6",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [marketScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
          marketScene.isPaused = true;
        });
        canvas.addEventListener("webglcontextrestored", () => {
          marketScene.isPaused = false;
        });
      }
    });
    window.game = {
      get state() {
        return marketScene.getStateSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          marketScene.stepSimulation(dt);
        }
      },
      pause() {
        marketScene.isPaused = true;
      },
      resume() {
        marketScene.isPaused = false;
      },
      startGame() {
        marketScene.startNewGame();
      }
    };
  }
  void boot();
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTlLVXJ3cS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvaG93bGVyL2Rpc3QvaG93bGVyLmpzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIiwgIi4uL3NyYy9zY2VuZXMvTWFya2V0U2NlbmUudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvdHlwZXMudHMiLCAiLi4vc3JjL2RhdGEvbGV2ZWxzLnRzIiwgIi4uL3NyYy91aS9IdWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIi8qIVxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgdGhlIGdsb2JhbCBjb250cm9sbGVyLiBBbGwgY29udGFpbmVkIG1ldGhvZHMgYW5kIHByb3BlcnRpZXMgYXBwbHlcbiAgICogdG8gYWxsIHNvdW5kcyB0aGF0IGFyZSBjdXJyZW50bHkgcGxheWluZyBvciB3aWxsIGJlIGluIHRoZSBmdXR1cmUuXG4gICAqL1xuICB2YXIgSG93bGVyR2xvYmFsID0gZnVuY3Rpb24oKSB7XG4gICAgdGhpcy5pbml0KCk7XG4gIH07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gQ3JlYXRlIGEgZ2xvYmFsIElEIGNvdW50ZXIuXG4gICAgICBzZWxmLl9jb3VudGVyID0gMTAwMDtcblxuICAgICAgLy8gUG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzLlxuICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wgPSBbXTtcbiAgICAgIHNlbGYuaHRtbDVQb29sU2l6ZSA9IDEwO1xuXG4gICAgICAvLyBJbnRlcm5hbCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fY29kZWNzID0ge307XG4gICAgICBzZWxmLl9ob3dscyA9IFtdO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBmYWxzZTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IDE7XG4gICAgICBzZWxmLl9jYW5QbGF5RXZlbnQgPSAnY2FucGxheXRocm91Z2gnO1xuICAgICAgc2VsZi5fbmF2aWdhdG9yID0gKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5uYXZpZ2F0b3IpID8gd2luZG93Lm5hdmlnYXRvciA6IG51bGw7XG5cbiAgICAgIC8vIFB1YmxpYyBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5tYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIHNlbGYubm9BdWRpbyA9IGZhbHNlO1xuICAgICAgc2VsZi51c2luZ1dlYkF1ZGlvID0gdHJ1ZTtcbiAgICAgIHNlbGYuYXV0b1N1c3BlbmQgPSB0cnVlO1xuICAgICAgc2VsZi5jdHggPSBudWxsO1xuXG4gICAgICAvLyBTZXQgdG8gZmFsc2UgdG8gZGlzYWJsZSB0aGUgYXV0byBhdWRpbyB1bmxvY2tlci5cbiAgICAgIHNlbGYuYXV0b1VubG9jayA9IHRydWU7XG5cbiAgICAgIC8vIFNldHVwIHRoZSB2YXJpb3VzIHN0YXRlIHZhbHVlcyBmb3IgZ2xvYmFsIHRyYWNraW5nLlxuICAgICAgc2VsZi5fc2V0dXAoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGdsb2JhbCB2b2x1bWUgZm9yIGFsbCBzb3VuZHMuXG4gICAgICogQHBhcmFtICB7RmxvYXR9IHZvbCBWb2x1bWUgZnJvbSAwLjAgdG8gMS4wLlxuICAgICAqIEByZXR1cm4ge0hvd2xlci9GbG9hdH0gICAgIFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKHZvbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZvbCA9IHBhcnNlRmxvYXQodm9sKTtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgLy8gRG9uJ3QgdXBkYXRlIGFueSBvZiB0aGUgbm9kZXMgaWYgd2UgYXJlIG11dGVkLlxuICAgICAgICBpZiAoc2VsZi5fbXV0ZWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdXNpbmcgV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gYWRqdXN0IHRoZSBtYXN0ZXIgZ2Fpbi5cbiAgICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW5kIGNoYW5nZSB2b2x1bWUgZm9yIGFsbCBIVE1MNSBhdWRpbyBub2Rlcy5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGFuZ2UgdGhlIHZvbHVtZXMuXG4gICAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS52b2x1bWUgPSBzb3VuZC5fdm9sdW1lICogdm9sO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmLl92b2x1bWU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhhbmRsZSBtdXRpbmcgYW5kIHVubXV0aW5nIGdsb2JhbGx5LlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIElzIG11dGVkIG9yIG5vdC5cbiAgICAgKi9cbiAgICBtdXRlOiBmdW5jdGlvbihtdXRlZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIXNlbGYuY3R4KSB7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG5cbiAgICAgIC8vIFdpdGggV2ViIEF1ZGlvLCB3ZSBqdXN0IG5lZWQgdG8gbXV0ZSB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHNlbGYubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNlbGYuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbmQgbXV0ZSBhbGwgSFRNTDUgQXVkaW8gbm9kZXMuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgIHZhciBpZHMgPSBzZWxmLl9ob3dsc1tpXS5fZ2V0U291bmRJZHMoKTtcblxuICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBtYXJrIHRoZSBhdWRpbyBub2RlIGFzIG11dGVkLlxuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX2hvd2xzW2ldLl9zb3VuZEJ5SWQoaWRzW2pdKTtcblxuICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gKG11dGVkKSA/IHRydWUgOiBzb3VuZC5fbXV0ZWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgc3RvcHBpbmcgYWxsIHNvdW5kcyBnbG9iYWxseS5cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHN0b3AgdGhlbS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS5zdG9wKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBVbmxvYWQgYW5kIGRlc3Ryb3kgYWxsIGN1cnJlbnRseSBsb2FkZWQgSG93bCBvYmplY3RzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIHNlbGYuX2hvd2xzW2ldLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHRvIG1ha2Ugc3VyZSBpdCBpcyBmdWxseSByZXNldC5cbiAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8gJiYgc2VsZi5jdHggJiYgdHlwZW9mIHNlbGYuY3R4LmNsb3NlICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzZWxmLmN0eC5jbG9zZSgpO1xuICAgICAgICBzZWxmLmN0eCA9IG51bGw7XG4gICAgICAgIHNldHVwQXVkaW9Db250ZXh0KCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBmb3IgY29kZWMgc3VwcG9ydCBvZiBzcGVjaWZpYyBleHRlbnNpb24uXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSBleHQgQXVkaW8gZmlsZSBleHRlbnRpb24uXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn1cbiAgICAgKi9cbiAgICBjb2RlY3M6IGZ1bmN0aW9uKGV4dCkge1xuICAgICAgcmV0dXJuICh0aGlzIHx8IEhvd2xlcikuX2NvZGVjc1tleHQucmVwbGFjZSgvXngtLywgJycpXTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0dXAgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIEtlZXBzIHRyYWNrIG9mIHRoZSBzdXNwZW5kL3Jlc3VtZSBzdGF0ZSBvZiB0aGUgQXVkaW9Db250ZXh0LlxuICAgICAgc2VsZi5zdGF0ZSA9IHNlbGYuY3R4ID8gc2VsZi5jdHguc3RhdGUgfHwgJ3N1c3BlbmRlZCcgOiAnc3VzcGVuZGVkJztcblxuICAgICAgLy8gQXV0b21hdGljYWxseSBiZWdpbiB0aGUgMzAtc2Vjb25kIHN1c3BlbmQgcHJvY2Vzc1xuICAgICAgc2VsZi5fYXV0b1N1c3BlbmQoKTtcblxuICAgICAgLy8gQ2hlY2sgaWYgYXVkaW8gaXMgYXZhaWxhYmxlLlxuICAgICAgaWYgKCFzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgLy8gTm8gYXVkaW8gaXMgYXZhaWxhYmxlIG9uIHRoaXMgc3lzdGVtIGlmIG5vQXVkaW8gaXMgc2V0IHRvIHRydWUuXG4gICAgICAgIGlmICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZSBjYW5wbGF5dGhyb3VnaCBldmVudCBpcyBhdmFpbGFibGUuXG4gICAgICAgICAgICBpZiAodHlwZW9mIHRlc3Qub25jYW5wbGF5dGhyb3VnaCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXknO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0gY2F0Y2goZSkge1xuICAgICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBUZXN0IHRvIG1ha2Ugc3VyZSBhdWRpbyBpc24ndCBkaXNhYmxlZCBpbiBJbnRlcm5ldCBFeHBsb3Jlci5cbiAgICAgIHRyeSB7XG4gICAgICAgIHZhciB0ZXN0ID0gbmV3IEF1ZGlvKCk7XG4gICAgICAgIGlmICh0ZXN0Lm11dGVkKSB7XG4gICAgICAgICAgc2VsZi5ub0F1ZGlvID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfSBjYXRjaCAoZSkge31cblxuICAgICAgLy8gQ2hlY2sgZm9yIHN1cHBvcnRlZCBjb2RlY3MuXG4gICAgICBpZiAoIXNlbGYubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9zZXR1cENvZGVjcygpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGJyb3dzZXIgc3VwcG9ydCBmb3IgdmFyaW91cyBjb2RlY3MgYW5kIGNhY2hlIHRoZSByZXN1bHRzLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfc2V0dXBDb2RlY3M6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcbiAgICAgIHZhciBhdWRpb1Rlc3QgPSBudWxsO1xuXG4gICAgICAvLyBNdXN0IHdyYXAgaW4gYSB0cnkvY2F0Y2ggYmVjYXVzZSBJRTExIGluIHNlcnZlciBtb2RlIHRocm93cyBhbiBlcnJvci5cbiAgICAgIHRyeSB7XG4gICAgICAgIGF1ZGlvVGVzdCA9ICh0eXBlb2YgQXVkaW8gIT09ICd1bmRlZmluZWQnKSA/IG5ldyBBdWRpbygpIDogbnVsbDtcbiAgICAgIH0gY2F0Y2ggKGVycikge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgaWYgKCFhdWRpb1Rlc3QgfHwgdHlwZW9mIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSAhPT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgdmFyIG1wZWdUZXN0ID0gYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcGVnOycpLnJlcGxhY2UoL15ubyQvLCAnJyk7XG5cbiAgICAgIC8vIE9wZXJhIHZlcnNpb24gPDMzIGhhcyBtaXhlZCBNUDMgc3VwcG9ydCwgc28gd2UgbmVlZCB0byBjaGVjayBmb3IgYW5kIGJsb2NrIGl0LlxuICAgICAgdmFyIHVhID0gc2VsZi5fbmF2aWdhdG9yID8gc2VsZi5fbmF2aWdhdG9yLnVzZXJBZ2VudCA6ICcnO1xuICAgICAgdmFyIGNoZWNrT3BlcmEgPSB1YS5tYXRjaCgvT1BSXFwvKFxcZCspL2cpO1xuICAgICAgdmFyIGlzT2xkT3BlcmEgPSAoY2hlY2tPcGVyYSAmJiBwYXJzZUludChjaGVja09wZXJhWzBdLnNwbGl0KCcvJylbMV0sIDEwKSA8IDMzKTtcbiAgICAgIHZhciBjaGVja1NhZmFyaSA9IHVhLmluZGV4T2YoJ1NhZmFyaScpICE9PSAtMSAmJiB1YS5pbmRleE9mKCdDaHJvbWUnKSA9PT0gLTE7XG4gICAgICB2YXIgc2FmYXJpVmVyc2lvbiA9IHVhLm1hdGNoKC9WZXJzaW9uXFwvKC4qPykgLyk7XG4gICAgICB2YXIgaXNPbGRTYWZhcmkgPSAoY2hlY2tTYWZhcmkgJiYgc2FmYXJpVmVyc2lvbiAmJiBwYXJzZUludChzYWZhcmlWZXJzaW9uWzFdLCAxMCkgPCAxNSk7XG5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHtcbiAgICAgICAgbXAzOiAhISghaXNPbGRPcGVyYSAmJiAobXBlZ1Rlc3QgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDM7JykucmVwbGFjZSgvXm5vJC8sICcnKSkpLFxuICAgICAgICBtcGVnOiAhIW1wZWdUZXN0LFxuICAgICAgICBvcHVzOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJvcHVzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBvZ2c6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9vZ2c7IGNvZGVjcz1cInZvcmJpc1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dhOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIHdhdjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93YXY7IGNvZGVjcz1cIjFcIicpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGFhYzogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBjYWY6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWNhZjsnKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGE6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGE7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG00YjogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW00YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL200YjsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbXA0OiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXA0OycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3ZWJhOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICB3ZWJtOiAhISghaXNPbGRTYWZhcmkgJiYgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby93ZWJtOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJykpLFxuICAgICAgICBkb2xieTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsgY29kZWNzPVwiZWMtM1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgZmxhYzogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LWZsYWM7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9mbGFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpXG4gICAgICB9O1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU29tZSBicm93c2Vycy9kZXZpY2VzIHdpbGwgb25seSBhbGxvdyBhdWRpbyB0byBiZSBwbGF5ZWQgYWZ0ZXIgYSB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIEF0dGVtcHQgdG8gYXV0b21hdGljYWxseSB1bmxvY2sgYXVkaW8gb24gdGhlIGZpcnN0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICogQ29uY2VwdCBmcm9tOiBodHRwOi8vcGF1bGJha2F1cy5jb20vdHV0b3JpYWxzL2h0bWw1L3dlYi1hdWRpby1vbi1pb3MvXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF91bmxvY2tBdWRpbzogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBPbmx5IHJ1biB0aGlzIGlmIFdlYiBBdWRpbyBpcyBzdXBwb3J0ZWQgYW5kIGl0IGhhc24ndCBhbHJlYWR5IGJlZW4gdW5sb2NrZWQuXG4gICAgICBpZiAoc2VsZi5fYXVkaW9VbmxvY2tlZCB8fCAhc2VsZi5jdHgpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9hdWRpb1VubG9ja2VkID0gZmFsc2U7XG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSBmYWxzZTtcblxuICAgICAgLy8gU29tZSBtb2JpbGUgZGV2aWNlcy9wbGF0Zm9ybXMgaGF2ZSBkaXN0b3J0aW9uIGlzc3VlcyB3aGVuIG9wZW5pbmcvY2xvc2luZyB0YWJzIGFuZC9vciB3ZWIgdmlld3MuXG4gICAgICAvLyBCdWdzIGluIHRoZSBicm93c2VyIChlc3BlY2lhbGx5IE1vYmlsZSBTYWZhcmkpIGNhbiBjYXVzZSB0aGUgc2FtcGxlUmF0ZSB0byBjaGFuZ2UgZnJvbSA0NDEwMCB0byA0ODAwMC5cbiAgICAgIC8vIEJ5IGNhbGxpbmcgSG93bGVyLnVubG9hZCgpLCB3ZSBjcmVhdGUgYSBuZXcgQXVkaW9Db250ZXh0IHdpdGggdGhlIGNvcnJlY3Qgc2FtcGxlUmF0ZS5cbiAgICAgIGlmICghc2VsZi5fbW9iaWxlVW5sb2FkZWQgJiYgc2VsZi5jdHguc2FtcGxlUmF0ZSAhPT0gNDQxMDApIHtcbiAgICAgICAgc2VsZi5fbW9iaWxlVW5sb2FkZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLnVubG9hZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTY3JhdGNoIGJ1ZmZlciBmb3IgZW5hYmxpbmcgaU9TIHRvIGRpc3Bvc2Ugb2Ygd2ViIGF1ZGlvIGJ1ZmZlcnMgY29ycmVjdGx5LCBhcyBwZXI6XG4gICAgICAvLyBodHRwOi8vc3RhY2tvdmVyZmxvdy5jb20vcXVlc3Rpb25zLzI0MTE5Njg0XG4gICAgICBzZWxmLl9zY3JhdGNoQnVmZmVyID0gc2VsZi5jdHguY3JlYXRlQnVmZmVyKDEsIDEsIDIyMDUwKTtcblxuICAgICAgLy8gQ2FsbCB0aGlzIG1ldGhvZCBvbiB0b3VjaCBzdGFydCB0byBjcmVhdGUgYW5kIHBsYXkgYSBidWZmZXIsXG4gICAgICAvLyB0aGVuIGNoZWNrIGlmIHRoZSBhdWRpbyBhY3R1YWxseSBwbGF5ZWQgdG8gZGV0ZXJtaW5lIGlmXG4gICAgICAvLyBhdWRpbyBoYXMgbm93IGJlZW4gdW5sb2NrZWQgb24gaU9TLCBBbmRyb2lkLCBldGMuXG4gICAgICB2YXIgdW5sb2NrID0gZnVuY3Rpb24oZSkge1xuICAgICAgICAvLyBDcmVhdGUgYSBwb29sIG9mIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdHMgdGhhdCBjYW5cbiAgICAgICAgLy8gYmUgdXNlZCBmb3IgcGxheWluZyBzb3VuZHMgd2l0aG91dCB1c2VyIGludGVyYWN0aW9uLiBIVE1MNVxuICAgICAgICAvLyBBdWRpbyBvYmplY3RzIG11c3QgYmUgaW5kaXZpZHVhbGx5IHVubG9ja2VkLCBhcyBvcHBvc2VkXG4gICAgICAgIC8vIHRvIHRoZSBXZWJBdWRpbyBBUEkgd2hpY2ggb25seSBuZWVkcyBhIHNpbmdsZSBhY3RpdmF0aW9uLlxuICAgICAgICAvLyBUaGlzIG11c3Qgb2NjdXIgYmVmb3JlIFdlYkF1ZGlvIHNldHVwIG9yIHRoZSBzb3VyY2Uub25lbmRlZFxuICAgICAgICAvLyBldmVudCB3aWxsIG5vdCBmaXJlLlxuICAgICAgICB3aGlsZSAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoIDwgc2VsZi5odG1sNVBvb2xTaXplKSB7XG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBhdWRpb05vZGUgPSBuZXcgQXVkaW8oKTtcblxuICAgICAgICAgICAgLy8gTWFyayB0aGlzIEF1ZGlvIG9iamVjdCBhcyB1bmxvY2tlZCB0byBlbnN1cmUgaXQgY2FuIGdldCByZXR1cm5lZFxuICAgICAgICAgICAgLy8gdG8gdGhlIHVubG9ja2VkIHBvb2wgd2hlbiByZWxlYXNlZC5cbiAgICAgICAgICAgIGF1ZGlvTm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgICAvLyBBZGQgdGhlIGF1ZGlvIG5vZGUgdG8gdGhlIHBvb2wuXG4gICAgICAgICAgICBzZWxmLl9yZWxlYXNlSHRtbDVBdWRpbyhhdWRpb05vZGUpO1xuICAgICAgICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBMb29wIHRocm91Z2ggYW55IGFzc2lnbmVkIGF1ZGlvIG5vZGVzIGFuZCB1bmxvY2sgdGhlbS5cbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCFzZWxmLl9ob3dsc1tpXS5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgIC8vIEdldCBhbGwgb2YgdGhlIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCB1bmxvY2sgdGhlIGF1ZGlvIG5vZGVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbm9kZS5fdW5sb2NrZWQpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmxvYWQoKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEZpeCBBbmRyb2lkIGNhbiBub3QgcGxheSBpbiBzdXNwZW5kIHN0YXRlLlxuICAgICAgICBzZWxmLl9hdXRvUmVzdW1lKCk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGFuIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgdmFyIHNvdXJjZSA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gc2VsZi5fc2NyYXRjaEJ1ZmZlcjtcbiAgICAgICAgc291cmNlLmNvbm5lY3Qoc2VsZi5jdHguZGVzdGluYXRpb24pO1xuXG4gICAgICAgIC8vIFBsYXkgdGhlIGVtcHR5IGJ1ZmZlci5cbiAgICAgICAgaWYgKHR5cGVvZiBzb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc291cmNlLm5vdGVPbigwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzb3VyY2Uuc3RhcnQoMCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDYWxsaW5nIHJlc3VtZSgpIG9uIGEgc3RhY2sgaW5pdGlhdGVkIGJ5IHVzZXIgZ2VzdHVyZSBpcyB3aGF0IGFjdHVhbGx5IHVubG9ja3MgdGhlIGF1ZGlvIG9uIEFuZHJvaWQgQ2hyb21lID49IDU1LlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICAgIHNlbGYuY3R4LnJlc3VtZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0dXAgYSB0aW1lb3V0IHRvIGNoZWNrIHRoYXQgd2UgYXJlIHVubG9ja2VkIG9uIHRoZSBuZXh0IGV2ZW50IGxvb3AuXG4gICAgICAgIHNvdXJjZS5vbmVuZGVkID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc291cmNlLmRpc2Nvbm5lY3QoMCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHVubG9ja2VkIHN0YXRlIGFuZCBwcmV2ZW50IHRoaXMgY2hlY2sgZnJvbSBoYXBwZW5pbmcgYWdhaW4uXG4gICAgICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgdGhlIHRvdWNoIHN0YXJ0IGxpc3RlbmVyLlxuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCdjbGljaycsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgICAgICAvLyBMZXQgYWxsIHNvdW5kcyBrbm93IHRoYXQgYXVkaW8gaGFzIGJlZW4gdW5sb2NrZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgndW5sb2NrJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgYSB0b3VjaCBzdGFydCBsaXN0ZW5lciB0byBhdHRlbXB0IGFuIHVubG9jayBpbi5cbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoc3RhcnQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigndG91Y2hlbmQnLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgZG9jdW1lbnQuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHVubG9jaywgdHJ1ZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQgYW4gdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0IGZyb20gdGhlIHBvb2wuIElmIG5vbmUgYXJlIGxlZnQsXG4gICAgICogcmV0dXJuIGEgbmV3IEF1ZGlvIG9iamVjdCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAqIEByZXR1cm4ge0F1ZGlvfSBIVE1MNSBBdWRpbyBvYmplY3QuXG4gICAgICovXG4gICAgX29idGFpbkh0bWw1QXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gUmV0dXJuIHRoZSBuZXh0IG9iamVjdCBmcm9tIHRoZSBwb29sIGlmIG9uZSBleGlzdHMuXG4gICAgICBpZiAoc2VsZi5faHRtbDVBdWRpb1Bvb2wubGVuZ3RoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wb3AoKTtcbiAgICAgIH1cblxuICAgICAgLy8uQ2hlY2sgaWYgdGhlIGF1ZGlvIGlzIGxvY2tlZCBhbmQgdGhyb3cgYSB3YXJuaW5nLlxuICAgICAgdmFyIHRlc3RQbGF5ID0gbmV3IEF1ZGlvKCkucGxheSgpO1xuICAgICAgaWYgKHRlc3RQbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAodGVzdFBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiB0ZXN0UGxheS50aGVuID09PSAnZnVuY3Rpb24nKSkge1xuICAgICAgICB0ZXN0UGxheS5jYXRjaChmdW5jdGlvbigpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ0hUTUw1IEF1ZGlvIHBvb2wgZXhoYXVzdGVkLCByZXR1cm5pbmcgcG90ZW50aWFsbHkgbG9ja2VkIGF1ZGlvIG9iamVjdC4nKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBuZXcgQXVkaW8oKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGFjdGl2YXRlZCBIVE1MNSBBdWRpbyBvYmplY3QgdG8gdGhlIHBvb2wuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9yZWxlYXNlSHRtbDVBdWRpbzogZnVuY3Rpb24oYXVkaW8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIERvbid0IGFkZCBhdWRpbyB0byB0aGUgcG9vbCBpZiB3ZSBkb24ndCBrbm93IGlmIGl0IGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKGF1ZGlvLl91bmxvY2tlZCkge1xuICAgICAgICBzZWxmLl9odG1sNUF1ZGlvUG9vbC5wdXNoKGF1ZGlvKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgc3VzcGVuZCB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCBhZnRlciBubyBzb3VuZCBoYXMgcGxheWVkIGZvciAzMCBzZWNvbmRzLlxuICAgICAqIFRoaXMgc2F2ZXMgcHJvY2Vzc2luZy9lbmVyZ3kgYW5kIGZpeGVzIHZhcmlvdXMgYnJvd3Nlci1zcGVjaWZpYyBidWdzIHdpdGggYXVkaW8gZ2V0dGluZyBzdHVjay5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9TdXNwZW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kIHx8ICFzZWxmLmN0eCB8fCB0eXBlb2Ygc2VsZi5jdHguc3VzcGVuZCA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2hlY2sgaWYgYW55IHNvdW5kcyBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgZm9yICh2YXIgaj0wOyBqPHNlbGYuX2hvd2xzW2ldLl9zb3VuZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3NvdW5kc1tqXS5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBzb3VuZCBoYXMgcGxheWVkIGFmdGVyIDMwIHNlY29uZHMsIHN1c3BlbmQgdGhlIGNvbnRleHQuXG4gICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICBpZiAoIXNlbGYuYXV0b1N1c3BlbmQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRpbmcnO1xuXG4gICAgICAgIC8vIEhhbmRsZSB1cGRhdGluZyB0aGUgc3RhdGUgb2YgdGhlIGF1ZGlvIGNvbnRleHQgYWZ0ZXIgc3VzcGVuZGluZy5cbiAgICAgICAgdmFyIGhhbmRsZVN1c3BlbnNpb24gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3N1c3BlbmRlZCc7XG5cbiAgICAgICAgICBpZiAoc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kKSB7XG4gICAgICAgICAgICBkZWxldGUgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kO1xuICAgICAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcblxuICAgICAgICAvLyBFaXRoZXIgdGhlIHN0YXRlIGdldHMgc3VzcGVuZGVkIG9yIGl0IGlzIGludGVycnVwdGVkLlxuICAgICAgICAvLyBFaXRoZXIgd2F5LCB3ZSBuZWVkIHRvIHVwZGF0ZSB0aGUgc3RhdGUgdG8gc3VzcGVuZGVkLlxuICAgICAgICBzZWxmLmN0eC5zdXNwZW5kKCkudGhlbihoYW5kbGVTdXNwZW5zaW9uLCBoYW5kbGVTdXNwZW5zaW9uKTtcbiAgICAgIH0sIDMwMDAwKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEF1dG9tYXRpY2FsbHkgcmVzdW1lIHRoZSBXZWIgQXVkaW8gQXVkaW9Db250ZXh0IHdoZW4gYSBuZXcgc291bmQgaXMgcGxheWVkLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfYXV0b1Jlc3VtZTogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnJlc3VtZSA9PT0gJ3VuZGVmaW5lZCcgfHwgIUhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSAhPT0gJ2ludGVycnVwdGVkJyAmJiBzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgIHNlbGYuX3N1c3BlbmRUaW1lciA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8IHNlbGYuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBzZWxmLmN0eC5zdGF0ZSA9PT0gJ2ludGVycnVwdGVkJykge1xuICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKS50aGVuKGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RhdGUgPSAncnVubmluZyc7XG5cbiAgICAgICAgICAvLyBFbWl0IHRvIGFsbCBIb3dscyB0aGF0IHRoZSBhdWRpbyBoYXMgcmVzdW1lZC5cbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAgIHNlbGYuX2hvd2xzW2ldLl9lbWl0KCdyZXN1bWUnKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIGlmIChzZWxmLl9zdXNwZW5kVGltZXIpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuc3RhdGUgPT09ICdzdXNwZW5kaW5nJykge1xuICAgICAgICBzZWxmLl9yZXN1bWVBZnRlclN1c3BlbmQgPSB0cnVlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG4gIH07XG5cbiAgLy8gU2V0dXAgdGhlIGdsb2JhbCBhdWRpbyBjb250cm9sbGVyLlxuICB2YXIgSG93bGVyID0gbmV3IEhvd2xlckdsb2JhbCgpO1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYW4gYXVkaW8gZ3JvdXAgY29udHJvbGxlci5cbiAgICogQHBhcmFtIHtPYmplY3R9IG8gUGFzc2VkIGluIHByb3BlcnRpZXMgZm9yIHRoaXMgZ3JvdXAuXG4gICAqL1xuICB2YXIgSG93bCA9IGZ1bmN0aW9uKG8pIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBUaHJvdyBhbiBlcnJvciBpZiBubyBzb3VyY2UgaXMgcHJvdmlkZWQuXG4gICAgaWYgKCFvLnNyYyB8fCBvLnNyYy5sZW5ndGggPT09IDApIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ0FuIGFycmF5IG9mIHNvdXJjZSBmaWxlcyBtdXN0IGJlIHBhc3NlZCB3aXRoIGFueSBuZXcgSG93bC4nKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBzZWxmLmluaXQobyk7XG4gIH07XG4gIEhvd2wucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgSG93bCBncm91cCBvYmplY3QuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB3ZSBkb24ndCBoYXZlIGFuIEF1ZGlvQ29udGV4dCBjcmVhdGVkIHlldCwgcnVuIHRoZSBzZXR1cC5cbiAgICAgIGlmICghSG93bGVyLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fYXV0b3BsYXkgPSBvLmF1dG9wbGF5IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fZm9ybWF0ID0gKHR5cGVvZiBvLmZvcm1hdCAhPT0gJ3N0cmluZycpID8gby5mb3JtYXQgOiBbby5mb3JtYXRdO1xuICAgICAgc2VsZi5faHRtbDUgPSBvLmh0bWw1IHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbXV0ZWQgPSBvLm11dGUgfHwgZmFsc2U7XG4gICAgICBzZWxmLl9sb29wID0gby5sb29wIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fcG9vbCA9IG8ucG9vbCB8fCA1O1xuICAgICAgc2VsZi5fcHJlbG9hZCA9ICh0eXBlb2Ygby5wcmVsb2FkID09PSAnYm9vbGVhbicgfHwgby5wcmVsb2FkID09PSAnbWV0YWRhdGEnKSA/IG8ucHJlbG9hZCA6IHRydWU7XG4gICAgICBzZWxmLl9yYXRlID0gby5yYXRlIHx8IDE7XG4gICAgICBzZWxmLl9zcHJpdGUgPSBvLnNwcml0ZSB8fCB7fTtcbiAgICAgIHNlbGYuX3NyYyA9ICh0eXBlb2Ygby5zcmMgIT09ICdzdHJpbmcnKSA/IG8uc3JjIDogW28uc3JjXTtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IG8udm9sdW1lICE9PSB1bmRlZmluZWQgPyBvLnZvbHVtZSA6IDE7XG4gICAgICBzZWxmLl94aHIgPSB7XG4gICAgICAgIG1ldGhvZDogby54aHIgJiYgby54aHIubWV0aG9kID8gby54aHIubWV0aG9kIDogJ0dFVCcsXG4gICAgICAgIGhlYWRlcnM6IG8ueGhyICYmIG8ueGhyLmhlYWRlcnMgPyBvLnhoci5oZWFkZXJzIDogbnVsbCxcbiAgICAgICAgd2l0aENyZWRlbnRpYWxzOiBvLnhociAmJiBvLnhoci53aXRoQ3JlZGVudGlhbHMgPyBvLnhoci53aXRoQ3JlZGVudGlhbHMgOiBmYWxzZSxcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGFsbCBvdGhlciBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IDA7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYuX2VuZFRpbWVycyA9IHt9O1xuICAgICAgc2VsZi5fcXVldWUgPSBbXTtcbiAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uZW5kID0gby5vbmVuZCA/IFt7Zm46IG8ub25lbmR9XSA6IFtdO1xuICAgICAgc2VsZi5fb25mYWRlID0gby5vbmZhZGUgPyBbe2ZuOiBvLm9uZmFkZX1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWQgPSBvLm9ubG9hZCA/IFt7Zm46IG8ub25sb2FkfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ubG9hZGVycm9yID0gby5vbmxvYWRlcnJvciA/IFt7Zm46IG8ub25sb2FkZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wbGF5ZXJyb3IgPSBvLm9ucGxheWVycm9yID8gW3tmbjogby5vbnBsYXllcnJvcn1dIDogW107XG4gICAgICBzZWxmLl9vbnBhdXNlID0gby5vbnBhdXNlID8gW3tmbjogby5vbnBhdXNlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheSA9IG8ub25wbGF5ID8gW3tmbjogby5vbnBsYXl9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zdG9wID0gby5vbnN0b3AgPyBbe2ZuOiBvLm9uc3RvcH1dIDogW107XG4gICAgICBzZWxmLl9vbm11dGUgPSBvLm9ubXV0ZSA/IFt7Zm46IG8ub25tdXRlfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udm9sdW1lID0gby5vbnZvbHVtZSA/IFt7Zm46IG8ub252b2x1bWV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yYXRlID0gby5vbnJhdGUgPyBbe2ZuOiBvLm9ucmF0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnNlZWsgPSBvLm9uc2VlayA/IFt7Zm46IG8ub25zZWVrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29udW5sb2NrID0gby5vbnVubG9jayA/IFt7Zm46IG8ub251bmxvY2t9XSA6IFtdO1xuICAgICAgc2VsZi5fb25yZXN1bWUgPSBbXTtcblxuICAgICAgLy8gV2ViIEF1ZGlvIG9yIEhUTUw1IEF1ZGlvP1xuICAgICAgc2VsZi5fd2ViQXVkaW8gPSBIb3dsZXIudXNpbmdXZWJBdWRpbyAmJiAhc2VsZi5faHRtbDU7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgdHJ5IHRvIGVuYWJsZSBhdWRpby5cbiAgICAgIGlmICh0eXBlb2YgSG93bGVyLmN0eCAhPT0gJ3VuZGVmaW5lZCcgJiYgSG93bGVyLmN0eCAmJiBIb3dsZXIuYXV0b1VubG9jaykge1xuICAgICAgICBIb3dsZXIuX3VubG9ja0F1ZGlvKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEtlZXAgdHJhY2sgb2YgdGhpcyBIb3dsIGdyb3VwIGluIHRoZSBnbG9iYWwgY29udHJvbGxlci5cbiAgICAgIEhvd2xlci5faG93bHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gSWYgdGhleSBzZWxlY3RlZCBhdXRvcGxheSwgYWRkIGEgcGxheSBldmVudCB0byB0aGUgbG9hZCBxdWV1ZS5cbiAgICAgIGlmIChzZWxmLl9hdXRvcGxheSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BsYXknLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBsYXkoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VyY2UgZmlsZSB1bmxlc3Mgb3RoZXJ3aXNlIHNwZWNpZmllZC5cbiAgICAgIGlmIChzZWxmLl9wcmVsb2FkICYmIHNlbGYuX3ByZWxvYWQgIT09ICdub25lJykge1xuICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIExvYWQgdGhlIGF1ZGlvIGZpbGUuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIGxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHVybCA9IG51bGw7XG5cbiAgICAgIC8vIElmIG5vIGF1ZGlvIGlzIGF2YWlsYWJsZSwgcXVpdCBpbW1lZGlhdGVseS5cbiAgICAgIGlmIChIb3dsZXIubm9BdWRpbykge1xuICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnTm8gYXVkaW8gc3VwcG9ydC4nKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgb3VyIHNvdXJjZSBpcyBpbiBhbiBhcnJheS5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5fc3JjID09PSAnc3RyaW5nJykge1xuICAgICAgICBzZWxmLl9zcmMgPSBbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIHRoZSBzb3VyY2VzIGFuZCBwaWNrIHRoZSBmaXJzdCBvbmUgdGhhdCBpcyBjb21wYXRpYmxlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NyYy5sZW5ndGg7IGkrKykge1xuICAgICAgICB2YXIgZXh0LCBzdHI7XG5cbiAgICAgICAgaWYgKHNlbGYuX2Zvcm1hdCAmJiBzZWxmLl9mb3JtYXRbaV0pIHtcbiAgICAgICAgICAvLyBJZiBhbiBleHRlbnNpb24gd2FzIHNwZWNpZmllZCwgdXNlIHRoYXQgaW5zdGVhZC5cbiAgICAgICAgICBleHQgPSBzZWxmLl9mb3JtYXRbaV07XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VyY2UgaXMgYSBzdHJpbmcuXG4gICAgICAgICAgc3RyID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGlmICh0eXBlb2Ygc3RyICE9PSAnc3RyaW5nJykge1xuICAgICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vbi1zdHJpbmcgZm91bmQgaW4gc2VsZWN0ZWQgYXVkaW8gc291cmNlcyAtIGlnbm9yaW5nLicpO1xuICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gRXh0cmFjdCB0aGUgZmlsZSBleHRlbnNpb24gZnJvbSB0aGUgVVJMIG9yIGJhc2U2NCBkYXRhIFVSSS5cbiAgICAgICAgICBleHQgPSAvXmRhdGE6YXVkaW9cXC8oW147LF0rKTsvaS5leGVjKHN0cik7XG4gICAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IC9cXC4oW14uXSspJC8uZXhlYyhzdHIuc3BsaXQoJz8nLCAxKVswXSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKGV4dCkge1xuICAgICAgICAgICAgZXh0ID0gZXh0WzFdLnRvTG93ZXJDYXNlKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9nIGEgd2FybmluZyBpZiBubyBleHRlbnNpb24gd2FzIGZvdW5kLlxuICAgICAgICBpZiAoIWV4dCkge1xuICAgICAgICAgIGNvbnNvbGUud2FybignTm8gZmlsZSBleHRlbnNpb24gd2FzIGZvdW5kLiBDb25zaWRlciB1c2luZyB0aGUgXCJmb3JtYXRcIiBwcm9wZXJ0eSBvciBzcGVjaWZ5IGFuIGV4dGVuc2lvbi4nKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoaXMgZXh0ZW5zaW9uIGlzIGF2YWlsYWJsZS5cbiAgICAgICAgaWYgKGV4dCAmJiBIb3dsZXIuY29kZWNzKGV4dCkpIHtcbiAgICAgICAgICB1cmwgPSBzZWxmLl9zcmNbaV07XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKCF1cmwpIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGNvZGVjIHN1cHBvcnQgZm9yIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fc3JjID0gdXJsO1xuICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgIC8vIElmIHRoZSBob3N0aW5nIHBhZ2UgaXMgSFRUUFMgYW5kIHRoZSBzb3VyY2UgaXNuJ3QsXG4gICAgICAvLyBkcm9wIGRvd24gdG8gSFRNTDUgQXVkaW8gdG8gYXZvaWQgTWl4ZWQgQ29udGVudCBlcnJvcnMuXG4gICAgICBpZiAod2luZG93LmxvY2F0aW9uLnByb3RvY29sID09PSAnaHR0cHM6JyAmJiB1cmwuc2xpY2UoMCwgNSkgPT09ICdodHRwOicpIHtcbiAgICAgICAgc2VsZi5faHRtbDUgPSB0cnVlO1xuICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBDcmVhdGUgYSBuZXcgc291bmQgb2JqZWN0IGFuZCBhZGQgaXQgdG8gdGhlIHBvb2wuXG4gICAgICBuZXcgU291bmQoc2VsZik7XG5cbiAgICAgIC8vIExvYWQgYW5kIGRlY29kZSB0aGUgYXVkaW8gZGF0YSBmb3IgcGxheWJhY2suXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgbG9hZEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBsYXkgYSBzb3VuZCBvciByZXN1bWUgcHJldmlvdXMgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7U3RyaW5nL051bWJlcn0gc3ByaXRlICAgU3ByaXRlIG5hbWUgZm9yIHNwcml0ZSBwbGF5YmFjayBvciBzb3VuZCBpZCB0byBjb250aW51ZSBwcmV2aW91cy5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpbnRlcm5hbCBJbnRlcm5hbCBVc2U6IHRydWUgcHJldmVudHMgZXZlbnQgZmlyaW5nLlxuICAgICAqIEByZXR1cm4ge051bWJlcn0gICAgICAgICAgU291bmQgSUQuXG4gICAgICovXG4gICAgcGxheTogZnVuY3Rpb24oc3ByaXRlLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGlkID0gbnVsbDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIGlmIGEgc3ByaXRlLCBzb3VuZCBpZCBvciBub3RoaW5nIHdhcyBwYXNzZWRcbiAgICAgIGlmICh0eXBlb2Ygc3ByaXRlID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IHNwcml0ZTtcbiAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3N0cmluZycgJiYgc2VsZi5fc3RhdGUgPT09ICdsb2FkZWQnICYmICFzZWxmLl9zcHJpdGVbc3ByaXRlXSkge1xuICAgICAgICAvLyBJZiB0aGUgcGFzc2VkIHNwcml0ZSBkb2Vzbid0IGV4aXN0LCBkbyBub3RoaW5nLlxuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gVXNlIHRoZSBkZWZhdWx0IHNvdW5kIHNwcml0ZSAocGxheXMgdGhlIGZ1bGwgYXVkaW8gbGVuZ3RoKS5cbiAgICAgICAgc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBzaW5nbGUgcGF1c2VkIHNvdW5kIHRoYXQgaXNuJ3QgZW5kZWQuXG4gICAgICAgIC8vIElmIHRoZXJlIGlzLCBwbGF5IHRoYXQgc291bmQuIElmIG5vdCwgY29udGludWUgYXMgdXN1YWwuXG4gICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICB2YXIgbnVtID0gMDtcbiAgICAgICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9wYXVzZWQgJiYgIXNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICAgICAgbnVtKys7XG4gICAgICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzW2ldLl9pZDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAobnVtID09PSAxKSB7XG4gICAgICAgICAgICBzcHJpdGUgPSBudWxsO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBpZCA9IG51bGw7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEdldCB0aGUgc2VsZWN0ZWQgbm9kZSwgb3IgZ2V0IG9uZSBmcm9tIHRoZSBwb29sLlxuICAgICAgdmFyIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5faW5hY3RpdmVTb3VuZCgpO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgIGlmICghc291bmQpIHtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9XG5cbiAgICAgIC8vIFNlbGVjdCB0aGUgc3ByaXRlIGRlZmluaXRpb24uXG4gICAgICBpZiAoaWQgJiYgIXNwcml0ZSkge1xuICAgICAgICBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlIHx8ICdfX2RlZmF1bHQnO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgd2UgbXVzdCB3YWl0IHRvIGdldCB0aGUgYXVkaW8ncyBkdXJhdGlvbi5cbiAgICAgIC8vIFdlIGFsc28gbmVlZCB0byB3YWl0IHRvIG1ha2Ugc3VyZSB3ZSBkb24ndCBydW4gaW50byByYWNlIGNvbmRpdGlvbnMgd2l0aFxuICAgICAgLy8gdGhlIG9yZGVyIG9mIGZ1bmN0aW9uIGNhbGxzLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICAvLyBTZXQgdGhlIHNwcml0ZSB2YWx1ZSBvbiB0aGlzIHNvdW5kLlxuICAgICAgICBzb3VuZC5fc3ByaXRlID0gc3ByaXRlO1xuXG4gICAgICAgIC8vIE1hcmsgdGhpcyBzb3VuZCBhcyBub3QgZW5kZWQgaW4gY2FzZSBhbm90aGVyIHNvdW5kIGlzIHBsYXllZCBiZWZvcmUgdGhpcyBvbmUgbG9hZHMuXG4gICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAgIC8vIEFkZCB0aGUgc291bmQgdG8gdGhlIHF1ZXVlIHRvIGJlIHBsYXllZCBvbiBsb2FkLlxuICAgICAgICB2YXIgc291bmRJZCA9IHNvdW5kLl9pZDtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KHNvdW5kSWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kSWQ7XG4gICAgICB9XG5cbiAgICAgIC8vIERvbid0IHBsYXkgdGhlIHNvdW5kIGlmIGFuIGlkIHdhcyBwYXNzZWQgYW5kIGl0IGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgIGlmIChpZCAmJiAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAvLyBUcmlnZ2VyIHRoZSBwbGF5IGV2ZW50LCBpbiBvcmRlciB0byBrZWVwIGl0ZXJhdGluZyB0aHJvdWdoIHF1ZXVlLlxuICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCdwbGF5Jyk7XG4gICAgICAgIH1cblxuICAgICAgICByZXR1cm4gc291bmQuX2lkO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIEF1ZGlvQ29udGV4dCBpc24ndCBzdXNwZW5kZWQsIGFuZCByZXN1bWUgaXQgaWYgaXQgaXMuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgSG93bGVyLl9hdXRvUmVzdW1lKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIERldGVybWluZSBob3cgbG9uZyB0byBwbGF5IGZvciBhbmQgd2hlcmUgdG8gc3RhcnQgcGxheWluZy5cbiAgICAgIHZhciBzZWVrID0gTWF0aC5tYXgoMCwgc291bmQuX3NlZWsgPiAwID8gc291bmQuX3NlZWsgOiBzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSAvIDEwMDApO1xuICAgICAgdmFyIGR1cmF0aW9uID0gTWF0aC5tYXgoMCwgKChzZWxmLl9zcHJpdGVbc3ByaXRlXVswXSArIHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzFdKSAvIDEwMDApIC0gc2Vlayk7XG4gICAgICB2YXIgdGltZW91dCA9IChkdXJhdGlvbiAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgdmFyIHN0YXJ0ID0gc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwO1xuICAgICAgdmFyIHN0b3AgPSAoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwO1xuICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgLy8gTWFyayB0aGUgc291bmQgYXMgZW5kZWQgaW5zdGFudGx5IHNvIHRoYXQgdGhpcyBhc3luYyBwbGF5YmFja1xuICAgICAgLy8gZG9lc24ndCBnZXQgZ3JhYmJlZCBieSBhbm90aGVyIGNhbGwgdG8gcGxheSB3aGlsZSB0aGlzIG9uZSB3YWl0cyB0byBzdGFydC5cbiAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuXG4gICAgICAvLyBVcGRhdGUgdGhlIHBhcmFtZXRlcnMgb2YgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNldFBhcmFtcyA9IGZ1bmN0aW9uKCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gZmFsc2U7XG4gICAgICAgIHNvdW5kLl9zZWVrID0gc2VlaztcbiAgICAgICAgc291bmQuX3N0YXJ0ID0gc3RhcnQ7XG4gICAgICAgIHNvdW5kLl9zdG9wID0gc3RvcDtcbiAgICAgICAgc291bmQuX2xvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG4gICAgICB9O1xuXG4gICAgICAvLyBFbmQgdGhlIHNvdW5kIGluc3RhbnRseSBpZiBzZWVrIGlzIGF0IHRoZSBlbmQuXG4gICAgICBpZiAoc2VlayA+PSBzdG9wKSB7XG4gICAgICAgIHNlbGYuX2VuZGVkKHNvdW5kKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBCZWdpbiB0aGUgYWN0dWFsIHBsYXliYWNrLlxuICAgICAgdmFyIG5vZGUgPSBzb3VuZC5fbm9kZTtcbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBXZWIgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5V2ViQXVkaW8gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgIHNlbGYuX3JlZnJlc2hCdWZmZXIoc291bmQpO1xuXG4gICAgICAgICAgLy8gU2V0dXAgdGhlIHBsYXliYWNrIHBhcmFtcy5cbiAgICAgICAgICB2YXIgdm9sID0gKHNvdW5kLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCkgPyAwIDogc291bmQuX3ZvbHVtZTtcbiAgICAgICAgICBub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICAgIC8vIFBsYXkgdGhlIHNvdW5kIHVzaW5nIHRoZSBzdXBwb3J0ZWQgbWV0aG9kLlxuICAgICAgICAgIGlmICh0eXBlb2Ygbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICBzb3VuZC5fbG9vcCA/IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIDg2NDAwKSA6IG5vZGUuYnVmZmVyU291cmNlLm5vdGVHcmFpbk9uKDAsIHNlZWssIGR1cmF0aW9uKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5zdGFydCgwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gU3RhcnQgYSBuZXcgdGltZXIgaWYgbm9uZSBpcyBwcmVzZW50LlxuICAgICAgICAgIGlmICh0aW1lb3V0ICE9PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICB9LCAwKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgaWYgKEhvd2xlci5zdGF0ZSA9PT0gJ3J1bm5pbmcnICYmIEhvd2xlci5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgICBwbGF5V2ViQXVkaW8oKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgYXVkaW8gY29udGV4dCB0byByZXN1bWUgYmVmb3JlIHBsYXlpbmcuXG4gICAgICAgICAgc2VsZi5vbmNlKCdyZXN1bWUnLCBwbGF5V2ViQXVkaW8pO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBGaXJlIHRoaXMgd2hlbiB0aGUgc291bmQgaXMgcmVhZHkgdG8gcGxheSB0byBiZWdpbiBIVE1MNSBBdWRpbyBwbGF5YmFjay5cbiAgICAgICAgdmFyIHBsYXlIdG1sNSA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIG5vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIG5vZGUubXV0ZWQgPSBzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgSG93bGVyLl9tdXRlZCB8fCBub2RlLm11dGVkO1xuICAgICAgICAgIG5vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICBub2RlLnBsYXliYWNrUmF0ZSA9IHNvdW5kLl9yYXRlO1xuXG4gICAgICAgICAgLy8gU29tZSBicm93c2VycyB3aWxsIHRocm93IGFuIGVycm9yIGlmIHRoaXMgaXMgY2FsbGVkIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgdmFyIHBsYXkgPSBub2RlLnBsYXkoKTtcblxuICAgICAgICAgICAgLy8gU3VwcG9ydCBvbGRlciBicm93c2VycyB0aGF0IGRvbid0IHN1cHBvcnQgcHJvbWlzZXMsIGFuZCB0aHVzIGRvbid0IGhhdmUgdGhpcyBpc3N1ZS5cbiAgICAgICAgICAgIGlmIChwbGF5ICYmIHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiAocGxheSBpbnN0YW5jZW9mIFByb21pc2UgfHwgdHlwZW9mIHBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgICAgICAgLy8gSW1wbGVtZW50cyBhIGxvY2sgdG8gcHJldmVudCBET01FeGNlcHRpb246IFRoZSBwbGF5KCkgcmVxdWVzdCB3YXMgaW50ZXJydXB0ZWQgYnkgYSBjYWxsIHRvIHBhdXNlKCkuXG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gdHJ1ZTtcblxuICAgICAgICAgICAgICAvLyBTZXQgcGFyYW0gdmFsdWVzIGltbWVkaWF0ZWx5LlxuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcblxuICAgICAgICAgICAgICAvLyBSZWxlYXNlcyB0aGUgbG9jayBhbmQgZXhlY3V0ZXMgcXVldWVkIGFjdGlvbnMuXG4gICAgICAgICAgICAgIHBsYXlcbiAgICAgICAgICAgICAgICAudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgICAgICBub2RlLl91bmxvY2tlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgfSlcbiAgICAgICAgICAgICAgICAuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG5cbiAgICAgICAgICAgICAgICAgIC8vIFJlc2V0IHRoZSBlbmRlZCBhbmQgcGF1c2VkIHZhbHVlcy5cbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3BsYXlMb2NrID0gZmFsc2U7XG4gICAgICAgICAgICAgIHNldFBhcmFtcygpO1xuICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dGluZyByYXRlIGJlZm9yZSBwbGF5aW5nIHdvbid0IHdvcmsgaW4gSUUsIHNvIHdlIHNldCBpdCBhZ2FpbiBoZXJlLlxuICAgICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgICAgLy8gSWYgdGhlIG5vZGUgaXMgc3RpbGwgcGF1c2VkLCB0aGVuIHdlIGNhbiBhc3N1bWUgdGhlcmUgd2FzIGEgcGxheWJhY2sgaXNzdWUuXG4gICAgICAgICAgICBpZiAobm9kZS5wYXVzZWQpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheWVycm9yJywgc291bmQuX2lkLCAnUGxheWJhY2sgd2FzIHVuYWJsZSB0byBzdGFydC4gVGhpcyBpcyBtb3N0IGNvbW1vbmx5IGFuIGlzc3VlICcgK1xuICAgICAgICAgICAgICAgICdvbiBtb2JpbGUgZGV2aWNlcyBhbmQgQ2hyb21lIHdoZXJlIHBsYXliYWNrIHdhcyBub3Qgd2l0aGluIGEgdXNlciBpbnRlcmFjdGlvbi4nKTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBTZXR1cCB0aGUgZW5kIHRpbWVyIG9uIHNwcml0ZXMgb3IgbGlzdGVuIGZvciB0aGUgZW5kZWQgZXZlbnQuXG4gICAgICAgICAgICBpZiAoc3ByaXRlICE9PSAnX19kZWZhdWx0JyB8fCBzb3VuZC5fbG9vcCkge1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgICAvLyBGaXJlIGVuZGVkIG9uIHRoaXMgYXVkaW8gbm9kZS5cbiAgICAgICAgICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG5cbiAgICAgICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgICAgIG5vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSwgZmFsc2UpO1xuICAgICAgICAgICAgICB9O1xuICAgICAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gSWYgdGhpcyBpcyBzdHJlYW1pbmcgYXVkaW8sIG1ha2Ugc3VyZSB0aGUgc3JjIGlzIHNldCBhbmQgbG9hZCBhZ2Fpbi5cbiAgICAgICAgaWYgKG5vZGUuc3JjID09PSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnKSB7XG4gICAgICAgICAgbm9kZS5zcmMgPSBzZWxmLl9zcmM7XG4gICAgICAgICAgbm9kZS5sb2FkKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBQbGF5IGltbWVkaWF0ZWx5IGlmIHJlYWR5LCBvciB3YWl0IGZvciB0aGUgJ2NhbnBsYXl0aHJvdWdoJ2UgdmVudC5cbiAgICAgICAgdmFyIGxvYWRlZE5vUmVhZHlTdGF0ZSA9ICh3aW5kb3cgJiYgd2luZG93LmVqZWN0YSkgfHwgKCFub2RlLnJlYWR5U3RhdGUgJiYgSG93bGVyLl9uYXZpZ2F0b3IuaXNDb2Nvb25KUyk7XG4gICAgICAgIGlmIChub2RlLnJlYWR5U3RhdGUgPj0gMyB8fCBsb2FkZWROb1JlYWR5U3RhdGUpIHtcbiAgICAgICAgICBwbGF5SHRtbDUoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fc3RhdGUgPSAnbG9hZGluZyc7XG5cbiAgICAgICAgICB2YXIgbGlzdGVuZXIgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgICAgICBcbiAgICAgICAgICAgIC8vIEJlZ2luIHBsYXliYWNrLlxuICAgICAgICAgICAgcGxheUh0bWw1KCk7XG5cbiAgICAgICAgICAgIC8vIENsZWFyIHRoaXMgbGlzdGVuZXIuXG4gICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG4gICAgICAgICAgfTtcbiAgICAgICAgICBub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIGxpc3RlbmVyLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBDYW5jZWwgdGhlIGVuZCB0aW1lci5cbiAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUGF1c2UgcGxheWJhY2sgYW5kIHNhdmUgY3VycmVudCBwb3NpdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gcGF1c2UgYWxsIGluIGdyb3VwKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHBhdXNlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCBvciBhIHBsYXkoKSBwcm9taXNlIGlzIHBlbmRpbmcsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBwYXVzZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGF1c2UnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBwYXVzZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlbGYuc2VlayhpZHNbaV0pO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmICghc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICAgICAgY29udGludWU7XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5ub3RlT2ZmKDApO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSB8fCBzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGF1c2UoKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXJlIHRoZSBwYXVzZSBldmVudCwgdW5sZXNzIGB0cnVlYCBpcyBwYXNzZWQgYXMgdGhlIDJuZCBhcmd1bWVudC5cbiAgICAgICAgaWYgKCFhcmd1bWVudHNbMV0pIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdwYXVzZScsIHNvdW5kID8gc291bmQuX2lkIDogbnVsbCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0b3AgcGxheWJhY2sgYW5kIHJlc2V0IHRvIHN0YXJ0LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIElEIChlbXB0eSB0byBzdG9wIGFsbCBpbiBncm91cCkuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIHN0b3A6IGZ1bmN0aW9uKGlkLCBpbnRlcm5hbCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHN0b3Agd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3N0b3AnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnN0b3AoaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIHN0b3BwZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIENsZWFyIHRoZSBlbmQgdGltZXIuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRzW2ldKTtcblxuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAvLyBSZXNldCB0aGUgc2VlayBwb3NpdGlvbi5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgIHNvdW5kLl9yYXRlU2VlayA9IDA7XG4gICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcblxuICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291bmQncyBBdWRpb0J1ZmZlclNvdXJjZU5vZGUgaGFzIGJlZW4gY3JlYXRlZC5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnN0b3AoMCk7XG4gICAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYW5CdWZmZXIoc291bmQuX25vZGUpO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG5cbiAgICAgICAgICAgICAgLy8gSWYgdGhpcyBpcyBhIGxpdmUgc3RyZWFtLCBzdG9wIGRvd25sb2FkIG9uY2UgdGhlIGF1ZGlvIGlzIHN0b3BwZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5kdXJhdGlvbiA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmICghaW50ZXJuYWwpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0b3AnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTXV0ZS91bm11dGUgYSBzaW5nbGUgc291bmQgb3IgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gbXV0ZWQgU2V0IHRvIHRydWUgdG8gbXV0ZSBhbmQgZmFsc2UgdG8gdW5tdXRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICAgVGhlIHNvdW5kIElEIHRvIHVwZGF0ZSAob21pdCB0byBtdXRlL3VubXV0ZSBhbGwpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQsIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gbXV0ZSB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdtdXRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5tdXRlKG11dGVkLCBpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgYXBwbHlpbmcgbXV0ZS91bm11dGUgdG8gYWxsIHNvdW5kcywgdXBkYXRlIHRoZSBncm91cCdzIHZhbHVlLlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBtdXRlZCA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgc2VsZi5fbXV0ZWQgPSBtdXRlZDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fbXV0ZWQ7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgbXV0ZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIGFjdGl2ZSBmYWRlIGFuZCBzZXQgdGhlIHZvbHVtZSB0byB0aGUgZW5kIHZhbHVlLlxuICAgICAgICAgIGlmIChzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKHNvdW5kLl9pZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKG11dGVkID8gMCA6IHNvdW5kLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLm11dGVkID0gSG93bGVyLl9tdXRlZCA/IHRydWUgOiBtdXRlZDtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9lbWl0KCdtdXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgdm9sdW1lIG9mIHRoaXMgc291bmQgb3Igb2YgdGhlIEhvd2wgZ3JvdXAuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHZvbHVtZSgpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3Mgdm9sdW1lIHZhbHVlLlxuICAgICAqICAgdm9sdW1lKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgdm9sdW1lLlxuICAgICAqICAgdm9sdW1lKHZvbCkgLT4gU2V0cyB0aGUgdm9sdW1lIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgdm9sdW1lKHZvbCwgaWQpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHZvbHVtZS5cbiAgICAgKi9cbiAgICB2b2x1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgdm9sLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgdmFsdWUgb2YgdGhlIGdyb3Vwcycgdm9sdW1lLlxuICAgICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSB8fCBhcmdzLmxlbmd0aCA9PT0gMiAmJiB0eXBlb2YgYXJnc1sxXSA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHZvbHVtZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IHBhcnNlRmxvYXQoYXJnc1swXSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPj0gMikge1xuICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgb3IgcmV0dXJuIHRoZSBjdXJyZW50IHZvbHVtZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2Ygdm9sICE9PSAndW5kZWZpbmVkJyAmJiB2b2wgPj0gMCAmJiB2b2wgPD0gMSkge1xuICAgICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSB2b2x1bWUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAndm9sdW1lJyxcbiAgICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIHNlbGYudm9sdW1lLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHZvbHVtZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG5cbiAgICAgICAgICAgIC8vIFN0b3AgY3VycmVudGx5IHJ1bm5pbmcgZmFkZXMuXG4gICAgICAgICAgICBpZiAoIWFyZ3NbMl0pIHtcbiAgICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRbaV0pO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gdm9sICogSG93bGVyLnZvbHVtZSgpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCd2b2x1bWUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBpZCA/IHNlbGYuX3NvdW5kQnlJZChpZCkgOiBzZWxmLl9zb3VuZHNbMF07XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl92b2x1bWUgOiAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmFkZSBhIGN1cnJlbnRseSBwbGF5aW5nIHNvdW5kIGJldHdlZW4gdHdvIHZvbHVtZXMgKGlmIG5vIGlkIGlzIHBhc3NlZCwgYWxsIHNvdW5kcyB3aWxsIGZhZGUpLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIChvbWl0IHRvIGZhZGUgYWxsIHNvdW5kcykuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBmYWRlOiBmdW5jdGlvbihmcm9tLCB0bywgbGVuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGZhZGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ2ZhZGUnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLmZhZGUoZnJvbSwgdG8sIGxlbiwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdG8vZnJvbS9sZW4gdmFsdWVzIGFyZSBudW1iZXJzLlxuICAgICAgZnJvbSA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQoZnJvbSkpLCAxKTtcbiAgICAgIHRvID0gTWF0aC5taW4oTWF0aC5tYXgoMCwgcGFyc2VGbG9hdCh0bykpLCAxKTtcbiAgICAgIGxlbiA9IHBhcnNlRmxvYXQobGVuKTtcblxuICAgICAgLy8gU2V0IHRoZSB2b2x1bWUgdG8gdGhlIHN0YXJ0IHBvc2l0aW9uLlxuICAgICAgc2VsZi52b2x1bWUoZnJvbSwgaWQpO1xuXG4gICAgICAvLyBGYWRlIHRoZSB2b2x1bWUgb2Ygb25lIG9yIGFsbCBzb3VuZHMuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBsaW5lYXIgZmFkZSBvciBmYWxsIGJhY2sgdG8gdGltZW91dHMgd2l0aCBIVE1MNSBBdWRpby5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gU3RvcCB0aGUgcHJldmlvdXMgZmFkZSBpZiBubyBzcHJpdGUgaXMgYmVpbmcgdXNlZCAob3RoZXJ3aXNlLCB2b2x1bWUgaGFuZGxlcyB0aGlzKS5cbiAgICAgICAgICBpZiAoIWlkKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8sIGxldCB0aGUgbmF0aXZlIG1ldGhvZHMgZG8gdGhlIGFjdHVhbCBmYWRlLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICB2YXIgY3VycmVudFRpbWUgPSBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICAgICAgdmFyIGVuZCA9IGN1cnJlbnRUaW1lICsgKGxlbiAvIDEwMDApO1xuICAgICAgICAgICAgc291bmQuX3ZvbHVtZSA9IGZyb207XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKGZyb20sIGN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodG8sIGVuZCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fc3RhcnRGYWRlSW50ZXJ2YWwoc291bmQsIGZyb20sIHRvLCBsZW4sIGlkc1tpXSwgdHlwZW9mIGlkID09PSAndW5kZWZpbmVkJyk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFN0YXJ0cyB0aGUgaW50ZXJuYWwgaW50ZXJ2YWwgdG8gZmFkZSBhIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gc291bmQgUmVmZXJlbmNlIHRvIHNvdW5kIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBmcm9tIFRoZSB2YWx1ZSB0byBmYWRlIGZyb20gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gdG8gICBUaGUgdm9sdW1lIHRvIGZhZGUgdG8gKDAuMCB0byAxLjApLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbGVuICBUaW1lIGluIG1pbGxpc2Vjb25kcyB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgICBUaGUgc291bmQgaWQgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBpc0dyb3VwICAgSWYgdHJ1ZSwgc2V0IHRoZSB2b2x1bWUgb24gdGhlIGdyb3VwLlxuICAgICAqL1xuICAgIF9zdGFydEZhZGVJbnRlcnZhbDogZnVuY3Rpb24oc291bmQsIGZyb20sIHRvLCBsZW4sIGlkLCBpc0dyb3VwKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgdm9sID0gZnJvbTtcbiAgICAgIHZhciBkaWZmID0gdG8gLSBmcm9tO1xuICAgICAgdmFyIHN0ZXBzID0gTWF0aC5hYnMoZGlmZiAvIDAuMDEpO1xuICAgICAgdmFyIHN0ZXBMZW4gPSBNYXRoLm1heCg0LCAoc3RlcHMgPiAwKSA/IGxlbiAvIHN0ZXBzIDogbGVuKTtcbiAgICAgIHZhciBsYXN0VGljayA9IERhdGUubm93KCk7XG5cbiAgICAgIC8vIFN0b3JlIHRoZSB2YWx1ZSBiZWluZyBmYWRlZCB0by5cbiAgICAgIHNvdW5kLl9mYWRlVG8gPSB0bztcblxuICAgICAgLy8gVXBkYXRlIHRoZSB2b2x1bWUgdmFsdWUgb24gZWFjaCBpbnRlcnZhbCB0aWNrLlxuICAgICAgc291bmQuX2ludGVydmFsID0gc2V0SW50ZXJ2YWwoZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIGJhc2VkIG9uIHRoZSB0aW1lIHNpbmNlIHRoZSBsYXN0IHRpY2suXG4gICAgICAgIHZhciB0aWNrID0gKERhdGUubm93KCkgLSBsYXN0VGljaykgLyBsZW47XG4gICAgICAgIGxhc3RUaWNrID0gRGF0ZS5ub3coKTtcbiAgICAgICAgdm9sICs9IGRpZmYgKiB0aWNrO1xuXG4gICAgICAgIC8vIFJvdW5kIHRvIHdpdGhpbiAyIGRlY2ltYWwgcG9pbnRzLlxuICAgICAgICB2b2wgPSBNYXRoLnJvdW5kKHZvbCAqIDEwMCkgLyAxMDA7XG5cbiAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSB2b2x1bWUgaXMgaW4gdGhlIHJpZ2h0IGJvdW5kcy5cbiAgICAgICAgaWYgKGRpZmYgPCAwKSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5tYXgodG8sIHZvbCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdm9sID0gTWF0aC5taW4odG8sIHZvbCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGFuZ2UgdGhlIHZvbHVtZS5cbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBzZWxmLnZvbHVtZSh2b2wsIHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwJ3Mgdm9sdW1lLlxuICAgICAgICBpZiAoaXNHcm91cCkge1xuICAgICAgICAgIHNlbGYuX3ZvbHVtZSA9IHZvbDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFdoZW4gdGhlIGZhZGUgaXMgY29tcGxldGUsIHN0b3AgaXQgYW5kIGZpcmUgZXZlbnQuXG4gICAgICAgIGlmICgodG8gPCBmcm9tICYmIHZvbCA8PSB0bykgfHwgKHRvID4gZnJvbSAmJiB2b2wgPj0gdG8pKSB7XG4gICAgICAgICAgY2xlYXJJbnRlcnZhbChzb3VuZC5faW50ZXJ2YWwpO1xuICAgICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgICAgc2VsZi52b2x1bWUodG8sIHNvdW5kLl9pZCk7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH0sIHN0ZXBMZW4pO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBJbnRlcm5hbCBtZXRob2QgdGhhdCBzdG9wcyB0aGUgY3VycmVudGx5IHBsYXlpbmcgZmFkZSB3aGVuXG4gICAgICogYSBuZXcgZmFkZSBzdGFydHMsIHZvbHVtZSBpcyBjaGFuZ2VkIG9yIHRoZSBzb3VuZCBpcyBzdG9wcGVkLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgVGhlIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3N0b3BGYWRlOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9pbnRlcnZhbCkge1xuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcyhIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgc291bmQuX2ludGVydmFsID0gbnVsbDtcbiAgICAgICAgc2VsZi52b2x1bWUoc291bmQuX2ZhZGVUbywgaWQpO1xuICAgICAgICBzb3VuZC5fZmFkZVRvID0gbnVsbDtcbiAgICAgICAgc2VsZi5fZW1pdCgnZmFkZScsIGlkKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIGxvb3AgcGFyYW1ldGVyIG9uIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIGxvb3AoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGxvb3AgdmFsdWUuXG4gICAgICogICBsb29wKGxvb3ApIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgZm9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgbG9vcChsb29wLCBpZCkgLT4gU2V0cyB0aGUgbG9vcCB2YWx1ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9Cb29sZWFufSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCBsb29wIHZhbHVlLlxuICAgICAqL1xuICAgIGxvb3A6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgbG9vcCwgaWQsIHNvdW5kO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBmb3IgbG9vcCBhbmQgaWQuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gUmV0dXJuIHRoZSBncm91J3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX2xvb3A7XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIGlmICh0eXBlb2YgYXJnc1swXSA9PT0gJ2Jvb2xlYW4nKSB7XG4gICAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgICAgc2VsZi5fbG9vcCA9IGxvb3A7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gUmV0dXJuIHRoaXMgc291bmQncyBsb29wIHZhbHVlLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX2xvb3AgOiBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBsb29wID0gYXJnc1swXTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIGxvb3BlZC5cbiAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICBmb3IgKHZhciBpPTA7IGk8aWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgc291bmQuX2xvb3AgPSBsb29wO1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wID0gbG9vcDtcbiAgICAgICAgICAgIGlmIChsb29wKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcDtcblxuICAgICAgICAgICAgICAvLyBJZiBwbGF5aW5nLCByZXN0YXJ0IHBsYXliYWNrIHRvIGVuc3VyZSBsb29waW5nIHVwZGF0ZXMuXG4gICAgICAgICAgICAgIGlmIChzZWxmLnBsYXlpbmcoaWRzW2ldKSkge1xuICAgICAgICAgICAgICAgIHNlbGYucGF1c2UoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgICBzZWxmLnBsYXkoaWRzW2ldLCB0cnVlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICByYXRlKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqICAgcmF0ZShyYXRlKSAtPiBTZXRzIHRoZSBwbGF5YmFjayByYXRlIG9mIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqICAgcmF0ZShyYXRlLCBpZCkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBwbGF5YmFjayByYXRlLlxuICAgICAqL1xuICAgIHJhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgcmF0ZSwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcmF0ZSBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICAvLyBGaXJzdCBjaGVjayBpZiB0aGlzIGlzIGFuIElELCBhbmQgaWYgbm90LCBhc3N1bWUgaXQgaXMgYSBuZXcgcmF0ZSB2YWx1ZS5cbiAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKCk7XG4gICAgICAgIHZhciBpbmRleCA9IGlkcy5pbmRleE9mKGFyZ3NbMF0pO1xuICAgICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1swXSwgMTApO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHJhdGUgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gVXBkYXRlIHRoZSBwbGF5YmFjayByYXRlIG9yIHJldHVybiB0aGUgY3VycmVudCB2YWx1ZS5cbiAgICAgIHZhciBzb3VuZDtcbiAgICAgIGlmICh0eXBlb2YgcmF0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2UgcGxheWJhY2sgcmF0ZSB3aGVuIGNhcGFibGUuXG4gICAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICAgIGV2ZW50OiAncmF0ZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnJhdGUuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG5cbiAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdXAgcmF0ZS5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBzZWxmLl9yYXRlID0gcmF0ZTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBvbmUgb3IgYWxsIHZvbHVtZXMuXG4gICAgICAgIGlkID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgICBmb3IgKHZhciBpPTA7IGk8aWQubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkW2ldKTtcblxuICAgICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgICAgLy8gS2VlcCB0cmFjayBvZiBvdXIgcG9zaXRpb24gd2hlbiB0aGUgcmF0ZSBjaGFuZ2VkIGFuZCB1cGRhdGUgdGhlIHBsYXliYWNrXG4gICAgICAgICAgICAvLyBzdGFydCBwb3NpdGlvbiBzbyB3ZSBjYW4gcHJvcGVybHkgYWRqdXN0IHRoZSBzZWVrIHBvc2l0aW9uIGZvciB0aW1lIGVsYXBzZWQuXG4gICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkW2ldKSkge1xuICAgICAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gc2VsZi5fd2ViQXVkaW8gPyBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lIDogc291bmQuX3BsYXlTdGFydDtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHNvdW5kLl9yYXRlID0gcmF0ZTtcblxuICAgICAgICAgICAgLy8gQ2hhbmdlIHRoZSBwbGF5YmFjayByYXRlLlxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UucGxheWJhY2tSYXRlLnNldFZhbHVlQXRUaW1lKHJhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wbGF5YmFja1JhdGUgPSByYXRlO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAvLyBSZXNldCB0aGUgdGltZXJzLlxuICAgICAgICAgICAgdmFyIHNlZWsgPSBzZWxmLnNlZWsoaWRbaV0pO1xuICAgICAgICAgICAgdmFyIGR1cmF0aW9uID0gKChzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0pIC8gMTAwMCkgLSBzZWVrO1xuICAgICAgICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcblxuICAgICAgICAgICAgLy8gU3RhcnQgYSBuZXcgZW5kIHRpbWVyIGlmIHNvdW5kIGlzIGFscmVhZHkgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChzZWxmLl9lbmRUaW1lcnNbaWRbaV1dIHx8ICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWRbaV0pO1xuICAgICAgICAgICAgICBzZWxmLl9lbmRUaW1lcnNbaWRbaV1dID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3JhdGUnLCBzb3VuZC5faWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcmF0ZSA6IHNlbGYuX3JhdGU7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBzZWVrIHBvc2l0aW9uIG9mIGEgc291bmQuIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGx5IHRha2UgMCwgMSBvciAyIGFyZ3VtZW50cy5cbiAgICAgKiAgIHNlZWsoKSAtPiBSZXR1cm5zIHRoZSBmaXJzdCBzb3VuZCBub2RlJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICogICBzZWVrKHNlZWspIC0+IFNldHMgdGhlIHNlZWsgcG9zaXRpb24gb2YgdGhlIGZpcnN0IHNvdW5kIG5vZGUuXG4gICAgICogICBzZWVrKHNlZWssIGlkKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsL051bWJlcn0gUmV0dXJucyBzZWxmIG9yIHRoZSBjdXJyZW50IHNlZWsgcG9zaXRpb24uXG4gICAgICovXG4gICAgc2VlazogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICAgIHZhciBzZWVrLCBpZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFdlIHdpbGwgc2ltcGx5IHJldHVybiB0aGUgY3VycmVudCBwb3NpdGlvbiBvZiB0aGUgZmlyc3Qgbm9kZS5cbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kcy5sZW5ndGgpIHtcbiAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1swXS5faWQ7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHNlZWsgcG9zaXRpb24uXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIHNlZWsgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlcmUgaXMgbm8gSUQsIGJhaWwgb3V0LlxuICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgcmV0dXJuIDA7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gc2VlayB3aGVuIGNhcGFibGUuXG4gICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnc2VlaycsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYuc2Vlay5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2Ygc2VlayA9PT0gJ251bWJlcicgJiYgc2VlayA+PSAwKSB7XG4gICAgICAgICAgLy8gUGF1c2UgdGhlIHNvdW5kIGFuZCB1cGRhdGUgcG9zaXRpb24gZm9yIHJlc3RhcnRpbmcgcGxheWJhY2suXG4gICAgICAgICAgdmFyIHBsYXlpbmcgPSBzZWxmLnBsYXlpbmcoaWQpO1xuICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICBzZWxmLnBhdXNlKGlkLCB0cnVlKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBNb3ZlIHRoZSBwb3NpdGlvbiBvZiB0aGUgdHJhY2sgYW5kIGNhbmNlbCB0aW1lci5cbiAgICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgICAgc291bmQuX2VuZGVkID0gZmFsc2U7XG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihpZCk7XG5cbiAgICAgICAgICAvLyBVcGRhdGUgdGhlIHNlZWsgcG9zaXRpb24gZm9yIEhUTUw1IEF1ZGlvLlxuICAgICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIWlzTmFOKHNvdW5kLl9ub2RlLmR1cmF0aW9uKSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuY3VycmVudFRpbWUgPSBzZWVrO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFNlZWsgYW5kIGVtaXQgd2hlbiByZWFkeS5cbiAgICAgICAgICB2YXIgc2Vla0FuZEVtaXQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGlmIHRoZSBzb3VuZCB3YXMgcGxheWluZy5cbiAgICAgICAgICAgIGlmIChwbGF5aW5nKSB7XG4gICAgICAgICAgICAgIHNlbGYucGxheShpZCwgdHJ1ZSk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3NlZWsnLCBpZCk7XG4gICAgICAgICAgfTtcblxuICAgICAgICAgIC8vIFdhaXQgZm9yIHRoZSBwbGF5IGxvY2sgdG8gYmUgdW5zZXQgYmVmb3JlIGVtaXR0aW5nIChIVE1MNSBBdWRpbykuXG4gICAgICAgICAgaWYgKHBsYXlpbmcgJiYgIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgZW1pdFNlZWsgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgaWYgKCFzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH07XG4gICAgICAgICAgICBzZXRUaW1lb3V0KGVtaXRTZWVrLCAwKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgc2Vla0FuZEVtaXQoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICB2YXIgcmVhbFRpbWUgPSBzZWxmLnBsYXlpbmcoaWQpID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSAtIHNvdW5kLl9wbGF5U3RhcnQgOiAwO1xuICAgICAgICAgICAgdmFyIHJhdGVTZWVrID0gc291bmQuX3JhdGVTZWVrID8gc291bmQuX3JhdGVTZWVrIC0gc291bmQuX3NlZWsgOiAwO1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9zZWVrICsgKHJhdGVTZWVrICsgcmVhbFRpbWUgKiBNYXRoLmFicyhzb3VuZC5fcmF0ZSkpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICByZXR1cm4gc291bmQuX25vZGUuY3VycmVudFRpbWU7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDaGVjayBpZiBhIHNwZWNpZmljIHNvdW5kIGlzIGN1cnJlbnRseSBwbGF5aW5nIG9yIG5vdCAoaWYgaWQgaXMgcHJvdmlkZWQpLCBvciBjaGVjayBpZiBhdCBsZWFzdCBvbmUgb2YgdGhlIHNvdW5kcyBpbiB0aGUgZ3JvdXAgaXMgcGxheWluZyBvciBub3QuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgaWQgVGhlIHNvdW5kIGlkIHRvIGNoZWNrLiBJZiBub25lIGlzIHBhc3NlZCwgdGhlIHdob2xlIHNvdW5kIGdyb3VwIGlzIGNoZWNrZWQuXG4gICAgICogQHJldHVybiB7Qm9vbGVhbn0gVHJ1ZSBpZiBwbGF5aW5nIGFuZCBmYWxzZSBpZiBub3QuXG4gICAgICovXG4gICAgcGxheWluZzogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gQ2hlY2sgdGhlIHBhc3NlZCBzb3VuZCBJRCAoaWYgYW55KS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICdudW1iZXInKSB7XG4gICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/ICFzb3VuZC5fcGF1c2VkIDogZmFsc2U7XG4gICAgICB9XG5cbiAgICAgIC8vIE90aGVyd2lzZSwgbG9vcCB0aHJvdWdoIGFsbCBzb3VuZHMgYW5kIGNoZWNrIGlmIGFueSBhcmUgcGxheWluZy5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKCFzZWxmLl9zb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHJldHVybiB0cnVlO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IHRoZSBkdXJhdGlvbiBvZiB0aGlzIHNvdW5kLiBQYXNzaW5nIGEgc291bmQgaWQgd2lsbCByZXR1cm4gdGhlIHNwcml0ZSBkdXJhdGlvbi5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHJldHVybiBmdWxsIHNvdXJjZSBkdXJhdGlvbi5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9IEF1ZGlvIGR1cmF0aW9uIGluIHNlY29uZHMuXG4gICAgICovXG4gICAgZHVyYXRpb246IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZHVyYXRpb24gPSBzZWxmLl9kdXJhdGlvbjtcblxuICAgICAgLy8gSWYgd2UgcGFzcyBhbiBJRCwgZ2V0IHRoZSBzb3VuZCBhbmQgcmV0dXJuIHRoZSBzcHJpdGUgbGVuZ3RoLlxuICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBkdXJhdGlvbiA9IHNlbGYuX3Nwcml0ZVtzb3VuZC5fc3ByaXRlXVsxXSAvIDEwMDA7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBkdXJhdGlvbjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJucyB0aGUgY3VycmVudCBsb2FkZWQgc3RhdGUgb2YgdGhpcyBIb3dsLlxuICAgICAqIEByZXR1cm4ge1N0cmluZ30gJ3VubG9hZGVkJywgJ2xvYWRpbmcnLCAnbG9hZGVkJ1xuICAgICAqL1xuICAgIHN0YXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB0aGlzLl9zdGF0ZTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IHRoZSBjdXJyZW50IEhvd2wgb2JqZWN0LlxuICAgICAqIFRoaXMgd2lsbCBpbW1lZGlhdGVseSBzdG9wIGFsbCBzb3VuZCBpbnN0YW5jZXMgYXR0YWNoZWQgdG8gdGhpcyBncm91cC5cbiAgICAgKi9cbiAgICB1bmxvYWQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTdG9wIHBsYXlpbmcgYW55IGFjdGl2ZSBzb3VuZHMuXG4gICAgICB2YXIgc291bmRzID0gc2VsZi5fc291bmRzO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPHNvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBTdG9wIHRoZSBzb3VuZCBpZiBpdCBpcyBjdXJyZW50bHkgcGxheWluZy5cbiAgICAgICAgaWYgKCFzb3VuZHNbaV0uX3BhdXNlZCkge1xuICAgICAgICAgIHNlbGYuc3RvcChzb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJlbW92ZSB0aGUgc291cmNlIG9yIGRpc2Nvbm5lY3QuXG4gICAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAvLyBTZXQgdGhlIHNvdXJjZSB0byAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAgICAgIHNlbGYuX2NsZWFyU291bmQoc291bmRzW2ldLl9ub2RlKTtcblxuICAgICAgICAgIC8vIFJlbW92ZSBhbnkgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlcnJvcicsIHNvdW5kc1tpXS5fZXJyb3JGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzb3VuZHNbaV0uX2xvYWRGbiwgZmFsc2UpO1xuICAgICAgICAgIHNvdW5kc1tpXS5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNvdW5kc1tpXS5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAgIC8vIFJlbGVhc2UgdGhlIEF1ZGlvIG9iamVjdCBiYWNrIHRvIHRoZSBwb29sLlxuICAgICAgICAgIEhvd2xlci5fcmVsZWFzZUh0bWw1QXVkaW8oc291bmRzW2ldLl9ub2RlKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEVtcHR5IG91dCBhbGwgb2YgdGhlIG5vZGVzLlxuICAgICAgICBkZWxldGUgc291bmRzW2ldLl9ub2RlO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSBhbGwgdGltZXJzIGFyZSBjbGVhcmVkIG91dC5cbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZHNbaV0uX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVtb3ZlIHRoZSByZWZlcmVuY2VzIGluIHRoZSBnbG9iYWwgSG93bGVyIG9iamVjdC5cbiAgICAgIHZhciBpbmRleCA9IEhvd2xlci5faG93bHMuaW5kZXhPZihzZWxmKTtcbiAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgIEhvd2xlci5faG93bHMuc3BsaWNlKGluZGV4LCAxKTtcbiAgICAgIH1cblxuICAgICAgLy8gRGVsZXRlIHRoaXMgc291bmQgZnJvbSB0aGUgY2FjaGUgKGlmIG5vIG90aGVyIEhvd2wgaXMgdXNpbmcgaXQpLlxuICAgICAgdmFyIHJlbUNhY2hlID0gdHJ1ZTtcbiAgICAgIGZvciAoaT0wOyBpPEhvd2xlci5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKEhvd2xlci5faG93bHNbaV0uX3NyYyA9PT0gc2VsZi5fc3JjIHx8IHNlbGYuX3NyYy5pbmRleE9mKEhvd2xlci5faG93bHNbaV0uX3NyYykgPj0gMCkge1xuICAgICAgICAgIHJlbUNhY2hlID0gZmFsc2U7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGNhY2hlICYmIHJlbUNhY2hlKSB7XG4gICAgICAgIGRlbGV0ZSBjYWNoZVtzZWxmLl9zcmNdO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciBnbG9iYWwgZXJyb3JzLlxuICAgICAgSG93bGVyLm5vQXVkaW8gPSBmYWxzZTtcblxuICAgICAgLy8gQ2xlYXIgb3V0IGBzZWxmYC5cbiAgICAgIHNlbGYuX3N0YXRlID0gJ3VubG9hZGVkJztcbiAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgc2VsZiA9IG51bGw7XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQuXG4gICAgICogQHBhcmFtICB7U3RyaW5nfSAgIGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7RnVuY3Rpb259IGZuICAgIExpc3RlbmVyIHRvIGNhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSBsaXN0ZW4gdG8gZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBvbmNlICAoSU5URVJOQUwpIE1hcmtzIGV2ZW50IHRvIGZpcmUgb25seSBvbmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb246IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQsIG9uY2UpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBldmVudHMgPSBzZWxmWydfb24nICsgZXZlbnRdO1xuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKG9uY2UgPyB7aWQ6IGlkLCBmbjogZm4sIG9uY2U6IG9uY2V9IDoge2lkOiBpZCwgZm46IGZufSk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZW1vdmUgYSBjdXN0b20gZXZlbnQuIENhbGwgd2l0aG91dCBwYXJhbWV0ZXJzIHRvIHJlbW92ZSBhbGwgZXZlbnRzLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byByZW1vdmUuIExlYXZlIGVtcHR5IHRvIHJlbW92ZSBhbGwuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSAgIGlkICAgIChvcHRpb25hbCkgT25seSByZW1vdmUgZXZlbnRzIGZvciB0aGlzIHNvdW5kLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgb2ZmOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcbiAgICAgIHZhciBpID0gMDtcblxuICAgICAgLy8gQWxsb3cgcGFzc2luZyBqdXN0IGFuIGV2ZW50IGFuZCBJRC5cbiAgICAgIGlmICh0eXBlb2YgZm4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIGlkID0gZm47XG4gICAgICAgIGZuID0gbnVsbDtcbiAgICAgIH1cblxuICAgICAgaWYgKGZuIHx8IGlkKSB7XG4gICAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgcmVtb3ZlIHRoZSBwYXNzZWQgZnVuY3Rpb24uXG4gICAgICAgIGZvciAoaT0wOyBpPGV2ZW50cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIHZhciBpc0lkID0gKGlkID09PSBldmVudHNbaV0uaWQpO1xuICAgICAgICAgIGlmIChmbiA9PT0gZXZlbnRzW2ldLmZuICYmIGlzSWQgfHwgIWZuICYmIGlzSWQpIHtcbiAgICAgICAgICAgIGV2ZW50cy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgICBicmVhaztcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZXZlbnQpIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgdGhpcyB0eXBlLlxuICAgICAgICBzZWxmWydfb24nICsgZXZlbnRdID0gW107XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBDbGVhciBvdXQgYWxsIGV2ZW50cyBvZiBldmVyeSB0eXBlLlxuICAgICAgICB2YXIga2V5cyA9IE9iamVjdC5rZXlzKHNlbGYpO1xuICAgICAgICBmb3IgKGk9MDsgaTxrZXlzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKChrZXlzW2ldLmluZGV4T2YoJ19vbicpID09PSAwKSAmJiBBcnJheS5pc0FycmF5KHNlbGZba2V5c1tpXV0pKSB7XG4gICAgICAgICAgICBzZWxmW2tleXNbaV1dID0gW107XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMaXN0ZW4gdG8gYSBjdXN0b20gZXZlbnQgYW5kIHJlbW92ZSBpdCBvbmNlIGZpcmVkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uY2U6IGZ1bmN0aW9uKGV2ZW50LCBmbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU2V0dXAgdGhlIGV2ZW50IGxpc3RlbmVyLlxuICAgICAgc2VsZi5vbihldmVudCwgZm4sIGlkLCAxKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEVtaXQgYWxsIGV2ZW50cyBvZiBhIHNwZWNpZmljIHR5cGUgYW5kIHBhc3MgdGhlIHNvdW5kIGlkLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFNvdW5kIElELlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gbXNnICAgTWVzc2FnZSB0byBnbyB3aXRoIGV2ZW50LlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VtaXQ6IGZ1bmN0aW9uKGV2ZW50LCBpZCwgbXNnKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgLy8gTG9vcCB0aHJvdWdoIGV2ZW50IHN0b3JlIGFuZCBmaXJlIGFsbCBmdW5jdGlvbnMuXG4gICAgICBmb3IgKHZhciBpPWV2ZW50cy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIC8vIE9ubHkgZmlyZSB0aGUgbGlzdGVuZXIgaWYgdGhlIGNvcnJlY3QgSUQgaXMgdXNlZC5cbiAgICAgICAgaWYgKCFldmVudHNbaV0uaWQgfHwgZXZlbnRzW2ldLmlkID09PSBpZCB8fCBldmVudCA9PT0gJ2xvYWQnKSB7XG4gICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbihmbikge1xuICAgICAgICAgICAgZm4uY2FsbCh0aGlzLCBpZCwgbXNnKTtcbiAgICAgICAgICB9LmJpbmQoc2VsZiwgZXZlbnRzW2ldLmZuKSwgMCk7XG5cbiAgICAgICAgICAvLyBJZiB0aGlzIGV2ZW50IHdhcyBzZXR1cCB3aXRoIGBvbmNlYCwgcmVtb3ZlIGl0LlxuICAgICAgICAgIGlmIChldmVudHNbaV0ub25jZSkge1xuICAgICAgICAgICAgc2VsZi5vZmYoZXZlbnQsIGV2ZW50c1tpXS5mbiwgZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gUGFzcyB0aGUgZXZlbnQgdHlwZSBpbnRvIGxvYWQgcXVldWUgc28gdGhhdCBpdCBjYW4gY29udGludWUgc3RlcHBpbmcuXG4gICAgICBzZWxmLl9sb2FkUXVldWUoZXZlbnQpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUXVldWUgb2YgYWN0aW9ucyBpbml0aWF0ZWQgYmVmb3JlIHRoZSBzb3VuZCBoYXMgbG9hZGVkLlxuICAgICAqIFRoZXNlIHdpbGwgYmUgY2FsbGVkIGluIHNlcXVlbmNlLCB3aXRoIHRoZSBuZXh0IG9ubHkgZmlyaW5nXG4gICAgICogYWZ0ZXIgdGhlIHByZXZpb3VzIGhhcyBmaW5pc2hlZCBleGVjdXRpbmcgKGV2ZW4gaWYgYXN5bmMgbGlrZSBwbGF5KS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9sb2FkUXVldWU6IGZ1bmN0aW9uKGV2ZW50KSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmIChzZWxmLl9xdWV1ZS5sZW5ndGggPiAwKSB7XG4gICAgICAgIHZhciB0YXNrID0gc2VsZi5fcXVldWVbMF07XG5cbiAgICAgICAgLy8gUmVtb3ZlIHRoaXMgdGFzayBpZiBhIG1hdGNoaW5nIGV2ZW50IHdhcyBwYXNzZWQuXG4gICAgICAgIGlmICh0YXNrLmV2ZW50ID09PSBldmVudCkge1xuICAgICAgICAgIHNlbGYuX3F1ZXVlLnNoaWZ0KCk7XG4gICAgICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHRhc2sgaWYgbm8gZXZlbnQgdHlwZSBpcyBwYXNzZWQuXG4gICAgICAgIGlmICghZXZlbnQpIHtcbiAgICAgICAgICB0YXNrLmFjdGlvbigpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBGaXJlZCB3aGVuIHBsYXliYWNrIGVuZHMgYXQgdGhlIGVuZCBvZiB0aGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2VuZGVkOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHNwcml0ZSA9IHNvdW5kLl9zcHJpdGU7XG5cbiAgICAgIC8vIElmIHdlIGFyZSB1c2luZyBJRSBhbmQgdGhlcmUgd2FzIG5ldHdvcmsgbGF0ZW5jeSB3ZSBtYXkgYmUgY2xpcHBpbmdcbiAgICAgIC8vIGF1ZGlvIGJlZm9yZSBpdCBjb21wbGV0ZXMgcGxheWluZy4gTGV0cyBjaGVjayB0aGUgbm9kZSB0byBtYWtlIHN1cmUgaXRcbiAgICAgIC8vIGJlbGlldmVzIGl0IGhhcyBjb21wbGV0ZWQsIGJlZm9yZSBlbmRpbmcgdGhlIHBsYXliYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUucGF1c2VkICYmICFzb3VuZC5fbm9kZS5lbmRlZCAmJiBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA8IHNvdW5kLl9zdG9wKSB7XG4gICAgICAgIHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIDEwMCk7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBTaG91bGQgdGhpcyBzb3VuZCBsb29wP1xuICAgICAgdmFyIGxvb3AgPSAhIShzb3VuZC5fbG9vcCB8fCBzZWxmLl9zcHJpdGVbc3ByaXRlXVsyXSk7XG5cbiAgICAgIC8vIEZpcmUgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgc2VsZi5fZW1pdCgnZW5kJywgc291bmQuX2lkKTtcblxuICAgICAgLy8gUmVzdGFydCB0aGUgcGxheWJhY2sgZm9yIEhUTUw1IEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIGxvb3ApIHtcbiAgICAgICAgc2VsZi5zdG9wKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQpO1xuICAgICAgfVxuXG4gICAgICAvLyBSZXN0YXJ0IHRoaXMgdGltZXIgaWYgb24gYSBXZWIgQXVkaW8gbG9vcC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ3BsYXknLCBzb3VuZC5faWQpO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzb3VuZC5fcGxheVN0YXJ0ID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcblxuICAgICAgICB2YXIgdGltZW91dCA9ICgoc291bmQuX3N0b3AgLSBzb3VuZC5fc3RhcnQpICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG4gICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICB9XG5cbiAgICAgIC8vIE1hcmsgdGhlIG5vZGUgYXMgcGF1c2VkLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKHNvdW5kLl9pZCk7XG5cbiAgICAgICAgLy8gQ2xlYW4gdXAgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcblxuICAgICAgICAvLyBBdHRlbXB0IHRvIGF1dG8tc3VzcGVuZCBBdWRpb0NvbnRleHQgaWYgbm8gc291bmRzIGFyZSBzdGlsbCBwbGF5aW5nLlxuICAgICAgICBIb3dsZXIuX2F1dG9TdXNwZW5kKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFdoZW4gdXNpbmcgYSBzcHJpdGUsIGVuZCB0aGUgdHJhY2suXG4gICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmICFsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2xlYXIgdGhlIGVuZCB0aW1lciBmb3IgYSBzb3VuZCBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9jbGVhclRpbWVyOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkXSkge1xuICAgICAgICAvLyBDbGVhciB0aGUgdGltZW91dCBvciByZW1vdmUgdGhlIGVuZGVkIGxpc3RlbmVyLlxuICAgICAgICBpZiAodHlwZW9mIHNlbGYuX2VuZFRpbWVyc1tpZF0gIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fZW5kVGltZXJzW2lkXSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgICBpZiAoc291bmQgJiYgc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW2lkXSwgZmFsc2UpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIGRlbGV0ZSBzZWxmLl9lbmRUaW1lcnNbaWRdO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIHRoZSBzb3VuZCBpZGVudGlmaWVkIGJ5IHRoaXMgSUQsIG9yIHJldHVybiBudWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgU291bmQgSURcbiAgICAgKiBAcmV0dXJuIHtPYmplY3R9ICAgIFNvdW5kIG9iamVjdCBvciBudWxsLlxuICAgICAqL1xuICAgIF9zb3VuZEJ5SWQ6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBmaW5kIHRoZSBvbmUgd2l0aCB0aGlzIElELlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoaWQgPT09IHNlbGYuX3NvdW5kc1tpXS5faWQpIHtcbiAgICAgICAgICByZXR1cm4gc2VsZi5fc291bmRzW2ldO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBudWxsO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXR1cm4gYW4gaW5hY3RpdmUgc291bmQgZnJvbSB0aGUgcG9vbCBvciBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfSBTb3VuZCBwbGF5YmFjayBvYmplY3QuXG4gICAgICovXG4gICAgX2luYWN0aXZlU291bmQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBzZWxmLl9kcmFpbigpO1xuXG4gICAgICAvLyBGaW5kIHRoZSBmaXJzdCBpbmFjdGl2ZSBub2RlIHRvIHJlY3ljbGUuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXS5yZXNldCgpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGluYWN0aXZlIG5vZGUgd2FzIGZvdW5kLCBjcmVhdGUgYSBuZXcgb25lLlxuICAgICAgcmV0dXJuIG5ldyBTb3VuZChzZWxmKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRHJhaW4gZXhjZXNzIGluYWN0aXZlIHNvdW5kcyBmcm9tIHRoZSBwb29sLlxuICAgICAqL1xuICAgIF9kcmFpbjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgbGltaXQgPSBzZWxmLl9wb29sO1xuICAgICAgdmFyIGNudCA9IDA7XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIElmIHRoZXJlIGFyZSBsZXNzIHNvdW5kcyB0aGFuIHRoZSBtYXggcG9vbCBzaXplLCB3ZSBhcmUgZG9uZS5cbiAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoIDwgbGltaXQpIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBDb3VudCB0aGUgbnVtYmVyIG9mIGluYWN0aXZlIHNvdW5kcy5cbiAgICAgIGZvciAoaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIGNudCsrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSBleGNlc3MgaW5hY3RpdmUgc291bmRzLCBnb2luZyBpbiByZXZlcnNlIG9yZGVyLlxuICAgICAgZm9yIChpPXNlbGYuX3NvdW5kcy5sZW5ndGggLSAxOyBpPj0wOyBpLS0pIHtcbiAgICAgICAgaWYgKGNudCA8PSBsaW1pdCkge1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgLy8gRGlzY29ubmVjdCB0aGUgYXVkaW8gc291cmNlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvLlxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzZWxmLl9zb3VuZHNbaV0uX25vZGUpIHtcbiAgICAgICAgICAgIHNlbGYuX3NvdW5kc1tpXS5fbm9kZS5kaXNjb25uZWN0KDApO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFJlbW92ZSBzb3VuZHMgdW50aWwgd2UgaGF2ZSB0aGUgcG9vbCBzaXplLlxuICAgICAgICAgIHNlbGYuX3NvdW5kcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgICAgY250LS07XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFsbCBJRCdzIGZyb20gdGhlIHNvdW5kcyBwb29sLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gaWQgT25seSByZXR1cm4gb25lIElEIGlmIG9uZSBpcyBwYXNzZWQuXG4gICAgICogQHJldHVybiB7QXJyYXl9ICAgIEFycmF5IG9mIElEcy5cbiAgICAgKi9cbiAgICBfZ2V0U291bmRJZHM6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHZhciBpZHMgPSBbXTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlkcy5wdXNoKHNlbGYuX3NvdW5kc1tpXS5faWQpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIGlkcztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBbaWRdO1xuICAgICAgfVxuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBzb3VuZCBiYWNrIGludG8gdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFRoZSBzb3VuZCBvYmplY3QgdG8gd29yayB3aXRoLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX3JlZnJlc2hCdWZmZXI6IGZ1bmN0aW9uKHNvdW5kKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBidWZmZXIgc291cmNlIGZvciBwbGF5YmFjay5cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSA9IEhvd2xlci5jdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuYnVmZmVyID0gY2FjaGVbc2VsZi5fc3JjXTtcblxuICAgICAgLy8gQ29ubmVjdCB0byB0aGUgY29ycmVjdCBub2RlLlxuICAgICAgaWYgKHNvdW5kLl9wYW5uZXIpIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX3Bhbm5lcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UuY29ubmVjdChzb3VuZC5fbm9kZSk7XG4gICAgICB9XG5cbiAgICAgIC8vIFNldHVwIGxvb3BpbmcgYW5kIHBsYXliYWNrIHJhdGUuXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IHNvdW5kLl9sb29wO1xuICAgICAgaWYgKHNvdW5kLl9sb29wKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wU3RhcnQgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3BFbmQgPSBzb3VuZC5fc3RvcCB8fCAwO1xuICAgICAgfVxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcmF0ZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQcmV2ZW50IG1lbW9yeSBsZWFrcyBieSBjbGVhbmluZyB1cCB0aGUgYnVmZmVyIHNvdXJjZSBhZnRlciBwbGF5YmFjay5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IG5vZGUgU291bmQncyBhdWRpbyBub2RlIGNvbnRhaW5pbmcgdGhlIGJ1ZmZlciBzb3VyY2UuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYW5CdWZmZXI6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpc0lPUyA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnZlbmRvci5pbmRleE9mKCdBcHBsZScpID49IDA7XG5cbiAgICAgIGlmICghbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmIChIb3dsZXIuX3NjcmF0Y2hCdWZmZXIgJiYgbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgbm9kZS5idWZmZXJTb3VyY2Uub25lbmRlZCA9IG51bGw7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIGlmIChpc0lPUykge1xuICAgICAgICAgIHRyeSB7IG5vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IEhvd2xlci5fc2NyYXRjaEJ1ZmZlcjsgfSBjYXRjaChlKSB7fVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICBub2RlLmJ1ZmZlclNvdXJjZSA9IG51bGw7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTZXQgdGhlIHNvdXJjZSB0byBhIDAtc2Vjb25kIHNpbGVuY2UgdG8gc3RvcCBhbnkgZG93bmxvYWRpbmcgKGV4Y2VwdCBpbiBJRSkuXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIEF1ZGlvIG5vZGUgdG8gY2xlYXIuXG4gICAgICovXG4gICAgX2NsZWFyU291bmQ6IGZ1bmN0aW9uKG5vZGUpIHtcbiAgICAgIHZhciBjaGVja0lFID0gL01TSUUgfFRyaWRlbnRcXC8vLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50KTtcbiAgICAgIGlmICghY2hlY2tJRSkge1xuICAgICAgICBub2RlLnNyYyA9ICdkYXRhOmF1ZGlvL3dhdjtiYXNlNjQsVWtsR1JpZ0FBQUJYUVZaRlptMTBJQklBQUFBQkFBRUFSS3dBQUloWUFRQUNBQkFBQUFCa1lYUmhBZ0FBQUFFQSc7XG4gICAgICB9XG4gICAgfVxuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogU2V0dXAgdGhlIHNvdW5kIG9iamVjdCwgd2hpY2ggZWFjaCBub2RlIGF0dGFjaGVkIHRvIGEgSG93bCBncm91cCBpcyBjb250YWluZWQgaW4uXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBob3dsIFRoZSBIb3dsIHBhcmVudCBncm91cC5cbiAgICovXG4gIHZhciBTb3VuZCA9IGZ1bmN0aW9uKGhvd2wpIHtcbiAgICB0aGlzLl9wYXJlbnQgPSBob3dsO1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBTb3VuZC5wcm90b3R5cGUgPSB7XG4gICAgLyoqXG4gICAgICogSW5pdGlhbGl6ZSBhIG5ldyBTb3VuZCBvYmplY3QuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgaW5pdDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB0aGUgZGVmYXVsdCBwYXJhbWV0ZXJzLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIHVuaXF1ZSBJRCBmb3IgdGhpcyBzb3VuZC5cbiAgICAgIHNlbGYuX2lkID0gKytIb3dsZXIuX2NvdW50ZXI7XG5cbiAgICAgIC8vIEFkZCBpdHNlbGYgdG8gdGhlIHBhcmVudCdzIHBvb2wuXG4gICAgICBwYXJlbnQuX3NvdW5kcy5wdXNoKHNlbGYpO1xuXG4gICAgICAvLyBDcmVhdGUgdGhlIG5ldyBub2RlLlxuICAgICAgc2VsZi5jcmVhdGUoKTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENyZWF0ZSBhbmQgc2V0dXAgYSBuZXcgc291bmQgb2JqZWN0LCB3aGV0aGVyIEhUTUw1IEF1ZGlvIG9yIFdlYiBBdWRpby5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICAgKi9cbiAgICBjcmVhdGU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcbiAgICAgIHZhciB2b2x1bWUgPSAoSG93bGVyLl9tdXRlZCB8fCBzZWxmLl9tdXRlZCB8fCBzZWxmLl9wYXJlbnQuX211dGVkKSA/IDAgOiBzZWxmLl92b2x1bWU7XG5cbiAgICAgIGlmIChwYXJlbnQuX3dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIENyZWF0ZSB0aGUgZ2FpbiBub2RlIGZvciBjb250cm9sbGluZyB2b2x1bWUgKHRoZSBzb3VyY2Ugd2lsbCBjb25uZWN0IHRvIHRoaXMpLlxuICAgICAgICBzZWxmLl9ub2RlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4gPT09ICd1bmRlZmluZWQnKSA/IEhvd2xlci5jdHguY3JlYXRlR2Fpbk5vZGUoKSA6IEhvd2xlci5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzZWxmLl9ub2RlLmdhaW4uc2V0VmFsdWVBdFRpbWUodm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc2VsZi5fbm9kZS5wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLl9ub2RlLmNvbm5lY3QoSG93bGVyLm1hc3RlckdhaW4pO1xuICAgICAgfSBlbHNlIGlmICghSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgLy8gR2V0IGFuIHVubG9ja2VkIEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLlxuICAgICAgICBzZWxmLl9ub2RlID0gSG93bGVyLl9vYnRhaW5IdG1sNUF1ZGlvKCk7XG5cbiAgICAgICAgLy8gTGlzdGVuIGZvciBlcnJvcnMgKGh0dHA6Ly9kZXYudzMub3JnL2h0bWw1L3NwZWMtYXV0aG9yLXZpZXcvc3BlYy5odG1sI21lZGlhZXJyb3IpLlxuICAgICAgICBzZWxmLl9lcnJvckZuID0gc2VsZi5fZXJyb3JMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgJ2NhbnBsYXl0aHJvdWdoJyBldmVudCB0byBsZXQgdXMga25vdyB0aGUgc291bmQgaXMgcmVhZHkuXG4gICAgICAgIHNlbGYuX2xvYWRGbiA9IHNlbGYuX2xvYWRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgdGhlICdlbmRlZCcgZXZlbnQgb24gdGhlIHNvdW5kIHRvIGFjY291bnQgZm9yIGVkZ2UtY2FzZSB3aGVyZVxuICAgICAgICAvLyBhIGZpbml0ZSBzb3VuZCBoYXMgYSBkdXJhdGlvbiBvZiBJbmZpbml0eS5cbiAgICAgICAgc2VsZi5fZW5kRm4gPSBzZWxmLl9lbmRMaXN0ZW5lci5iaW5kKHNlbGYpO1xuICAgICAgICBzZWxmLl9ub2RlLmFkZEV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBTZXR1cCB0aGUgbmV3IGF1ZGlvIG5vZGUuXG4gICAgICAgIHNlbGYuX25vZGUuc3JjID0gcGFyZW50Ll9zcmM7XG4gICAgICAgIHNlbGYuX25vZGUucHJlbG9hZCA9IHBhcmVudC5fcHJlbG9hZCA9PT0gdHJ1ZSA/ICdhdXRvJyA6IHBhcmVudC5fcHJlbG9hZDtcbiAgICAgICAgc2VsZi5fbm9kZS52b2x1bWUgPSB2b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG5cbiAgICAgICAgLy8gQmVnaW4gbG9hZGluZyB0aGUgc291cmNlLlxuICAgICAgICBzZWxmLl9ub2RlLmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJlc2V0IHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQgdG8gdGhlIG9yaWdpbmFsIHN0YXRlIChmb3IgcmVjeWNsZSkuXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgcmVzZXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUmVzZXQgYWxsIG9mIHRoZSBwYXJhbWV0ZXJzIG9mIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9tdXRlZCA9IHBhcmVudC5fbXV0ZWQ7XG4gICAgICBzZWxmLl9sb29wID0gcGFyZW50Ll9sb29wO1xuICAgICAgc2VsZi5fdm9sdW1lID0gcGFyZW50Ll92b2x1bWU7XG4gICAgICBzZWxmLl9yYXRlID0gcGFyZW50Ll9yYXRlO1xuICAgICAgc2VsZi5fc2VlayA9IDA7XG4gICAgICBzZWxmLl9yYXRlU2VlayA9IDA7XG4gICAgICBzZWxmLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fZW5kZWQgPSB0cnVlO1xuICAgICAgc2VsZi5fc3ByaXRlID0gJ19fZGVmYXVsdCc7XG5cbiAgICAgIC8vIEdlbmVyYXRlIGEgbmV3IElEIHNvIHRoYXQgaXQgaXNuJ3QgY29uZnVzZWQgd2l0aCB0aGUgcHJldmlvdXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSFRNTDUgQXVkaW8gZXJyb3IgbGlzdGVuZXIgY2FsbGJhY2suXG4gICAgICovXG4gICAgX2Vycm9yTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBGaXJlIGFuIGVycm9yIGV2ZW50IGFuZCBwYXNzIGJhY2sgdGhlIGNvZGUuXG4gICAgICBzZWxmLl9wYXJlbnQuX2VtaXQoJ2xvYWRlcnJvcicsIHNlbGYuX2lkLCBzZWxmLl9ub2RlLmVycm9yID8gc2VsZi5fbm9kZS5lcnJvci5jb2RlIDogMCk7XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzZWxmLl9lcnJvckZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGNhbnBsYXl0aHJvdWdoIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9sb2FkTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICBwYXJlbnQuX2R1cmF0aW9uID0gTWF0aC5jZWlsKHNlbGYuX25vZGUuZHVyYXRpb24gKiAxMCkgLyAxMDtcblxuICAgICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgICAgaWYgKE9iamVjdC5rZXlzKHBhcmVudC5fc3ByaXRlKS5sZW5ndGggPT09IDApIHtcbiAgICAgICAgcGFyZW50Ll9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDBdfTtcbiAgICAgIH1cblxuICAgICAgaWYgKHBhcmVudC5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICAgIHBhcmVudC5fc3RhdGUgPSAnbG9hZGVkJztcbiAgICAgICAgcGFyZW50Ll9lbWl0KCdsb2FkJyk7XG4gICAgICAgIHBhcmVudC5fbG9hZFF1ZXVlKCk7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYuX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc2VsZi5fbG9hZEZuLCBmYWxzZSk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVuZGVkIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lbmRMaXN0ZW5lcjogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBPbmx5IGhhbmRsZSB0aGUgYGVuZGVkYGAgZXZlbnQgaWYgdGhlIGR1cmF0aW9uIGlzIEluZmluaXR5LlxuICAgICAgaWYgKHBhcmVudC5fZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFyZW50IGR1cmF0aW9uIHRvIG1hdGNoIHRoZSByZWFsIGF1ZGlvIGR1cmF0aW9uLlxuICAgICAgICAvLyBSb3VuZCB1cCB0aGUgZHVyYXRpb24gdG8gYWNjb3VudCBmb3IgdGhlIGxvd2VyIHByZWNpc2lvbiBpbiBIVE1MNSBBdWRpby5cbiAgICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBzcHJpdGUgdGhhdCBjb3JyZXNwb25kcyB0byB0aGUgcmVhbCBkdXJhdGlvbi5cbiAgICAgICAgaWYgKHBhcmVudC5fc3ByaXRlLl9fZGVmYXVsdFsxXSA9PT0gSW5maW5pdHkpIHtcbiAgICAgICAgICBwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPSBwYXJlbnQuX2R1cmF0aW9uICogMTAwMDtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJ1biB0aGUgcmVndWxhciBlbmRlZCBtZXRob2QuXG4gICAgICAgIHBhcmVudC5fZW5kZWQoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIC8vIENsZWFyIHRoZSBldmVudCBsaXN0ZW5lciBzaW5jZSB0aGUgZHVyYXRpb24gaXMgbm93IGNvcnJlY3QuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kRm4sIGZhbHNlKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIHZhciBjYWNoZSA9IHt9O1xuXG4gIC8qKlxuICAgKiBCdWZmZXIgYSBzb3VuZCBmcm9tIFVSTCwgRGF0YSBVUkkgb3IgY2FjaGUgYW5kIGRlY29kZSB0byBhdWRpbyBzb3VyY2UgKFdlYiBBdWRpbyBBUEkpLlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqL1xuICB2YXIgbG9hZEJ1ZmZlciA9IGZ1bmN0aW9uKHNlbGYpIHtcbiAgICB2YXIgdXJsID0gc2VsZi5fc3JjO1xuXG4gICAgLy8gQ2hlY2sgaWYgdGhlIGJ1ZmZlciBoYXMgYWxyZWFkeSBiZWVuIGNhY2hlZCBhbmQgdXNlIGl0IGluc3RlYWQuXG4gICAgaWYgKGNhY2hlW3VybF0pIHtcbiAgICAgIC8vIFNldCB0aGUgZHVyYXRpb24gZnJvbSB0aGUgY2FjaGUuXG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGNhY2hlW3VybF0uZHVyYXRpb247XG5cbiAgICAgIC8vIExvYWQgdGhlIHNvdW5kIGludG8gdGhpcyBIb3dsLlxuICAgICAgbG9hZFNvdW5kKHNlbGYpO1xuXG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKC9eZGF0YTpbXjtdKztiYXNlNjQsLy50ZXN0KHVybCkpIHtcbiAgICAgIC8vIERlY29kZSB0aGUgYmFzZTY0IGRhdGEgVVJJIHdpdGhvdXQgWEhSLCBzaW5jZSBzb21lIGJyb3dzZXJzIGRvbid0IHN1cHBvcnQgaXQuXG4gICAgICB2YXIgZGF0YSA9IGF0b2IodXJsLnNwbGl0KCcsJylbMV0pO1xuICAgICAgdmFyIGRhdGFWaWV3ID0gbmV3IFVpbnQ4QXJyYXkoZGF0YS5sZW5ndGgpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGRhdGEubGVuZ3RoOyArK2kpIHtcbiAgICAgICAgZGF0YVZpZXdbaV0gPSBkYXRhLmNoYXJDb2RlQXQoaSk7XG4gICAgICB9XG5cbiAgICAgIGRlY29kZUF1ZGlvRGF0YShkYXRhVmlldy5idWZmZXIsIHNlbGYpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBMb2FkIHRoZSBidWZmZXIgZnJvbSB0aGUgVVJMLlxuICAgICAgdmFyIHhociA9IG5ldyBYTUxIdHRwUmVxdWVzdCgpO1xuICAgICAgeGhyLm9wZW4oc2VsZi5feGhyLm1ldGhvZCwgdXJsLCB0cnVlKTtcbiAgICAgIHhoci53aXRoQ3JlZGVudGlhbHMgPSBzZWxmLl94aHIud2l0aENyZWRlbnRpYWxzO1xuICAgICAgeGhyLnJlc3BvbnNlVHlwZSA9ICdhcnJheWJ1ZmZlcic7XG5cbiAgICAgIC8vIEFwcGx5IGFueSBjdXN0b20gaGVhZGVycyB0byB0aGUgcmVxdWVzdC5cbiAgICAgIGlmIChzZWxmLl94aHIuaGVhZGVycykge1xuICAgICAgICBPYmplY3Qua2V5cyhzZWxmLl94aHIuaGVhZGVycykuZm9yRWFjaChmdW5jdGlvbihrZXkpIHtcbiAgICAgICAgICB4aHIuc2V0UmVxdWVzdEhlYWRlcihrZXksIHNlbGYuX3hoci5oZWFkZXJzW2tleV0pO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgeGhyLm9ubG9hZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBNYWtlIHN1cmUgd2UgZ2V0IGEgc3VjY2Vzc2Z1bCByZXNwb25zZSBiYWNrLlxuICAgICAgICB2YXIgY29kZSA9ICh4aHIuc3RhdHVzICsgJycpWzBdO1xuICAgICAgICBpZiAoY29kZSAhPT0gJzAnICYmIGNvZGUgIT09ICcyJyAmJiBjb2RlICE9PSAnMycpIHtcbiAgICAgICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRmFpbGVkIGxvYWRpbmcgYXVkaW8gZmlsZSB3aXRoIHN0YXR1czogJyArIHhoci5zdGF0dXMgKyAnLicpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGRlY29kZUF1ZGlvRGF0YSh4aHIucmVzcG9uc2UsIHNlbGYpO1xuICAgICAgfTtcbiAgICAgIHhoci5vbmVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICAgIC8vIElmIHRoZXJlIGlzIGFuIGVycm9yLCBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgICBzZWxmLl93ZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX3NvdW5kcyA9IFtdO1xuICAgICAgICAgIGRlbGV0ZSBjYWNoZVt1cmxdO1xuICAgICAgICAgIHNlbGYubG9hZCgpO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc2FmZVhoclNlbmQoeGhyKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNlbmQgdGhlIFhIUiByZXF1ZXN0IHdyYXBwZWQgaW4gYSB0cnkvY2F0Y2guXG4gICAqIEBwYXJhbSAge09iamVjdH0geGhyIFhIUiB0byBzZW5kLlxuICAgKi9cbiAgdmFyIHNhZmVYaHJTZW5kID0gZnVuY3Rpb24oeGhyKSB7XG4gICAgdHJ5IHtcbiAgICAgIHhoci5zZW5kKCk7XG4gICAgfSBjYXRjaCAoZSkge1xuICAgICAgeGhyLm9uZXJyb3IoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIERlY29kZSBhdWRpbyBkYXRhIGZyb20gYW4gYXJyYXkgYnVmZmVyLlxuICAgKiBAcGFyYW0gIHtBcnJheUJ1ZmZlcn0gYXJyYXlidWZmZXIgVGhlIGF1ZGlvIGRhdGEuXG4gICAqIEBwYXJhbSAge0hvd2x9ICAgICAgICBzZWxmXG4gICAqL1xuICB2YXIgZGVjb2RlQXVkaW9EYXRhID0gZnVuY3Rpb24oYXJyYXlidWZmZXIsIHNlbGYpIHtcbiAgICAvLyBGaXJlIGEgbG9hZCBlcnJvciBpZiBzb21ldGhpbmcgYnJva2UuXG4gICAgdmFyIGVycm9yID0gZnVuY3Rpb24oKSB7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkZXJyb3InLCBudWxsLCAnRGVjb2RpbmcgYXVkaW8gZGF0YSBmYWlsZWQuJyk7XG4gICAgfTtcblxuICAgIC8vIExvYWQgdGhlIHNvdW5kIG9uIHN1Y2Nlc3MuXG4gICAgdmFyIHN1Y2Nlc3MgPSBmdW5jdGlvbihidWZmZXIpIHtcbiAgICAgIGlmIChidWZmZXIgJiYgc2VsZi5fc291bmRzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgY2FjaGVbc2VsZi5fc3JjXSA9IGJ1ZmZlcjtcbiAgICAgICAgbG9hZFNvdW5kKHNlbGYsIGJ1ZmZlcik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBlcnJvcigpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICAvLyBEZWNvZGUgdGhlIGJ1ZmZlciBpbnRvIGFuIGF1ZGlvIHNvdXJjZS5cbiAgICBpZiAodHlwZW9mIFByb21pc2UgIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhLmxlbmd0aCA9PT0gMSkge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIpLnRoZW4oc3VjY2VzcykuY2F0Y2goZXJyb3IpO1xuICAgIH0gZWxzZSB7XG4gICAgICBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YShhcnJheWJ1ZmZlciwgc3VjY2VzcywgZXJyb3IpO1xuICAgIH1cbiAgfVxuXG4gIC8qKlxuICAgKiBTb3VuZCBpcyBub3cgbG9hZGVkLCBzbyBmaW5pc2ggc2V0dGluZyBldmVyeXRoaW5nIHVwIGFuZCBmaXJlIHRoZSBsb2FkZWQgZXZlbnQuXG4gICAqIEBwYXJhbSAge0hvd2x9IHNlbGZcbiAgICogQHBhcmFtICB7T2JqZWN0fSBidWZmZXIgVGhlIGRlY29kZWQgYnVmZmVyIHNvdW5kIHNvdXJjZS5cbiAgICovXG4gIHZhciBsb2FkU291bmQgPSBmdW5jdGlvbihzZWxmLCBidWZmZXIpIHtcbiAgICAvLyBTZXQgdGhlIGR1cmF0aW9uLlxuICAgIGlmIChidWZmZXIgJiYgIXNlbGYuX2R1cmF0aW9uKSB7XG4gICAgICBzZWxmLl9kdXJhdGlvbiA9IGJ1ZmZlci5kdXJhdGlvbjtcbiAgICB9XG5cbiAgICAvLyBTZXR1cCBhIHNwcml0ZSBpZiBub25lIGlzIGRlZmluZWQuXG4gICAgaWYgKE9iamVjdC5rZXlzKHNlbGYuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICBzZWxmLl9zcHJpdGUgPSB7X19kZWZhdWx0OiBbMCwgc2VsZi5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgfVxuXG4gICAgLy8gRmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICBzZWxmLl9lbWl0KCdsb2FkJyk7XG4gICAgICBzZWxmLl9sb2FkUXVldWUoKTtcbiAgICB9XG4gIH07XG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBhdWRpbyBjb250ZXh0IHdoZW4gYXZhaWxhYmxlLCBvciBzd2l0Y2ggdG8gSFRNTDUgQXVkaW8gbW9kZS5cbiAgICovXG4gIHZhciBzZXR1cEF1ZGlvQ29udGV4dCA9IGZ1bmN0aW9uKCkge1xuICAgIC8vIElmIHdlIGhhdmUgYWxyZWFkeSBkZXRlY3RlZCB0aGF0IFdlYiBBdWRpbyBpc24ndCBzdXBwb3J0ZWQsIGRvbid0IHJ1biB0aGlzIHN0ZXAgYWdhaW4uXG4gICAgaWYgKCFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIHdlIGFyZSB1c2luZyBXZWIgQXVkaW8gYW5kIHNldHVwIHRoZSBBdWRpb0NvbnRleHQgaWYgd2UgYXJlLlxuICAgIHRyeSB7XG4gICAgICBpZiAodHlwZW9mIEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSBpZiAodHlwZW9mIHdlYmtpdEF1ZGlvQ29udGV4dCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eCA9IG5ldyB3ZWJraXRBdWRpb0NvbnRleHQoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgICB9XG4gICAgfSBjYXRjaChlKSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBhdWRpbyBjb250ZXh0IGNyZWF0aW9uIHN0aWxsIGZhaWxlZCwgc2V0IHVzaW5nIHdlYiBhdWRpbyB0byBmYWxzZS5cbiAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgIEhvd2xlci51c2luZ1dlYkF1ZGlvID0gZmFsc2U7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgYSB3ZWJ2aWV3IGlzIGJlaW5nIHVzZWQgb24gaU9TOCBvciBlYXJsaWVyIChyYXRoZXIgdGhhbiB0aGUgYnJvd3NlcikuXG4gICAgLy8gSWYgaXQgaXMsIGRpc2FibGUgV2ViIEF1ZGlvIGFzIGl0IGNhdXNlcyBjcmFzaGluZy5cbiAgICB2YXIgaU9TID0gKC9pUChob25lfG9kfGFkKS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci5wbGF0Zm9ybSkpO1xuICAgIHZhciBhcHBWZXJzaW9uID0gSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IuYXBwVmVyc2lvbi5tYXRjaCgvT1MgKFxcZCspXyhcXGQrKV8/KFxcZCspPy8pO1xuICAgIHZhciB2ZXJzaW9uID0gYXBwVmVyc2lvbiA/IHBhcnNlSW50KGFwcFZlcnNpb25bMV0sIDEwKSA6IG51bGw7XG4gICAgaWYgKGlPUyAmJiB2ZXJzaW9uICYmIHZlcnNpb24gPCA5KSB7XG4gICAgICB2YXIgc2FmYXJpID0gL3NhZmFyaS8udGVzdChIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci51c2VyQWdlbnQudG9Mb3dlckNhc2UoKSk7XG4gICAgICBpZiAoSG93bGVyLl9uYXZpZ2F0b3IgJiYgIXNhZmFyaSkge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENyZWF0ZSBhbmQgZXhwb3NlIHRoZSBtYXN0ZXIgR2Fpbk5vZGUgd2hlbiB1c2luZyBXZWIgQXVkaW8gKHVzZWZ1bCBmb3IgcGx1Z2lucyBvciBhZHZhbmNlZCB1c2FnZSkuXG4gICAgaWYgKEhvd2xlci51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICBIb3dsZXIubWFzdGVyR2FpbiA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIEhvd2xlci5tYXN0ZXJHYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoSG93bGVyLl9tdXRlZCA/IDAgOiBIb3dsZXIuX3ZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5jb25uZWN0KEhvd2xlci5jdHguZGVzdGluYXRpb24pO1xuICAgIH1cblxuICAgIC8vIFJlLXJ1biB0aGUgc2V0dXAgb24gSG93bGVyLlxuICAgIEhvd2xlci5fc2V0dXAoKTtcbiAgfTtcblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQU1EIChBc3luY2hyb25vdXMgTW9kdWxlIERlZmluaXRpb24pIGxpYnJhcmllcyBzdWNoIGFzIHJlcXVpcmUuanMuXG4gIGlmICh0eXBlb2YgZGVmaW5lID09PSAnZnVuY3Rpb24nICYmIGRlZmluZS5hbWQpIHtcbiAgICBkZWZpbmUoW10sIGZ1bmN0aW9uKCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgSG93bGVyOiBIb3dsZXIsXG4gICAgICAgIEhvd2w6IEhvd2xcbiAgICAgIH07XG4gICAgfSk7XG4gIH1cblxuICAvLyBBZGQgc3VwcG9ydCBmb3IgQ29tbW9uSlMgbGlicmFyaWVzIHN1Y2ggYXMgYnJvd3NlcmlmeS5cbiAgaWYgKHR5cGVvZiBleHBvcnRzICE9PSAndW5kZWZpbmVkJykge1xuICAgIGV4cG9ydHMuSG93bGVyID0gSG93bGVyO1xuICAgIGV4cG9ydHMuSG93bCA9IEhvd2w7XG4gIH1cblxuICAvLyBBZGQgdG8gZ2xvYmFsIGluIE5vZGUuanMgKGZvciB0ZXN0aW5nLCBldGMpLlxuICBpZiAodHlwZW9mIGdsb2JhbCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBnbG9iYWwuSG93bGVyR2xvYmFsID0gSG93bGVyR2xvYmFsO1xuICAgIGdsb2JhbC5Ib3dsZXIgPSBIb3dsZXI7XG4gICAgZ2xvYmFsLkhvd2wgPSBIb3dsO1xuICAgIGdsb2JhbC5Tb3VuZCA9IFNvdW5kO1xuICB9IGVsc2UgaWYgKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnKSB7ICAvLyBEZWZpbmUgZ2xvYmFsbHkgaW4gY2FzZSBBTUQgaXMgbm90IGF2YWlsYWJsZSBvciB1bnVzZWQuXG4gICAgd2luZG93Lkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICB3aW5kb3cuSG93bGVyID0gSG93bGVyO1xuICAgIHdpbmRvdy5Ib3dsID0gSG93bDtcbiAgICB3aW5kb3cuU291bmQgPSBTb3VuZDtcbiAgfVxufSkoKTtcblxuXG4vKiFcbiAqICBTcGF0aWFsIFBsdWdpbiAtIEFkZHMgc3VwcG9ydCBmb3Igc3RlcmVvIGFuZCAzRCBhdWRpbyB3aGVyZSBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkLlxuICogIFxuICogIGhvd2xlci5qcyB2Mi4yLjRcbiAqICBob3dsZXJqcy5jb21cbiAqXG4gKiAgKGMpIDIwMTMtMjAyMCwgSmFtZXMgU2ltcHNvbiBvZiBHb2xkRmlyZSBTdHVkaW9zXG4gKiAgZ29sZGZpcmVzdHVkaW9zLmNvbVxuICpcbiAqICBNSVQgTGljZW5zZVxuICovXG5cbihmdW5jdGlvbigpIHtcblxuICAndXNlIHN0cmljdCc7XG5cbiAgLy8gU2V0dXAgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9wb3MgPSBbMCwgMCwgMF07XG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuX29yaWVudGF0aW9uID0gWzAsIDAsIC0xLCAwLCAxLCAwXTtcblxuICAvKiogR2xvYmFsIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEhlbHBlciBtZXRob2QgdG8gdXBkYXRlIHRoZSBzdGVyZW8gcGFubmluZyBwb3NpdGlvbiBvZiBhbGwgY3VycmVudCBIb3dscy5cbiAgICogRnV0dXJlIEhvd2xzIHdpbGwgbm90IHVzZSB0aGlzIHZhbHVlIHVubGVzcyBleHBsaWNpdGx5IHNldC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBwYW4gQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHJldHVybiB7SG93bGVyL051bWJlcn0gICAgIFNlbGYgb3IgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUuc3RlcmVvID0gZnVuY3Rpb24ocGFuKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIExvb3AgdGhyb3VnaCBhbGwgSG93bHMgYW5kIHVwZGF0ZSB0aGVpciBzdGVyZW8gcGFubmluZy5cbiAgICBmb3IgKHZhciBpPXNlbGYuX2hvd2xzLmxlbmd0aC0xOyBpPj0wOyBpLS0pIHtcbiAgICAgIHNlbGYuX2hvd2xzW2ldLnN0ZXJlbyhwYW4pO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBwb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIgaW4gM0QgY2FydGVzaWFuIHNwYWNlLiBTb3VuZHMgdXNpbmdcbiAgICogM0QgcG9zaXRpb24gd2lsbCBiZSByZWxhdGl2ZSB0byB0aGUgbGlzdGVuZXIncyBwb3NpdGlvbi5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4IFRoZSB4LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5IFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6IFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHJldHVybiB7SG93bGVyL0FycmF5fSAgIFNlbGYgb3IgY3VycmVudCBsaXN0ZW5lciBwb3NpdGlvbi5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9wb3NbMl0gOiB6O1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25YLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWS5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblouc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldFBvc2l0aW9uKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0pO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nIGluIHRoZSAzRCBjYXJ0ZXNpYW4gc3BhY2UuXG4gICAqIEEgZnJvbnQgYW5kIHVwIHZlY3RvciBtdXN0IGJlIHByb3ZpZGVkLiBUaGUgZnJvbnQgaXMgdGhlIGRpcmVjdGlvbiB0aGVcbiAgICogZmFjZSBvZiB0aGUgbGlzdGVuZXIgaXMgcG9pbnRpbmcsIGFuZCB1cCBpcyB0aGUgZGlyZWN0aW9uIHRoZSB0b3Agb2YgdGhlXG4gICAqIGxpc3RlbmVyIGlzIHBvaW50aW5nLiBUaHVzLCB0aGVzZSB2YWx1ZXMgYXJlIGV4cGVjdGVkIHRvIGJlIGF0IHJpZ2h0IGFuZ2xlc1xuICAgKiBmcm9tIGVhY2ggb3RoZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogICBUaGUgei1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geFVwIFRoZSB4LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHlVcCBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6VXAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBvcmllbnRhdGlvbiB2ZWN0b3JzLlxuICAgKi9cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHZhciBvciA9IHNlbGYuX29yaWVudGF0aW9uO1xuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IG9yWzFdIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyBvclsyXSA6IHo7XG4gICAgeFVwID0gKHR5cGVvZiB4VXAgIT09ICdudW1iZXInKSA/IG9yWzNdIDogeFVwO1xuICAgIHlVcCA9ICh0eXBlb2YgeVVwICE9PSAnbnVtYmVyJykgPyBvcls0XSA6IHlVcDtcbiAgICB6VXAgPSAodHlwZW9mIHpVcCAhPT0gJ251bWJlcicpID8gb3JbNV0gOiB6VXA7XG5cbiAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6LCB4VXAsIHlVcCwgelVwXTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFguc2V0VGFyZ2V0QXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRZLnNldFRhcmdldEF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWi5zZXRUYXJnZXRBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBYLnNldFRhcmdldEF0VGltZSh4VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWS5zZXRUYXJnZXRBdFRpbWUoeVVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFouc2V0VGFyZ2V0QXRUaW1lKHpVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHosIHhVcCwgeVVwLCB6VXApO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICByZXR1cm4gb3I7XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqIEdyb3VwIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge0hvd2x9XG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5pbml0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbihvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHVzZXItZGVmaW5lZCBkZWZhdWx0IHByb3BlcnRpZXMuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IG8ub3JpZW50YXRpb24gfHwgWzEsIDAsIDBdO1xuICAgICAgc2VsZi5fc3RlcmVvID0gby5zdGVyZW8gfHwgbnVsbDtcbiAgICAgIHNlbGYuX3BvcyA9IG8ucG9zIHx8IG51bGw7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8uY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lSW5uZXJBbmdsZSA6IDM2MCxcbiAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogMCxcbiAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiAnaW52ZXJzZScsXG4gICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogMTAwMDAsXG4gICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmluZ01vZGVsIDogJ0hSVEYnLFxuICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IDEsXG4gICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogMVxuICAgICAgfTtcblxuICAgICAgLy8gU2V0dXAgZXZlbnQgbGlzdGVuZXJzLlxuICAgICAgc2VsZi5fb25zdGVyZW8gPSBvLm9uc3RlcmVvID8gW3tmbjogby5vbnN0ZXJlb31dIDogW107XG4gICAgICBzZWxmLl9vbnBvcyA9IG8ub25wb3MgPyBbe2ZuOiBvLm9ucG9zfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ub3JpZW50YXRpb24gPSBvLm9ub3JpZW50YXRpb24gPyBbe2ZuOiBvLm9ub3JpZW50YXRpb259XSA6IFtdO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMsIG8pO1xuICAgIH07XG4gIH0pKEhvd2wucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBzdGVyZW8gcGFubmluZyBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGFsbCBpbiB0aGUgZ3JvdXAuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuICBBIHZhbHVlIG9mIC0xLjAgaXMgYWxsIHRoZSB3YXkgbGVmdCBhbmQgMS4wIGlzIGFsbCB0aGUgd2F5IHJpZ2h0LlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIChvcHRpb25hbCkgVGhlIHNvdW5kIElELiBJZiBub25lIGlzIHBhc3NlZCwgYWxsIGluIGdyb3VwIHdpbGwgYmUgdXBkYXRlZC5cbiAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzdGVyZW8gcGFubmluZyB2YWx1ZS5cbiAgICovXG4gIEhvd2wucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBzdGVyZW8gcGFuIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdzdGVyZW8nLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYuc3RlcmVvKHBhbiwgaWQpO1xuICAgICAgICB9XG4gICAgICB9KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgZm9yIFBhbm5lclN0ZXJlb05vZGUgc3VwcG9ydCBhbmQgZmFsbGJhY2sgdG8gUGFubmVyTm9kZSBpZiBpdCBkb2Vzbid0IGV4aXN0LlxuICAgIHZhciBwYW5uZXJUeXBlID0gKHR5cGVvZiBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lciA9PT0gJ3VuZGVmaW5lZCcpID8gJ3NwYXRpYWwnIDogJ3N0ZXJlbyc7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzdGVyZW8gcGFubmluZyBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHBhbiA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fc3RlcmVvID0gcGFuO1xuICAgICAgICBzZWxmLl9wb3MgPSBbcGFuLCAwLCAwXTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9zdGVyZW87XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzdHJlbyBwYW5uaW5nIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgICAgc291bmQuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3BhbiwgMCwgMF07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIElmIHdlIGFyZSBmYWxsaW5nIGJhY2ssIG1ha2Ugc3VyZSB0aGUgcGFubmluZ01vZGVsIGlzIGVxdWFscG93ZXIuXG4gICAgICAgICAgICBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgPSAnZXF1YWxwb3dlcic7XG5cbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCAhc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsIHBhbm5lclR5cGUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBpZiAocGFubmVyVHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUocGFuLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSgwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHBhbiwgMCwgMCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucGFuLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnc3RlcmVvJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3N0ZXJlbztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSAzRCBzcGF0aWFsIHBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UgZm9yIHRoaXMgc291bmQgb3IgZ3JvdXAgcmVsYXRpdmUgdG8gdGhlIGdsb2JhbCBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIHBvc2l0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wb3MgPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBvc2l0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdwb3MnLFxuICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNlbGYucG9zKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyAwIDogeTtcbiAgICB6ID0gKHR5cGVvZiB6ICE9PSAnbnVtYmVyJykgPyAtMC41IDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBwb3NpdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHJldHVybiBzZWxmLl9wb3M7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIHBvc2l0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9wb3MgPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lciB8fCBzb3VuZC5fcGFubmVyLnBhbikge1xuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0UG9zaXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgncG9zJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX3BvcztcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKlxuICAgKiBHZXQvc2V0IHRoZSBkaXJlY3Rpb24gdGhlIGF1ZGlvIHNvdXJjZSBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIGNvb3JkaW5hdGVcbiAgICogc3BhY2UuIERlcGVuZGluZyBvbiBob3cgZGlyZWN0aW9uIHRoZSBzb3VuZCBpcywgYmFzZWQgb24gdGhlIGBjb25lYCBhdHRyaWJ1dGVzLFxuICAgKiBhIHNvdW5kIHBvaW50aW5nIGF3YXkgZnJvbSB0aGUgbGlzdGVuZXIgY2FuIGJlIHF1aWV0IG9yIHNpbGVudC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB4ICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHkgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvQXJyYXl9ICAgIFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCAzRCBzcGF0aWFsIG9yaWVudGF0aW9uOiBbeCwgeSwgel0uXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5vcmllbnRhdGlvbiA9IGZ1bmN0aW9uKHgsIHksIHosIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugb3JpZW50YXRpb24gd2hlbiBjYXBhYmxlLlxuICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICBldmVudDogJ29yaWVudGF0aW9uJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLm9yaWVudGF0aW9uKHgsIHksIHosIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBzZWxmLl9vcmllbnRhdGlvblsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMl0gOiB6O1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBJRCBpcyBwYXNzZWQuXG4gICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgIC8vIFJldHVybiB0aGUgZ3JvdXAncyBzcGF0aWFsIG9yaWVudGF0aW9uIGlmIG5vIHBhcmFtZXRlcnMgYXJlIHBhc3NlZC5cbiAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fb3JpZW50YXRpb247XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hhbmdlIHRoZSBzcGF0aWFsIG9yaWVudGF0aW9uIG9mIG9uZSBvciBhbGwgc291bmRzIGluIGdyb3VwLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9vcmllbnRhdGlvbiA9IFt4LCB5LCB6XTtcblxuICAgICAgICAgIGlmIChzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgLy8gQ2hlY2sgaWYgdGhlcmUgaXMgYSBwYW5uZXIgc2V0dXAgYW5kIGNyZWF0ZSBhIG5ldyBvbmUgaWYgbm90LlxuICAgICAgICAgICAgaWYgKCFzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgICAgICAgIC8vIE1ha2Ugc3VyZSB3ZSBoYXZlIGEgcG9zaXRpb24gdG8gc2V0dXAgdGhlIG5vZGUgd2l0aC5cbiAgICAgICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICBzZXR1cFBhbm5lcihzb3VuZCwgJ3NwYXRpYWwnKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoeCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25ZLnNldFZhbHVlQXRUaW1lKHksIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZSh6LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oeCwgeSwgeik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnb3JpZW50YXRpb24nLCBzb3VuZC5faWQpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHJldHVybiBzb3VuZC5fb3JpZW50YXRpb247XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcGFubmVyIG5vZGUncyBhdHRyaWJ1dGVzIGZvciBhIHNvdW5kIG9yIGdyb3VwIG9mIHNvdW5kcy5cbiAgICogVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbCB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAqICAgcGFubmVyQXR0cigpIC0+IFJldHVybnMgdGhlIGdyb3VwJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgdmFsdWVzLlxuICAgKiAgIHBhbm5lckF0dHIobykgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICogICBwYW5uZXJBdHRyKG8sIGlkKSAtPiBTZXQncyB0aGUgdmFsdWVzIG9mIHBhc3NlZCBzb3VuZCBpZC5cbiAgICpcbiAgICogICBBdHRyaWJ1dGVzOlxuICAgKiAgICAgY29uZUlubmVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBpbnNpZGUgb2Ygd2hpY2ggdGhlcmUgd2lsbCBiZSBubyB2b2x1bWUgcmVkdWN0aW9uLlxuICAgKiAgICAgY29uZU91dGVyQW5nbGUgLSAoMzYwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIGFuIGFuZ2xlLCBpbiBkZWdyZWVzLFxuICAgKiAgICAgICAgICAgICAgICAgICAgICBvdXRzaWRlIG9mIHdoaWNoIHRoZSB2b2x1bWUgd2lsbCBiZSByZWR1Y2VkIHRvIGEgY29uc3RhbnQgdmFsdWUgb2YgYGNvbmVPdXRlckdhaW5gLlxuICAgKiAgICAgY29uZU91dGVyR2FpbiAtICgwIGJ5IGRlZmF1bHQpIEEgcGFyYW1ldGVyIGZvciBkaXJlY3Rpb25hbCBhdWRpbyBzb3VyY2VzLCB0aGlzIGlzIHRoZSBnYWluIG91dHNpZGUgb2YgdGhlXG4gICAqICAgICAgICAgICAgICAgICAgICAgYGNvbmVPdXRlckFuZ2xlYC4gSXQgaXMgYSBsaW5lYXIgdmFsdWUgaW4gdGhlIHJhbmdlIGBbMCwgMV1gLlxuICAgKiAgICAgZGlzdGFuY2VNb2RlbCAtICgnaW52ZXJzZScgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyBhbGdvcml0aG0gdXNlZCB0byByZWR1Y2Ugdm9sdW1lIGFzIGF1ZGlvIG1vdmVzIGF3YXkgZnJvbVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGxpc3RlbmVyLiBDYW4gYmUgYGxpbmVhcmAsIGBpbnZlcnNlYCBvciBgZXhwb25lbnRpYWwuXG4gICAqICAgICBtYXhEaXN0YW5jZSAtICgxMDAwMCBieSBkZWZhdWx0KSBUaGUgbWF4aW11bSBkaXN0YW5jZSBiZXR3ZWVuIHNvdXJjZSBhbmQgbGlzdGVuZXIsIGFmdGVyIHdoaWNoIHRoZSB2b2x1bWVcbiAgICogICAgICAgICAgICAgICAgICAgd2lsbCBub3QgYmUgcmVkdWNlZCBhbnkgZnVydGhlci5cbiAgICogICAgIHJlZkRpc3RhbmNlIC0gKDEgYnkgZGVmYXVsdCkgQSByZWZlcmVuY2UgZGlzdGFuY2UgZm9yIHJlZHVjaW5nIHZvbHVtZSBhcyBzb3VyY2UgbW92ZXMgZnVydGhlciBmcm9tIHRoZSBsaXN0ZW5lci5cbiAgICogICAgICAgICAgICAgICAgICAgVGhpcyBpcyBzaW1wbHkgYSB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGhhcyBhIGRpZmZlcmVudCBlZmZlY3QgZGVwZW5kaW5nIG9uIHdoaWNoIG1vZGVsXG4gICAqICAgICAgICAgICAgICAgICAgIGlzIHVzZWQgYW5kIHRoZSBzY2FsZSBvZiB5b3VyIGNvb3JkaW5hdGVzLiBHZW5lcmFsbHksIHZvbHVtZSB3aWxsIGJlIGVxdWFsIHRvIDEgYXQgdGhpcyBkaXN0YW5jZS5cbiAgICogICAgIHJvbGxvZmZGYWN0b3IgLSAoMSBieSBkZWZhdWx0KSBIb3cgcXVpY2tseSB0aGUgdm9sdW1lIHJlZHVjZXMgYXMgc291cmNlIG1vdmVzIGZyb20gbGlzdGVuZXIuIFRoaXMgaXMgc2ltcGx5IGFcbiAgICogICAgICAgICAgICAgICAgICAgICB2YXJpYWJsZSBvZiB0aGUgZGlzdGFuY2UgbW9kZWwgYW5kIGNhbiBiZSBpbiB0aGUgcmFuZ2Ugb2YgYFswLCAxXWAgd2l0aCBgbGluZWFyYCBhbmQgYFswLCBcdTIyMUVdYFxuICAgKiAgICAgICAgICAgICAgICAgICAgIHdpdGggYGludmVyc2VgIGFuZCBgZXhwb25lbnRpYWxgLlxuICAgKiAgICAgcGFubmluZ01vZGVsIC0gKCdIUlRGJyBieSBkZWZhdWx0KSBEZXRlcm1pbmVzIHdoaWNoIHNwYXRpYWxpemF0aW9uIGFsZ29yaXRobSBpcyB1c2VkIHRvIHBvc2l0aW9uIGF1ZGlvLlxuICAgKiAgICAgICAgICAgICAgICAgICAgIENhbiBiZSBgSFJURmAgb3IgYGVxdWFscG93ZXJgLlxuICAgKlxuICAgKiBAcmV0dXJuIHtIb3dsL09iamVjdH0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgcGFubmVyIGF0dHJpYnV0ZXMuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5wYW5uZXJBdHRyID0gZnVuY3Rpb24oKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgIHZhciBvLCBpZCwgc291bmQ7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICByZXR1cm4gc2VsZi5fcGFubmVyQXR0cjtcbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdvYmplY3QnKSB7XG4gICAgICAgIG8gPSBhcmdzWzBdO1xuXG4gICAgICAgIC8vIFNldCB0aGUgZ3JvdSdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIGlmICghby5wYW5uZXJBdHRyKSB7XG4gICAgICAgICAgICBvLnBhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiBvLmNvbmVJbm5lckFuZ2xlLFxuICAgICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogby5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyR2Fpbjogby5jb25lT3V0ZXJHYWluLFxuICAgICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiBvLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICAgIG1heERpc3RhbmNlOiBvLm1heERpc3RhbmNlLFxuICAgICAgICAgICAgICByZWZEaXN0YW5jZTogby5yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcm9sbG9mZkZhY3Rvcjogby5yb2xsb2ZmRmFjdG9yLFxuICAgICAgICAgICAgICBwYW5uaW5nTW9kZWw6IG8ucGFubmluZ01vZGVsXG4gICAgICAgICAgICB9O1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSB7XG4gICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgOiBzZWxmLl9jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSA6IHNlbGYuX2NvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgICAgY29uZU91dGVyR2FpbjogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5jb25lT3V0ZXJHYWluIDogc2VsZi5fY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuZGlzdGFuY2VNb2RlbCA6IHNlbGYuX2Rpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgOiBzZWxmLl9tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgIHJlZkRpc3RhbmNlOiB0eXBlb2Ygby5wYW5uZXJBdHRyLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSA6IHNlbGYuX3JlZkRpc3RhbmNlLFxuICAgICAgICAgICAgcm9sbG9mZkZhY3RvcjogdHlwZW9mIG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yIDogc2VsZi5fcm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgIHBhbm5pbmdNb2RlbDogdHlwZW9mIG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLnBhbm5pbmdNb2RlbCA6IHNlbGYuX3Bhbm5pbmdNb2RlbFxuICAgICAgICAgIH07XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgcGFubmVyIGF0dHJpYnV0ZSB2YWx1ZXMuXG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKHBhcnNlSW50KGFyZ3NbMF0sIDEwKSk7XG4gICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9wYW5uZXJBdHRyIDogc2VsZi5fcGFubmVyQXR0cjtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAyKSB7XG4gICAgICBvID0gYXJnc1swXTtcbiAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0aGUgdmFsdWVzIG9mIHRoZSBzcGVjaWZpZWQgc291bmRzLlxuICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIC8vIE1lcmdlIHRoZSBuZXcgdmFsdWVzIGludG8gdGhlIHNvdW5kLlxuICAgICAgICB2YXIgcGEgPSBzb3VuZC5fcGFubmVyQXR0cjtcbiAgICAgICAgcGEgPSB7XG4gICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiBwYS5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8uY29uZU91dGVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJBbmdsZSA6IHBhLmNvbmVPdXRlckFuZ2xlLFxuICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLmNvbmVPdXRlckdhaW4gIT09ICd1bmRlZmluZWQnID8gby5jb25lT3V0ZXJHYWluIDogcGEuY29uZU91dGVyR2FpbixcbiAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5kaXN0YW5jZU1vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8uZGlzdGFuY2VNb2RlbCA6IHBhLmRpc3RhbmNlTW9kZWwsXG4gICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLm1heERpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ubWF4RGlzdGFuY2UgOiBwYS5tYXhEaXN0YW5jZSxcbiAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucmVmRGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5yZWZEaXN0YW5jZSA6IHBhLnJlZkRpc3RhbmNlLFxuICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnJvbGxvZmZGYWN0b3IgIT09ICd1bmRlZmluZWQnID8gby5yb2xsb2ZmRmFjdG9yIDogcGEucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6IHBhLnBhbm5pbmdNb2RlbFxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIENyZWF0ZSBhIG5ldyBwYW5uZXIgbm9kZSBpZiBvbmUgZG9lc24ndCBhbHJlYWR5IGV4aXN0LlxuICAgICAgICB2YXIgcGFubmVyID0gc291bmQuX3Bhbm5lcjtcbiAgICAgICAgaWYgKCFwYW5uZXIpIHtcbiAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgaWYgKCFzb3VuZC5fcG9zKSB7XG4gICAgICAgICAgICBzb3VuZC5fcG9zID0gc2VsZi5fcG9zIHx8IFswLCAwLCAtMC41XTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUuXG4gICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgcGFubmVyID0gc291bmQuX3Bhbm5lclxuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIHRoZSBwYW5uZXIgdmFsdWVzIG9yIGNyZWF0ZSBhIG5ldyBwYW5uZXIgaWYgbm9uZSBleGlzdHMuXG4gICAgICAgIHBhbm5lci5jb25lSW5uZXJBbmdsZSA9IHBhLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgICBwYW5uZXIuY29uZU91dGVyQW5nbGUgPSBwYS5jb25lT3V0ZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckdhaW4gPSBwYS5jb25lT3V0ZXJHYWluO1xuICAgICAgICBwYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHBhLmRpc3RhbmNlTW9kZWw7XG4gICAgICAgIHBhbm5lci5tYXhEaXN0YW5jZSA9IHBhLm1heERpc3RhbmNlO1xuICAgICAgICBwYW5uZXIucmVmRGlzdGFuY2UgPSBwYS5yZWZEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBwYS5yb2xsb2ZmRmFjdG9yO1xuICAgICAgICBwYW5uZXIucGFubmluZ01vZGVsID0gcGEucGFubmluZ01vZGVsO1xuICAgICAgfVxuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBTaW5nbGUgU291bmQgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQWRkIG5ldyBwcm9wZXJ0aWVzIHRvIHRoZSBjb3JlIFNvdW5kIGluaXQuXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgQ29yZSBTb3VuZCBpbml0IG1ldGhvZC5cbiAgICogQHJldHVybiB7U291bmR9XG4gICAqL1xuICBTb3VuZC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIENvbXBsZXRlIGluaXRpbGl6YXRpb24gd2l0aCBob3dsZXIuanMgY29yZSBTb3VuZCdzIGluaXQgZnVuY3Rpb24uXG4gICAgICBfc3VwZXIuY2FsbCh0aGlzKTtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH1cbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUuaW5pdCk7XG5cbiAgLyoqXG4gICAqIE92ZXJyaWRlIHRoZSBTb3VuZC5yZXNldCBtZXRob2QgdG8gY2xlYW4gdXAgcHJvcGVydGllcyBmcm9tIHRoZSBzcGF0aWFsIHBsdWdpbi5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBTb3VuZCByZXNldCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLnJlc2V0ID0gKGZ1bmN0aW9uKF9zdXBlcikge1xuICAgIHJldHVybiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBzcGF0aWFsIHBsdWdpbiBwcm9wZXJ0aWVzIG9uIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9vcmllbnRhdGlvbiA9IHBhcmVudC5fb3JpZW50YXRpb247XG4gICAgICBzZWxmLl9zdGVyZW8gPSBwYXJlbnQuX3N0ZXJlbztcbiAgICAgIHNlbGYuX3BvcyA9IHBhcmVudC5fcG9zO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHBhcmVudC5fcGFubmVyQXR0cjtcblxuICAgICAgLy8gSWYgYSBzdGVyZW8gb3IgcG9zaXRpb24gd2FzIHNwZWNpZmllZCwgc2V0IGl0IHVwLlxuICAgICAgaWYgKHNlbGYuX3N0ZXJlbykge1xuICAgICAgICBwYXJlbnQuc3RlcmVvKHNlbGYuX3N0ZXJlbyk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bvcykge1xuICAgICAgICBwYXJlbnQucG9zKHNlbGYuX3Bvc1swXSwgc2VsZi5fcG9zWzFdLCBzZWxmLl9wb3NbMl0sIHNlbGYuX2lkKTtcbiAgICAgIH0gZWxzZSBpZiAoc2VsZi5fcGFubmVyKSB7XG4gICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIHBhbm5lci5cbiAgICAgICAgc2VsZi5fcGFubmVyLmRpc2Nvbm5lY3QoMCk7XG4gICAgICAgIHNlbGYuX3Bhbm5lciA9IHVuZGVmaW5lZDtcbiAgICAgICAgcGFyZW50Ll9yZWZyZXNoQnVmZmVyKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDb21wbGV0ZSByZXNldHRpbmcgb2YgdGhlIHNvdW5kLlxuICAgICAgcmV0dXJuIF9zdXBlci5jYWxsKHRoaXMpO1xuICAgIH07XG4gIH0pKFNvdW5kLnByb3RvdHlwZS5yZXNldCk7XG5cbiAgLyoqIEhlbHBlciBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgYW5kIHNhdmUgaXQgb24gdGhlIHNvdW5kLlxuICAgKiBAcGFyYW0gIHtTb3VuZH0gc291bmQgU3BlY2lmaWMgc291bmQgdG8gc2V0dXAgcGFubmluZyBvbi5cbiAgICogQHBhcmFtIHtTdHJpbmd9IHR5cGUgVHlwZSBvZiBwYW5uZXIgdG8gY3JlYXRlOiAnc3RlcmVvJyBvciAnc3BhdGlhbCcuXG4gICAqL1xuICB2YXIgc2V0dXBQYW5uZXIgPSBmdW5jdGlvbihzb3VuZCwgdHlwZSkge1xuICAgIHR5cGUgPSB0eXBlIHx8ICdzcGF0aWFsJztcblxuICAgIC8vIENyZWF0ZSB0aGUgbmV3IHBhbm5lciBub2RlLlxuICAgIGlmICh0eXBlID09PSAnc3BhdGlhbCcpIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVBhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lSW5uZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJBbmdsZSA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckFuZ2xlO1xuICAgICAgc291bmQuX3Bhbm5lci5jb25lT3V0ZXJHYWluID0gc291bmQuX3Bhbm5lckF0dHIuY29uZU91dGVyR2FpbjtcbiAgICAgIHNvdW5kLl9wYW5uZXIuZGlzdGFuY2VNb2RlbCA9IHNvdW5kLl9wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWw7XG4gICAgICBzb3VuZC5fcGFubmVyLm1heERpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIubWF4RGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJlZkRpc3RhbmNlID0gc291bmQuX3Bhbm5lckF0dHIucmVmRGlzdGFuY2U7XG4gICAgICBzb3VuZC5fcGFubmVyLnJvbGxvZmZGYWN0b3IgPSBzb3VuZC5fcGFubmVyQXR0ci5yb2xsb2ZmRmFjdG9yO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW5uaW5nTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5wYW5uaW5nTW9kZWw7XG5cbiAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1syXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHNvdW5kLl9wb3NbMF0sIHNvdW5kLl9wb3NbMV0sIHNvdW5kLl9wb3NbMl0pO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMF0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMV0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fb3JpZW50YXRpb25bMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRPcmllbnRhdGlvbihzb3VuZC5fb3JpZW50YXRpb25bMF0sIHNvdW5kLl9vcmllbnRhdGlvblsxXSwgc291bmQuX29yaWVudGF0aW9uWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgc291bmQuX3Bhbm5lciA9IEhvd2xlci5jdHguY3JlYXRlU3RlcmVvUGFubmVyKCk7XG4gICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShzb3VuZC5fc3RlcmVvLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICB9XG5cbiAgICBzb3VuZC5fcGFubmVyLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuXG4gICAgLy8gVXBkYXRlIHRoZSBjb25uZWN0aW9ucy5cbiAgICBpZiAoIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgIHNvdW5kLl9wYXJlbnQucGF1c2Uoc291bmQuX2lkLCB0cnVlKS5wbGF5KHNvdW5kLl9pZCwgdHJ1ZSk7XG4gICAgfVxuICB9O1xufSkoKTtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBsb2FkU2F2ZURhdGEsIHNhdmVHYW1lRGF0YSB9IGZyb20gJy4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgTWFya2V0U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9NYXJrZXRTY2VuZSc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIE9GTCBmb250cyBzbyBDYW52YXMgdGV4dCByZW5kZXJzIGNsZWFubHkgb24gZmlyc3QgcGFpbnRcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtkb2N1bWVudC5mb250cy5yZWFkeSwgbmV3IFByb21pc2UoKHIpID0+IHNldFRpbWVvdXQociwgODAwKSldKTtcbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IEF1ZGlvTWFuYWdlcihmYWxzZSk7XG4gIGNvbnN0IG1hcmtldFNjZW5lID0gbmV3IE1hcmtldFNjZW5lKCk7XG4gIG1hcmtldFNjZW5lLnNldEF1ZGlvKGF1ZGlvKTtcblxuICBjb25zdCBodWQgPSBuZXcgSHVkQ29udHJvbGxlcihtYXJrZXRTY2VuZSwgYXVkaW8pO1xuXG4gIC8vIEh5ZHJhdGUgc2F2ZWQgc3RhdGUgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBpbml0aWFsIGJvb3RcbiAgdm9pZCBsb2FkU2F2ZURhdGEoKS50aGVuKChzYXZlZCkgPT4ge1xuICAgIG1hcmtldFNjZW5lLnNldEJlc3RTY29yZShzYXZlZC5iZXN0U2NvcmUpO1xuICAgIGF1ZGlvLnNldE11dGVkKHNhdmVkLm11dGVkKTtcbiAgICBodWQuc3luY011dGVJY29uKCk7XG4gIH0pO1xuXG4gIG1hcmtldFNjZW5lLmV2ZW50c0J1cy5vbignYmVzdF9zY29yZScsICh7IGJlc3RTY29yZSwgYmVzdERheSB9OiB7IGJlc3RTY29yZTogbnVtYmVyOyBiZXN0RGF5OiBudW1iZXIgfSkgPT4ge1xuICAgIHNhdmVHYW1lRGF0YSh7XG4gICAgICBiZXN0U2NvcmUsXG4gICAgICBiZXN0RGF5LFxuICAgICAgbXV0ZWQ6IGF1ZGlvLmlzTXV0ZWQoKSxcbiAgICB9KTtcbiAgfSk7XG5cbiAgbWFya2V0U2NlbmUuZXZlbnRzQnVzLm9uKCdtdXRlX2NoYW5nZWQnLCAobXV0ZWQ6IGJvb2xlYW4pID0+IHtcbiAgICBzYXZlR2FtZURhdGEoe1xuICAgICAgYmVzdFNjb3JlOiBtYXJrZXRTY2VuZS5iZXN0U2NvcmUsXG4gICAgICBiZXN0RGF5OiBtYXJrZXRTY2VuZS5kYXksXG4gICAgICBtdXRlZCxcbiAgICB9KTtcbiAgfSk7XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtcm9vdCcsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnI2Y0ZDlhNicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbbWFya2V0U2NlbmVdLFxuICB9O1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuICAvLyBXZWJHTCBjb250ZXh0IGxvc3MgcmVzaWxpZW5jZVxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgbWFya2V0U2NlbmUuaXNQYXVzZWQgPSB0cnVlO1xuICAgICAgfSk7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgICAgIG1hcmtldFNjZW5lLmlzUGF1c2VkID0gZmFsc2U7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSB0eXBlZCB3aW5kb3cuZ2FtZSBkZWJ1ZyAmIHBsYXl0ZXN0IGhhbmRsZVxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBnZXQgc3RhdGUoKSB7XG4gICAgICByZXR1cm4gbWFya2V0U2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgbWFya2V0U2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBtYXJrZXRTY2VuZS5pc1BhdXNlZCA9IHRydWU7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBtYXJrZXRTY2VuZS5pc1BhdXNlZCA9IGZhbHNlO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgbWFya2V0U2NlbmUuc3RhcnROZXdHYW1lKCk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IHsgSG93bCwgSG93bGVyIH0gZnJvbSAnaG93bGVyJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID0gJ2NyYXRlX2Ryb3AnIHwgJ2NyYXRlX3JlbW92ZScgfCAnY2xpY2snIHwgJ2JlbGwnIHwgJ3N1Y2Nlc3MnIHwgJ2Vycm9yJztcblxuZXhwb3J0IGNsYXNzIEF1ZGlvTWFuYWdlciB7XG4gIHByaXZhdGUgYmdtOiBIb3dsIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2Z4OiBQYXJ0aWFsPFJlY29yZDxTZnhLZXksIEhvd2w+PiA9IHt9O1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMubXV0ZWQgPSBpbml0aWFsTXV0ZWQ7XG4gICAgSG93bGVyLm11dGUodGhpcy5tdXRlZCk7XG4gIH1cblxuICBwcml2YXRlIGVuc3VyZUxvYWRlZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ20pIHJldHVybjtcblxuICAgIHRoaXMuYmdtID0gbmV3IEhvd2woe1xuICAgICAgc3JjOiBbJ2Fzc2V0cy9hdWRpby9tYXJrZXRfYmdtLm1wMyddLFxuICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgIHZvbHVtZTogMC4yOCxcbiAgICAgIGh0bWw1OiBmYWxzZSxcbiAgICB9KTtcblxuICAgIGNvbnN0IHNmeEZpbGVzOiBSZWNvcmQ8U2Z4S2V5LCB7IHNyYzogc3RyaW5nOyB2b2x1bWU6IG51bWJlciB9PiA9IHtcbiAgICAgIGNyYXRlX2Ryb3A6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3NmeF9jcmF0ZV9kcm9wLndhdicsIHZvbHVtZTogMC43IH0sXG4gICAgICBjcmF0ZV9yZW1vdmU6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3NmeF9jcmF0ZV9yZW1vdmUud2F2Jywgdm9sdW1lOiAwLjYgfSxcbiAgICAgIGNsaWNrOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2Jywgdm9sdW1lOiAwLjQ1IH0sXG4gICAgICBiZWxsOiB7IHNyYzogJ2Fzc2V0cy9hdWRpby9zZnhfYmVsbC53YXYnLCB2b2x1bWU6IDAuNjUgfSxcbiAgICAgIHN1Y2Nlc3M6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdWNjZXNzLndhdicsIHZvbHVtZTogMC42NSB9LFxuICAgICAgZXJyb3I6IHsgc3JjOiAnYXNzZXRzL2F1ZGlvL3NmeF9lcnJvci53YXYnLCB2b2x1bWU6IDAuNTUgfSxcbiAgICB9O1xuXG4gICAgKE9iamVjdC5rZXlzKHNmeEZpbGVzKSBhcyBTZnhLZXlbXSkuZm9yRWFjaCgoa2V5KSA9PiB7XG4gICAgICBjb25zdCBjZmcgPSBzZnhGaWxlc1trZXldO1xuICAgICAgdGhpcy5zZnhba2V5XSA9IG5ldyBIb3dsKHtcbiAgICAgICAgc3JjOiBbY2ZnLnNyY10sXG4gICAgICAgIHZvbHVtZTogY2ZnLnZvbHVtZSxcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuZW5zdXJlTG9hZGVkKCk7XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkKSB7XG4gICAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICAgIGlmIChIb3dsZXIuY3R4ICYmIEhvd2xlci5jdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHZvaWQgSG93bGVyLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5iZ20ucGxheWluZygpKSB7XG4gICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngoa2V5OiBTZnhLZXkpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCkgcmV0dXJuO1xuICAgIHRoaXMuZW5zdXJlTG9hZGVkKCk7XG4gICAgY29uc3Qgc291bmQgPSB0aGlzLnNmeFtrZXldO1xuICAgIGlmIChzb3VuZCkge1xuICAgICAgc291bmQucGxheSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tdXRlZCA9ICF0aGlzLm11dGVkO1xuICAgIEhvd2xlci5tdXRlKHRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIEhvd2xlci5tdXRlKHRoaXMubXV0ZWQpO1xuICB9XG59XG4iLCAiY29uc3QgbWVtb3J5RmFsbGJhY2sgPSBuZXcgTWFwPHN0cmluZywgc3RyaW5nPigpO1xuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICdjcmF0ZV9oYXJ2ZXN0X21hcmtldF92MSc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2F2ZURhdGEge1xuICBiZXN0U2NvcmU6IG51bWJlcjtcbiAgYmVzdERheTogbnVtYmVyO1xuICBtdXRlZDogYm9vbGVhbjtcbn1cblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgYmVzdFNjb3JlOiAwLFxuICBiZXN0RGF5OiAxLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5mdW5jdGlvbiByZWFkTG9jYWxGYWxsYmFjayhrZXk6IHN0cmluZyk6IHN0cmluZyB8IG51bGwge1xuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIG1lbW9yeUZhbGxiYWNrLmdldChrZXkpID8/IG51bGw7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbEZhbGxiYWNrKGtleTogc3RyaW5nLCB2YWx1ZTogc3RyaW5nKTogdm9pZCB7XG4gIG1lbW9yeUZhbGxiYWNrLnNldChrZXksIHZhbHVlKTtcbiAgdHJ5IHtcbiAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oa2V5LCB2YWx1ZSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgd2l0aG91dCBsb2NhbFN0b3JhZ2UgYWNjZXNzOyBtZW1vcnlGYWxsYmFjayBhbHJlYWR5IHVwZGF0ZWQuXG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIHRyeSB7XG4gICAgbGV0IHBhcnNlZDogUGFydGlhbDxTYXZlRGF0YT4gfCBudWxsID0gbnVsbDtcbiAgICBpZiAod2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2UpIHtcbiAgICAgIGNvbnN0IHN0b3JlZCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHdpbmRvdy5waWxsb3dmb3J0LnN0b3JhZ2UuZ2V0PFBhcnRpYWw8U2F2ZURhdGE+PihTVE9SQUdFX0tFWSwgREVGQVVMVF9TQVZFKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIGlmIChzdG9yZWQgJiYgdHlwZW9mIHN0b3JlZCA9PT0gJ29iamVjdCcpIHtcbiAgICAgICAgcGFyc2VkID0gc3RvcmVkO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCByYXcgPSByZWFkTG9jYWxGYWxsYmFjayhTVE9SQUdFX0tFWSk7XG4gICAgICBpZiAocmF3KSBwYXJzZWQgPSBKU09OLnBhcnNlKHJhdykgYXMgUGFydGlhbDxTYXZlRGF0YT47XG4gICAgfVxuICAgIGlmICghcGFyc2VkKSByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgICByZXR1cm4ge1xuICAgICAgYmVzdFNjb3JlOiB0eXBlb2YgcGFyc2VkLmJlc3RTY29yZSA9PT0gJ251bWJlcicgPyBwYXJzZWQuYmVzdFNjb3JlIDogMCxcbiAgICAgIGJlc3REYXk6IHR5cGVvZiBwYXJzZWQuYmVzdERheSA9PT0gJ251bWJlcicgPyBwYXJzZWQuYmVzdERheSA6IDEsXG4gICAgICBtdXRlZDogQm9vbGVhbihwYXJzZWQubXV0ZWQpLFxuICAgIH07XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzYXZlR2FtZURhdGEoZGF0YTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgaWYgKHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlKSB7XG4gICAgdm9pZCB3aW5kb3cucGlsbG93Zm9ydC5zdG9yYWdlLnNldChTVE9SQUdFX0tFWSwgZGF0YSkuY2F0Y2goKCkgPT4ge1xuICAgICAgd3JpdGVMb2NhbEZhbGxiYWNrKFNUT1JBR0VfS0VZLCBKU09OLnN0cmluZ2lmeShkYXRhKSk7XG4gICAgfSk7XG4gIH0gZWxzZSB7XG4gICAgd3JpdGVMb2NhbEZhbGxiYWNrKFNUT1JBR0VfS0VZLCBKU09OLnN0cmluZ2lmeShkYXRhKSk7XG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHZpYnJhdGVMaWdodChtcyA9IDEyKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/Lihtcyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBvbiB1bnN1cHBvcnRlZCBkZXZpY2VzXG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgQnV5ZXJPcmRlcixcbiAgQ3JhdGVNb2RlLFxuICBEYXlDb25maWcsXG4gIEZSVUlUUyxcbiAgRnJ1aXRJZCxcbiAgR2FtZVBoYXNlLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgU2NhbGVWYWx1ZSxcbiAgU3RhbGxEYXRhLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQge1xuICBNQVhfQ1JBVEVTX1BFUl9DT0xVTU4sXG4gIGZvcm1hdE51bWJlcixcbiAgZ2VuZXJhdGVPcmRlcnNGb3JEYXksXG4gIGdldERheUNvbmZpZyxcbiAgZ2V0U3RhY2tlZFZhbHVlLFxufSBmcm9tICcuLi9kYXRhL2xldmVscyc7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyB2aWJyYXRlTGlnaHQgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5cbmludGVyZmFjZSBHcmFwaEJvdW5kcyB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgYXhpc1g6IG51bWJlcjtcbiAgYmFzZVk6IG51bWJlcjtcbiAgdG9wWTogbnVtYmVyO1xuICB1bml0SGVpZ2h0OiBudW1iZXI7XG4gIGNvbFdpZHRoOiBudW1iZXI7XG4gIGNvbENlbnRlcnM6IG51bWJlcltdO1xufVxuXG5leHBvcnQgY2xhc3MgTWFya2V0U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgcmVhZG9ubHkgZXZlbnRzQnVzID0gbmV3IEV2ZW50RW1pdHRlcigpO1xuICBwcml2YXRlIGF1ZGlvITogQXVkaW9NYW5hZ2VyO1xuXG4gIC8vIEdhbWUgU3RhdGVcbiAgcHVibGljIHBoYXNlOiBHYW1lUGhhc2UgPSAndGl0bGUnO1xuICBwdWJsaWMgZGF5ID0gMTtcbiAgcHVibGljIHNjb3JlID0gMDtcbiAgcHVibGljIGNvaW5zID0gMDtcbiAgcHVibGljIGJlc3RTY29yZSA9IDA7XG4gIHB1YmxpYyBsaXZlcyA9IDM7XG4gIHB1YmxpYyByZWFkb25seSBtYXhMaXZlcyA9IDM7XG4gIHB1YmxpYyBzY2FsZVZhbDogU2NhbGVWYWx1ZSA9IDI7XG4gIHB1YmxpYyBjcmF0ZU1vZGU6IENyYXRlTW9kZSA9ICdmdWxsJztcbiAgcHVibGljIGRheUNvbmZpZzogRGF5Q29uZmlnID0gZ2V0RGF5Q29uZmlnKDEpO1xuICBwdWJsaWMgc3RhbGxzOiBTdGFsbERhdGFbXSA9IFtdO1xuICBwdWJsaWMgb3JkZXJzOiBCdXllck9yZGVyW10gPSBbXTtcbiAgcHVibGljIGN1cnJlbnRPcmRlckluZGV4ID0gMDtcbiAgcHVibGljIG9yZGVyc0NvbXBsZXRlZFRvZGF5ID0gMDtcbiAgcHVibGljIGNvaW5zRWFybmVkVG9kYXkgPSAwO1xuICBwdWJsaWMgaXNQYXVzZWQgPSBmYWxzZTtcblxuICAvLyBDb21wYXJpc29uIC8gU2xpY2UgTGluZSBzdGF0ZSAoT3JkZXJzIFBoYXNlKVxuICBwcml2YXRlIHNsaWNlUHJpbWFyeUNvbDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2xpY2VTZWNvbmRhcnlDb2w6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIC8vIExheW91dCAmIERpc3BsYXkgT2JqZWN0c1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYm9hcmRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2xpY2VHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY3JhbmVCZWFtR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNyYW5lUm9wZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjcmFuZVNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjcmFuZVRhcmdldFggPSA2NDA7XG4gIHByaXZhdGUgY3JhbmVYID0gNjQwO1xuICBwcml2YXRlIGNyYW5lUm9wZUV4dGVuZCA9IDA7XG4gIHByaXZhdGUgaG92ZXJlZENvbCA9IC0xO1xuXG4gIHByaXZhdGUgYXhpc0xhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIHN0YWxsTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgc3RhbGxCYWRnZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBjcmF0ZVNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXJbXVtdID0gW107XG4gIHByaXZhdGUgY29sWm9uZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lW10gPSBbXTtcbiAgcHJpdmF0ZSBmZWVkYmFja1RleHRzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgc2xpY2VMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSB3cm9uZ0NvbHMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgcHJpdmF0ZSBkdXN0TW90ZXM6IHsgb2JqOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjOyB2eDogbnVtYmVyOyB2eTogbnVtYmVyOyBwaGFzZTogbnVtYmVyIH1bXSA9IFtdO1xuXG4gIHByaXZhdGUgYm91bmRzOiBHcmFwaEJvdW5kcyA9IHtcbiAgICB4OiAzODAsXG4gICAgeTogMTIwLFxuICAgIHdpZHRoOiA4MjAsXG4gICAgaGVpZ2h0OiA0NjAsXG4gICAgYXhpc1g6IDQzMCxcbiAgICBiYXNlWTogNTQwLFxuICAgIHRvcFk6IDE2MCxcbiAgICB1bml0SGVpZ2h0OiA1NCxcbiAgICBjb2xXaWR0aDogMTgwLFxuICAgIGNvbENlbnRlcnM6IFtdLFxuICB9O1xuXG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcjogKChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ01hcmtldFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRBdWRpbyhhdWRpbzogQXVkaW9NYW5hZ2VyKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuICB9XG5cbiAgcHVibGljIHNldEJlc3RTY29yZShiZXN0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmJlc3RTY29yZSA9IE1hdGgubWF4KHRoaXMuYmVzdFNjb3JlLCBiZXN0KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuaG92ZXJlZENvbCA9IC0xO1xuICAgIHRoaXMud3JvbmdDb2xzLmNsZWFyKCk7XG4gICAgdGhpcy5zbGljZVByaW1hcnlDb2wgPSBudWxsO1xuICAgIHRoaXMuc2xpY2VTZWNvbmRhcnlDb2wgPSBudWxsO1xuICAgIHRoaXMuYXhpc0xhYmVscyA9IFtdO1xuICAgIHRoaXMuc3RhbGxMYWJlbHMgPSBbXTtcbiAgICB0aGlzLnN0YWxsQmFkZ2VzID0gW107XG4gICAgdGhpcy5jcmF0ZVNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLmNvbFpvbmVzID0gW107XG4gICAgdGhpcy5mZWVkYmFja1RleHRzID0gW107XG4gICAgdGhpcy5zbGljZUxhYmVscyA9IFtdO1xuICAgIHRoaXMuZHVzdE1vdGVzID0gW107XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ21hcmtldF9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvbWFya2V0X2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY3JhdGVfYXBwbGUnLCAnYXNzZXRzL3Nwcml0ZXMvY3JhdGVfYXBwbGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjcmF0ZV9wZWFyJywgJ2Fzc2V0cy9zcHJpdGVzL2NyYXRlX3BlYXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjcmF0ZV9vcmFuZ2UnLCAnYXNzZXRzL3Nwcml0ZXMvY3JhdGVfb3JhbmdlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY3JhdGVfYmVycnknLCAnYXNzZXRzL3Nwcml0ZXMvY3JhdGVfYmVycnkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdoYWxmX2FwcGxlJywgJ2Fzc2V0cy9zcHJpdGVzL2hhbGZfYXBwbGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdoYWxmX3BlYXInLCAnYXNzZXRzL3Nwcml0ZXMvaGFsZl9wZWFyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaGFsZl9vcmFuZ2UnLCAnYXNzZXRzL3Nwcml0ZXMvaGFsZl9vcmFuZ2UucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdoYWxmX2JlcnJ5JywgJ2Fzc2V0cy9zcHJpdGVzL2hhbGZfYmVycnkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjcmFuZV90cm9sbGV5JywgJ2Fzc2V0cy9zcHJpdGVzL2NyYW5lX3Ryb2xsZXkucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIC8vIDEuIFN1bmxpdCBNYXJrZXQgQmFja2dyb3VuZFxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKHcgLyAyLCBoIC8gMiwgJ21hcmtldF9iZycpLnNldERlcHRoKDApO1xuXG4gICAgLy8gMi4gQW1iaWVudCBmbG9hdGluZyBzdW5saXQgcG9sbGVuIG1vdGVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxODsgaSsrKSB7XG4gICAgICBjb25zdCBtb3RlID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZShcbiAgICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDAsIHcpLFxuICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oMCwgaCksXG4gICAgICAgICAgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDEuOCwgMy44KSxcbiAgICAgICAgICAweGZmZjZjMixcbiAgICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4yNSwgMC41NSlcbiAgICAgICAgKVxuICAgICAgICAuc2V0RGVwdGgoMik7XG4gICAgICB0aGlzLmR1c3RNb3Rlcy5wdXNoKHtcbiAgICAgICAgb2JqOiBtb3RlLFxuICAgICAgICB2eDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDYsIDE2KSxcbiAgICAgICAgdnk6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtNSwgNSksXG4gICAgICAgIHBoYXNlOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMCwgTWF0aC5QSSAqIDIpLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMy4gR3JhcGhpY3MgbGF5ZXJzXG4gICAgdGhpcy5ib2FyZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5jcmFuZUJlYW1HZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI0KTtcbiAgICB0aGlzLmNyYW5lUm9wZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMjUpO1xuICAgIHRoaXMuY3JhbmVTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSh3ICogMC42NSwgMTEwLCAnY3JhbmVfdHJvbGxleScpLnNldERlcHRoKDI2KTtcbiAgICB0aGlzLnNsaWNlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzMCk7XG5cbiAgICAvLyBEaXNhYmxlIGJyb3dzZXIgY29udGV4dCBtZW51IG9uIGNhbnZhcyBzbyByaWdodC1jbGljayByZW1vdmVzIGNyYXRlcyBjbGVhbmx5XG4gICAgdGhpcy5pbnB1dC5tb3VzZT8uZGlzYWJsZUNvbnRleHRNZW51KCk7XG5cbiAgICAvLyBQb2ludGVyIGhvdmVyIHRyYWNraW5nIGZvciBzbW9vdGggY3JhbmUgZ2xpZGluZ1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2J1aWxkJyAmJiB0aGlzLnBoYXNlICE9PSAnb3JkZXJzJykgcmV0dXJuO1xuICAgICAgY29uc3QgY29sID0gdGhpcy5nZXRDb2x1bW5BdFNjcmVlblBvcyhwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICBpZiAoY29sICE9PSB0aGlzLmhvdmVyZWRDb2wpIHtcbiAgICAgICAgdGhpcy5ob3ZlcmVkQ29sID0gY29sO1xuICAgICAgICBpZiAoY29sID49IDAgJiYgY29sIDwgdGhpcy5ib3VuZHMuY29sQ2VudGVycy5sZW5ndGgpIHtcbiAgICAgICAgICB0aGlzLmNyYW5lVGFyZ2V0WCA9IHRoaXMuYm91bmRzLmNvbENlbnRlcnNbY29sXTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnJlZHJhd0JvYXJkKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBSZXNpemUgaGFuZGxpbmcgKGNsZWFubHkgdW5zdWJzY3JpYmVkIG9uIHNodXRkb3duKVxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSBudWxsO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gU2V0dXAgVGl0bGUgZGVtbyBzdGFja3Mgc28gdGhlIGxpdmUgd29ybGQgYmVoaW5kIHRoZSB0aXRsZSBzY3JlZW4gbG9va3MgdmlicmFudCAmIGludml0aW5nIVxuICAgIHRoaXMuc2V0dXBUaXRsZURlbW8oKTtcbiAgICB0aGlzLmxheW91dFNjZW5lKHcsIGgpO1xuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3JlYWR5Jyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBUaXRsZURlbW8oKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICd0aXRsZSc7XG4gICAgdGhpcy5kYXkgPSAxO1xuICAgIHRoaXMuc2NhbGVWYWwgPSAyO1xuICAgIHRoaXMuZGF5Q29uZmlnID0gZ2V0RGF5Q29uZmlnKDEpO1xuICAgIHRoaXMuc3RhbGxzID0gW1xuICAgICAgeyBmcnVpdDogJ2FwcGxlJywgdGFyZ2V0OiA4LCBoYWxmVW5pdHM6IDggfSxcbiAgICAgIHsgZnJ1aXQ6ICdwZWFyJywgdGFyZ2V0OiA1LCBoYWxmVW5pdHM6IDUgfSxcbiAgICAgIHsgZnJ1aXQ6ICdvcmFuZ2UnLCB0YXJnZXQ6IDExLCBoYWxmVW5pdHM6IDExIH0sXG4gICAgICB7IGZydWl0OiAnYmVycnknLCB0YXJnZXQ6IDYsIGhhbGZVbml0czogNiB9LFxuICAgIF07XG4gICAgdGhpcy5jcmFuZVRhcmdldFggPSB0aGlzLnNjYWxlLndpZHRoICogMC41NTtcbiAgICB0aGlzLmNyYW5lWCA9IHRoaXMuY3JhbmVUYXJnZXRYO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgdGhpcy5kYXkgPSAxO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuY29pbnMgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSB0aGlzLm1heExpdmVzO1xuICAgIHRoaXMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnN0YXJ0RGF5KDEpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0RGF5KGRheU51bWJlcjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5kYXkgPSBkYXlOdW1iZXI7XG4gICAgdGhpcy5kYXlDb25maWcgPSBnZXREYXlDb25maWcoZGF5TnVtYmVyKTtcbiAgICB0aGlzLnBoYXNlID0gJ2J1aWxkJztcbiAgICB0aGlzLnNjYWxlVmFsID0gdGhpcy5kYXlDb25maWcucmVjb21tZW5kZWRTY2FsZTtcbiAgICB0aGlzLmNyYXRlTW9kZSA9ICdmdWxsJztcbiAgICB0aGlzLm9yZGVycyA9IFtdO1xuICAgIHRoaXMuY3VycmVudE9yZGVySW5kZXggPSAwO1xuICAgIHRoaXMub3JkZXJzQ29tcGxldGVkVG9kYXkgPSAwO1xuICAgIHRoaXMuY29pbnNFYXJuZWRUb2RheSA9IDA7XG4gICAgdGhpcy53cm9uZ0NvbHMuY2xlYXIoKTtcbiAgICB0aGlzLnNsaWNlUHJpbWFyeUNvbCA9IG51bGw7XG4gICAgdGhpcy5zbGljZVNlY29uZGFyeUNvbCA9IG51bGw7XG4gICAgdGhpcy5jbGVhckZlZWRiYWNrVGV4dHMoKTtcblxuICAgIHRoaXMuc3RhbGxzID0gdGhpcy5kYXlDb25maWcuc3RhbGxzLm1hcCgocykgPT4gKHtcbiAgICAgIGZydWl0OiBzLmZydWl0LFxuICAgICAgdGFyZ2V0OiBzLnRhcmdldCxcbiAgICAgIGhhbGZVbml0czogMCxcbiAgICB9KSk7XG5cbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICBpZiAodGhpcy5ib3VuZHMuY29sQ2VudGVycy5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLmNyYW5lVGFyZ2V0WCA9IHRoaXMuYm91bmRzLmNvbENlbnRlcnNbMF07XG4gICAgfVxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICB0ZXh0OiBgRGF5ICR7dGhpcy5kYXl9OiAke3RoaXMuZGF5Q29uZmlnLnRpcH1gLFxuICAgICAga2luZDogJ2luZm8nLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNldFNjYWxlVmFsdWUoc2NhbGU6IFNjYWxlVmFsdWUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2J1aWxkJykgcmV0dXJuO1xuICAgIGlmICh0aGlzLnNjYWxlVmFsID09PSBzY2FsZSkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnY2xpY2snKTtcbiAgICB0aGlzLnNjYWxlVmFsID0gc2NhbGU7XG4gICAgdGhpcy53cm9uZ0NvbHMuY2xlYXIoKTtcbiAgICB0aGlzLmNsZWFyRmVlZGJhY2tUZXh0cygpO1xuICAgIHRoaXMudXBkYXRlQXhpc0xhYmVscyh0cnVlKTtcbiAgICB0aGlzLnJlZHJhd0JvYXJkKCk7XG4gICAgdGhpcy51cGRhdGVTdGFsbEJhZGdlcygpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc2V0Q3JhdGVNb2RlKG1vZGU6IENyYXRlTW9kZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnYnVpbGQnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdjbGljaycpO1xuICAgIHRoaXMuY3JhdGVNb2RlID0gbW9kZTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGNsZWFyQWxsQ3JhdGVzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnYnVpbGQnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdjcmF0ZV9yZW1vdmUnKTtcbiAgICB0aGlzLndyb25nQ29scy5jbGVhcigpO1xuICAgIHRoaXMuY2xlYXJGZWVkYmFja1RleHRzKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnN0YWxscy5sZW5ndGg7IGkrKykge1xuICAgICAgdGhpcy5zdGFsbHNbaV0uaGFsZlVuaXRzID0gMDtcbiAgICB9XG4gICAgdGhpcy5yZWJ1aWxkQWxsQ3JhdGVWaXN1YWxzKCk7XG4gICAgdGhpcy5yZWRyYXdCb2FyZCgpO1xuICAgIHRoaXMudXBkYXRlU3RhbGxCYWRnZXMoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGFwcGx5Q3JhdGVBY3Rpb24oY29sSW5kZXg6IG51bWJlciwgbW9kZU92ZXJyaWRlPzogQ3JhdGVNb2RlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdidWlsZCcpIHJldHVybjtcbiAgICBpZiAoY29sSW5kZXggPCAwIHx8IGNvbEluZGV4ID49IHRoaXMuc3RhbGxzLmxlbmd0aCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICBjb25zdCBtb2RlID0gbW9kZU92ZXJyaWRlID8/IHRoaXMuY3JhdGVNb2RlO1xuICAgIGNvbnN0IHN0YWxsID0gdGhpcy5zdGFsbHNbY29sSW5kZXhdO1xuICAgIGNvbnN0IG1heEhhbGZVbml0cyA9IE1BWF9DUkFURVNfUEVSX0NPTFVNTiAqIDI7XG5cbiAgICBpZiAoY29sSW5kZXggPCB0aGlzLmJvdW5kcy5jb2xDZW50ZXJzLmxlbmd0aCkge1xuICAgICAgdGhpcy5jcmFuZVRhcmdldFggPSB0aGlzLmJvdW5kcy5jb2xDZW50ZXJzW2NvbEluZGV4XTtcbiAgICB9XG5cbiAgICB0aGlzLndyb25nQ29scy5kZWxldGUoY29sSW5kZXgpO1xuICAgIHRoaXMuY2xlYXJGZWVkYmFja1RleHRzKCk7XG5cbiAgICBpZiAobW9kZSA9PT0gJ3JlbW92ZScpIHtcbiAgICAgIGlmIChzdGFsbC5oYWxmVW5pdHMgPD0gMCkge1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdlcnJvcicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICAvLyBSZW1vdmUgaGFsZiBjcmF0ZSBpZiB0b3AgaXMgaGFsZiwgb3RoZXJ3aXNlIHJlbW92ZSAxIGZ1bGwgY3JhdGUgKDIgdW5pdHMpXG4gICAgICBjb25zdCBkZWx0YSA9IHN0YWxsLmhhbGZVbml0cyAlIDIgPT09IDEgPyAxIDogMjtcbiAgICAgIHN0YWxsLmhhbGZVbml0cyA9IE1hdGgubWF4KDAsIHN0YWxsLmhhbGZVbml0cyAtIGRlbHRhKTtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ2NyYXRlX3JlbW92ZScpO1xuICAgICAgdmlicmF0ZUxpZ2h0KDEwKTtcbiAgICAgIHRoaXMucmVidWlsZENvbHVtblZpc3VhbHMoY29sSW5kZXgsIGZhbHNlKTtcbiAgICAgIHRoaXMudXBkYXRlU3RhbGxCYWRnZXMoKTtcbiAgICAgIHRoaXMucmVkcmF3Qm9hcmQoKTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgYWRkVW5pdHMgPSBtb2RlID09PSAnZnVsbCcgPyAyIDogMTtcbiAgICBpZiAoc3RhbGwuaGFsZlVuaXRzICsgYWRkVW5pdHMgPiBtYXhIYWxmVW5pdHMpIHtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ2Vycm9yJyk7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgICAgdGV4dDogYENvbHVtbiBpcyBmdWxsIChtYXggJHtNQVhfQ1JBVEVTX1BFUl9DT0xVTU59IGNyYXRlcykhIFRyeSBhIGJpZ2dlciBzY2FsZSFgLFxuICAgICAgICBraW5kOiAnd2FybicsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuc2hha2VDb2x1bW4oY29sSW5kZXgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHN0YWxsLmhhbGZVbml0cyArPSBhZGRVbml0cztcbiAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdjcmF0ZV9kcm9wJyk7XG4gICAgdmlicmF0ZUxpZ2h0KDE0KTtcbiAgICB0aGlzLmFuaW1hdGVDcmFuZURyb3AoKTtcbiAgICB0aGlzLnJlYnVpbGRDb2x1bW5WaXN1YWxzKGNvbEluZGV4LCB0cnVlKTtcbiAgICB0aGlzLnNwYXduQ3JhdGVEdXN0KGNvbEluZGV4KTtcbiAgICB0aGlzLnVwZGF0ZVN0YWxsQmFkZ2VzKCk7XG4gICAgdGhpcy5yZWRyYXdCb2FyZCgpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgY2hlY2tHcmFwaCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2J1aWxkJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy53cm9uZ0NvbHMuY2xlYXIoKTtcbiAgICB0aGlzLmNsZWFyRmVlZGJhY2tUZXh0cygpO1xuXG4gICAgY29uc3QgbWlzbWF0Y2hlczogeyBjb2w6IG51bWJlcjsgZnJ1aXQ6IEZydWl0SWQ7IHN0YWNrZWQ6IG51bWJlcjsgdGFyZ2V0OiBudW1iZXIgfVtdID0gW107XG5cbiAgICB0aGlzLnN0YWxscy5mb3JFYWNoKChzdGFsbCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB2YWwgPSBnZXRTdGFja2VkVmFsdWUoc3RhbGwuaGFsZlVuaXRzLCB0aGlzLnNjYWxlVmFsKTtcbiAgICAgIGlmIChNYXRoLmFicyh2YWwgLSBzdGFsbC50YXJnZXQpID4gMC4wMDEpIHtcbiAgICAgICAgdGhpcy53cm9uZ0NvbHMuYWRkKGlkeCk7XG4gICAgICAgIG1pc21hdGNoZXMucHVzaCh7XG4gICAgICAgICAgY29sOiBpZHgsXG4gICAgICAgICAgZnJ1aXQ6IHN0YWxsLmZydWl0LFxuICAgICAgICAgIHN0YWNrZWQ6IHZhbCxcbiAgICAgICAgICB0YXJnZXQ6IHN0YWxsLnRhcmdldCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBpZiAobWlzbWF0Y2hlcy5sZW5ndGggPT09IDApIHtcbiAgICAgIC8vIEdyYXBoIHZlcmlmaWVkIVxuICAgICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnc3VjY2VzcycpO1xuICAgICAgdmlicmF0ZUxpZ2h0KDI1KTtcbiAgICAgIGNvbnN0IGJvbnVzID0gNTAgKyB0aGlzLmRheSAqIDEwO1xuICAgICAgdGhpcy5zY29yZSArPSBib251cztcbiAgICAgIHRoaXMuY29pbnMgKz0gYm9udXM7XG4gICAgICB0aGlzLmNvaW5zRWFybmVkVG9kYXkgKz0gYm9udXM7XG4gICAgICB0aGlzLnVwZGF0ZUJlc3RTY29yZSgpO1xuICAgICAgdGhpcy5zcGF3bkNlbGVicmF0aW9uQnVyc3QodGhpcy5ib3VuZHMueCArIHRoaXMuYm91bmRzLndpZHRoIC8gMiwgdGhpcy5ib3VuZHMueSArIHRoaXMuYm91bmRzLmhlaWdodCAqIDAuNCk7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgICAgdGV4dDogYEdyYXBoIHZlcmlmaWVkISArJHtib251c30gY29pbnMgXHUyMDE0IEJ1eWVycyBhcnJpdmluZyFgLFxuICAgICAgICBraW5kOiAnc3VjY2VzcycsXG4gICAgICB9KTtcblxuICAgICAgLy8gVHJhbnNpdGlvbiB0byBCdXllciBPcmRlcnMgUGhhc2VcbiAgICAgIHRoaXMucGhhc2UgPSAnb3JkZXJzJztcbiAgICAgIHRoaXMub3JkZXJzID0gZ2VuZXJhdGVPcmRlcnNGb3JEYXkodGhpcy5zdGFsbHMsIHRoaXMuc2NhbGVWYWwsIHRoaXMuZGF5KTtcbiAgICAgIHRoaXMuY3VycmVudE9yZGVySW5kZXggPSAwO1xuICAgICAgdGhpcy5zbGljZVByaW1hcnlDb2wgPSBudWxsO1xuICAgICAgdGhpcy5zbGljZVNlY29uZGFyeUNvbCA9IG51bGw7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgLy8gTWlzLXNjYWxlZCBlcnJvciEgRGVkdWN0IGZyb20gV2FyZWhvdXNlIExlZGdlciBJbnRlZ3JpdHlcbiAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdlcnJvcicpO1xuICAgIHZpYnJhdGVMaWdodCgzMCk7XG4gICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSAxKTtcbiAgICB0aGlzLnJlZHJhd0JvYXJkKCk7XG5cbiAgICBtaXNtYXRjaGVzLmZvckVhY2goKG0pID0+IHtcbiAgICAgIHRoaXMuc2hha2VDb2x1bW4obS5jb2wpO1xuICAgICAgY29uc3QgY3ggPSB0aGlzLmJvdW5kcy5jb2xDZW50ZXJzW20uY29sXTtcbiAgICAgIGNvbnN0IHRvcENyYXRlWSA9IHRoaXMuZ2V0Q29sdW1uVG9wWShtLmNvbCkgLSAyNDtcbiAgICAgIGNvbnN0IGJhZGdlID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3gsIE1hdGgubWF4KHRoaXMuYm91bmRzLnRvcFkgKyAxMiwgdG9wQ3JhdGVZKSwgYCR7Zm9ybWF0TnVtYmVyKG0uc3RhY2tlZCl9IFx1MjI2MCAke20udGFyZ2V0fWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiAnI2M5MmEyYScsXG4gICAgICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiA0IH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0RGVwdGgoMzUpO1xuICAgICAgdGhpcy5mZWVkYmFja1RleHRzLnB1c2goYmFkZ2UpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgZmlyc3QgPSBtaXNtYXRjaGVzWzBdO1xuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3RvYXN0Jywge1xuICAgICAgdGV4dDogYCR7RlJVSVRTW2ZpcnN0LmZydWl0XS5uYW1lfSBzaG93cyAke2Zvcm1hdE51bWJlcihmaXJzdC5zdGFja2VkKX0sIGJ1dCBsb2cgc2F5cyAke2ZpcnN0LnRhcmdldH0hICgtMSBMZWRnZXIpYCxcbiAgICAgIGtpbmQ6ICdlcnJvcicsXG4gICAgfSk7XG5cbiAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcignV2FyZWhvdXNlIGxlZGdlciByYW4gb3V0IG9mIGFjY3VyYWN5IHNlYWxzIScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc3VibWl0T3JkZXJBbnN3ZXIoY2hvaWNlVmFsdWU6IHN0cmluZyB8IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnb3JkZXJzJykgcmV0dXJuO1xuICAgIGNvbnN0IG9yZGVyID0gdGhpcy5vcmRlcnNbdGhpcy5jdXJyZW50T3JkZXJJbmRleF07XG4gICAgaWYgKCFvcmRlcikgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICBpZiAoU3RyaW5nKGNob2ljZVZhbHVlKSA9PT0gU3RyaW5nKG9yZGVyLmNvcnJlY3RWYWx1ZSkpIHtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ2JlbGwnKTtcbiAgICAgIHZpYnJhdGVMaWdodCgyMCk7XG4gICAgICBjb25zdCBzcGVlZEJvbnVzID0gTWF0aC5yb3VuZCgob3JkZXIucGF0aWVuY2UgLyBvcmRlci5tYXhQYXRpZW5jZSkgKiAyNSk7XG4gICAgICBjb25zdCBlYXJuZWQgPSAzNSArIHNwZWVkQm9udXM7XG4gICAgICB0aGlzLnNjb3JlICs9IGVhcm5lZDtcbiAgICAgIHRoaXMuY29pbnMgKz0gZWFybmVkO1xuICAgICAgdGhpcy5jb2luc0Vhcm5lZFRvZGF5ICs9IGVhcm5lZDtcbiAgICAgIHRoaXMub3JkZXJzQ29tcGxldGVkVG9kYXkgKz0gMTtcbiAgICAgIHRoaXMudXBkYXRlQmVzdFNjb3JlKCk7XG5cbiAgICAgIHRoaXMuc3Bhd25DZWxlYnJhdGlvbkJ1cnN0KHRoaXMuYm91bmRzLnggKyB0aGlzLmJvdW5kcy53aWR0aCAqIDAuNSwgdGhpcy5ib3VuZHMueSArIHRoaXMuYm91bmRzLmhlaWdodCAqIDAuMzUpO1xuICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICAgIHRleHQ6IGBPcmRlciBmaWxsZWQgZm9yICR7b3JkZXIuYnV5ZXJOYW1lfSEgKyR7ZWFybmVkfSBjb2luc2AsXG4gICAgICAgIGtpbmQ6ICdzdWNjZXNzJyxcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnNsaWNlUHJpbWFyeUNvbCA9IG51bGw7XG4gICAgICB0aGlzLnNsaWNlU2Vjb25kYXJ5Q29sID0gbnVsbDtcbiAgICAgIHRoaXMucmVkcmF3U2xpY2VMaW5lcygpO1xuXG4gICAgICB0aGlzLmN1cnJlbnRPcmRlckluZGV4ICs9IDE7XG4gICAgICBpZiAodGhpcy5jdXJyZW50T3JkZXJJbmRleCA+PSB0aGlzLm9yZGVycy5sZW5ndGgpIHtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdkYXlfY29tcGxldGUnO1xuICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdzdWNjZXNzJyk7XG4gICAgICB9XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdlcnJvcicpO1xuICAgICAgdmlicmF0ZUxpZ2h0KDMwKTtcbiAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgICBvcmRlci5wYXRpZW5jZSA9IE1hdGgubWF4KDIsIG9yZGVyLnBhdGllbmNlIC0gNSk7XG4gICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCd0b2FzdCcsIHtcbiAgICAgICAgdGV4dDogJ05vdCBxdWl0ZSEgVGFwIGJhcnMgb24gdGhlIGdyYXBoIHRvIGNvbXBhcmUgaGVpZ2h0cy4gKC0xIExlZGdlciknLFxuICAgICAgICBraW5kOiAnZXJyb3InLFxuICAgICAgfSk7XG4gICAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCdUb28gbWFueSBsZWRnZXIgbWlzdGFrZXMgZHVyaW5nIGJ1eWVyIG9yZGVycyEnKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgbmV4dERheSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8/LnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgLy8gUmVzdG9yZSAxIGxlZGdlciBzZWFsIGF0IHRoZSBzdGFydCBvZiBhIG5ldyBkYXkgKHVwIHRvIG1heExpdmVzKVxuICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1pbih0aGlzLm1heExpdmVzLCB0aGlzLmxpdmVzICsgMSk7XG4gICAgdGhpcy5zdGFydERheSh0aGlzLmRheSArIDEpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZVNsaWNlQ29sdW1uKGNvbEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ29yZGVycycpIHJldHVybjtcbiAgICBpZiAoY29sSW5kZXggPCAwIHx8IGNvbEluZGV4ID49IHRoaXMuc3RhbGxzLmxlbmd0aCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8/LnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpbz8ucGxheVNmeCgnY2xpY2snKTtcblxuICAgIGlmICh0aGlzLnNsaWNlUHJpbWFyeUNvbCA9PT0gY29sSW5kZXgpIHtcbiAgICAgIHRoaXMuc2xpY2VQcmltYXJ5Q29sID0gdGhpcy5zbGljZVNlY29uZGFyeUNvbDtcbiAgICAgIHRoaXMuc2xpY2VTZWNvbmRhcnlDb2wgPSBudWxsO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zbGljZVNlY29uZGFyeUNvbCA9PT0gY29sSW5kZXgpIHtcbiAgICAgIHRoaXMuc2xpY2VTZWNvbmRhcnlDb2wgPSBudWxsO1xuICAgIH0gZWxzZSBpZiAodGhpcy5zbGljZVByaW1hcnlDb2wgPT09IG51bGwpIHtcbiAgICAgIHRoaXMuc2xpY2VQcmltYXJ5Q29sID0gY29sSW5kZXg7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2xpY2VTZWNvbmRhcnlDb2wgPSBjb2xJbmRleDtcbiAgICB9XG5cbiAgICB0aGlzLnJlZHJhd1NsaWNlTGluZXMoKTtcbiAgICB0aGlzLnJlZHJhd0JvYXJkKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0Q29sdW1uQXRTY3JlZW5Qb3Moc2NyZWVuWDogbnVtYmVyLCBzY3JlZW5ZOiBudW1iZXIpOiBudW1iZXIge1xuICAgIGlmIChcbiAgICAgIHNjcmVlblggPCB0aGlzLmJvdW5kcy5heGlzWCB8fFxuICAgICAgc2NyZWVuWCA+IHRoaXMuYm91bmRzLnggKyB0aGlzLmJvdW5kcy53aWR0aCB8fFxuICAgICAgc2NyZWVuWSA8IHRoaXMuYm91bmRzLnRvcFkgLSA0MCB8fFxuICAgICAgc2NyZWVuWSA+IHRoaXMuYm91bmRzLmJhc2VZICsgNDZcbiAgICApIHtcbiAgICAgIHJldHVybiAtMTtcbiAgICB9XG4gICAgY29uc3QgY291bnQgPSB0aGlzLnN0YWxscy5sZW5ndGg7XG4gICAgaWYgKGNvdW50ID09PSAwKSByZXR1cm4gLTE7XG4gICAgY29uc3QgcmVsWCA9IHNjcmVlblggLSB0aGlzLmJvdW5kcy5heGlzWDtcbiAgICBjb25zdCBjb2xJZHggPSBNYXRoLmZsb29yKHJlbFggLyB0aGlzLmJvdW5kcy5jb2xXaWR0aCk7XG4gICAgcmV0dXJuIFBoYXNlci5NYXRoLkNsYW1wKGNvbElkeCwgMCwgY291bnQgLSAxKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmlzUGF1c2VkKSByZXR1cm47XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkdFNlY29uZHMsIDAuMSk7XG5cbiAgICAvLyBTbW9vdGggY3JhbmUgdHJvbGxleSBnbGlkZVxuICAgIGlmICh0aGlzLnBoYXNlID09PSAndGl0bGUnKSB7XG4gICAgICBjb25zdCB0ID0gdGhpcy50aW1lLm5vdyAqIDAuMDAwOTtcbiAgICAgIGNvbnN0IG1pZCA9IHRoaXMuYm91bmRzLmF4aXNYICsgKHRoaXMuYm91bmRzLndpZHRoIC0gKHRoaXMuYm91bmRzLmF4aXNYIC0gdGhpcy5ib3VuZHMueCkpICogMC41O1xuICAgICAgdGhpcy5jcmFuZVRhcmdldFggPSBtaWQgKyBNYXRoLnNpbih0KSAqIE1hdGgubWluKDE4MCwgdGhpcy5ib3VuZHMud2lkdGggKiAwLjI1KTtcbiAgICB9XG4gICAgdGhpcy5jcmFuZVggPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5jcmFuZVgsIHRoaXMuY3JhbmVUYXJnZXRYLCBNYXRoLm1pbigxLCBkdCAqIDEwKSk7XG4gICAgdGhpcy5jcmFuZVJvcGVFeHRlbmQgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5jcmFuZVJvcGVFeHRlbmQsIDAsIE1hdGgubWluKDEsIGR0ICogNykpO1xuICAgIHRoaXMudXBkYXRlQ3JhbmVUcmFuc2Zvcm0oKTtcblxuICAgIC8vIERyaWZ0IHN1bmxpdCBkdXN0IG1vdGVzXG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGZvciAoY29uc3QgbSBvZiB0aGlzLmR1c3RNb3Rlcykge1xuICAgICAgbS5waGFzZSArPSBkdCAqIDEuNDtcbiAgICAgIG0ub2JqLnggKz0gbS52eCAqIGR0O1xuICAgICAgbS5vYmoueSArPSAobS52eSArIE1hdGguc2luKG0ucGhhc2UpICogNikgKiBkdDtcbiAgICAgIGlmIChtLm9iai54ID4gdyArIDEwKSBtLm9iai54ID0gLTEwO1xuICAgICAgaWYgKG0ub2JqLnkgPCAtMTApIG0ub2JqLnkgPSBoICsgMTA7XG4gICAgICBpZiAobS5vYmoueSA+IGggKyAxMCkgbS5vYmoueSA9IC0xMDtcbiAgICB9XG5cbiAgICAvLyBEcmFpbiBhY3RpdmUgYnV5ZXIgcGF0aWVuY2UgbWV0ZXIgZHVyaW5nIE9yZGVycyBQaGFzZVxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnb3JkZXJzJykge1xuICAgICAgY29uc3Qgb3JkZXIgPSB0aGlzLm9yZGVyc1t0aGlzLmN1cnJlbnRPcmRlckluZGV4XTtcbiAgICAgIGlmIChvcmRlcikge1xuICAgICAgICBvcmRlci5wYXRpZW5jZSA9IE1hdGgubWF4KDAsIG9yZGVyLnBhdGllbmNlIC0gZHQpO1xuICAgICAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdwYXRpZW5jZScsIHtcbiAgICAgICAgICBwYXRpZW5jZTogb3JkZXIucGF0aWVuY2UsXG4gICAgICAgICAgbWF4UGF0aWVuY2U6IG9yZGVyLm1heFBhdGllbmNlLFxuICAgICAgICB9KTtcbiAgICAgICAgaWYgKG9yZGVyLnBhdGllbmNlIDw9IDApIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvPy5wbGF5U2Z4KCdlcnJvcicpO1xuICAgICAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgICAgICAgdGhpcy5ldmVudHNCdXMuZW1pdCgndG9hc3QnLCB7XG4gICAgICAgICAgICB0ZXh0OiBgJHtvcmRlci5idXllck5hbWV9IGNvdWxkbid0IHdhaXQgYW55IGxvbmdlciEgKC0xIExlZGdlcilgLFxuICAgICAgICAgICAga2luZDogJ2Vycm9yJyxcbiAgICAgICAgICB9KTtcbiAgICAgICAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICAgICAgICB0aGlzLnRyaWdnZXJHYW1lT3ZlcignQnV5ZXJzIGxvc3QgcGF0aWVuY2Ugd2FpdGluZyBmb3Igb3JkZXJzIScpO1xuICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgIH1cbiAgICAgICAgICAvLyBBZHZhbmNlIHRvIG5leHQgYnV5ZXJcbiAgICAgICAgICB0aGlzLnNsaWNlUHJpbWFyeUNvbCA9IG51bGw7XG4gICAgICAgICAgdGhpcy5zbGljZVNlY29uZGFyeUNvbCA9IG51bGw7XG4gICAgICAgICAgdGhpcy5yZWRyYXdTbGljZUxpbmVzKCk7XG4gICAgICAgICAgdGhpcy5jdXJyZW50T3JkZXJJbmRleCArPSAxO1xuICAgICAgICAgIGlmICh0aGlzLmN1cnJlbnRPcmRlckluZGV4ID49IHRoaXMub3JkZXJzLmxlbmd0aCkge1xuICAgICAgICAgICAgdGhpcy5waGFzZSA9ICdkYXlfY29tcGxldGUnO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkZWx0YSAvIDEwMDApO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2FtZU92ZXIocmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnBoYXNlID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnVwZGF0ZUJlc3RTY29yZSgpO1xuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ2dhbWVvdmVyX3JlYXNvbicsIHJlYXNvbik7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQmVzdFNjb3JlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5iZXN0U2NvcmUpIHtcbiAgICAgIHRoaXMuYmVzdFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ2Jlc3Rfc2NvcmUnLCB7IGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsIGJlc3REYXk6IHRoaXMuZGF5IH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYW5pbWF0ZUNyYW5lRHJvcCgpOiB2b2lkIHtcbiAgICB0aGlzLmNyYW5lUm9wZUV4dGVuZCA9IDI0O1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDcmFuZVRyYW5zZm9ybSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3JhbmVTcHJpdGUgfHwgIXRoaXMuY3JhbmVSb3BlR2Z4KSByZXR1cm47XG4gICAgY29uc3QgYmVhbVkgPSB0aGlzLmJvdW5kcy50b3BZIC0gMzg7XG4gICAgY29uc3QgdHJvbGxleVNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5ib3VuZHMudW5pdEhlaWdodCAvIDE3MCwgMC4yMiwgMC4zNik7XG4gICAgdGhpcy5jcmFuZVNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLmNyYW5lWCwgYmVhbVkgKyAxMiArIHRoaXMuY3JhbmVSb3BlRXh0ZW5kICogMC40NSk7XG4gICAgdGhpcy5jcmFuZVNwcml0ZS5zZXRTY2FsZSh0cm9sbGV5U2NhbGUpO1xuXG4gICAgdGhpcy5jcmFuZVJvcGVHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5jcmFuZVJvcGVFeHRlbmQgPiAxLjUpIHtcbiAgICAgIHRoaXMuY3JhbmVSb3BlR2Z4LmxpbmVTdHlsZSgzLCAweDVjM2ExZSwgMC45KTtcbiAgICAgIHRoaXMuY3JhbmVSb3BlR2Z4LmxpbmVCZXR3ZWVuKHRoaXMuY3JhbmVYLCBiZWFtWSwgdGhpcy5jcmFuZVgsIHRoaXMuY3JhbmVTcHJpdGUueSAtIDEyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldENvbHVtblRvcFkoY29sSW5kZXg6IG51bWJlcik6IG51bWJlciB7XG4gICAgY29uc3Qgc3RhbGwgPSB0aGlzLnN0YWxsc1tjb2xJbmRleF07XG4gICAgaWYgKCFzdGFsbCkgcmV0dXJuIHRoaXMuYm91bmRzLmJhc2VZO1xuICAgIGNvbnN0IGNyYXRlc0hlaWdodCA9IChzdGFsbC5oYWxmVW5pdHMgLyAyKSAqIHRoaXMuYm91bmRzLnVuaXRIZWlnaHQ7XG4gICAgcmV0dXJuIHRoaXMuYm91bmRzLmJhc2VZIC0gY3JhdGVzSGVpZ2h0O1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRTY2VuZSh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ0ltYWdlKSByZXR1cm47XG5cbiAgICAvLyBDb3Zlci1zY2FsZSBiYWNrZ3JvdW5kXG4gICAgY29uc3QgdGV4ID0gdGhpcy50ZXh0dXJlcy5nZXQoJ21hcmtldF9iZycpLmdldFNvdXJjZUltYWdlKCk7XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyB0ZXgud2lkdGgsIGggLyB0ZXguaGVpZ2h0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIGNvbnN0IGlzQ29tcGFjdEhlaWdodCA9IGggPCA0ODA7XG4gICAgY29uc3QgaXNUaXRsZSA9IHRoaXMucGhhc2UgPT09ICd0aXRsZSc7XG5cbiAgICAvLyBSZXNlcnZlIGxlZnQgc3BhY2UgZm9yIHRoZSBXb29kZW4gQ2xpcGJvYXJkIGR1cmluZyBnYW1lcGxheVxuICAgIGNvbnN0IGxlZnRSZXNlcnZlID0gaXNUaXRsZVxuICAgICAgPyBNYXRoLm1heCgyNCwgdyAqIDAuMTIpXG4gICAgICA6IE1hdGgubWluKDM0MCwgTWF0aC5tYXgoMjQ4LCB3ICogMC4zMSkpO1xuICAgIGNvbnN0IHJpZ2h0TWFyZ2luID0gaXNUaXRsZSA/IE1hdGgubWF4KDI0LCB3ICogMC4xMikgOiAyMDtcbiAgICBjb25zdCB0b3BNYXJnaW4gPSBpc0NvbXBhY3RIZWlnaHQgPyA1OCA6IDc0O1xuICAgIGNvbnN0IGJvdHRvbU1hcmdpbiA9XG4gICAgICB0aGlzLnBoYXNlID09PSAnYnVpbGQnID8gKGlzQ29tcGFjdEhlaWdodCA/IDcyIDogOTYpIDogaXNDb21wYWN0SGVpZ2h0ID8gMjIgOiAzNDtcblxuICAgIGNvbnN0IGJvYXJkWCA9IGxlZnRSZXNlcnZlICsgMTI7XG4gICAgY29uc3QgYm9hcmRZID0gdG9wTWFyZ2luO1xuICAgIGNvbnN0IGJvYXJkVyA9IE1hdGgubWF4KDI4MCwgdyAtIGJvYXJkWCAtIHJpZ2h0TWFyZ2luKTtcbiAgICBjb25zdCBib2FyZEggPSBNYXRoLm1heCgyMDAsIGggLSBib2FyZFkgLSBib3R0b21NYXJnaW4pO1xuXG4gICAgY29uc3QgYXhpc09mZnNldCA9IGlzQ29tcGFjdEhlaWdodCA/IDQ0IDogNTg7XG4gICAgY29uc3QgdG9wUGFkID0gaXNDb21wYWN0SGVpZ2h0ID8gNDIgOiA1ODtcbiAgICBjb25zdCBib3R0b21QYWQgPSBpc0NvbXBhY3RIZWlnaHQgPyAzNCA6IDQ2O1xuICAgIGNvbnN0IHVzYWJsZUggPSBNYXRoLm1heCgxMjAsIGJvYXJkSCAtIHRvcFBhZCAtIGJvdHRvbVBhZCk7XG4gICAgY29uc3QgdW5pdEggPSB1c2FibGVIIC8gTUFYX0NSQVRFU19QRVJfQ09MVU1OO1xuXG4gICAgY29uc3QgY291bnQgPSBNYXRoLm1heCgxLCB0aGlzLnN0YWxscy5sZW5ndGgpO1xuICAgIGNvbnN0IHBsb3RXID0gTWF0aC5tYXgoMTgwLCBib2FyZFcgLSBheGlzT2Zmc2V0IC0gMTYpO1xuICAgIGNvbnN0IGNvbFcgPSBwbG90VyAvIGNvdW50O1xuICAgIGNvbnN0IGNvbENlbnRlcnM6IG51bWJlcltdID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb2xDZW50ZXJzLnB1c2goYm9hcmRYICsgYXhpc09mZnNldCArIGNvbFcgKiAoaSArIDAuNSkpO1xuICAgIH1cblxuICAgIHRoaXMuYm91bmRzID0ge1xuICAgICAgeDogYm9hcmRYLFxuICAgICAgeTogYm9hcmRZLFxuICAgICAgd2lkdGg6IGJvYXJkVyxcbiAgICAgIGhlaWdodDogYm9hcmRILFxuICAgICAgYXhpc1g6IGJvYXJkWCArIGF4aXNPZmZzZXQsXG4gICAgICBiYXNlWTogYm9hcmRZICsgYm9hcmRIIC0gYm90dG9tUGFkLFxuICAgICAgdG9wWTogYm9hcmRZICsgdG9wUGFkLFxuICAgICAgdW5pdEhlaWdodDogdW5pdEgsXG4gICAgICBjb2xXaWR0aDogY29sVyxcbiAgICAgIGNvbENlbnRlcnMsXG4gICAgfTtcblxuICAgIGlmIChjb2xDZW50ZXJzLmxlbmd0aCA+IDAgJiYgKHRoaXMuY3JhbmVYIDwgYm9hcmRYIHx8IHRoaXMuY3JhbmVYID4gYm9hcmRYICsgYm9hcmRXKSkge1xuICAgICAgdGhpcy5jcmFuZVggPSBjb2xDZW50ZXJzWzBdO1xuICAgICAgdGhpcy5jcmFuZVRhcmdldFggPSBjb2xDZW50ZXJzWzBdO1xuICAgIH1cblxuICAgIHRoaXMucmVidWlsZEF4aXNMYWJlbHMoKTtcbiAgICB0aGlzLnJlYnVpbGRTdGFsbExhYmVsc0FuZFpvbmVzKCk7XG4gICAgdGhpcy5yZWJ1aWxkQWxsQ3JhdGVWaXN1YWxzKCk7XG4gICAgdGhpcy5yZWRyYXdCb2FyZCgpO1xuICAgIHRoaXMucmVkcmF3Q3JhbmVCZWFtKCk7XG4gICAgdGhpcy5yZWRyYXdTbGljZUxpbmVzKCk7XG4gICAgdGhpcy51cGRhdGVDcmFuZVRyYW5zZm9ybSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdDcmFuZUJlYW0oKTogdm9pZCB7XG4gICAgdGhpcy5jcmFuZUJlYW1HZnguY2xlYXIoKTtcbiAgICBjb25zdCBiZWFtWSA9IHRoaXMuYm91bmRzLnRvcFkgLSAzODtcbiAgICBjb25zdCB4MCA9IHRoaXMuYm91bmRzLmF4aXNYIC0gODtcbiAgICBjb25zdCB4MSA9IHRoaXMuYm91bmRzLnggKyB0aGlzLmJvdW5kcy53aWR0aCAtIDg7XG4gICAgLy8gV29vZGVuIGdhbnRyeSByYWlsXG4gICAgdGhpcy5jcmFuZUJlYW1HZnguZmlsbFN0eWxlKDB4N2E0ODIyLCAxKTtcbiAgICB0aGlzLmNyYW5lQmVhbUdmeC5maWxsUm91bmRlZFJlY3QoeDAsIGJlYW1ZIC0gNiwgeDEgLSB4MCwgMTIsIDUpO1xuICAgIHRoaXMuY3JhbmVCZWFtR2Z4LmxpbmVTdHlsZSgyLCAweDQ3MjgxMSwgMSk7XG4gICAgdGhpcy5jcmFuZUJlYW1HZnguc3Ryb2tlUm91bmRlZFJlY3QoeDAsIGJlYW1ZIC0gNiwgeDEgLSB4MCwgMTIsIDUpO1xuICAgIC8vIEJyYXNzIHJhaWwgc3RyaXBlXG4gICAgdGhpcy5jcmFuZUJlYW1HZnguZmlsbFN0eWxlKDB4ZDlhNzRhLCAwLjkpO1xuICAgIHRoaXMuY3JhbmVCZWFtR2Z4LmZpbGxSZWN0KHgwICsgNiwgYmVhbVkgLSAxLCB4MSAtIHgwIC0gMTIsIDMpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdCb2FyZCgpOiB2b2lkIHtcbiAgICB0aGlzLmJvYXJkR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgeyB4LCB5LCB3aWR0aCwgaGVpZ2h0LCBheGlzWCwgYmFzZVksIHRvcFksIHVuaXRIZWlnaHQsIGNvbFdpZHRoLCBjb2xDZW50ZXJzIH0gPSB0aGlzLmJvdW5kcztcblxuICAgIC8vIFdhcm0gY3JlYW0gdHJhbnNsdWNlbnQgZ3JhcGggYm9hcmQgYmFja2luZyB3aXRoIHdvb2RlbiBib3JkZXJcbiAgICB0aGlzLmJvYXJkR2Z4LmZpbGxTdHlsZSgweGZmZjllYywgMC44OCk7XG4gICAgdGhpcy5ib2FyZEdmeC5maWxsUm91bmRlZFJlY3QoeCwgeSwgd2lkdGgsIGhlaWdodCwgMTgpO1xuICAgIHRoaXMuYm9hcmRHZngubGluZVN0eWxlKDQsIDB4OGI1MjI4LCAxKTtcbiAgICB0aGlzLmJvYXJkR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHgsIHksIHdpZHRoLCBoZWlnaHQsIDE4KTtcbiAgICB0aGlzLmJvYXJkR2Z4LmxpbmVTdHlsZSgyLCAweGQ5YTc2YSwgMC44KTtcbiAgICB0aGlzLmJvYXJkR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHggKyA0LCB5ICsgNCwgd2lkdGggLSA4LCBoZWlnaHQgLSA4LCAxNCk7XG5cbiAgICAvLyBDb2x1bW4gaG92ZXIgLyBoaWdobGlnaHQgYmFuZHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc3RhbGxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBjb2xYID0gYXhpc1ggKyBpICogY29sV2lkdGg7XG4gICAgICBjb25zdCBpc1dyb25nID0gdGhpcy53cm9uZ0NvbHMuaGFzKGkpO1xuICAgICAgY29uc3QgaXNIb3ZlcmVkID0gdGhpcy5ob3ZlcmVkQ29sID09PSBpICYmICh0aGlzLnBoYXNlID09PSAnYnVpbGQnIHx8IHRoaXMucGhhc2UgPT09ICdvcmRlcnMnKTtcbiAgICAgIGNvbnN0IGlzU2xpY2VkID0gdGhpcy5zbGljZVByaW1hcnlDb2wgPT09IGkgfHwgdGhpcy5zbGljZVNlY29uZGFyeUNvbCA9PT0gaTtcblxuICAgICAgaWYgKGlzV3JvbmcpIHtcbiAgICAgICAgdGhpcy5ib2FyZEdmeC5maWxsU3R5bGUoMHhlMDMxMzEsIDAuMTYpO1xuICAgICAgICB0aGlzLmJvYXJkR2Z4LmZpbGxSb3VuZGVkUmVjdChjb2xYICsgNiwgdG9wWSAtIDQsIGNvbFdpZHRoIC0gMTIsIGJhc2VZIC0gdG9wWSArIDYsIDEwKTtcbiAgICAgICAgdGhpcy5ib2FyZEdmeC5saW5lU3R5bGUoMywgMHhlMDMxMzEsIDAuODUpO1xuICAgICAgICB0aGlzLmJvYXJkR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGNvbFggKyA2LCB0b3BZIC0gNCwgY29sV2lkdGggLSAxMiwgYmFzZVkgLSB0b3BZICsgNiwgMTApO1xuICAgICAgfSBlbHNlIGlmIChpc1NsaWNlZCkge1xuICAgICAgICB0aGlzLmJvYXJkR2Z4LmZpbGxTdHlsZSgweGY1OWYwMCwgMC4xNCk7XG4gICAgICAgIHRoaXMuYm9hcmRHZnguZmlsbFJvdW5kZWRSZWN0KGNvbFggKyA2LCB0b3BZIC0gNCwgY29sV2lkdGggLSAxMiwgYmFzZVkgLSB0b3BZICsgNiwgMTApO1xuICAgICAgfSBlbHNlIGlmIChpc0hvdmVyZWQpIHtcbiAgICAgICAgdGhpcy5ib2FyZEdmeC5maWxsU3R5bGUoRlJVSVRTW3RoaXMuc3RhbGxzW2ldLmZydWl0XS5jb2xvckhleCwgMC4xKTtcbiAgICAgICAgdGhpcy5ib2FyZEdmeC5maWxsUm91bmRlZFJlY3QoY29sWCArIDYsIHRvcFkgLSA0LCBjb2xXaWR0aCAtIDEyLCBiYXNlWSAtIHRvcFkgKyA2LCAxMCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3Jpc3AgaG9yaXpvbnRhbCBncmlkbGluZXMgKHdob2xlIGNyYXRlIGxpbmVzICsgc3VidGxlIGhhbGYtY3JhdGUgZ3VpZGVzKVxuICAgIGNvbnN0IHJpZ2h0RWRnZSA9IHggKyB3aWR0aCAtIDE2O1xuICAgIGZvciAobGV0IHUgPSAwOyB1IDw9IE1BWF9DUkFURVNfUEVSX0NPTFVNTjsgdSsrKSB7XG4gICAgICBjb25zdCBseSA9IGJhc2VZIC0gdSAqIHVuaXRIZWlnaHQ7XG4gICAgICBpZiAodSA9PT0gMCkge1xuICAgICAgICB0aGlzLmJvYXJkR2Z4LmxpbmVTdHlsZSgzLCAweDVjM2ExZSwgMC45NSk7XG4gICAgICAgIHRoaXMuYm9hcmRHZngubGluZUJldHdlZW4oYXhpc1ggLSA2LCBseSwgcmlnaHRFZGdlLCBseSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmJvYXJkR2Z4LmxpbmVTdHlsZSgxLjUsIDB4YzliMzkzLCAwLjg1KTtcbiAgICAgICAgdGhpcy5ib2FyZEdmeC5saW5lQmV0d2VlbihheGlzWCAtIDQsIGx5LCByaWdodEVkZ2UsIGx5KTtcbiAgICAgIH1cblxuICAgICAgLy8gU3VidGxlIGhhbGYtY3JhdGUgZGFzaGVkIGd1aWRlIGJldHdlZW4gd2hvbGUgbGluZXNcbiAgICAgIGlmICh1IDwgTUFYX0NSQVRFU19QRVJfQ09MVU1OKSB7XG4gICAgICAgIGNvbnN0IGhhbGZZID0gbHkgLSB1bml0SGVpZ2h0ICogMC41O1xuICAgICAgICB0aGlzLmJvYXJkR2Z4LmxpbmVTdHlsZSgxLCAweGRjY2JiMCwgMC41NSk7XG4gICAgICAgIGZvciAobGV0IGR4ID0gYXhpc1ggKyA0OyBkeCA8IHJpZ2h0RWRnZSAtIDg7IGR4ICs9IDE0KSB7XG4gICAgICAgICAgdGhpcy5ib2FyZEdmeC5saW5lQmV0d2VlbihkeCwgaGFsZlksIE1hdGgubWluKGR4ICsgNiwgcmlnaHRFZGdlKSwgaGFsZlkpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gWS1heGlzIHZlcnRpY2FsIGxpbmVcbiAgICB0aGlzLmJvYXJkR2Z4LmxpbmVTdHlsZSgzLCAweDVjM2ExZSwgMC45NSk7XG4gICAgdGhpcy5ib2FyZEdmeC5saW5lQmV0d2VlbihheGlzWCwgdG9wWSAtIDgsIGF4aXNYLCBiYXNlWSk7XG5cbiAgICAvLyBTdGFsbCB3b29kZW4gZmxvb3IgcGFkcyBhbG9uZyBYLWF4aXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvbENlbnRlcnMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGN4ID0gY29sQ2VudGVyc1tpXTtcbiAgICAgIGNvbnN0IHBhZFcgPSBNYXRoLm1pbihjb2xXaWR0aCAqIDAuNzIsIDExOCk7XG4gICAgICBjb25zdCBjb2xvckhleCA9IEZSVUlUU1t0aGlzLnN0YWxsc1tpXS5mcnVpdF0uY29sb3JIZXg7XG4gICAgICB0aGlzLmJvYXJkR2Z4LmZpbGxTdHlsZShjb2xvckhleCwgMC4yMik7XG4gICAgICB0aGlzLmJvYXJkR2Z4LmZpbGxSb3VuZGVkUmVjdChjeCAtIHBhZFcgLyAyLCBiYXNlWSAtIDUsIHBhZFcsIDEwLCA1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRBeGlzTGFiZWxzKCk6IHZvaWQge1xuICAgIHRoaXMuYXhpc0xhYmVscy5mb3JFYWNoKCh0KSA9PiB0LmRlc3Ryb3koKSk7XG4gICAgdGhpcy5heGlzTGFiZWxzID0gW107XG5cbiAgICBjb25zdCBmb250U2l6ZSA9IHRoaXMuc2NhbGUuaGVpZ2h0IDwgNDgwID8gJzEzcHgnIDogJzE2cHgnO1xuICAgIGZvciAobGV0IHUgPSAwOyB1IDw9IE1BWF9DUkFURVNfUEVSX0NPTFVNTjsgdSsrKSB7XG4gICAgICBjb25zdCBseSA9IHRoaXMuYm91bmRzLmJhc2VZIC0gdSAqIHRoaXMuYm91bmRzLnVuaXRIZWlnaHQ7XG4gICAgICBjb25zdCB2YWwgPSB1ICogdGhpcy5zY2FsZVZhbDtcbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHRoaXMuYm91bmRzLmF4aXNYIC0gMTIsIGx5LCBTdHJpbmcodmFsKSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplLFxuICAgICAgICAgIGNvbG9yOiAnIzRlMmUxNCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMSwgMC41KVxuICAgICAgICAuc2V0RGVwdGgoMTApO1xuICAgICAgdGhpcy5heGlzTGFiZWxzLnB1c2godHh0KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUF4aXNMYWJlbHMoYW5pbWF0ZSA9IGZhbHNlKTogdm9pZCB7XG4gICAgdGhpcy5heGlzTGFiZWxzLmZvckVhY2goKHR4dCwgdSkgPT4ge1xuICAgICAgdHh0LnNldFRleHQoU3RyaW5nKHUgKiB0aGlzLnNjYWxlVmFsKSk7XG4gICAgICBpZiAoYW5pbWF0ZSkge1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHR4dCxcbiAgICAgICAgICBzY2FsZVg6IHsgZnJvbTogMS4zNSwgdG86IDEgfSxcbiAgICAgICAgICBzY2FsZVk6IHsgZnJvbTogMS4zNSwgdG86IDEgfSxcbiAgICAgICAgICBkdXJhdGlvbjogMjIwLFxuICAgICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZFN0YWxsTGFiZWxzQW5kWm9uZXMoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFsbExhYmVscy5mb3JFYWNoKCh0KSA9PiB0LmRlc3Ryb3koKSk7XG4gICAgdGhpcy5zdGFsbEJhZGdlcy5mb3JFYWNoKCh0KSA9PiB0LmRlc3Ryb3koKSk7XG4gICAgdGhpcy5jb2xab25lcy5mb3JFYWNoKCh6KSA9PiB6LmRlc3Ryb3koKSk7XG4gICAgdGhpcy5zdGFsbExhYmVscyA9IFtdO1xuICAgIHRoaXMuc3RhbGxCYWRnZXMgPSBbXTtcbiAgICB0aGlzLmNvbFpvbmVzID0gW107XG5cbiAgICBjb25zdCBpc0NvbXBhY3QgPSB0aGlzLnNjYWxlLmhlaWdodCA8IDQ4MDtcbiAgICBjb25zdCBsYWJlbEZvbnQgPSBpc0NvbXBhY3QgPyAnMTNweCcgOiAnMTdweCc7XG4gICAgY29uc3QgYmFkZ2VGb250ID0gaXNDb21wYWN0ID8gJzEycHgnIDogJzE0cHgnO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnN0YWxscy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgc3RhbGwgPSB0aGlzLnN0YWxsc1tpXTtcbiAgICAgIGNvbnN0IG1ldGEgPSBGUlVJVFNbc3RhbGwuZnJ1aXRdO1xuICAgICAgY29uc3QgY3ggPSB0aGlzLmJvdW5kcy5jb2xDZW50ZXJzW2ldO1xuXG4gICAgICBjb25zdCBuYW1lVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3gsIHRoaXMuYm91bmRzLmJhc2VZICsgKGlzQ29tcGFjdCA/IDE2IDogMjIpLCBtZXRhLm5hbWUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogbGFiZWxGb250LFxuICAgICAgICAgIGNvbG9yOiBtZXRhLmNvbG9yLFxuICAgICAgICAgIHN0cm9rZTogJyNmZmY5ZWMnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXREZXB0aCgxMik7XG4gICAgICB0aGlzLnN0YWxsTGFiZWxzLnB1c2gobmFtZVR4dCk7XG5cbiAgICAgIGNvbnN0IGJhZGdlID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3gsIHRoaXMuYm91bmRzLnRvcFkgLSAxMiwgJycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBiYWRnZUZvbnQsXG4gICAgICAgICAgY29sb3I6ICcjNGUyZTE0JyxcbiAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZmZmM2Q2JyxcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDcsIHk6IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXREZXB0aCgyOSlcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5zdGFsbEJhZGdlcy5wdXNoKGJhZGdlKTtcblxuICAgICAgLy8gSW50ZXJhY3RpdmUgY29sdW1uIGhpdCB6b25lXG4gICAgICBjb25zdCB6b25lVyA9IE1hdGgubWF4KDUwLCB0aGlzLmJvdW5kcy5jb2xXaWR0aCAtIDgpO1xuICAgICAgY29uc3Qgem9uZUggPSB0aGlzLmJvdW5kcy5iYXNlWSAtIHRoaXMuYm91bmRzLnRvcFkgKyA0NjtcbiAgICAgIGNvbnN0IHpvbmUgPSB0aGlzLmFkZFxuICAgICAgICAuem9uZShjeCwgdGhpcy5ib3VuZHMudG9wWSArIHpvbmVIIC8gMiAtIDEyLCB6b25lVywgem9uZUgpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSlcbiAgICAgICAgLnNldERlcHRoKDIwKTtcblxuICAgICAgem9uZS5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdidWlsZCcpIHtcbiAgICAgICAgICBpZiAocG9pbnRlci5yaWdodEJ1dHRvbkRvd24oKSkge1xuICAgICAgICAgICAgdGhpcy5hcHBseUNyYXRlQWN0aW9uKGksICdyZW1vdmUnKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgdGhpcy5hcHBseUNyYXRlQWN0aW9uKGkpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnb3JkZXJzJykge1xuICAgICAgICAgIHRoaXMudG9nZ2xlU2xpY2VDb2x1bW4oaSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmNvbFpvbmVzLnB1c2goem9uZSk7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVTdGFsbEJhZGdlcygpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTdGFsbEJhZGdlcygpOiB2b2lkIHtcbiAgICAvLyBTaG93IHN1YnRsZSBjcmF0ZSBjb3VudCBkdXJpbmcgYnVpbGQgcGhhc2UgKGUuZy4gXCIyXHUwMEJEIGNyYXRlc1wiKSBzbyBraWRzIHN0aWxsIG11bHRpcGx5IGJ5IHNjYWxlIVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zdGFsbHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGJhZGdlID0gdGhpcy5zdGFsbEJhZGdlc1tpXTtcbiAgICAgIGlmICghYmFkZ2UpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgaHUgPSB0aGlzLnN0YWxsc1tpXS5oYWxmVW5pdHM7XG4gICAgICBpZiAoaHUgPD0gMCB8fCB0aGlzLnBoYXNlID09PSAndGl0bGUnKSB7XG4gICAgICAgIGJhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGZ1bGwgPSBNYXRoLmZsb29yKGh1IC8gMik7XG4gICAgICBjb25zdCBoYXNIYWxmID0gaHUgJSAyID09PSAxO1xuICAgICAgY29uc3QgbGFiZWwgPSBoYXNIYWxmID8gKGZ1bGwgPiAwID8gYCR7ZnVsbH1cdTAwQkRgIDogJ1x1MDBCRCcpIDogYCR7ZnVsbH1gO1xuICAgICAgY29uc3QgdG9wWSA9IHRoaXMuZ2V0Q29sdW1uVG9wWShpKSAtIDI0O1xuICAgICAgYmFkZ2Uuc2V0VGV4dChgJHtsYWJlbH0gY3JhdGUke2h1ID09PSAyID8gJycgOiAncyd9YCk7XG4gICAgICBiYWRnZS5zZXRQb3NpdGlvbih0aGlzLmJvdW5kcy5jb2xDZW50ZXJzW2ldLCBNYXRoLm1heCh0aGlzLmJvdW5kcy50b3BZIC0gNiwgdG9wWSkpO1xuICAgICAgYmFkZ2Uuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRBbGxDcmF0ZVZpc3VhbHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBjb2wgb2YgdGhpcy5jcmF0ZVNwcml0ZXMpIHtcbiAgICAgIGNvbC5mb3JFYWNoKChjKSA9PiBjLmRlc3Ryb3koKSk7XG4gICAgfVxuICAgIHRoaXMuY3JhdGVTcHJpdGVzID0gdGhpcy5zdGFsbHMubWFwKCgpID0+IFtdKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc3RhbGxzLmxlbmd0aDsgaSsrKSB7XG4gICAgICB0aGlzLnJlYnVpbGRDb2x1bW5WaXN1YWxzKGksIGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRDb2x1bW5WaXN1YWxzKGNvbEluZGV4OiBudW1iZXIsIGFuaW1hdGVUb3A6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3JhdGVTcHJpdGVzW2NvbEluZGV4XSkge1xuICAgICAgdGhpcy5jcmF0ZVNwcml0ZXNbY29sSW5kZXhdID0gW107XG4gICAgfVxuICAgIHRoaXMuY3JhdGVTcHJpdGVzW2NvbEluZGV4XS5mb3JFYWNoKChjKSA9PiBjLmRlc3Ryb3koKSk7XG4gICAgdGhpcy5jcmF0ZVNwcml0ZXNbY29sSW5kZXhdID0gW107XG5cbiAgICBjb25zdCBzdGFsbCA9IHRoaXMuc3RhbGxzW2NvbEluZGV4XTtcbiAgICBpZiAoIXN0YWxsKSByZXR1cm47XG4gICAgY29uc3QgbWV0YSA9IEZSVUlUU1tzdGFsbC5mcnVpdF07XG4gICAgY29uc3QgY3ggPSB0aGlzLmJvdW5kcy5jb2xDZW50ZXJzW2NvbEluZGV4XTtcbiAgICBjb25zdCBmdWxsQ291bnQgPSBNYXRoLmZsb29yKHN0YWxsLmhhbGZVbml0cyAvIDIpO1xuICAgIGNvbnN0IGhhc0hhbGYgPSBzdGFsbC5oYWxmVW5pdHMgJSAyID09PSAxO1xuXG4gICAgLy8gVmlzdWFsIHNjYWxlIG1hdGNoZWQgdG8gZ3JpZCB1bml0SGVpZ2h0IGFuZCBjb2xXaWR0aFxuICAgIGNvbnN0IGRlc2lyZWRXID0gTWF0aC5taW4odGhpcy5ib3VuZHMuY29sV2lkdGggKiAwLjcyLCB0aGlzLmJvdW5kcy51bml0SGVpZ2h0ICogMS41NSwgMTE4KTtcbiAgICBjb25zdCBmdWxsU2NhbGUgPSBkZXNpcmVkVyAvIDI0ODtcblxuICAgIGNvbnN0IHRvdGFsVmlzdWFsSXRlbXMgPSBmdWxsQ291bnQgKyAoaGFzSGFsZiA/IDEgOiAwKTtcblxuICAgIGZvciAobGV0IGlkeCA9IDA7IGlkeCA8IHRvdGFsVmlzdWFsSXRlbXM7IGlkeCsrKSB7XG4gICAgICBjb25zdCBpc0hhbGYgPSBoYXNIYWxmICYmIGlkeCA9PT0gdG90YWxWaXN1YWxJdGVtcyAtIDE7XG4gICAgICBjb25zdCB0YXJnZXRZID0gdGhpcy5ib3VuZHMuYmFzZVkgLSBpZHggKiB0aGlzLmJvdW5kcy51bml0SGVpZ2h0O1xuXG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoY3gsIHRhcmdldFkpLnNldERlcHRoKDE0ICsgaWR4KTtcbiAgICAgIGNvbnN0IHNwcml0ZUtleSA9IGlzSGFsZiA/IG1ldGEuaGFsZktleSA6IG1ldGEuY3JhdGVLZXk7XG4gICAgICBjb25zdCBpbWcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCBzcHJpdGVLZXkpLnNldE9yaWdpbigwLjUsIDAuOTQpO1xuXG4gICAgICBpZiAoaXNIYWxmKSB7XG4gICAgICAgIC8vIFZpc3VhbGx5IHVubWlzdGFrYWJseSBoYWxmLWhlaWdodCB3aGlsZSBwcmVzZXJ2aW5nIGNyaXNwIGlzb21ldHJpYyB3aWR0aFxuICAgICAgICBpbWcuc2V0U2NhbGUoZnVsbFNjYWxlLCBmdWxsU2NhbGUgKiAwLjc4KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEZpdCBmdWxsIGNyYXRlIHNudWdseSB0byB1bml0SGVpZ2h0XG4gICAgICAgIGNvbnN0IHZlcnRpY2FsRml0ID0gKHRoaXMuYm91bmRzLnVuaXRIZWlnaHQgKiAxLjI0KSAvIDIzNTtcbiAgICAgICAgY29uc3QgcyA9IE1hdGgubWluKGZ1bGxTY2FsZSwgdmVydGljYWxGaXQgKiAxLjE1KTtcbiAgICAgICAgaW1nLnNldFNjYWxlKHMpO1xuICAgICAgfVxuICAgICAgY29udGFpbmVyLmFkZChpbWcpO1xuXG4gICAgICBpZiAoaXNIYWxmKSB7XG4gICAgICAgIGNvbnN0IGhhbGZQaWxsID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dChkZXNpcmVkVyAqIDAuMzQsIC10aGlzLmJvdW5kcy51bml0SGVpZ2h0ICogMC4zNiwgJ1x1MDBCRCcsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgICAgZm9udFNpemU6IHRoaXMuc2NhbGUuaGVpZ2h0IDwgNDgwID8gJzEzcHgnIDogJzE2cHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjZmZmOWVjJyxcbiAgICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogbWV0YS5jb2xvcixcbiAgICAgICAgICAgIHBhZGRpbmc6IHsgeDogNSwgeTogMSB9LFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgICBjb250YWluZXIuYWRkKGhhbGZQaWxsKTtcbiAgICAgIH1cblxuICAgICAgaWYgKGFuaW1hdGVUb3AgJiYgaWR4ID09PSB0b3RhbFZpc3VhbEl0ZW1zIC0gMSkge1xuICAgICAgICBjb250YWluZXIueSA9IE1hdGgubWF4KHRoaXMuYm91bmRzLnRvcFkgLSAyNCwgdGFyZ2V0WSAtIDQ4KTtcbiAgICAgICAgY29udGFpbmVyLnNldFNjYWxlKDAuODgsIDEuMTIpO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IGNvbnRhaW5lcixcbiAgICAgICAgICB5OiB0YXJnZXRZLFxuICAgICAgICAgIHNjYWxlWDogMSxcbiAgICAgICAgICBzY2FsZVk6IDEsXG4gICAgICAgICAgZHVyYXRpb246IDIxMCxcbiAgICAgICAgICBlYXNlOiAnQm91bmNlLmVhc2VPdXQnLFxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5jcmF0ZVNwcml0ZXNbY29sSW5kZXhdLnB1c2goY29udGFpbmVyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd1NsaWNlTGluZXMoKTogdm9pZCB7XG4gICAgdGhpcy5zbGljZUdmeC5jbGVhcigpO1xuICAgIHRoaXMuc2xpY2VMYWJlbHMuZm9yRWFjaCgodCkgPT4gdC5kZXN0cm95KCkpO1xuICAgIHRoaXMuc2xpY2VMYWJlbHMgPSBbXTtcblxuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnb3JkZXJzJykgcmV0dXJuO1xuXG4gICAgY29uc3QgcmlnaHRFZGdlID0gdGhpcy5ib3VuZHMueCArIHRoaXMuYm91bmRzLndpZHRoIC0gMTQ7XG4gICAgY29uc3QgZHJhd1NsaWNlID0gKGNvbElkeDogbnVtYmVyLCBjb2xvckhleDogbnVtYmVyLCB0YWdDb2xvcjogc3RyaW5nKSA9PiB7XG4gICAgICBjb25zdCB5ID0gdGhpcy5nZXRDb2x1bW5Ub3BZKGNvbElkeCk7XG4gICAgICBjb25zdCB2YWwgPSBnZXRTdGFja2VkVmFsdWUodGhpcy5zdGFsbHNbY29sSWR4XS5oYWxmVW5pdHMsIHRoaXMuc2NhbGVWYWwpO1xuXG4gICAgICAvLyBEYXNoZWQgaG9yaXpvbnRhbCBjb21wYXJpc29uIGxpbmVcbiAgICAgIHRoaXMuc2xpY2VHZngubGluZVN0eWxlKDMsIGNvbG9ySGV4LCAwLjk1KTtcbiAgICAgIGZvciAobGV0IGR4ID0gdGhpcy5ib3VuZHMuYXhpc1g7IGR4IDwgcmlnaHRFZGdlOyBkeCArPSAxNikge1xuICAgICAgICB0aGlzLnNsaWNlR2Z4LmxpbmVCZXR3ZWVuKGR4LCB5LCBNYXRoLm1pbihkeCArIDEwLCByaWdodEVkZ2UpLCB5KTtcbiAgICAgIH1cblxuICAgICAgLy8gVmFsdWUgcGlsbCBvbiBZLWF4aXNcbiAgICAgIGNvbnN0IHRhZyA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHRoaXMuYm91bmRzLmF4aXNYIC0gNiwgeSwgZm9ybWF0TnVtYmVyKHZhbCksIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgICAgYmFja2dyb3VuZENvbG9yOiB0YWdDb2xvcixcbiAgICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigxLCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCgzMik7XG4gICAgICB0aGlzLnNsaWNlTGFiZWxzLnB1c2godGFnKTtcbiAgICB9O1xuXG4gICAgaWYgKHRoaXMuc2xpY2VQcmltYXJ5Q29sICE9PSBudWxsKSB7XG4gICAgICBkcmF3U2xpY2UodGhpcy5zbGljZVByaW1hcnlDb2wsIDB4ZTY3NzAwLCAnI2U2NzcwMCcpO1xuICAgIH1cbiAgICBpZiAodGhpcy5zbGljZVNlY29uZGFyeUNvbCAhPT0gbnVsbCkge1xuICAgICAgZHJhd1NsaWNlKHRoaXMuc2xpY2VTZWNvbmRhcnlDb2wsIDB4MTk3MWMyLCAnIzE5NzFjMicpO1xuICAgIH1cblxuICAgIC8vIElmIHR3byBzdGFsbHMgYXJlIHNlbGVjdGVkLCBkcmF3IGEgdmVydGljYWwgdmlzdWFsIGNvbXBhcmlzb24gYnJhY2tldCBiZXR3ZWVuIHRoZWlyIGhlaWdodHMhXG4gICAgaWYgKHRoaXMuc2xpY2VQcmltYXJ5Q29sICE9PSBudWxsICYmIHRoaXMuc2xpY2VTZWNvbmRhcnlDb2wgIT09IG51bGwpIHtcbiAgICAgIGNvbnN0IHkxID0gdGhpcy5nZXRDb2x1bW5Ub3BZKHRoaXMuc2xpY2VQcmltYXJ5Q29sKTtcbiAgICAgIGNvbnN0IHkyID0gdGhpcy5nZXRDb2x1bW5Ub3BZKHRoaXMuc2xpY2VTZWNvbmRhcnlDb2wpO1xuICAgICAgY29uc3QgdG9wWSA9IE1hdGgubWluKHkxLCB5Mik7XG4gICAgICBjb25zdCBib3RZID0gTWF0aC5tYXgoeTEsIHkyKTtcbiAgICAgIGNvbnN0IG1pZFggPSAodGhpcy5ib3VuZHMuY29sQ2VudGVyc1t0aGlzLnNsaWNlUHJpbWFyeUNvbF0gKyB0aGlzLmJvdW5kcy5jb2xDZW50ZXJzW3RoaXMuc2xpY2VTZWNvbmRhcnlDb2xdKSAqIDAuNTtcblxuICAgICAgdGhpcy5zbGljZUdmeC5saW5lU3R5bGUoNCwgMHgyYjhhM2UsIDAuOTUpO1xuICAgICAgdGhpcy5zbGljZUdmeC5saW5lQmV0d2VlbihtaWRYLCB0b3BZLCBtaWRYLCBib3RZKTtcbiAgICAgIHRoaXMuc2xpY2VHZngubGluZUJldHdlZW4obWlkWCAtIDEwLCB0b3BZLCBtaWRYICsgMTAsIHRvcFkpO1xuICAgICAgdGhpcy5zbGljZUdmeC5saW5lQmV0d2VlbihtaWRYIC0gMTAsIGJvdFksIG1pZFggKyAxMCwgYm90WSk7XG5cbiAgICAgIGNvbnN0IGRpZmZDcmF0ZXMgPSBNYXRoLmFicyhcbiAgICAgICAgdGhpcy5zdGFsbHNbdGhpcy5zbGljZVByaW1hcnlDb2xdLmhhbGZVbml0cyAtIHRoaXMuc3RhbGxzW3RoaXMuc2xpY2VTZWNvbmRhcnlDb2xdLmhhbGZVbml0c1xuICAgICAgKSAvIDI7XG4gICAgICBjb25zdCBkaWZmTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChtaWRYLCAodG9wWSArIGJvdFkpICogMC41LCBgXHUyMTk1ICR7ZGlmZkNyYXRlc30gY3JhdGUke2RpZmZDcmF0ZXMgPT09IDEgPyAnJyA6ICdzJ31gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMyYjhhM2UnLFxuICAgICAgICAgIHBhZGRpbmc6IHsgeDogNywgeTogMyB9LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldERlcHRoKDMzKTtcbiAgICAgIHRoaXMuc2xpY2VMYWJlbHMucHVzaChkaWZmTGFiZWwpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hha2VDb2x1bW4oY29sSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbCA9IHRoaXMuY3JhdGVTcHJpdGVzW2NvbEluZGV4XTtcbiAgICBpZiAoIWNvbCB8fCBjb2wubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgY29uc3QgYmFzZVggPSB0aGlzLmJvdW5kcy5jb2xDZW50ZXJzW2NvbEluZGV4XTtcbiAgICBjb2wuZm9yRWFjaCgoYykgPT4ge1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogYyxcbiAgICAgICAgeDogeyBmcm9tOiBiYXNlWCAtIDcsIHRvOiBiYXNlWCArIDcgfSxcbiAgICAgICAgZHVyYXRpb246IDU1LFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICByZXBlYXQ6IDMsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgICBjLnggPSBiYXNlWDtcbiAgICAgICAgfSxcbiAgICAgIH0pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNyYXRlRHVzdChjb2xJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3ggPSB0aGlzLmJvdW5kcy5jb2xDZW50ZXJzW2NvbEluZGV4XTtcbiAgICBjb25zdCBjeSA9IHRoaXMuZ2V0Q29sdW1uVG9wWShjb2xJbmRleCkgKyA4O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5hZGQuY2lyY2xlKGN4LCBjeSwgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDMsIDYpLCAweGYzZDlhNCwgMC44NSkuc2V0RGVwdGgoMjgpO1xuICAgICAgY29uc3QgYW5nbGUgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oTWF0aC5QSSAqIDEuMSwgTWF0aC5QSSAqIDEuOSk7XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDE4LCAzOCk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBwLFxuICAgICAgICB4OiBjeCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIHk6IGN5ICsgTWF0aC5zaW4oYW5nbGUpICogZGlzdCAqIDAuNSxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiAwLjIsXG4gICAgICAgIGR1cmF0aW9uOiAzMjAsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHAuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNlbGVicmF0aW9uQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjb2xvcnMgPSBbMHhmZmQ0M2IsIDB4ZmY2YjZiLCAweDUxY2Y2NiwgMHhmZjkyMmIsIDB4ODQ1ZWY3XTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDIyOyBpKyspIHtcbiAgICAgIGNvbnN0IGNvbG9yID0gY29sb3JzW2kgJSBjb2xvcnMubGVuZ3RoXTtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDQsIDgpLCBjb2xvciwgMSkuc2V0RGVwdGgoNDApO1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDIyICsgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0wLjIsIDAuMik7XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDYwLCAxNzUpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogcCxcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZ2xlKSAqIGRpc3QsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmdsZSkgKiBkaXN0IC0gMjAsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBzY2FsZTogMC4yNSxcbiAgICAgICAgZHVyYXRpb246IFBoYXNlci5NYXRoLkJldHdlZW4oNDgwLCA3NjApLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHAuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckZlZWRiYWNrVGV4dHMoKTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja1RleHRzLmZvckVhY2goKHQpID0+IHQuZGVzdHJveSgpKTtcbiAgICB0aGlzLmZlZWRiYWNrVGV4dHMgPSBbXTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInID1cbiAgICAgIHRoaXMucGhhc2UgPT09ICd0aXRsZScgPyAndGl0bGUnIDogdGhpcy5waGFzZSA9PT0gJ2dhbWVvdmVyJyA/ICdnYW1lb3ZlcicgOiAncGxheWluZyc7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbixcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgZGF5OiB0aGlzLmRheSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgY29pbnM6IHRoaXMuY29pbnMsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIG1heExpdmVzOiB0aGlzLm1heExpdmVzLFxuICAgICAgc2NhbGU6IHRoaXMuc2NhbGVWYWwsXG4gICAgICBjcmF0ZU1vZGU6IHRoaXMuY3JhdGVNb2RlLFxuICAgICAgb3JkZXJzQ29tcGxldGVkOiB0aGlzLm9yZGVyc0NvbXBsZXRlZFRvZGF5LFxuICAgICAgb3JkZXJzVG90YWw6IHRoaXMub3JkZXJzLmxlbmd0aCxcbiAgICAgIGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsXG4gICAgICBzdGFsbHM6IHRoaXMuc3RhbGxzLm1hcCgocykgPT4gKHtcbiAgICAgICAgZnJ1aXQ6IHMuZnJ1aXQsXG4gICAgICAgIHRhcmdldDogcy50YXJnZXQsXG4gICAgICAgIHN0YWNrZWRWYWx1ZTogZ2V0U3RhY2tlZFZhbHVlKHMuaGFsZlVuaXRzLCB0aGlzLnNjYWxlVmFsKSxcbiAgICAgICAgaGFsZlVuaXRzOiBzLmhhbGZVbml0cyxcbiAgICAgIH0pKSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMuY3JhbmVYKSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmJvdW5kcy50b3BZIC0gMzgpLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0U3RhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5ldmVudHNCdXMuZW1pdCgnc3RhdGUnLCB7XG4gICAgICBzbmFwc2hvdDogdGhpcy5nZXRTdGF0ZVNuYXBzaG90KCksXG4gICAgICBkYXlDb25maWc6IHRoaXMuZGF5Q29uZmlnLFxuICAgICAgY3VycmVudE9yZGVyOiB0aGlzLm9yZGVyc1t0aGlzLmN1cnJlbnRPcmRlckluZGV4XSA/PyBudWxsLFxuICAgICAgY29pbnNFYXJuZWRUb2RheTogdGhpcy5jb2luc0Vhcm5lZFRvZGF5LFxuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiZXhwb3J0IHR5cGUgRnJ1aXRJZCA9ICdhcHBsZScgfCAncGVhcicgfCAnb3JhbmdlJyB8ICdiZXJyeSc7XG5cbmV4cG9ydCB0eXBlIFNjYWxlVmFsdWUgPSAyIHwgNSB8IDEwO1xuXG5leHBvcnQgdHlwZSBHYW1lUGhhc2UgPSAndGl0bGUnIHwgJ2J1aWxkJyB8ICdvcmRlcnMnIHwgJ2RheV9jb21wbGV0ZScgfCAnZ2FtZW92ZXInO1xuXG5leHBvcnQgdHlwZSBDcmF0ZU1vZGUgPSAnZnVsbCcgfCAnaGFsZicgfCAncmVtb3ZlJztcblxuZXhwb3J0IGludGVyZmFjZSBGcnVpdE1ldGEge1xuICBpZDogRnJ1aXRJZDtcbiAgbmFtZTogc3RyaW5nO1xuICBjb2xvcjogc3RyaW5nO1xuICBjb2xvckhleDogbnVtYmVyO1xuICBsaWdodEJnOiBzdHJpbmc7XG4gIGNyYXRlS2V5OiBzdHJpbmc7XG4gIGhhbGZLZXk6IHN0cmluZztcbiAgaWNvblBhdGg6IHN0cmluZztcbn1cblxuZXhwb3J0IGNvbnN0IEZSVUlUUzogUmVjb3JkPEZydWl0SWQsIEZydWl0TWV0YT4gPSB7XG4gIGFwcGxlOiB7XG4gICAgaWQ6ICdhcHBsZScsXG4gICAgbmFtZTogJ0FwcGxlcycsXG4gICAgY29sb3I6ICcjZDkzODI5JyxcbiAgICBjb2xvckhleDogMHhkOTM4MjksXG4gICAgbGlnaHRCZzogJyNmZGU4ZTYnLFxuICAgIGNyYXRlS2V5OiAnY3JhdGVfYXBwbGUnLFxuICAgIGhhbGZLZXk6ICdoYWxmX2FwcGxlJyxcbiAgICBpY29uUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL2NyYXRlX2FwcGxlLnBuZycsXG4gIH0sXG4gIHBlYXI6IHtcbiAgICBpZDogJ3BlYXInLFxuICAgIG5hbWU6ICdQZWFycycsXG4gICAgY29sb3I6ICcjN2RhNjI4JyxcbiAgICBjb2xvckhleDogMHg3ZGE2MjgsXG4gICAgbGlnaHRCZzogJyNmMGY3ZGYnLFxuICAgIGNyYXRlS2V5OiAnY3JhdGVfcGVhcicsXG4gICAgaGFsZktleTogJ2hhbGZfcGVhcicsXG4gICAgaWNvblBhdGg6ICdhc3NldHMvc3ByaXRlcy9jcmF0ZV9wZWFyLnBuZycsXG4gIH0sXG4gIG9yYW5nZToge1xuICAgIGlkOiAnb3JhbmdlJyxcbiAgICBuYW1lOiAnT3JhbmdlcycsXG4gICAgY29sb3I6ICcjZWE3YTE3JyxcbiAgICBjb2xvckhleDogMHhlYTdhMTcsXG4gICAgbGlnaHRCZzogJyNmZWYwZTAnLFxuICAgIGNyYXRlS2V5OiAnY3JhdGVfb3JhbmdlJyxcbiAgICBoYWxmS2V5OiAnaGFsZl9vcmFuZ2UnLFxuICAgIGljb25QYXRoOiAnYXNzZXRzL3Nwcml0ZXMvY3JhdGVfb3JhbmdlLnBuZycsXG4gIH0sXG4gIGJlcnJ5OiB7XG4gICAgaWQ6ICdiZXJyeScsXG4gICAgbmFtZTogJ0JlcnJpZXMnLFxuICAgIGNvbG9yOiAnIzViNGJiNycsXG4gICAgY29sb3JIZXg6IDB4NWI0YmI3LFxuICAgIGxpZ2h0Qmc6ICcjZWNlOWZiJyxcbiAgICBjcmF0ZUtleTogJ2NyYXRlX2JlcnJ5JyxcbiAgICBoYWxmS2V5OiAnaGFsZl9iZXJyeScsXG4gICAgaWNvblBhdGg6ICdhc3NldHMvc3ByaXRlcy9jcmF0ZV9iZXJyeS5wbmcnLFxuICB9LFxufTtcblxuZXhwb3J0IGludGVyZmFjZSBTdGFsbERhdGEge1xuICBmcnVpdDogRnJ1aXRJZDtcbiAgdGFyZ2V0OiBudW1iZXI7XG4gIC8qKiBOdW1iZXIgb2YgaGFsZi1jcmF0ZSB1bml0cyBzdGFja2VkICgyID0gMSBmdWxsIGNyYXRlLCAxID0gMSBoYWxmIGNyYXRlKSAqL1xuICBoYWxmVW5pdHM6IG51bWJlcjtcbn1cblxuZXhwb3J0IHR5cGUgT3JkZXJLaW5kID0gJ2RpZmZlcmVuY2UnIHwgJ3RvdGFsJyB8ICdsb29rdXBfZnJ1aXQnIHwgJ2xvb2t1cF92YWx1ZScgfCAnZXh0cmVtZV9kaWZmJztcblxuZXhwb3J0IGludGVyZmFjZSBCdXllck9yZGVyIHtcbiAgaWQ6IHN0cmluZztcbiAgYnV5ZXJJbmRleDogbnVtYmVyO1xuICBidXllck5hbWU6IHN0cmluZztcbiAga2luZDogT3JkZXJLaW5kO1xuICBwcm9tcHRIdG1sOiBzdHJpbmc7XG4gIHByb21wdFRleHQ6IHN0cmluZztcbiAgY2hvaWNlczogeyBsYWJlbDogc3RyaW5nOyB2YWx1ZTogc3RyaW5nIHwgbnVtYmVyIH1bXTtcbiAgY29ycmVjdFZhbHVlOiBzdHJpbmcgfCBudW1iZXI7XG4gIGhpZ2hsaWdodEZydWl0czogRnJ1aXRJZFtdO1xuICBtYXhQYXRpZW5jZTogbnVtYmVyO1xuICBwYXRpZW5jZTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIERheUNvbmZpZyB7XG4gIGRheU51bWJlcjogbnVtYmVyO1xuICByZWNvbW1lbmRlZFNjYWxlOiBTY2FsZVZhbHVlO1xuICB0aXRsZTogc3RyaW5nO1xuICB0aXA6IHN0cmluZztcbiAgc3RhbGxzOiB7IGZydWl0OiBGcnVpdElkOyB0YXJnZXQ6IG51bWJlciB9W107XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZVN0YXRlU25hcHNob3Qge1xuICBzY3JlZW46ICd0aXRsZScgfCAncGxheWluZycgfCAnZ2FtZW92ZXInO1xuICBwaGFzZTogR2FtZVBoYXNlO1xuICBkYXk6IG51bWJlcjtcbiAgc2NvcmU6IG51bWJlcjtcbiAgY29pbnM6IG51bWJlcjtcbiAgbGl2ZXM6IG51bWJlcjtcbiAgbWF4TGl2ZXM6IG51bWJlcjtcbiAgc2NhbGU6IFNjYWxlVmFsdWU7XG4gIGNyYXRlTW9kZTogQ3JhdGVNb2RlO1xuICBvcmRlcnNDb21wbGV0ZWQ6IG51bWJlcjtcbiAgb3JkZXJzVG90YWw6IG51bWJlcjtcbiAgYmVzdFNjb3JlOiBudW1iZXI7XG4gIHN0YWxsczogeyBmcnVpdDogRnJ1aXRJZDsgdGFyZ2V0OiBudW1iZXI7IHN0YWNrZWRWYWx1ZTogbnVtYmVyOyBoYWxmVW5pdHM6IG51bWJlciB9W107XG4gIHBsYXllcjogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9O1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVIYW5kbGUge1xuICBzdGF0ZTogR2FtZVN0YXRlU25hcHNob3Q7XG4gIHNpbShzZWNvbmRzOiBudW1iZXIpOiB2b2lkO1xuICBwYXVzZSgpOiB2b2lkO1xuICByZXN1bWUoKTogdm9pZDtcbiAgc3RhcnRHYW1lKCk6IHZvaWQ7XG59XG5cbmRlY2xhcmUgZ2xvYmFsIHtcbiAgaW50ZXJmYWNlIFdpbmRvdyB7XG4gICAgZ2FtZT86IEdhbWVIYW5kbGU7XG4gICAgcGlsbG93Zm9ydD86IHtcbiAgICAgIHN0b3JhZ2U/OiB7XG4gICAgICAgIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgICAgICAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gICAgICAgIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gICAgICB9O1xuICAgICAgZ2FtZXBhZD86IHtcbiAgICAgICAgc2V0Q29udHJvbHMoY29uZmlnOiB1bmtub3duKTogdm9pZDtcbiAgICAgIH07XG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEJ1eWVyT3JkZXIsIERheUNvbmZpZywgRlJVSVRTLCBGcnVpdElkLCBTY2FsZVZhbHVlLCBTdGFsbERhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBNQVhfQ1JBVEVTX1BFUl9DT0xVTU4gPSA3O1xuXG5jb25zdCBCVVlFUl9OQU1FUyA9IFtcbiAgJ0Jha2VyIEJlbicsXG4gICdDaGVmIE1hcmNvJyxcbiAgJ0dyYW5kbWEgQ2xhcmEnLFxuICAnRmFybWVyIExlbycsXG5dO1xuXG5mdW5jdGlvbiBzaHVmZmxlPFQ+KGFycjogVFtdKTogVFtdIHtcbiAgY29uc3QgY29weSA9IFsuLi5hcnJdO1xuICBmb3IgKGxldCBpID0gY29weS5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgY29uc3QgaiA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChpICsgMSkpO1xuICAgIFtjb3B5W2ldLCBjb3B5W2pdXSA9IFtjb3B5W2pdLCBjb3B5W2ldXTtcbiAgfVxuICByZXR1cm4gY29weTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldERheUNvbmZpZyhkYXlOdW1iZXI6IG51bWJlcik6IERheUNvbmZpZyB7XG4gIGlmIChkYXlOdW1iZXIgPT09IDEpIHtcbiAgICByZXR1cm4ge1xuICAgICAgZGF5TnVtYmVyOiAxLFxuICAgICAgcmVjb21tZW5kZWRTY2FsZTogMixcbiAgICAgIHRpdGxlOiAnTW9ybmluZyBIYXJ2ZXN0JyxcbiAgICAgIHRpcDogJ1NjYWxlIDI6IEVhY2ggRnVsbCBDcmF0ZSA9IDIgZnJ1aXRzLCBIYWxmIENyYXRlID0gMSBmcnVpdCEnLFxuICAgICAgc3RhbGxzOiBbXG4gICAgICAgIHsgZnJ1aXQ6ICdhcHBsZScsIHRhcmdldDogOCB9LFxuICAgICAgICB7IGZydWl0OiAncGVhcicsIHRhcmdldDogNSB9LFxuICAgICAgICB7IGZydWl0OiAnb3JhbmdlJywgdGFyZ2V0OiAxMSB9LFxuICAgICAgXSxcbiAgICB9O1xuICB9XG5cbiAgaWYgKGRheU51bWJlciA9PT0gMikge1xuICAgIHJldHVybiB7XG4gICAgICBkYXlOdW1iZXI6IDIsXG4gICAgICByZWNvbW1lbmRlZFNjYWxlOiA1LFxuICAgICAgdGl0bGU6ICdPcmNoYXJkIFJ1c2gnLFxuICAgICAgdGlwOiAnVHJ5IFNjYWxlIDUgKG9yIFNjYWxlIDEwIHdpdGggSGFsZiBDcmF0ZXMgPSA1KSEnLFxuICAgICAgc3RhbGxzOiBbXG4gICAgICAgIHsgZnJ1aXQ6ICdhcHBsZScsIHRhcmdldDogMjAgfSxcbiAgICAgICAgeyBmcnVpdDogJ3BlYXInLCB0YXJnZXQ6IDE1IH0sXG4gICAgICAgIHsgZnJ1aXQ6ICdvcmFuZ2UnLCB0YXJnZXQ6IDMwIH0sXG4gICAgICAgIHsgZnJ1aXQ6ICdiZXJyeScsIHRhcmdldDogMTAgfSxcbiAgICAgIF0sXG4gICAgfTtcbiAgfVxuXG4gIGlmIChkYXlOdW1iZXIgPT09IDMpIHtcbiAgICByZXR1cm4ge1xuICAgICAgZGF5TnVtYmVyOiAzLFxuICAgICAgcmVjb21tZW5kZWRTY2FsZTogMTAsXG4gICAgICB0aXRsZTogJ0J1bXBlciBDcm9wJyxcbiAgICAgIHRpcDogJ0JpZyBoYXJ2ZXN0ISBVc2UgU2NhbGUgMTA6IEZ1bGwgQ3JhdGUgPSAxMCwgSGFsZiBDcmF0ZSA9IDUuJyxcbiAgICAgIHN0YWxsczogW1xuICAgICAgICB7IGZydWl0OiAnYXBwbGUnLCB0YXJnZXQ6IDQ1IH0sXG4gICAgICAgIHsgZnJ1aXQ6ICdwZWFyJywgdGFyZ2V0OiAzMCB9LFxuICAgICAgICB7IGZydWl0OiAnb3JhbmdlJywgdGFyZ2V0OiA1NSB9LFxuICAgICAgICB7IGZydWl0OiAnYmVycnknLCB0YXJnZXQ6IDI1IH0sXG4gICAgICBdLFxuICAgIH07XG4gIH1cblxuICAvLyBEYXkgNCs6IER5bmFtaWMgcHJvY2VkdXJhbCBtYXJrZXQgZGF5cyBjeWNsaW5nIHRocm91Z2ggc2NhbGVzIDIsIDUsIGFuZCAxMFxuICBjb25zdCBzY2FsZXM6IFNjYWxlVmFsdWVbXSA9IFsyLCA1LCAxMF07XG4gIGNvbnN0IGNob3NlblNjYWxlID0gc2NhbGVzWyhkYXlOdW1iZXIgLSAxKSAlIHNjYWxlcy5sZW5ndGhdO1xuICBjb25zdCBmcnVpdHM6IEZydWl0SWRbXSA9IFsnYXBwbGUnLCAncGVhcicsICdvcmFuZ2UnLCAnYmVycnknXTtcblxuICBsZXQgcG9vbDogbnVtYmVyW107XG4gIGxldCB0aXA6IHN0cmluZztcbiAgbGV0IHRpdGxlOiBzdHJpbmc7XG5cbiAgaWYgKGNob3NlblNjYWxlID09PSAyKSB7XG4gICAgLy8gUmFuZ2UgMy4uMTMgKG1peCBvZiBldmVuIGFuZCBvZGQgc28gaGFsZiBjcmF0ZXMgPSAxIGFyZSB1c2VkISlcbiAgICBwb29sID0gWzMsIDQsIDUsIDYsIDcsIDgsIDksIDEwLCAxMSwgMTIsIDEzXTtcbiAgICB0aXRsZSA9ICdTbWFsbC1CYXRjaCBTdGFsbHMnO1xuICAgIHRpcCA9ICdTY2FsZSAyIGZpdHMgYmVzdDogRnVsbCBDcmF0ZSA9IDIsIEhhbGYgQ3JhdGUgPSAxLic7XG4gIH0gZWxzZSBpZiAoY2hvc2VuU2NhbGUgPT09IDUpIHtcbiAgICAvLyBSYW5nZSAxMC4uMzUgaW4gbXVsdGlwbGVzIG9mIDVcbiAgICBwb29sID0gWzEwLCAxNSwgMjAsIDI1LCAzMCwgMzVdO1xuICAgIHRpdGxlID0gJ01pZGRheSBDb29wZXJhdGl2ZSc7XG4gICAgdGlwID0gJ1NjYWxlIDUgKEZ1bGwgPSA1KSBvciBTY2FsZSAxMCAoSGFsZiA9IDUpIGJvdGggd29yayEnO1xuICB9IGVsc2Uge1xuICAgIC8vIFJhbmdlIDIwLi42NSBpbiBtdWx0aXBsZXMgb2YgNSB3aXRoIGF0IGxlYXN0IG9uZSA+IDM1IHNvIFNjYWxlIDEwIGlzIG5lZWRlZFxuICAgIHBvb2wgPSBbMjAsIDI1LCAzMCwgMzUsIDQwLCA0NSwgNTAsIDU1LCA2MCwgNjVdO1xuICAgIHRpdGxlID0gJ0dyYW5kIEhhcnZlc3QgRGF5JztcbiAgICB0aXAgPSAnU2NhbGUgMTAgZml0cyBiaWcgaGFydmVzdHM6IEZ1bGwgPSAxMCwgSGFsZiA9IDUuJztcbiAgfVxuXG4gIGNvbnN0IHBpY2tlZCA9IHNodWZmbGUocG9vbCkuc2xpY2UoMCwgNCk7XG4gIGlmIChjaG9zZW5TY2FsZSA9PT0gMTAgJiYgTWF0aC5tYXgoLi4ucGlja2VkKSA8PSAzNSkge1xuICAgIHBpY2tlZFswXSA9IDU1O1xuICB9XG4gIGlmIChjaG9zZW5TY2FsZSA9PT0gMiAmJiBwaWNrZWQuZXZlcnkoKHYpID0+IHYgJSAyID09PSAwKSkge1xuICAgIHBpY2tlZFsxXSA9IE1hdGgubWluKDEzLCBwaWNrZWRbMV0gKyAxKTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZGF5TnVtYmVyLFxuICAgIHJlY29tbWVuZGVkU2NhbGU6IGNob3NlblNjYWxlLFxuICAgIHRpdGxlLFxuICAgIHRpcCxcbiAgICBzdGFsbHM6IGZydWl0cy5tYXAoKGZydWl0LCBpZHgpID0+ICh7XG4gICAgICBmcnVpdCxcbiAgICAgIHRhcmdldDogcGlja2VkW2lkeF0sXG4gICAgfSkpLFxuICB9O1xufVxuXG5mdW5jdGlvbiBidWlsZE51bWVyaWNDaG9pY2VzKGNvcnJlY3Q6IG51bWJlciwgc2NhbGU6IFNjYWxlVmFsdWUsIGV4dHJhVHJhcD86IG51bWJlcik6IHsgbGFiZWw6IHN0cmluZzsgdmFsdWU6IG51bWJlciB9W10ge1xuICBjb25zdCBzZXQgPSBuZXcgU2V0PG51bWJlcj4oW2NvcnJlY3RdKTtcbiAgY29uc3QgaGFsZlN0ZXAgPSBzY2FsZSA9PT0gNSA/IDUgOiBzY2FsZSAvIDI7XG5cbiAgY29uc3QgY2FuZGlkYXRlcyA9IFtcbiAgICBleHRyYVRyYXAsXG4gICAgY29ycmVjdCArIHNjYWxlLFxuICAgIGNvcnJlY3QgLSBzY2FsZSxcbiAgICBjb3JyZWN0ICsgaGFsZlN0ZXAsXG4gICAgY29ycmVjdCAtIGhhbGZTdGVwLFxuICAgIGNvcnJlY3QgKyBzY2FsZSAqIDIsXG4gICAgY29ycmVjdCAtIHNjYWxlICogMixcbiAgICBNYXRoLnJvdW5kKGNvcnJlY3QgLyBzY2FsZSksXG4gIF0uZmlsdGVyKCh2KTogdiBpcyBudW1iZXIgPT4gdHlwZW9mIHYgPT09ICdudW1iZXInICYmIHYgPiAwICYmIE51bWJlci5pc0ludGVnZXIodikgJiYgdiAhPT0gY29ycmVjdCk7XG5cbiAgZm9yIChjb25zdCBjIG9mIHNodWZmbGUoY2FuZGlkYXRlcykpIHtcbiAgICBpZiAoc2V0LnNpemUgPj0gNCkgYnJlYWs7XG4gICAgc2V0LmFkZChjKTtcbiAgfVxuXG4gIGxldCBmYWxsYmFjayA9IE1hdGgubWF4KDEsIGNvcnJlY3QgLSAyKTtcbiAgd2hpbGUgKHNldC5zaXplIDwgNCkge1xuICAgIGlmIChmYWxsYmFjayA+IDAgJiYgIXNldC5oYXMoZmFsbGJhY2spKSBzZXQuYWRkKGZhbGxiYWNrKTtcbiAgICBmYWxsYmFjayArPSBNYXRoLm1heCgxLCBoYWxmU3RlcCk7XG4gIH1cblxuICByZXR1cm4gc2h1ZmZsZShBcnJheS5mcm9tKHNldCkpLm1hcCgodikgPT4gKHsgbGFiZWw6IFN0cmluZyh2KSwgdmFsdWU6IHYgfSkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdGVPcmRlcnNGb3JEYXkoc3RhbGxzOiBTdGFsbERhdGFbXSwgc2NhbGU6IFNjYWxlVmFsdWUsIGRheU51bWJlcjogbnVtYmVyKTogQnV5ZXJPcmRlcltdIHtcbiAgY29uc3Qgb3JkZXJzOiBCdXllck9yZGVyW10gPSBbXTtcbiAgY29uc3QgYnV5ZXJzID0gc2h1ZmZsZShbMCwgMSwgMiwgM10pO1xuICBjb25zdCBiYXNlUGF0aWVuY2UgPSBNYXRoLm1heCgyNCwgMzQgLSBNYXRoLm1pbihkYXlOdW1iZXIgLSAxLCA1KSAqIDEuNSk7XG5cbiAgLy8gU29ydCBzdGFsbHMgYnkgdGFyZ2V0IHZhbHVlIGZvciBjbGVhbiBjb21wYXJpc29uc1xuICBjb25zdCBzb3J0ZWQgPSBbLi4uc3RhbGxzXS5zb3J0KChhLCBiKSA9PiBiLnRhcmdldCAtIGEudGFyZ2V0KTtcbiAgY29uc3QgaGlnaGVzdCA9IHNvcnRlZFswXTtcbiAgY29uc3QgbG93ZXN0ID0gc29ydGVkW3NvcnRlZC5sZW5ndGggLSAxXTtcblxuICAvLyBPcmRlciAxOiBEaWZmZXJlbmNlIGNvbXBhcmlzb24gYmV0d2VlbiB0d28gc3RhbGxzXG4gIGNvbnN0IHBhaXIgPSBzaHVmZmxlKFsuLi5zdGFsbHNdKS5zbGljZSgwLCAyKTtcbiAgY29uc3QgW2JpZ2dlciwgc21hbGxlcl0gPSBwYWlyWzBdLnRhcmdldCA+PSBwYWlyWzFdLnRhcmdldCA/IFtwYWlyWzBdLCBwYWlyWzFdXSA6IFtwYWlyWzFdLCBwYWlyWzBdXTtcbiAgY29uc3QgZGlmZiA9IGJpZ2dlci50YXJnZXQgLSBzbWFsbGVyLnRhcmdldDtcbiAgY29uc3QgYXNrTW9yZSA9IE1hdGgucmFuZG9tKCkgPiAwLjQ1O1xuICBjb25zdCBmQmlnID0gRlJVSVRTW2JpZ2dlci5mcnVpdF07XG4gIGNvbnN0IGZTbWFsbCA9IEZSVUlUU1tzbWFsbGVyLmZydWl0XTtcblxuICBjb25zdCBkaWZmUHJvbXB0SHRtbCA9IGFza01vcmVcbiAgICA/IGBIb3cgbWFueSA8c3Ryb25nPm1vcmU8L3N0cm9uZz4gPHNwYW4gY2xhc3M9XCJmcnVpdC10YWdcIiBzdHlsZT1cImNvbG9yOiR7ZkJpZy5jb2xvcn1cIj4ke2ZCaWcubmFtZX08L3NwYW4+IHRoYW4gPHNwYW4gY2xhc3M9XCJmcnVpdC10YWdcIiBzdHlsZT1cImNvbG9yOiR7ZlNtYWxsLmNvbG9yfVwiPiR7ZlNtYWxsLm5hbWV9PC9zcGFuPj9gXG4gICAgOiBgSG93IG1hbnkgPHN0cm9uZz5mZXdlcjwvc3Ryb25nPiA8c3BhbiBjbGFzcz1cImZydWl0LXRhZ1wiIHN0eWxlPVwiY29sb3I6JHtmU21hbGwuY29sb3J9XCI+JHtmU21hbGwubmFtZX08L3NwYW4+IHRoYW4gPHNwYW4gY2xhc3M9XCJmcnVpdC10YWdcIiBzdHlsZT1cImNvbG9yOiR7ZkJpZy5jb2xvcn1cIj4ke2ZCaWcubmFtZX08L3NwYW4+P2A7XG4gIGNvbnN0IGRpZmZQcm9tcHRUZXh0ID0gYXNrTW9yZVxuICAgID8gYEhvdyBtYW55IG1vcmUgJHtmQmlnLm5hbWV9IHRoYW4gJHtmU21hbGwubmFtZX0/YFxuICAgIDogYEhvdyBtYW55IGZld2VyICR7ZlNtYWxsLm5hbWV9IHRoYW4gJHtmQmlnLm5hbWV9P2A7XG5cbiAgb3JkZXJzLnB1c2goe1xuICAgIGlkOiBgZGF5JHtkYXlOdW1iZXJ9X29yZDFgLFxuICAgIGJ1eWVySW5kZXg6IGJ1eWVyc1swXSxcbiAgICBidXllck5hbWU6IEJVWUVSX05BTUVTW2J1eWVyc1swXV0sXG4gICAga2luZDogJ2RpZmZlcmVuY2UnLFxuICAgIHByb21wdEh0bWw6IGRpZmZQcm9tcHRIdG1sLFxuICAgIHByb21wdFRleHQ6IGRpZmZQcm9tcHRUZXh0LFxuICAgIGNob2ljZXM6IGJ1aWxkTnVtZXJpY0Nob2ljZXMoZGlmZiwgc2NhbGUsIGJpZ2dlci50YXJnZXQgKyBzbWFsbGVyLnRhcmdldCksXG4gICAgY29ycmVjdFZhbHVlOiBkaWZmLFxuICAgIGhpZ2hsaWdodEZydWl0czogW2JpZ2dlci5mcnVpdCwgc21hbGxlci5mcnVpdF0sXG4gICAgbWF4UGF0aWVuY2U6IGJhc2VQYXRpZW5jZSxcbiAgICBwYXRpZW5jZTogYmFzZVBhdGllbmNlLFxuICB9KTtcblxuICAvLyBPcmRlciAyOiBDb21iaW5lZCB0b3RhbCBvZiB0d28gc3RhbGxzXG4gIGNvbnN0IHRvdGFsUGFpciA9IHNodWZmbGUoWy4uLnN0YWxsc10pLnNsaWNlKDAsIDIpO1xuICBjb25zdCBmQSA9IEZSVUlUU1t0b3RhbFBhaXJbMF0uZnJ1aXRdO1xuICBjb25zdCBmQiA9IEZSVUlUU1t0b3RhbFBhaXJbMV0uZnJ1aXRdO1xuICBjb25zdCBzdW0gPSB0b3RhbFBhaXJbMF0udGFyZ2V0ICsgdG90YWxQYWlyWzFdLnRhcmdldDtcblxuICBvcmRlcnMucHVzaCh7XG4gICAgaWQ6IGBkYXkke2RheU51bWJlcn1fb3JkMmAsXG4gICAgYnV5ZXJJbmRleDogYnV5ZXJzWzFdLFxuICAgIGJ1eWVyTmFtZTogQlVZRVJfTkFNRVNbYnV5ZXJzWzFdXSxcbiAgICBraW5kOiAndG90YWwnLFxuICAgIHByb21wdEh0bWw6IGBXaGF0IGlzIHRoZSA8c3Ryb25nPnRvdGFsPC9zdHJvbmc+IG9mIDxzcGFuIGNsYXNzPVwiZnJ1aXQtdGFnXCIgc3R5bGU9XCJjb2xvcjoke2ZBLmNvbG9yfVwiPiR7ZkEubmFtZX08L3NwYW4+IGFuZCA8c3BhbiBjbGFzcz1cImZydWl0LXRhZ1wiIHN0eWxlPVwiY29sb3I6JHtmQi5jb2xvcn1cIj4ke2ZCLm5hbWV9PC9zcGFuPj9gLFxuICAgIHByb21wdFRleHQ6IGBXaGF0IGlzIHRoZSB0b3RhbCBvZiAke2ZBLm5hbWV9IGFuZCAke2ZCLm5hbWV9P2AsXG4gICAgY2hvaWNlczogYnVpbGROdW1lcmljQ2hvaWNlcyhzdW0sIHNjYWxlLCBNYXRoLmFicyh0b3RhbFBhaXJbMF0udGFyZ2V0IC0gdG90YWxQYWlyWzFdLnRhcmdldCkpLFxuICAgIGNvcnJlY3RWYWx1ZTogc3VtLFxuICAgIGhpZ2hsaWdodEZydWl0czogW3RvdGFsUGFpclswXS5mcnVpdCwgdG90YWxQYWlyWzFdLmZydWl0XSxcbiAgICBtYXhQYXRpZW5jZTogYmFzZVBhdGllbmNlLFxuICAgIHBhdGllbmNlOiBiYXNlUGF0aWVuY2UsXG4gIH0pO1xuXG4gIC8vIE9yZGVyIDM6IEVpdGhlciBcIldoaWNoIHN0YWxsIGhhcyBOIGZydWl0cz9cIiBvciBcIkRpZmZlcmVuY2UgYmV0d2VlbiB0YWxsZXN0IGFuZCBzaG9ydGVzdFwiXG4gIGlmIChkYXlOdW1iZXIgJSAyID09PSAxKSB7XG4gICAgY29uc3QgcGlja2VkID0gc3RhbGxzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHN0YWxscy5sZW5ndGgpXTtcbiAgICBjb25zdCBmcnVpdENob2ljZXMgPSBzaHVmZmxlKHN0YWxscykubWFwKChzKSA9PiAoe1xuICAgICAgbGFiZWw6IEZSVUlUU1tzLmZydWl0XS5uYW1lLFxuICAgICAgdmFsdWU6IHMuZnJ1aXQsXG4gICAgfSkpO1xuICAgIC8vIElmIG9ubHkgMyBzdGFsbHMgb24gRGF5IDEsIGtlZXAgMyBjaG9pY2VzIChhbGwgZGlzdGluY3QgZnJ1aXRzIG9uIHRoZSBncmFwaCEpXG4gICAgb3JkZXJzLnB1c2goe1xuICAgICAgaWQ6IGBkYXkke2RheU51bWJlcn1fb3JkM2AsXG4gICAgICBidXllckluZGV4OiBidXllcnNbMl0sXG4gICAgICBidXllck5hbWU6IEJVWUVSX05BTUVTW2J1eWVyc1syXV0sXG4gICAgICBraW5kOiAnbG9va3VwX2ZydWl0JyxcbiAgICAgIHByb21wdEh0bWw6IGBXaGljaCBzdGFsbCBoYXMgZXhhY3RseSA8c3Ryb25nPiR7cGlja2VkLnRhcmdldH08L3N0cm9uZz4gZnJ1aXRzP2AsXG4gICAgICBwcm9tcHRUZXh0OiBgV2hpY2ggc3RhbGwgaGFzIGV4YWN0bHkgJHtwaWNrZWQudGFyZ2V0fSBmcnVpdHM/YCxcbiAgICAgIGNob2ljZXM6IGZydWl0Q2hvaWNlcyxcbiAgICAgIGNvcnJlY3RWYWx1ZTogcGlja2VkLmZydWl0LFxuICAgICAgaGlnaGxpZ2h0RnJ1aXRzOiBbcGlja2VkLmZydWl0XSxcbiAgICAgIG1heFBhdGllbmNlOiBiYXNlUGF0aWVuY2UsXG4gICAgICBwYXRpZW5jZTogYmFzZVBhdGllbmNlLFxuICAgIH0pO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IGV4dHJlbWVEaWZmID0gaGlnaGVzdC50YXJnZXQgLSBsb3dlc3QudGFyZ2V0O1xuICAgIG9yZGVycy5wdXNoKHtcbiAgICAgIGlkOiBgZGF5JHtkYXlOdW1iZXJ9X29yZDNgLFxuICAgICAgYnV5ZXJJbmRleDogYnV5ZXJzWzJdLFxuICAgICAgYnV5ZXJOYW1lOiBCVVlFUl9OQU1FU1tidXllcnNbMl1dLFxuICAgICAga2luZDogJ2V4dHJlbWVfZGlmZicsXG4gICAgICBwcm9tcHRIdG1sOiBgV2hhdCBpcyB0aGUgZGlmZmVyZW5jZSBiZXR3ZWVuIHRoZSA8c3Ryb25nPm1vc3Q8L3N0cm9uZz4gYW5kIDxzdHJvbmc+bGVhc3Q8L3N0cm9uZz4gc3RvY2tlZCBzdGFsbHM/YCxcbiAgICAgIHByb21wdFRleHQ6IGBXaGF0IGlzIHRoZSBkaWZmZXJlbmNlIGJldHdlZW4gdGhlIG1vc3QgYW5kIGxlYXN0IHN0b2NrZWQgc3RhbGxzP2AsXG4gICAgICBjaG9pY2VzOiBidWlsZE51bWVyaWNDaG9pY2VzKGV4dHJlbWVEaWZmLCBzY2FsZSwgaGlnaGVzdC50YXJnZXQpLFxuICAgICAgY29ycmVjdFZhbHVlOiBleHRyZW1lRGlmZixcbiAgICAgIGhpZ2hsaWdodEZydWl0czogW2hpZ2hlc3QuZnJ1aXQsIGxvd2VzdC5mcnVpdF0sXG4gICAgICBtYXhQYXRpZW5jZTogYmFzZVBhdGllbmNlLFxuICAgICAgcGF0aWVuY2U6IGJhc2VQYXRpZW5jZSxcbiAgICB9KTtcbiAgfVxuXG4gIHJldHVybiBvcmRlcnM7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTdGFja2VkVmFsdWUoaGFsZlVuaXRzOiBudW1iZXIsIHNjYWxlOiBTY2FsZVZhbHVlKTogbnVtYmVyIHtcbiAgcmV0dXJuIChoYWxmVW5pdHMgKiBzY2FsZSkgLyAyO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0TnVtYmVyKHZhbDogbnVtYmVyKTogc3RyaW5nIHtcbiAgcmV0dXJuIE51bWJlci5pc0ludGVnZXIodmFsKSA/IFN0cmluZyh2YWwpIDogdmFsLnRvRml4ZWQoMSk7XG59XG4iLCAiaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgZm9ybWF0TnVtYmVyIH0gZnJvbSAnLi4vZGF0YS9sZXZlbHMnO1xuaW1wb3J0IHsgTWFya2V0U2NlbmUgfSBmcm9tICcuLi9zY2VuZXMvTWFya2V0U2NlbmUnO1xuaW1wb3J0IHtcbiAgQnV5ZXJPcmRlcixcbiAgQ3JhdGVNb2RlLFxuICBEYXlDb25maWcsXG4gIEZSVUlUUyxcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFNjYWxlVmFsdWUsXG59IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFN0YXRlUGF5bG9hZCB7XG4gIHNuYXBzaG90OiBHYW1lU3RhdGVTbmFwc2hvdDtcbiAgZGF5Q29uZmlnOiBEYXlDb25maWc7XG4gIGN1cnJlbnRPcmRlcjogQnV5ZXJPcmRlciB8IG51bGw7XG4gIGNvaW5zRWFybmVkVG9kYXk6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIHNjZW5lOiBNYXJrZXRTY2VuZTtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuXG4gIC8vIERPTSBlbGVtZW50c1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc3RhcnRCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRvcEh1ZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZGF5TGFiZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGNvaW5zTGFiZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGxpdmVzV3JhcDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGhhc2VQaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtdXRlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGNsaXBib2FyZFBhbmVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidWlsZFNlY3Rpb246IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRhbGx5TGlzdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2NhbGVCdG5zOiBOb2RlTGlzdE9mPEhUTUxCdXR0b25FbGVtZW50PjtcbiAgcHJpdmF0ZSBzY2FsZUxlZ2VuZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2hlY2tCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgb3JkZXJTZWN0aW9uOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidXllckF2YXRhcjogSFRNTEltYWdlRWxlbWVudDtcbiAgcHJpdmF0ZSBidXllck5hbWVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgb3JkZXJDb3VudGVyRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBhdGllbmNlRmlsbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgb3JkZXJQcm9tcHRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgY2hvaWNlc0dyaWQ6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgc3VwcGx5RG9jazogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZG9ja0Z1bGxCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGRvY2tIYWxmQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBkb2NrUmVtb3ZlQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBkb2NrQ2xlYXJCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGRvY2tGdWxsQmFkZ2U6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGRvY2tIYWxmQmFkZ2U6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgbW9kYWxPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbFRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbFN1YnRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbFN0YXRzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbEFjdGlvbkJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0b2FzdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBkcmFnR2hvc3Q6IEhUTUxFbGVtZW50O1xuXG4gIHByaXZhdGUgdG9hc3RUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ2dpbmdNb2RlOiBDcmF0ZU1vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBnYW1lT3ZlclJlYXNvbiA9ICdXYXJlaG91c2UgbGVkZ2VyIHJhbiBvdXQgb2YgYWNjdXJhY3kgc2VhbHMhJztcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogTWFya2V0U2NlbmUsIGF1ZGlvOiBBdWRpb01hbmFnZXIpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5hdWRpbyA9IGF1ZGlvO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgICB0aGlzLnN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXJ0LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMudG9wSHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1odWQnKSE7XG4gICAgdGhpcy5kYXlMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtZGF5JykhO1xuICAgIHRoaXMuY29pbnNMYWJlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY29pbnMnKSE7XG4gICAgdGhpcy5saXZlc1dyYXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxpdmVzJykhO1xuICAgIHRoaXMucGhhc2VQaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1waGFzZScpITtcbiAgICB0aGlzLm11dGVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbXV0ZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIHRoaXMuY2xpcGJvYXJkUGFuZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xpcGJvYXJkLXBhbmVsJykhO1xuICAgIHRoaXMuYnVpbGRTZWN0aW9uID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J1aWxkLXNlY3Rpb24nKSE7XG4gICAgdGhpcy50YWxseUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGFsbHktbGlzdCcpITtcbiAgICB0aGlzLnNjYWxlQnRucyA9IGRvY3VtZW50LnF1ZXJ5U2VsZWN0b3JBbGwoJy5zY2FsZS1idG4nKTtcbiAgICB0aGlzLnNjYWxlTGVnZW5kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3NjYWxlLWxlZ2VuZCcpITtcbiAgICB0aGlzLmNoZWNrQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoZWNrLWdyYXBoLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy5vcmRlclNlY3Rpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3JkZXItc2VjdGlvbicpITtcbiAgICB0aGlzLmJ1eWVyQXZhdGFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J1eWVyLWF2YXRhcicpIGFzIEhUTUxJbWFnZUVsZW1lbnQ7XG4gICAgdGhpcy5idXllck5hbWVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidXllci1uYW1lJykhO1xuICAgIHRoaXMub3JkZXJDb3VudGVyRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3JkZXItY291bnRlcicpITtcbiAgICB0aGlzLnBhdGllbmNlRmlsbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYXRpZW5jZS1maWxsJykhO1xuICAgIHRoaXMub3JkZXJQcm9tcHRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcmRlci1wcm9tcHQnKSE7XG4gICAgdGhpcy5jaG9pY2VzR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcmRlci1jaG9pY2VzJykhO1xuXG4gICAgdGhpcy5zdXBwbHlEb2NrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1cHBseS1kb2NrJykhO1xuICAgIHRoaXMuZG9ja0Z1bGxCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZG9jay1mdWxsJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5kb2NrSGFsZkJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkb2NrLWhhbGYnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmRvY2tSZW1vdmVCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZG9jay1yZW1vdmUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLmRvY2tDbGVhckJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkb2NrLWNsZWFyJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5kb2NrRnVsbEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RvY2stZnVsbC12YWwnKSE7XG4gICAgdGhpcy5kb2NrSGFsZkJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2RvY2staGFsZi12YWwnKSE7XG5cbiAgICB0aGlzLm1vZGFsT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1vdmVybGF5JykhO1xuICAgIHRoaXMubW9kYWxUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC10aXRsZScpITtcbiAgICB0aGlzLm1vZGFsU3VidGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtc3VidGl0bGUnKSE7XG4gICAgdGhpcy5tb2RhbFN0YXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXN0YXRzJykhO1xuICAgIHRoaXMubW9kYWxBY3Rpb25CdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtYWN0aW9uLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gICAgdGhpcy50b2FzdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvYXN0LWJhbm5lcicpITtcbiAgICB0aGlzLmRyYWdHaG9zdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkcmFnLWdob3N0JykhO1xuXG4gICAgdGhpcy5iaW5kQ29udHJvbHMoKTtcbiAgICB0aGlzLmJpbmRTY2VuZUV2ZW50cygpO1xuICAgIHRoaXMuc3luY011dGVJY29uKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRDb250cm9scygpOiB2b2lkIHtcbiAgICBjb25zdCB0cmlnZ2VyU3RhcnQgPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY2VuZS5waGFzZSA9PT0gJ3RpdGxlJykge1xuICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICB0aGlzLnN0YXJ0QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKGUpID0+IHtcbiAgICAgIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gICAgICB0cmlnZ2VyU3RhcnQoKTtcbiAgICB9KTtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIHRyaWdnZXJTdGFydCk7XG5cbiAgICB0aGlzLm11dGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc3luY011dGVJY29uKCk7XG4gICAgICB0aGlzLnNjZW5lLmV2ZW50c0J1cy5lbWl0KCdtdXRlX2NoYW5nZWQnLCB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjYWxlQnRucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgY29uc3QgdmFsID0gTnVtYmVyKGJ0bi5kYXRhc2V0LnNjYWxlKSBhcyBTY2FsZVZhbHVlO1xuICAgICAgICB0aGlzLnNjZW5lLnNldFNjYWxlVmFsdWUodmFsKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5jaGVja0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuY2hlY2tHcmFwaCgpO1xuICAgIH0pO1xuXG4gICAgLy8gU3VwcGx5IGRvY2sgY2xpY2sgKyBkcmFnLWFuZC1kcm9wIG9udG8gZ3JhcGggY29sdW1uc1xuICAgIHRoaXMuc2V0dXBEb2NrQnV0dG9uKHRoaXMuZG9ja0Z1bGxCdG4sICdmdWxsJyk7XG4gICAgdGhpcy5zZXR1cERvY2tCdXR0b24odGhpcy5kb2NrSGFsZkJ0biwgJ2hhbGYnKTtcbiAgICB0aGlzLmRvY2tSZW1vdmVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLnNjZW5lLnNldENyYXRlTW9kZSgncmVtb3ZlJykpO1xuICAgIHRoaXMuZG9ja0NsZWFyQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5zY2VuZS5jbGVhckFsbENyYXRlcygpKTtcblxuICAgIC8vIEdsb2JhbCBkcmFnIGhhbmRsZXJzIGZvciBkcmFnZ2luZyBjcmF0ZXMgZnJvbSBkb2NrIG9udG8gY29sdW1uc1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVybW92ZScsIChlKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ2dpbmdNb2RlKSByZXR1cm47XG4gICAgICB0aGlzLmRyYWdHaG9zdC5zdHlsZS5sZWZ0ID0gYCR7ZS5jbGllbnRYfXB4YDtcbiAgICAgIHRoaXMuZHJhZ0dob3N0LnN0eWxlLnRvcCA9IGAke2UuY2xpZW50WX1weGA7XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcnVwJywgKGUpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnZ2luZ01vZGUpIHJldHVybjtcbiAgICAgIGNvbnN0IG1vZGUgPSB0aGlzLmRyYWdnaW5nTW9kZTtcbiAgICAgIHRoaXMuZHJhZ2dpbmdNb2RlID0gbnVsbDtcbiAgICAgIHRoaXMuZHJhZ0dob3N0LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgY29uc3QgY2FudmFzID0gdGhpcy5zY2VuZS5nYW1lLmNhbnZhcztcbiAgICAgIGlmIChjYW52YXMpIHtcbiAgICAgICAgY29uc3QgcmVjdCA9IGNhbnZhcy5nZXRCb3VuZGluZ0NsaWVudFJlY3QoKTtcbiAgICAgICAgY29uc3Qgc3ggPSAoZS5jbGllbnRYIC0gcmVjdC5sZWZ0KSAqICh0aGlzLnNjZW5lLnNjYWxlLndpZHRoIC8gcmVjdC53aWR0aCk7XG4gICAgICAgIGNvbnN0IHN5ID0gKGUuY2xpZW50WSAtIHJlY3QudG9wKSAqICh0aGlzLnNjZW5lLnNjYWxlLmhlaWdodCAvIHJlY3QuaGVpZ2h0KTtcbiAgICAgICAgY29uc3QgY29sID0gdGhpcy5zY2VuZS5nZXRDb2x1bW5BdFNjcmVlblBvcyhzeCwgc3kpO1xuICAgICAgICBpZiAoY29sID49IDApIHtcbiAgICAgICAgICB0aGlzLnNjZW5lLmFwcGx5Q3JhdGVBY3Rpb24oY29sLCBtb2RlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5tb2RhbEFjdGlvbkJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjZW5lLnBoYXNlID09PSAnZGF5X2NvbXBsZXRlJykge1xuICAgICAgICB0aGlzLnNjZW5lLm5leHREYXkoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5zY2VuZS5waGFzZSA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgaWYgKHRoaXMuc2NlbmUucGhhc2UgPT09ICd0aXRsZScpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5zY2VuZS5zdGFydE5ld0dhbWUoKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMuc2NlbmUucGhhc2UgPT09ICdkYXlfY29tcGxldGUnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc2NlbmUubmV4dERheSgpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy5zY2VuZS5waGFzZSA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NlbmUucGhhc2UgPT09ICdidWlsZCcpIHtcbiAgICAgICAgaWYgKGUua2V5ID09PSAnMScpIHRoaXMuc2NlbmUuc2V0U2NhbGVWYWx1ZSgyKTtcbiAgICAgICAgZWxzZSBpZiAoZS5rZXkgPT09ICcyJykgdGhpcy5zY2VuZS5zZXRTY2FsZVZhbHVlKDUpO1xuICAgICAgICBlbHNlIGlmIChlLmtleSA9PT0gJzMnKSB0aGlzLnNjZW5lLnNldFNjYWxlVmFsdWUoMTApO1xuICAgICAgICBlbHNlIGlmIChlLmtleS50b0xvd2VyQ2FzZSgpID09PSAnZicpIHRoaXMuc2NlbmUuc2V0Q3JhdGVNb2RlKCdmdWxsJyk7XG4gICAgICAgIGVsc2UgaWYgKGUua2V5LnRvTG93ZXJDYXNlKCkgPT09ICdoJykgdGhpcy5zY2VuZS5zZXRDcmF0ZU1vZGUoJ2hhbGYnKTtcbiAgICAgICAgZWxzZSBpZiAoZS5rZXkudG9Mb3dlckNhc2UoKSA9PT0gJ3InKSB0aGlzLnNjZW5lLnNldENyYXRlTW9kZSgncmVtb3ZlJyk7XG4gICAgICAgIGVsc2UgaWYgKGUua2V5ID09PSAnRW50ZXInKSB0aGlzLnNjZW5lLmNoZWNrR3JhcGgoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBEb2NrQnV0dG9uKGJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQsIG1vZGU6IENyYXRlTW9kZSk6IHZvaWQge1xuICAgIGxldCBzdGFydFggPSAwO1xuICAgIGxldCBzdGFydFkgPSAwO1xuICAgIGxldCBhY3RpdmVQb2ludGVyID0gZmFsc2U7XG5cbiAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NlbmUucGhhc2UgIT09ICdidWlsZCcpIHJldHVybjtcbiAgICAgIHRoaXMuc2NlbmUuc2V0Q3JhdGVNb2RlKG1vZGUpO1xuICAgICAgc3RhcnRYID0gZS5jbGllbnRYO1xuICAgICAgc3RhcnRZID0gZS5jbGllbnRZO1xuICAgICAgYWN0aXZlUG9pbnRlciA9IHRydWU7XG5cbiAgICAgIGNvbnN0IG9uTW92ZSA9IChtZTogUG9pbnRlckV2ZW50KSA9PiB7XG4gICAgICAgIGlmICghYWN0aXZlUG9pbnRlcikgcmV0dXJuO1xuICAgICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChtZS5jbGllbnRYIC0gc3RhcnRYLCBtZS5jbGllbnRZIC0gc3RhcnRZKTtcbiAgICAgICAgaWYgKGRpc3QgPiAxNCAmJiAhdGhpcy5kcmFnZ2luZ01vZGUpIHtcbiAgICAgICAgICB0aGlzLmRyYWdnaW5nTW9kZSA9IG1vZGU7XG4gICAgICAgICAgdGhpcy5kcmFnR2hvc3QudGV4dENvbnRlbnQgPSBtb2RlID09PSAnZnVsbCcgPyAnXHVEODNEXHVEQ0U2IEZ1bGwgQ3JhdGUnIDogJ1x1RDgzRVx1RERGQSBIYWxmIENyYXRlJztcbiAgICAgICAgICB0aGlzLmRyYWdHaG9zdC5zdHlsZS5sZWZ0ID0gYCR7bWUuY2xpZW50WH1weGA7XG4gICAgICAgICAgdGhpcy5kcmFnR2hvc3Quc3R5bGUudG9wID0gYCR7bWUuY2xpZW50WX1weGA7XG4gICAgICAgICAgdGhpcy5kcmFnR2hvc3QuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICAgIH1cbiAgICAgIH07XG5cbiAgICAgIGNvbnN0IG9uVXAgPSAoKSA9PiB7XG4gICAgICAgIGFjdGl2ZVBvaW50ZXIgPSBmYWxzZTtcbiAgICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgb25Nb3ZlKTtcbiAgICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJ1cCcsIG9uVXApO1xuICAgICAgfTtcblxuICAgICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJtb3ZlJywgb25Nb3ZlKTtcbiAgICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVydXAnLCBvblVwKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZFNjZW5lRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuc2NlbmUuZXZlbnRzQnVzLm9uKCdyZWFkeScsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRCdG4uZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuc3RhcnRCdG4udGV4dENvbnRlbnQgPSAnT1BFTiBNQVJLRVQnO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zY2VuZS5ldmVudHNCdXMub24oJ3N0YXRlJywgKHBheWxvYWQ6IFN0YXRlUGF5bG9hZCkgPT4ge1xuICAgICAgdGhpcy5yZW5kZXJTdGF0ZShwYXlsb2FkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmUuZXZlbnRzQnVzLm9uKCdwYXRpZW5jZScsICh7IHBhdGllbmNlLCBtYXhQYXRpZW5jZSB9OiB7IHBhdGllbmNlOiBudW1iZXI7IG1heFBhdGllbmNlOiBudW1iZXIgfSkgPT4ge1xuICAgICAgY29uc3QgcGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAocGF0aWVuY2UgLyBtYXhQYXRpZW5jZSkgKiAxMDApKTtcbiAgICAgIHRoaXMucGF0aWVuY2VGaWxsLnN0eWxlLndpZHRoID0gYCR7cGN0fSVgO1xuICAgICAgdGhpcy5wYXRpZW5jZUZpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnbG93JywgcGN0IDwgMzApO1xuICAgICAgdGhpcy5wYXRpZW5jZUZpbGwuY2xhc3NMaXN0LnRvZ2dsZSgnbWlkJywgcGN0ID49IDMwICYmIHBjdCA8IDYwKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmUuZXZlbnRzQnVzLm9uKCd0b2FzdCcsICh7IHRleHQsIGtpbmQgfTogeyB0ZXh0OiBzdHJpbmc7IGtpbmQ6IHN0cmluZyB9KSA9PiB7XG4gICAgICB0aGlzLnNob3dUb2FzdCh0ZXh0LCBraW5kKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmUuZXZlbnRzQnVzLm9uKCdnYW1lb3Zlcl9yZWFzb24nLCAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICAgIHRoaXMuZ2FtZU92ZXJSZWFzb24gPSByZWFzb247XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclN0YXRlKHBheWxvYWQ6IFN0YXRlUGF5bG9hZCk6IHZvaWQge1xuICAgIGNvbnN0IHsgc25hcHNob3QsIGRheUNvbmZpZywgY3VycmVudE9yZGVyLCBjb2luc0Vhcm5lZFRvZGF5IH0gPSBwYXlsb2FkO1xuICAgIGNvbnN0IGlzVGl0bGUgPSBzbmFwc2hvdC5waGFzZSA9PT0gJ3RpdGxlJztcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1RpdGxlKTtcbiAgICB0aGlzLnRvcEh1ZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBpc1RpdGxlKTtcbiAgICB0aGlzLmNsaXBib2FyZFBhbmVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUgfHwgc25hcHNob3QucGhhc2UgPT09ICdnYW1lb3ZlcicpO1xuICAgIHRoaXMuc3VwcGx5RG9jay5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzbmFwc2hvdC5waGFzZSAhPT0gJ2J1aWxkJyk7XG5cbiAgICAvLyBUb3AgSFVEXG4gICAgdGhpcy5kYXlMYWJlbC50ZXh0Q29udGVudCA9IGBEYXkgJHtzbmFwc2hvdC5kYXl9YDtcbiAgICB0aGlzLmNvaW5zTGFiZWwudGV4dENvbnRlbnQgPSBgJHtzbmFwc2hvdC5jb2luc31gO1xuICAgIHRoaXMucmVuZGVyTGl2ZXMoc25hcHNob3QubGl2ZXMsIHNuYXBzaG90Lm1heExpdmVzKTtcblxuICAgIGlmIChzbmFwc2hvdC5waGFzZSA9PT0gJ2J1aWxkJykge1xuICAgICAgdGhpcy5waGFzZVBpbGwudGV4dENvbnRlbnQgPSAnU3RlcCAxOiBTdGFjayBDcmF0ZXMnO1xuICAgICAgdGhpcy5waGFzZVBpbGwuZGF0YXNldC5waGFzZSA9ICdidWlsZCc7XG4gICAgfSBlbHNlIGlmIChzbmFwc2hvdC5waGFzZSA9PT0gJ29yZGVycycpIHtcbiAgICAgIHRoaXMucGhhc2VQaWxsLnRleHRDb250ZW50ID0gJ1N0ZXAgMjogRmlsbCBPcmRlcnMnO1xuICAgICAgdGhpcy5waGFzZVBpbGwuZGF0YXNldC5waGFzZSA9ICdvcmRlcnMnO1xuICAgIH0gZWxzZSBpZiAoc25hcHNob3QucGhhc2UgPT09ICdkYXlfY29tcGxldGUnKSB7XG4gICAgICB0aGlzLnBoYXNlUGlsbC50ZXh0Q29udGVudCA9ICdEYXkgQ29tcGxldGUhJztcbiAgICAgIHRoaXMucGhhc2VQaWxsLmRhdGFzZXQucGhhc2UgPSAnY29tcGxldGUnO1xuICAgIH1cblxuICAgIC8vIENsaXBib2FyZCBwYW5lbFxuICAgIGlmIChzbmFwc2hvdC5waGFzZSA9PT0gJ2J1aWxkJykge1xuICAgICAgdGhpcy5idWlsZFNlY3Rpb24uY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLm9yZGVyU2VjdGlvbi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMucmVuZGVyVGFsbHlMb2coc25hcHNob3QpO1xuICAgICAgdGhpcy5yZW5kZXJTY2FsZUJ1dHRvbnMoc25hcHNob3Quc2NhbGUpO1xuICAgICAgdGhpcy5yZW5kZXJEb2NrU3RhdGUoc25hcHNob3QuY3JhdGVNb2RlLCBzbmFwc2hvdC5zY2FsZSk7XG4gICAgfSBlbHNlIGlmIChzbmFwc2hvdC5waGFzZSA9PT0gJ29yZGVycycgJiYgY3VycmVudE9yZGVyKSB7XG4gICAgICB0aGlzLmJ1aWxkU2VjdGlvbi5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMub3JkZXJTZWN0aW9uLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5yZW5kZXJPcmRlckNhcmQoY3VycmVudE9yZGVyLCBzbmFwc2hvdCk7XG4gICAgfVxuXG4gICAgLy8gTW9kYWxzXG4gICAgaWYgKHNuYXBzaG90LnBoYXNlID09PSAnZGF5X2NvbXBsZXRlJykge1xuICAgICAgdGhpcy5tb2RhbE92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLm1vZGFsVGl0bGUudGV4dENvbnRlbnQgPSBgRGF5ICR7c25hcHNob3QuZGF5fSBDb21wbGV0ZSFgO1xuICAgICAgdGhpcy5tb2RhbFN1YnRpdGxlLnRleHRDb250ZW50ID0gYCR7ZGF5Q29uZmlnLnRpdGxlfSBcdTIwMTQgQWxsICR7c25hcHNob3Qub3JkZXJzVG90YWx9IGJ1eWVycyBzZXJ2ZWQhYDtcbiAgICAgIHRoaXMubW9kYWxTdGF0cy5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LXBpbGxcIj48c3Bhbj5Ub2RheSdzIENvaW5zPC9zcGFuPjxzdHJvbmc+KyR7Y29pbnNFYXJuZWRUb2RheX08L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtcGlsbFwiPjxzcGFuPlRvdGFsIFNjb3JlPC9zcGFuPjxzdHJvbmc+JHtzbmFwc2hvdC5zY29yZX08L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtcGlsbFwiPjxzcGFuPkJlc3QgU2NvcmU8L3NwYW4+PHN0cm9uZz4ke3NuYXBzaG90LmJlc3RTY29yZX08L3N0cm9uZz48L2Rpdj5cbiAgICAgIGA7XG4gICAgICB0aGlzLm1vZGFsQWN0aW9uQnRuLnRleHRDb250ZW50ID0gYFN0YXJ0IERheSAke3NuYXBzaG90LmRheSArIDF9YDtcbiAgICB9IGVsc2UgaWYgKHNuYXBzaG90LnBoYXNlID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMubW9kYWxUaXRsZS50ZXh0Q29udGVudCA9ICdMZWRnZXIgQXVkaXQhJztcbiAgICAgIHRoaXMubW9kYWxTdWJ0aXRsZS50ZXh0Q29udGVudCA9IHRoaXMuZ2FtZU92ZXJSZWFzb247XG4gICAgICB0aGlzLm1vZGFsU3RhdHMuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1waWxsXCI+PHNwYW4+UmVhY2hlZDwvc3Bhbj48c3Ryb25nPkRheSAke3NuYXBzaG90LmRheX08L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtcGlsbFwiPjxzcGFuPkZpbmFsIFNjb3JlPC9zcGFuPjxzdHJvbmc+JHtzbmFwc2hvdC5zY29yZX08L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtcGlsbFwiPjxzcGFuPkJlc3QgU2NvcmU8L3NwYW4+PHN0cm9uZz4ke3NuYXBzaG90LmJlc3RTY29yZX08L3N0cm9uZz48L2Rpdj5cbiAgICAgIGA7XG4gICAgICB0aGlzLm1vZGFsQWN0aW9uQnRuLnRleHRDb250ZW50ID0gJ1BsYXkgQWdhaW4nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckxpdmVzKGxpdmVzOiBudW1iZXIsIG1heExpdmVzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsZXQgaHRtbCA9ICcnO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbWF4TGl2ZXM7IGkrKykge1xuICAgICAgY29uc3QgZmlsbGVkID0gaSA8IGxpdmVzO1xuICAgICAgaHRtbCArPSBgPHNwYW4gY2xhc3M9XCJzZWFsLWljb24gJHtmaWxsZWQgPyAnb24nIDogJ29mZid9XCIgYXJpYS1sYWJlbD1cIiR7ZmlsbGVkID8gJ0FjdGl2ZSBzZWFsJyA6ICdMb3N0IHNlYWwnfVwiPlx1MjYwNTwvc3Bhbj5gO1xuICAgIH1cbiAgICB0aGlzLmxpdmVzV3JhcC5pbm5lckhUTUwgPSBodG1sO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJUYWxseUxvZyhzbmFwc2hvdDogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBzaWcgPSBgJHtzbmFwc2hvdC5kYXl9OiR7c25hcHNob3Quc3RhbGxzLm1hcCgocykgPT4gYCR7cy5mcnVpdH09JHtzLnRhcmdldH1gKS5qb2luKCcsJyl9YDtcbiAgICBpZiAodGhpcy50YWxseUxpc3QuZGF0YXNldC5zaWcgPT09IHNpZykgcmV0dXJuO1xuICAgIHRoaXMudGFsbHlMaXN0LmRhdGFzZXQuc2lnID0gc2lnO1xuXG4gICAgY29uc3QgaHRtbCA9IHNuYXBzaG90LnN0YWxsc1xuICAgICAgLm1hcCgocykgPT4ge1xuICAgICAgICBjb25zdCBtZXRhID0gRlJVSVRTW3MuZnJ1aXRdO1xuICAgICAgICBjb25zdCB0YWxseVN0ciA9IHRoaXMuYnVpbGRUYWxseU1hcmtzKHMudGFyZ2V0KTtcbiAgICAgICAgcmV0dXJuIGBcbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidGFsbHktcm93XCIgc3R5bGU9XCJib3JkZXItbGVmdC1jb2xvcjoke21ldGEuY29sb3J9XCI+XG4gICAgICAgICAgICA8aW1nIGNsYXNzPVwidGFsbHktaWNvblwiIHNyYz1cIiR7bWV0YS5pY29uUGF0aH1cIiBhbHQ9XCIke21ldGEubmFtZX1cIiAvPlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRhbGx5LWluZm9cIj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRhbGx5LW5hbWVcIiBzdHlsZT1cImNvbG9yOiR7bWV0YS5jb2xvcn1cIj4ke21ldGEubmFtZX08L2Rpdj5cbiAgICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRhbGx5LW1hcmtzXCI+JHt0YWxseVN0cn08L2Rpdj5cbiAgICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgICAgPGRpdiBjbGFzcz1cInRhbGx5LWNvdW50XCIgc3R5bGU9XCJiYWNrZ3JvdW5kOiR7bWV0YS5jb2xvcn1cIj4ke3MudGFyZ2V0fTwvZGl2PlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICBgO1xuICAgICAgfSlcbiAgICAgIC5qb2luKCcnKTtcbiAgICB0aGlzLnRhbGx5TGlzdC5pbm5lckhUTUwgPSBodG1sO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRhbGx5TWFya3MoY291bnQ6IG51bWJlcik6IHN0cmluZyB7XG4gICAgaWYgKGNvdW50ID4gMjUpIHtcbiAgICAgIGNvbnN0IGdyb3VwcyA9IE1hdGguZmxvb3IoY291bnQgLyA1KTtcbiAgICAgIGNvbnN0IHJlbSA9IGNvdW50ICUgNTtcbiAgICAgIHJldHVybiBgJHtncm91cHN9XHUwMEQ3NSR7cmVtID4gMCA/IGAgKyAke3JlbX1gIDogJyd9IGxvZ2dlZGA7XG4gICAgfVxuICAgIGNvbnN0IGdyb3VwcyA9IE1hdGguZmxvb3IoY291bnQgLyA1KTtcbiAgICBjb25zdCByZW0gPSBjb3VudCAlIDU7XG4gICAgbGV0IG91dCA9ICcnO1xuICAgIGZvciAobGV0IGcgPSAwOyBnIDwgZ3JvdXBzOyBnKyspIHtcbiAgICAgIG91dCArPSAnPHNwYW4gY2xhc3M9XCJ0YWxseS1ncm91cFwiPlx1NTM0Qzwvc3Bhbj4gJztcbiAgICB9XG4gICAgaWYgKHJlbSA+IDApIHtcbiAgICAgIG91dCArPSBgPHNwYW4gY2xhc3M9XCJ0YWxseS1yZW1cIj4keyd8Jy5yZXBlYXQocmVtKX08L3NwYW4+YDtcbiAgICB9XG4gICAgcmV0dXJuIG91dC50cmltKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNjYWxlQnV0dG9ucyhzY2FsZTogU2NhbGVWYWx1ZSk6IHZvaWQge1xuICAgIHRoaXMuc2NhbGVCdG5zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgY29uc3QgdmFsID0gTnVtYmVyKGJ0bi5kYXRhc2V0LnNjYWxlKTtcbiAgICAgIGJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCB2YWwgPT09IHNjYWxlKTtcbiAgICB9KTtcbiAgICBjb25zdCBoYWxmVmFsID0gZm9ybWF0TnVtYmVyKHNjYWxlIC8gMik7XG4gICAgdGhpcy5zY2FsZUxlZ2VuZC5pbm5lckhUTUwgPSBgMSBGdWxsIENyYXRlID0gPHN0cm9uZz4ke3NjYWxlfTwvc3Ryb25nPiAmbmJzcDt8Jm5ic3A7IFx1MDBCRCBDcmF0ZSA9IDxzdHJvbmc+JHtoYWxmVmFsfTwvc3Ryb25nPmA7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckRvY2tTdGF0ZShtb2RlOiBDcmF0ZU1vZGUsIHNjYWxlOiBTY2FsZVZhbHVlKTogdm9pZCB7XG4gICAgdGhpcy5kb2NrRnVsbEJ0bi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBtb2RlID09PSAnZnVsbCcpO1xuICAgIHRoaXMuZG9ja0hhbGZCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgbW9kZSA9PT0gJ2hhbGYnKTtcbiAgICB0aGlzLmRvY2tSZW1vdmVCdG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgbW9kZSA9PT0gJ3JlbW92ZScpO1xuICAgIHRoaXMuZG9ja0Z1bGxCYWRnZS50ZXh0Q29udGVudCA9IGArJHtzY2FsZX1gO1xuICAgIHRoaXMuZG9ja0hhbGZCYWRnZS50ZXh0Q29udGVudCA9IGArJHtmb3JtYXROdW1iZXIoc2NhbGUgLyAyKX1gO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJPcmRlckNhcmQob3JkZXI6IEJ1eWVyT3JkZXIsIHNuYXBzaG90OiBHYW1lU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIHRoaXMuYnV5ZXJBdmF0YXIuc3JjID0gYGFzc2V0cy9zcHJpdGVzL2J1eWVyXyR7b3JkZXIuYnV5ZXJJbmRleH0ucG5nYDtcbiAgICB0aGlzLmJ1eWVyTmFtZUVsLnRleHRDb250ZW50ID0gb3JkZXIuYnV5ZXJOYW1lO1xuICAgIHRoaXMub3JkZXJDb3VudGVyRWwudGV4dENvbnRlbnQgPSBgT3JkZXIgJHtzbmFwc2hvdC5vcmRlcnNDb21wbGV0ZWQgKyAxfSAvICR7c25hcHNob3Qub3JkZXJzVG90YWx9YDtcbiAgICB0aGlzLm9yZGVyUHJvbXB0RWwuaW5uZXJIVE1MID0gb3JkZXIucHJvbXB0SHRtbDtcblxuICAgIGNvbnN0IHBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgKG9yZGVyLnBhdGllbmNlIC8gb3JkZXIubWF4UGF0aWVuY2UpICogMTAwKSk7XG4gICAgdGhpcy5wYXRpZW5jZUZpbGwuc3R5bGUud2lkdGggPSBgJHtwY3R9JWA7XG5cbiAgICAvLyBSZWJ1aWxkIGNob2ljZSBidXR0b25zIG9ubHkgd2hlbiBvcmRlciBJRCBjaGFuZ2VzXG4gICAgaWYgKHRoaXMuY2hvaWNlc0dyaWQuZGF0YXNldC5vcmRlcklkICE9PSBvcmRlci5pZCkge1xuICAgICAgdGhpcy5jaG9pY2VzR3JpZC5kYXRhc2V0Lm9yZGVySWQgPSBvcmRlci5pZDtcbiAgICAgIHRoaXMuY2hvaWNlc0dyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgICBvcmRlci5jaG9pY2VzLmZvckVhY2goKGNob2ljZSkgPT4ge1xuICAgICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9ICdjaG9pY2UtYnRuJztcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gY2hvaWNlLmxhYmVsO1xuICAgICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5zY2VuZS5zdWJtaXRPcmRlckFuc3dlcihjaG9pY2UudmFsdWUpO1xuICAgICAgICB9KTtcbiAgICAgICAgdGhpcy5jaG9pY2VzR3JpZC5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93VG9hc3QodGV4dDogc3RyaW5nLCBraW5kOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0RWwudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMudG9hc3RFbC5kYXRhc2V0LmtpbmQgPSBraW5kO1xuICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICBpZiAodGhpcy50b2FzdFRpbWVyICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lcik7XG4gICAgfVxuICAgIHRoaXMudG9hc3RUaW1lciA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIHRoaXMudG9hc3RFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMudG9hc3RUaW1lciA9IG51bGw7XG4gICAgfSwgMzQwMCk7XG4gIH1cblxuICBwdWJsaWMgc3luY011dGVJY29uKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gICAgdGhpcy5tdXRlQnRuLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnO1xuICAgIHRoaXMubXV0ZUJ0bi5zZXRBdHRyaWJ1dGUoJ2FyaWEtbGFiZWwnLCBtdXRlZCA/ICdVbm11dGUgYXVkaW8nIDogJ011dGUgYXVkaW8nKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQVVBLE9BQUMsV0FBVztBQUVWO0FBU0EsWUFBSUEsZ0JBQWUsV0FBVztBQUM1QixlQUFLLEtBQUs7QUFBQSxRQUNaO0FBQ0Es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QSxNQUNGLENBQUM7QUFBQSxJQUNILENBQUM7QUFFRCxVQUFNLFNBQXVDO0FBQUEsTUFDM0MsTUFBTSxlQUFBQyxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUixpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLE9BQU8sT0FBTztBQUFBLFFBQ2QsUUFBUSxPQUFPO0FBQUEsUUFDZixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLE9BQU8sQ0FBQyxXQUFXO0FBQUEsSUFDckI7QUFFQSxVQUFNLE9BQU8sSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUduQyxTQUFLLE9BQU8sS0FBSyxTQUFTLE1BQU07QUFDOUIsWUFBTSxTQUFTLEtBQUs7QUFDcEIsVUFBSSxRQUFRO0FBQ1YsZUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxZQUFFLGVBQWU7QUFDakIsc0JBQVksV0FBVztBQUFBLFFBQ3pCLENBQUM7QUFDRCxlQUFPLGlCQUFpQix3QkFBd0IsTUFBTTtBQUNwRCxzQkFBWSxXQUFXO0FBQUEsUUFDekIsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGLENBQUM7QUFHRCxXQUFPLE9BQU87QUFBQSxNQUNaLElBQUksUUFBUTtBQUNWLGVBQU8sWUFBWSxpQkFBaUI7QUFBQSxNQUN0QztBQUFBLE1BQ0EsSUFBSSxTQUFpQjtBQUNuQixjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxNQUFNLFVBQVUsRUFBRSxDQUFDO0FBQ2xELGNBQU0sS0FBSyxVQUFVO0FBQ3JCLGlCQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixzQkFBWSxlQUFlLEVBQUU7QUFBQSxRQUMvQjtBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixvQkFBWSxXQUFXO0FBQUEsTUFDekI7QUFBQSxNQUNBLFNBQVM7QUFDUCxvQkFBWSxXQUFXO0FBQUEsTUFDekI7QUFBQSxNQUNBLFlBQVk7QUFDVixvQkFBWSxhQUFhO0FBQUEsTUFDM0I7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiSG93bGVyR2xvYmFsIiwgIkhvd2xlciIsICJlIiwgImkiLCAiSG93bCIsICJTb3VuZCIsICJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIiwgImdyb3VwcyIsICJyZW0iLCAiUGhhc2VyIl0KfQo=
