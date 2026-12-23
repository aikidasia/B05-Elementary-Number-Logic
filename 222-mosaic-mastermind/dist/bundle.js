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

  // ../tmp/pf-build-phaser-shim-ydWWci/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ydWWci/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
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

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/audio.ts
  var import_howler = __toESM(require_howler());
  var AudioManager = class {
    bgm = null;
    sfx = {};
    muted = false;
    unlocked = false;
    bgmStarted = false;
    constructor(initialMuted = false) {
      this.muted = initialMuted;
      import_howler.Howler.mute(this.muted);
    }
    init() {
      if (this.bgm) return;
      this.bgm = new import_howler.Howl({
        src: ["assets/audio/bgm_mediterranean.mp3"],
        loop: true,
        volume: 0.32,
        preload: true
      });
      this.sfx.chalk = new import_howler.Howl({ src: ["assets/audio/sfx_chalk.wav"], volume: 0.55 });
      this.sfx.tileClack = new import_howler.Howl({ src: ["assets/audio/sfx_tile_clack.wav"], volume: 0.45 });
      this.sfx.coin = new import_howler.Howl({ src: ["assets/audio/sfx_coin.wav"], volume: 0.55 });
      this.sfx.pass = new import_howler.Howl({ src: ["assets/audio/sfx_pass.wav"], volume: 0.6 });
      this.sfx.fail = new import_howler.Howl({ src: ["assets/audio/sfx_fail.wav"], volume: 0.55 });
      this.sfx.click = new import_howler.Howl({ src: ["assets/audio/sfx_click.wav"], volume: 0.4 });
      this.sfx.erase = new import_howler.Howl({ src: ["assets/audio/sfx_erase.wav"], volume: 0.45 });
    }
    unlockAndStartBgm() {
      this.init();
      if (!this.unlocked) {
        this.unlocked = true;
        if (import_howler.Howler.ctx && import_howler.Howler.ctx.state === "suspended") {
          import_howler.Howler.ctx.resume().catch(() => {
          });
        }
      }
      if (this.bgm && !this.bgmStarted) {
        this.bgmStarted = true;
        if (!this.bgm.playing()) {
          this.bgm.play();
        }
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
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
  };

  // src/data.ts
  var REGION_PALETTE = [
    { hex: 14248771, css: "#c85a32" },
    // Terracotta
    { hex: 3044036, css: "#1e4e8c" },
    // Cobalt
    { hex: 4950875, css: "#3e754c" },
    // Olive
    { hex: 14261030, css: "#b87d14" },
    // Saffron Gold
    { hex: 9132702, css: "#724685" },
    // Fig Plum
    { hex: 2788492, css: "#1e6e6e" }
    // Aegean Teal
  ];
  var ROOM_LEVELS = [
    {
      id: "room_1_courtyard",
      index: 0,
      name: "Sunlit Courtyard",
      shapeLabel: "Simple L-Shape",
      clientQuote: "Split this cozy L-shaped nook into two rectangles and count the tiles!",
      rewardCoins: 30,
      layout: [
        "####",
        "####",
        "####",
        "##..",
        "##.."
      ],
      hintSeeds: [{ orientation: "h", x: 0, y: 3 }]
    },
    {
      id: "room_2_entryway",
      index: 1,
      name: "Terracotta Entryway",
      shapeLabel: "Classic L-Shape",
      clientQuote: "Slice along either inner corner line \u2014 both ways give the exact same total area!",
      rewardCoins: 35,
      layout: [
        "#####",
        "#####",
        "#####",
        "...##",
        "...##",
        "...##",
        "...##"
      ],
      hintSeeds: [{ orientation: "h", x: 3, y: 3 }]
    },
    {
      id: "room_3_alcove",
      index: 2,
      name: "Fountain Alcove",
      shapeLabel: "Wide L-Shape",
      clientQuote: "Watch the snap rulers along the stone walls to check each rectangle side.",
      rewardCoins: 40,
      layout: [
        "###...",
        "###...",
        "###...",
        "######",
        "######"
      ],
      hintSeeds: [{ orientation: "h", x: 0, y: 3 }]
    },
    {
      id: "room_4_olive_gallery",
      index: 3,
      name: "Olive Gallery",
      shapeLabel: "Symmetric T-Shape",
      clientQuote: "A graceful T-shaped gallery! One clean chalk line splits it into two rectangles.",
      rewardCoins: 45,
      layout: [
        "######",
        "######",
        "..##..",
        "..##..",
        "..##.."
      ],
      hintSeeds: [{ orientation: "h", x: 2, y: 2 }]
    },
    {
      id: "room_5_conservatory",
      index: 4,
      name: "Cobalt Conservatory",
      shapeLabel: "Grand T-Shape",
      clientQuote: "Carefully multiply Length \xD7 Width for the wide hall and the sunroom stem.",
      rewardCoins: 50,
      layout: [
        "#######",
        "#######",
        "..###..",
        "..###..",
        "..###..",
        "..###.."
      ],
      hintSeeds: [{ orientation: "h", x: 2, y: 2 }]
    },
    {
      id: "room_6_bathhouse",
      index: 5,
      name: "Palace Bathhouse",
      shapeLabel: "U-Shape (3 Rectangles)",
      clientQuote: "This U-shaped courtyard needs two chalk cuts to divide into three neat rectangles.",
      rewardCoins: 60,
      layout: [
        "##...##",
        "##...##",
        "##...##",
        "#######",
        "#######"
      ],
      hintSeeds: [
        { orientation: "h", x: 0, y: 3 },
        { orientation: "h", x: 5, y: 3 }
      ]
    },
    {
      id: "room_7_atrium",
      index: 6,
      name: "Mosaic Atrium",
      shapeLabel: "Stepped Terrace",
      clientQuote: "Two horizontal cuts turn this stepped terrace into three easy rectangles.",
      rewardCoins: 65,
      layout: [
        "###....",
        "###....",
        "#####..",
        "#####..",
        "..#####",
        "..#####"
      ],
      hintSeeds: [
        { orientation: "h", x: 0, y: 2 },
        { orientation: "h", x: 2, y: 4 }
      ]
    },
    {
      id: "room_8_grand_hall",
      index: 7,
      name: "Grand Palace Hall",
      shapeLabel: "Royal Cross Hall",
      clientQuote: "Our royal masterpiece! Slice the top and bottom wings off the central nave.",
      rewardCoins: 80,
      layout: [
        "..###..",
        "..###..",
        "#######",
        "#######",
        "#######",
        "..###..",
        "..###.."
      ],
      hintSeeds: [
        { orientation: "h", x: 2, y: 2 },
        { orientation: "h", x: 2, y: 5 }
      ]
    }
  ];
  var TILE_SHOP_ITEMS = [
    {
      id: "terracotta",
      name: "Classic Terracotta",
      price: 0,
      textureKey: "tile_terracotta",
      imagePath: "assets/sprites/tile_terracotta.png"
    },
    {
      id: "cobalt_star",
      name: "Cobalt Star Mosaic",
      price: 35,
      textureKey: "tile_cobalt_star",
      imagePath: "assets/sprites/tile_cobalt_star.png"
    },
    {
      id: "terracotta_diamond",
      name: "Terracotta Diamond",
      price: 55,
      textureKey: "tile_terracotta_diamond",
      imagePath: "assets/sprites/tile_terracotta_diamond.png"
    },
    {
      id: "azure_wave",
      name: "Azure Wave Glaze",
      price: 80,
      textureKey: "tile_azure_wave",
      imagePath: "assets/sprites/tile_azure_wave.png"
    },
    {
      id: "gold_sunburst",
      name: "Royal Gold Sunburst",
      price: 115,
      textureKey: "tile_gold_sunburst",
      imagePath: "assets/sprites/tile_gold_sunburst.png"
    }
  ];
  var TRIM_SHOP_ITEMS = [
    {
      id: "sandstone",
      name: "Sandstone Plaster",
      price: 0,
      outerColor: 9137742,
      innerColor: 15127216,
      accentColor: 13217410,
      cssOuter: "#8b6e4e",
      cssInner: "#e6d2b0",
      cssAccent: "#c9ae82"
    },
    {
      id: "terracotta_cornice",
      name: "Terracotta Cornice",
      price: 30,
      outerColor: 9189144,
      innerColor: 14248771,
      accentColor: 16041884,
      cssOuter: "#8c3718",
      cssInner: "#d96b43",
      cssAccent: "#f4c79c"
    },
    {
      id: "cobalt_majolica",
      name: "Cobalt Majolica",
      price: 65,
      outerColor: 1258851,
      innerColor: 2515371,
      accentColor: 15398143,
      cssOuter: "#133563",
      cssInner: "#2661ab",
      cssAccent: "#eaf4ff"
    },
    {
      id: "gilded_marble",
      name: "Gilded Palace Marble",
      price: 100,
      outerColor: 10052885,
      innerColor: 16183007,
      accentColor: 15119420,
      cssOuter: "#996515",
      cssInner: "#f6eedf",
      cssAccent: "#e6b43c"
    }
  ];

  // src/platform.ts
  var SAVE_KEY = "mosaic_mastermind_save_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    coins: 0,
    currentLevelIndex: 0,
    completedLevels: [],
    unlockedTiles: ["terracotta"],
    unlockedTrims: ["sandstone"],
    equippedTile: "terracotta",
    equippedTrim: "sandstone",
    muted: false
  };
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const obj = raw;
    const validTileIds = new Set(TILE_SHOP_ITEMS.map((t) => t.id));
    const validTrimIds = new Set(TRIM_SHOP_ITEMS.map((t) => t.id));
    const validLevelIds = new Set(ROOM_LEVELS.map((l) => l.id));
    const unlockedTiles = Array.isArray(obj.unlockedTiles) ? obj.unlockedTiles.filter((id) => validTileIds.has(id)) : [];
    if (!unlockedTiles.includes("terracotta")) unlockedTiles.unshift("terracotta");
    const unlockedTrims = Array.isArray(obj.unlockedTrims) ? obj.unlockedTrims.filter((id) => validTrimIds.has(id)) : [];
    if (!unlockedTrims.includes("sandstone")) unlockedTrims.unshift("sandstone");
    const equippedTile = obj.equippedTile && unlockedTiles.includes(obj.equippedTile) ? obj.equippedTile : "terracotta";
    const equippedTrim = obj.equippedTrim && unlockedTrims.includes(obj.equippedTrim) ? obj.equippedTrim : "sandstone";
    const levelIdx = typeof obj.currentLevelIndex === "number" && Number.isFinite(obj.currentLevelIndex) ? Math.max(0, Math.min(ROOM_LEVELS.length - 1, Math.floor(obj.currentLevelIndex))) : 0;
    return {
      schemaVersion: 1,
      coins: typeof obj.coins === "number" && Number.isFinite(obj.coins) && obj.coins >= 0 ? Math.floor(obj.coins) : 0,
      currentLevelIndex: levelIdx,
      completedLevels: Array.isArray(obj.completedLevels) ? obj.completedLevels.filter((id) => validLevelIds.has(id)) : [],
      unlockedTiles,
      unlockedTrims,
      equippedTile,
      equippedTrim,
      muted: Boolean(obj.muted)
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const raw = await Promise.race([
          storage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 800))
        ]);
        return sanitizeSave(raw);
      } catch {
        return structuredClone(DEFAULT_SAVE);
      }
    }
    try {
      const rawStr = window.localStorage.getItem(SAVE_KEY);
      if (rawStr) return sanitizeSave(JSON.parse(rawStr));
    } catch {
      if (memoryFallback.has(SAVE_KEY)) {
        return sanitizeSave(memoryFallback.get(SAVE_KEY));
      }
    }
    return structuredClone(DEFAULT_SAVE);
  }
  async function persistSaveData(data) {
    const clean = sanitizeSave(data);
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        await storage.set(SAVE_KEY, clean);
        return;
      } catch {
      }
    }
    memoryFallback.set(SAVE_KEY, clean);
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
    } catch {
    }
  }
  function registerAutoSave(getState) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({
          [SAVE_KEY]: sanitizeSave(getState())
        }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }

  // src/scenes/StudioScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/geometry.ts
  function cellKey(x, y) {
    return `${x},${y}`;
  }
  function edgeKey(edge) {
    return `${edge.orientation}:${edge.x},${edge.y}`;
  }
  function parseLevelCells(level) {
    const cells = [];
    const cellSet = /* @__PURE__ */ new Set();
    const gridH = level.layout.length;
    let gridW = 0;
    for (let y = 0; y < gridH; y++) {
      const row = level.layout[y];
      gridW = Math.max(gridW, row.length);
      for (let x = 0; x < row.length; x++) {
        if (row[x] === "#") {
          cells.push({ x, y });
          cellSet.add(cellKey(x, y));
        }
      }
    }
    return { cells, cellSet, gridW, gridH };
  }
  function isValidInteriorEdge(edge, cellSet) {
    if (edge.orientation === "v") {
      return cellSet.has(cellKey(edge.x - 1, edge.y)) && cellSet.has(cellKey(edge.x, edge.y));
    }
    return cellSet.has(cellKey(edge.x, edge.y - 1)) && cellSet.has(cellKey(edge.x, edge.y));
  }
  function expandCutLine(seed, cellSet, existingCuts) {
    if (!isValidInteriorEdge(seed, cellSet)) return [];
    const existingEdgeSet = /* @__PURE__ */ new Set();
    for (const cut of existingCuts) {
      for (const e of cut.edges) {
        existingEdgeSet.add(edgeKey(e));
      }
    }
    const edges = [seed];
    if (seed.orientation === "v") {
      let y = seed.y;
      while (true) {
        const hLeft = existingEdgeSet.has(`h:${seed.x - 1},${y}`);
        const hRight = existingEdgeSet.has(`h:${seed.x},${y}`);
        if (hLeft && hRight) break;
        const nextEdge = { orientation: "v", x: seed.x, y: y - 1 };
        if (!isValidInteriorEdge(nextEdge, cellSet)) break;
        edges.unshift(nextEdge);
        y -= 1;
      }
      y = seed.y;
      while (true) {
        const hLeft = existingEdgeSet.has(`h:${seed.x - 1},${y + 1}`);
        const hRight = existingEdgeSet.has(`h:${seed.x},${y + 1}`);
        if (hLeft && hRight) break;
        const nextEdge = { orientation: "v", x: seed.x, y: y + 1 };
        if (!isValidInteriorEdge(nextEdge, cellSet)) break;
        edges.push(nextEdge);
        y += 1;
      }
    } else {
      let x = seed.x;
      while (true) {
        const vTop = existingEdgeSet.has(`v:${x},${seed.y - 1}`);
        const vBot = existingEdgeSet.has(`v:${x},${seed.y}`);
        if (vTop && vBot) break;
        const nextEdge = { orientation: "h", x: x - 1, y: seed.y };
        if (!isValidInteriorEdge(nextEdge, cellSet)) break;
        edges.unshift(nextEdge);
        x -= 1;
      }
      x = seed.x;
      while (true) {
        const vTop = existingEdgeSet.has(`v:${x + 1},${seed.y - 1}`);
        const vBot = existingEdgeSet.has(`v:${x + 1},${seed.y}`);
        if (vTop && vBot) break;
        const nextEdge = { orientation: "h", x: x + 1, y: seed.y };
        if (!isValidInteriorEdge(nextEdge, cellSet)) break;
        edges.push(nextEdge);
        x += 1;
      }
    }
    return edges;
  }
  function decomposeRegions(cells, cellSet, cuts) {
    const blockedEdges = /* @__PURE__ */ new Set();
    for (const cut of cuts) {
      for (const e of cut.edges) {
        blockedEdges.add(edgeKey(e));
      }
    }
    const visited = /* @__PURE__ */ new Set();
    const rawComponents = [];
    for (const start of cells) {
      const startKey = cellKey(start.x, start.y);
      if (visited.has(startKey)) continue;
      const queue = [start];
      visited.add(startKey);
      const comp = [];
      while (queue.length > 0) {
        const cur = queue.shift();
        comp.push(cur);
        if (cellSet.has(cellKey(cur.x + 1, cur.y)) && !blockedEdges.has(`v:${cur.x + 1},${cur.y}`) && !visited.has(cellKey(cur.x + 1, cur.y))) {
          visited.add(cellKey(cur.x + 1, cur.y));
          queue.push({ x: cur.x + 1, y: cur.y });
        }
        if (cellSet.has(cellKey(cur.x - 1, cur.y)) && !blockedEdges.has(`v:${cur.x},${cur.y}`) && !visited.has(cellKey(cur.x - 1, cur.y))) {
          visited.add(cellKey(cur.x - 1, cur.y));
          queue.push({ x: cur.x - 1, y: cur.y });
        }
        if (cellSet.has(cellKey(cur.x, cur.y + 1)) && !blockedEdges.has(`h:${cur.x},${cur.y + 1}`) && !visited.has(cellKey(cur.x, cur.y + 1))) {
          visited.add(cellKey(cur.x, cur.y + 1));
          queue.push({ x: cur.x, y: cur.y + 1 });
        }
        if (cellSet.has(cellKey(cur.x, cur.y - 1)) && !blockedEdges.has(`h:${cur.x},${cur.y}`) && !visited.has(cellKey(cur.x, cur.y - 1))) {
          visited.add(cellKey(cur.x, cur.y - 1));
          queue.push({ x: cur.x, y: cur.y - 1 });
        }
      }
      rawComponents.push(comp);
    }
    const analyzed = rawComponents.map((comp) => {
      let minX = Infinity;
      let maxX = -Infinity;
      let minY = Infinity;
      let maxY = -Infinity;
      for (const c of comp) {
        if (c.x < minX) minX = c.x;
        if (c.x > maxX) maxX = c.x;
        if (c.y < minY) minY = c.y;
        if (c.y > maxY) maxY = c.y;
      }
      const w = maxX - minX + 1;
      const h = maxY - minY + 1;
      const isRectangle = comp.length === w * h;
      return { comp, minX, minY, w, h, isRectangle };
    });
    analyzed.sort((a, b) => a.minY !== b.minY ? a.minY - b.minY : a.minX - b.minX);
    const labels = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const regions = analyzed.map((item, idx) => {
      const palette = REGION_PALETTE[idx % REGION_PALETTE.length];
      return {
        id: `region_${item.minX}_${item.minY}_${item.w}x${item.h}`,
        label: labels[idx] ?? String(idx + 1),
        x: item.minX,
        y: item.minY,
        w: item.w,
        h: item.h,
        area: item.comp.length,
        isRectangle: item.isRectangle,
        cells: item.comp,
        colorHex: palette.hex,
        cssColor: palette.css
      };
    });
    const allValidRectangles = regions.length > 0 && regions.every((r) => r.isRectangle);
    return { regions, allValidRectangles };
  }
  function computePerimeterRuns(cells, cellSet, gridW, gridH) {
    const runs = [];
    for (let y = 0; y < gridH; y++) {
      let x = 0;
      while (x < gridW) {
        if (cellSet.has(cellKey(x, y)) && !cellSet.has(cellKey(x, y - 1))) {
          const startX = x;
          while (x < gridW && cellSet.has(cellKey(x, y)) && !cellSet.has(cellKey(x, y - 1))) {
            x++;
          }
          runs.push({ side: "top", x1: startX, y1: y, x2: x, y2: y, length: x - startX });
        } else {
          x++;
        }
      }
      x = 0;
      while (x < gridW) {
        if (cellSet.has(cellKey(x, y)) && !cellSet.has(cellKey(x, y + 1))) {
          const startX = x;
          while (x < gridW && cellSet.has(cellKey(x, y)) && !cellSet.has(cellKey(x, y + 1))) {
            x++;
          }
          runs.push({ side: "bottom", x1: startX, y1: y + 1, x2: x, y2: y + 1, length: x - startX });
        } else {
          x++;
        }
      }
    }
    for (let x = 0; x < gridW; x++) {
      let y = 0;
      while (y < gridH) {
        if (cellSet.has(cellKey(x, y)) && !cellSet.has(cellKey(x - 1, y))) {
          const startY = y;
          while (y < gridH && cellSet.has(cellKey(x, y)) && !cellSet.has(cellKey(x - 1, y))) {
            y++;
          }
          runs.push({ side: "left", x1: x, y1: startY, x2: x, y2: y, length: y - startY });
        } else {
          y++;
        }
      }
      y = 0;
      while (y < gridH) {
        if (cellSet.has(cellKey(x, y)) && !cellSet.has(cellKey(x + 1, y))) {
          const startY = y;
          while (y < gridH && cellSet.has(cellKey(x, y)) && !cellSet.has(cellKey(x + 1, y))) {
            y++;
          }
          runs.push({ side: "right", x1: x + 1, y1: startY, x2: x + 1, y2: y, length: y - startY });
        } else {
          y++;
        }
      }
    }
    void cells;
    return runs;
  }
  function findConcaveCorners(cellSet, gridW, gridH) {
    const corners = [];
    for (let y = 1; y < gridH; y++) {
      for (let x = 1; x < gridW; x++) {
        let count = 0;
        if (cellSet.has(cellKey(x - 1, y - 1))) count++;
        if (cellSet.has(cellKey(x, y - 1))) count++;
        if (cellSet.has(cellKey(x - 1, y))) count++;
        if (cellSet.has(cellKey(x, y))) count++;
        if (count === 3) {
          corners.push({ x, y });
        }
      }
    }
    return corners;
  }

  // src/scenes/StudioScene.ts
  var StudioScene = class extends import_phaser.default.Scene {
    bus;
    bgImage;
    boardContainer;
    shadowGfx;
    wallGfx;
    floorSprites = [];
    gridGfx;
    regionGfx;
    hintGfx;
    cutGfx;
    previewGfx;
    tileContainer;
    overlayGfx;
    labelContainer;
    rulerContainer;
    particleContainer;
    // Level & geometry state
    level = ROOM_LEVELS[0];
    cells = [];
    cellSet = /* @__PURE__ */ new Set();
    gridW = 1;
    gridH = 1;
    perimeterRuns = [];
    concaveCorners = [];
    cuts = [];
    regions = [];
    allValidRectangles = false;
    phase = "slicing";
    hintVisible = false;
    usedHintThisRoom = false;
    // Equipped cosmetics
    equippedTile = "terracotta";
    equippedTrim = "sandstone";
    // Layout metrics
    boardOriginX = 0;
    boardOriginY = 0;
    cellSize = 64;
    // Pointer hover/drag state
    hoveredEdge = null;
    dragStartWorld = null;
    isGameActive = false;
    // Tile laying animation queue
    layingTimers = [];
    sparkleParticles = [];
    pulseTime = 0;
    constructor() {
      super({ key: "StudioScene" });
    }
    setEventBus(bus) {
      this.bus = bus;
    }
    preload() {
      this.load.image("studio_bg", "assets/backgrounds/studio_bg.png");
      this.load.image("floor_concrete", "assets/sprites/floor_concrete.png");
      this.load.image("master_setter", "assets/sprites/master_setter.png");
      for (const tile of TILE_SHOP_ITEMS) {
        this.load.image(tile.textureKey, tile.imagePath);
      }
    }
    create() {
      this.layingTimers = [];
      this.sparkleParticles = [];
      this.floorSprites = [];
      this.hoveredEdge = null;
      this.dragStartWorld = null;
      this.bgImage = this.add.image(0, 0, "studio_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.boardContainer = this.add.container(0, 0).setDepth(5);
      this.shadowGfx = this.add.graphics();
      this.wallGfx = this.add.graphics();
      this.gridGfx = this.add.graphics();
      this.regionGfx = this.add.graphics();
      this.hintGfx = this.add.graphics();
      this.cutGfx = this.add.graphics();
      this.previewGfx = this.add.graphics();
      this.tileContainer = this.add.container(0, 0);
      this.overlayGfx = this.add.graphics();
      this.rulerContainer = this.add.container(0, 0);
      this.labelContainer = this.add.container(0, 0);
      this.particleContainer = this.add.container(0, 0);
      this.boardContainer.add([
        this.shadowGfx,
        this.wallGfx,
        this.gridGfx,
        this.regionGfx,
        this.tileContainer,
        this.hintGfx,
        this.cutGfx,
        this.previewGfx,
        this.overlayGfx,
        this.rulerContainer,
        this.labelContainer,
        this.particleContainer
      ]);
      this.input.on("pointermove", this.onPointerMove, this);
      this.input.on("pointerdown", this.onPointerDown, this);
      this.input.on("pointerup", this.onPointerUp, this);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
        this.clearLayingTimers();
      });
      this.loadLevel(this.level, false);
      this.handleResize();
      this.bus?.emit("scene-ready");
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.pulseTime += dt;
      if (this.hintVisible && (this.phase === "slicing" || this.phase === "calculating")) {
        this.drawHintOverlay();
      }
      for (let i = this.sparkleParticles.length - 1; i >= 0; i--) {
        const p = this.sparkleParticles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.go.destroy();
          this.sparkleParticles.splice(i, 1);
          continue;
        }
        p.go.x += p.vx * dt;
        p.go.y += p.vy * dt;
        p.vy += 80 * dt;
        const t = 1 - p.life / p.maxLife;
        p.go.setAlpha(t);
        p.go.setScale(0.5 + 0.7 * t);
      }
    }
    setGameActive(active) {
      this.isGameActive = active;
    }
    setCosmetics(tile, trim) {
      this.equippedTile = tile;
      this.equippedTrim = trim;
      if (this.wallGfx) {
        this.redrawBoardVisuals();
      }
    }
    loadLevel(level, emitState = true) {
      this.clearLayingTimers();
      this.level = level;
      const parsed = parseLevelCells(level);
      this.cells = parsed.cells;
      this.cellSet = parsed.cellSet;
      this.gridW = parsed.gridW;
      this.gridH = parsed.gridH;
      this.perimeterRuns = computePerimeterRuns(this.cells, this.cellSet, this.gridW, this.gridH);
      this.concaveCorners = findConcaveCorners(this.cellSet, this.gridW, this.gridH);
      this.cuts = [];
      this.hintVisible = false;
      this.usedHintThisRoom = false;
      this.phase = "slicing";
      this.hoveredEdge = null;
      this.tileContainer.removeAll(true);
      this.overlayGfx.clear();
      this.recomputeRegions();
      this.handleResize();
      if (emitState) {
        this.emitState();
      }
    }
    undoCut() {
      if (this.phase === "laying" || this.cuts.length === 0) return;
      if (this.phase === "inspected") {
        this.resetInspectionVisuals();
      }
      this.cuts.pop();
      this.recomputeRegions();
      this.redrawDynamicLayers();
      this.bus?.emit("sfx", "erase");
      this.emitState();
    }
    clearCuts() {
      if (this.phase === "laying") return;
      if (this.phase === "inspected") {
        this.resetInspectionVisuals();
      }
      if (this.cuts.length === 0) return;
      this.cuts = [];
      this.recomputeRegions();
      this.redrawDynamicLayers();
      this.bus?.emit("sfx", "erase");
      this.emitState();
    }
    toggleHint() {
      if (this.phase === "laying") return this.hintVisible;
      this.hintVisible = !this.hintVisible;
      if (this.hintVisible) {
        this.usedHintThisRoom = true;
      }
      this.drawHintOverlay();
      this.bus?.emit("sfx", "click");
      this.emitState();
      return this.hintVisible;
    }
    /** Helper for deterministic playtesting / quick hint application */
    applyHintCuts() {
      if (this.phase === "laying") return;
      this.cuts = [];
      for (const seed of this.level.hintSeeds) {
        const expanded = expandCutLine(seed, this.cellSet, this.cuts);
        if (expanded.length > 0) {
          this.cuts.push({
            id: `cut_hint_${this.cuts.length}`,
            orientation: seed.orientation,
            edges: expanded
          });
        }
      }
      this.recomputeRegions();
      this.redrawDynamicLayers();
      this.emitState();
    }
    resetInspectionVisuals() {
      this.clearLayingTimers();
      this.tileContainer.removeAll(true);
      this.overlayGfx.clear();
      this.phase = this.allValidRectangles ? "calculating" : "slicing";
      this.redrawDynamicLayers();
      this.emitState();
    }
    getStateSnapshot() {
      return {
        level: this.level,
        phase: this.phase,
        actualArea: this.cells.length,
        allValidRectangles: this.allValidRectangles,
        regions: this.regions
      };
    }
    layTilesAndInspect(orderedCount, alreadyCompleted, onComplete) {
      if (this.phase === "laying") return;
      this.clearLayingTimers();
      this.tileContainer.removeAll(true);
      this.overlayGfx.clear();
      this.hoveredEdge = null;
      this.previewGfx.clear();
      this.phase = "laying";
      this.emitState();
      const orderedCells = [];
      for (const reg of this.regions) {
        const sorted = [...reg.cells].sort((a, b) => a.y !== b.y ? a.y - b.y : a.x - b.x);
        orderedCells.push(...sorted);
      }
      const actualArea = orderedCells.length;
      const tilesToLayOnFloor = Math.min(orderedCount, actualArea);
      const surplusCount = Math.max(0, orderedCount - actualArea);
      const tileTexKey = TILE_SHOP_ITEMS.find((t) => t.id === this.equippedTile)?.textureKey ?? "tile_terracotta";
      const stepMs = Math.max(18, Math.min(48, Math.floor(950 / Math.max(1, tilesToLayOnFloor + surplusCount))));
      for (let i = 0; i < tilesToLayOnFloor; i++) {
        const cell = orderedCells[i];
        const timer = this.time.delayedCall(i * stepMs, () => {
          const cx = (cell.x + 0.5) * this.cellSize;
          const cy = (cell.y + 0.5) * this.cellSize;
          const tileImg = this.add.image(cx, cy - 12, tileTexKey);
          const targetScale = (this.cellSize - 2) / 256;
          tileImg.setScale(targetScale * 1.18).setAlpha(0.2);
          this.tileContainer.add(tileImg);
          this.tweens.add({
            targets: tileImg,
            y: cy,
            scale: targetScale,
            alpha: 1,
            duration: 150,
            ease: "Back.easeOut"
          });
          if (i % 2 === 0 || tilesToLayOnFloor <= 12) {
            this.bus?.emit("sfx", "tileClack", 0.92 + i % 5 * 0.04);
          }
        });
        this.layingTimers.push(timer);
      }
      const surplusStartDelay = tilesToLayOnFloor * stepMs + 120;
      const maxVisibleSurplus = Math.min(surplusCount, 12);
      for (let s = 0; s < maxVisibleSurplus; s++) {
        const timer = this.time.delayedCall(surplusStartDelay + s * 45, () => {
          const stackX = this.gridW * this.cellSize + this.cellSize * 0.65 + s % 2 * 10;
          const stackY = this.gridH * this.cellSize * 0.5 + 24 - s * 7;
          const tileImg = this.add.image(stackX, stackY - 24, tileTexKey);
          const targetScale = this.cellSize * 0.72 / 256;
          tileImg.setScale(targetScale).setRotation((s % 3 - 1) * 0.14).setTint(16757922);
          this.tileContainer.add(tileImg);
          this.tweens.add({
            targets: tileImg,
            y: stackY,
            duration: 140,
            ease: "Bounce.easeOut"
          });
          this.bus?.emit("sfx", "tileClack", 0.78);
        });
        this.layingTimers.push(timer);
      }
      const finishDelay = surplusCount > 0 ? surplusStartDelay + maxVisibleSurplus * 45 + 240 : tilesToLayOnFloor * stepMs + 260;
      const endTimer = this.time.delayedCall(finishDelay, () => {
        this.phase = "inspected";
        const diff = orderedCount - actualArea;
        const passed = diff === 0;
        if (passed) {
          this.spawnCelebrationSparkles();
          this.bus?.emit("sfx", "pass");
        } else if (diff < 0) {
          this.overlayGfx.clear();
          this.overlayGfx.lineStyle(3.5, 14038571, 0.95);
          this.overlayGfx.fillStyle(14038571, 0.22);
          for (let i = tilesToLayOnFloor; i < actualArea; i++) {
            const c = orderedCells[i];
            this.overlayGfx.fillRect(
              c.x * this.cellSize + 3,
              c.y * this.cellSize + 3,
              this.cellSize - 6,
              this.cellSize - 6
            );
            this.overlayGfx.strokeRect(
              c.x * this.cellSize + 3,
              c.y * this.cellSize + 3,
              this.cellSize - 6,
              this.cellSize - 6
            );
          }
          this.bus?.emit("sfx", "fail");
        } else {
          this.overlayGfx.clear();
          this.overlayGfx.lineStyle(3, 14038571, 0.95);
          this.overlayGfx.strokeRoundedRect(
            this.gridW * this.cellSize + 6,
            this.gridH * this.cellSize * 0.5 - 68,
            this.cellSize * 1.25,
            120,
            10
          );
          this.bus?.emit("sfx", "fail");
        }
        const baseCoins = this.level.rewardCoins;
        const bonus = !this.usedHintThisRoom ? 10 : 0;
        const coinsEarned = passed ? alreadyCompleted ? Math.max(10, Math.floor(baseCoins * 0.35)) : baseCoins + bonus : 0;
        this.emitState();
        onComplete({
          passed,
          ordered: orderedCount,
          actual: actualArea,
          diff,
          coinsEarned,
          usedHint: this.usedHintThisRoom,
          firstClear: passed && !alreadyCompleted
        });
      });
      this.layingTimers.push(endTimer);
    }
    clearLayingTimers() {
      for (const t of this.layingTimers) {
        t.remove(false);
      }
      this.layingTimers = [];
    }
    handleResize() {
      if (!this.scale) return;
      const width = this.scale.width;
      const height = this.scale.height;
      if (this.bgImage) {
        this.bgImage.setPosition(width / 2, height / 2);
        const scaleX = width / this.bgImage.width;
        const scaleY = height / this.bgImage.height;
        this.bgImage.setScale(Math.max(scaleX, scaleY));
      }
      const rightReserve = width < 700 ? 245 : height < 460 ? 268 : 316;
      const topReserve = height < 460 ? 78 : 106;
      const bottomReserve = height < 460 ? 58 : 76;
      const leftReserve = 28;
      const rulerMargin = 42;
      const availW = Math.max(180, width - rightReserve - leftReserve - rulerMargin * 2);
      const availH = Math.max(160, height - topReserve - bottomReserve - rulerMargin * 2);
      this.cellSize = Math.floor(Math.min(availW / this.gridW, availH / this.gridH, 76));
      this.cellSize = Math.max(28, this.cellSize);
      const boardPixelW = this.gridW * this.cellSize;
      const boardPixelH = this.gridH * this.cellSize;
      const playCenterX = leftReserve + (width - rightReserve - leftReserve) / 2;
      const playCenterY = topReserve + (height - topReserve - bottomReserve) / 2;
      this.boardOriginX = Math.round(playCenterX - boardPixelW / 2);
      this.boardOriginY = Math.round(playCenterY - boardPixelH / 2);
      this.boardContainer.setPosition(this.boardOriginX, this.boardOriginY);
      this.redrawBoardVisuals();
    }
    redrawBoardVisuals() {
      for (const spr of this.floorSprites) {
        spr.destroy();
      }
      this.floorSprites = [];
      const cs = this.cellSize;
      const trim = TRIM_SHOP_ITEMS.find((t) => t.id === this.equippedTrim) ?? TRIM_SHOP_ITEMS[0];
      this.shadowGfx.clear();
      this.shadowGfx.fillStyle(2826520, 0.24);
      for (const c of this.cells) {
        this.shadowGfx.fillRoundedRect(c.x * cs - 4, c.y * cs + 6, cs + 14, cs + 10, 6);
      }
      this.wallGfx.clear();
      const wallPad = Math.max(8, Math.round(cs * 0.16));
      this.wallGfx.fillStyle(trim.outerColor, 1);
      for (const c of this.cells) {
        this.wallGfx.fillRoundedRect(
          c.x * cs - wallPad,
          c.y * cs - wallPad,
          cs + wallPad * 2,
          cs + wallPad * 2,
          5
        );
      }
      const innerPad = Math.max(4, Math.round(wallPad * 0.58));
      this.wallGfx.fillStyle(trim.innerColor, 1);
      for (const c of this.cells) {
        this.wallGfx.fillRect(
          c.x * cs - innerPad,
          c.y * cs - innerPad,
          cs + innerPad * 2,
          cs + innerPad * 2
        );
      }
      this.wallGfx.lineStyle(2, trim.accentColor, 0.9);
      for (const run of this.perimeterRuns) {
        const offset = innerPad * 0.55;
        if (run.side === "top") {
          this.wallGfx.lineBetween(
            run.x1 * cs - offset,
            run.y1 * cs - offset,
            run.x2 * cs + offset,
            run.y2 * cs - offset
          );
        } else if (run.side === "bottom") {
          this.wallGfx.lineBetween(
            run.x1 * cs - offset,
            run.y1 * cs + offset,
            run.x2 * cs + offset,
            run.y2 * cs + offset
          );
        } else if (run.side === "left") {
          this.wallGfx.lineBetween(
            run.x1 * cs - offset,
            run.y1 * cs - offset,
            run.x2 * cs - offset,
            run.y2 * cs + offset
          );
        } else {
          this.wallGfx.lineBetween(
            run.x1 * cs + offset,
            run.y1 * cs - offset,
            run.x2 * cs + offset,
            run.y2 * cs + offset
          );
        }
      }
      const floorScale = cs / 256;
      for (const c of this.cells) {
        const img = this.add.image((c.x + 0.5) * cs, (c.y + 0.5) * cs, "floor_concrete");
        img.setScale(floorScale);
        this.boardContainer.addAt(img, 2);
        this.floorSprites.push(img);
      }
      this.gridGfx.clear();
      this.gridGfx.lineStyle(1.5, 3889272, 0.35);
      for (const c of this.cells) {
        this.gridGfx.strokeRect(c.x * cs, c.y * cs, cs, cs);
      }
      this.gridGfx.lineStyle(2.5, 2826520, 0.78);
      for (const run of this.perimeterRuns) {
        this.gridGfx.lineBetween(run.x1 * cs, run.y1 * cs, run.x2 * cs, run.y2 * cs);
      }
      this.drawSnapRulers();
      this.redrawDynamicLayers();
    }
    drawSnapRulers() {
      this.rulerContainer.removeAll(true);
      const cs = this.cellSize;
      const wallPad = Math.max(8, Math.round(cs * 0.16));
      const offset = wallPad + 16;
      const gfx = this.add.graphics();
      gfx.lineStyle(2, 9136196, 0.85);
      this.rulerContainer.add(gfx);
      for (const run of this.perimeterRuns) {
        let lx = 0;
        let ly = 0;
        if (run.side === "top") {
          const y = run.y1 * cs - offset;
          gfx.lineBetween(run.x1 * cs + 4, y, run.x2 * cs - 4, y);
          gfx.lineBetween(run.x1 * cs + 4, y - 4, run.x1 * cs + 4, y + 4);
          gfx.lineBetween(run.x2 * cs - 4, y - 4, run.x2 * cs - 4, y + 4);
          lx = (run.x1 + run.x2) / 2 * cs;
          ly = y;
        } else if (run.side === "bottom") {
          const y = run.y1 * cs + offset;
          gfx.lineBetween(run.x1 * cs + 4, y, run.x2 * cs - 4, y);
          gfx.lineBetween(run.x1 * cs + 4, y - 4, run.x1 * cs + 4, y + 4);
          gfx.lineBetween(run.x2 * cs - 4, y - 4, run.x2 * cs - 4, y + 4);
          lx = (run.x1 + run.x2) / 2 * cs;
          ly = y;
        } else if (run.side === "left") {
          const x = run.x1 * cs - offset;
          gfx.lineBetween(x, run.y1 * cs + 4, x, run.y2 * cs - 4);
          gfx.lineBetween(x - 4, run.y1 * cs + 4, x + 4, run.y1 * cs + 4);
          gfx.lineBetween(x - 4, run.y2 * cs - 4, x + 4, run.y2 * cs - 4);
          lx = x;
          ly = (run.y1 + run.y2) / 2 * cs;
        } else {
          const x = run.x1 * cs + offset;
          gfx.lineBetween(x, run.y1 * cs + 4, x, run.y2 * cs - 4);
          gfx.lineBetween(x - 4, run.y1 * cs + 4, x + 4, run.y1 * cs + 4);
          gfx.lineBetween(x - 4, run.y2 * cs - 4, x + 4, run.y2 * cs - 4);
          lx = x;
          ly = (run.y1 + run.y2) / 2 * cs;
        }
        const pill = this.add.circle(lx, ly, 12, 16511972, 1);
        pill.setStrokeStyle(2, 9136196, 1);
        const txt = this.add.text(lx, ly, String(run.length), {
          fontFamily: "VarelaUI, sans-serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#2b2118"
        }).setOrigin(0.5, 0.5);
        this.rulerContainer.add([pill, txt]);
      }
    }
    redrawDynamicLayers() {
      const cs = this.cellSize;
      this.regionGfx.clear();
      this.cutGfx.clear();
      this.labelContainer.removeAll(true);
      if (this.allValidRectangles && this.phase !== "inspected") {
        for (const reg of this.regions) {
          this.regionGfx.fillStyle(reg.colorHex, 0.22);
          this.regionGfx.fillRect(reg.x * cs + 1, reg.y * cs + 1, reg.w * cs - 2, reg.h * cs - 2);
          this.regionGfx.lineStyle(2.5, reg.colorHex, 0.72);
          this.regionGfx.strokeRect(reg.x * cs + 2, reg.y * cs + 2, reg.w * cs - 4, reg.h * cs - 4);
          const cx = (reg.x + reg.w / 2) * cs;
          const cy = (reg.y + reg.h / 2) * cs;
          const badgeText = `${reg.label}: ${reg.w} \xD7 ${reg.h}`;
          const labelTxt = this.add.text(cx, cy, badgeText, {
            fontFamily: "VarelaUI, sans-serif",
            fontSize: cs < 42 ? "12px" : "15px",
            fontStyle: "bold",
            color: "#fffaf0"
          }).setOrigin(0.5, 0.5);
          const padX = 9;
          const padY = 5;
          const bg = this.add.graphics();
          bg.fillStyle(reg.colorHex, 0.94);
          bg.lineStyle(2, 16775920, 0.92);
          bg.fillRoundedRect(
            cx - labelTxt.width / 2 - padX,
            cy - labelTxt.height / 2 - padY,
            labelTxt.width + padX * 2,
            labelTxt.height + padY * 2,
            8
          );
          bg.strokeRoundedRect(
            cx - labelTxt.width / 2 - padX,
            cy - labelTxt.height / 2 - padY,
            labelTxt.width + padX * 2,
            labelTxt.height + padY * 2,
            8
          );
          this.labelContainer.add([bg, labelTxt]);
        }
      }
      if (!this.allValidRectangles && this.phase === "slicing") {
        this.regionGfx.fillStyle(14261030, 0.9);
        this.regionGfx.lineStyle(2, 2826520, 0.8);
        for (const corner of this.concaveCorners) {
          this.regionGfx.fillCircle(corner.x * cs, corner.y * cs, 5.5);
          this.regionGfx.strokeCircle(corner.x * cs, corner.y * cs, 5.5);
        }
      }
      for (const cut of this.cuts) {
        this.drawChalkSegmentList(this.cutGfx, cut.edges, 16775920, 1986188, 5.5, 1);
      }
      this.drawHintOverlay();
    }
    drawHintOverlay() {
      this.hintGfx.clear();
      if (!this.hintVisible || this.phase === "laying" || this.phase === "inspected") return;
      const cs = this.cellSize;
      const alpha = 0.55 + 0.35 * Math.sin(this.pulseTime * 4.5);
      this.hintGfx.lineStyle(4, 1940464, alpha);
      for (const seed of this.level.hintSeeds) {
        const edges = expandCutLine(seed, this.cellSet, []);
        for (const e of edges) {
          if (e.orientation === "v") {
            const x = e.x * cs;
            const y1 = e.y * cs + 4;
            const y2 = (e.y + 1) * cs - 4;
            this.drawDashedLine(this.hintGfx, x, y1, x, y2, 7, 5);
          } else {
            const y = e.y * cs;
            const x1 = e.x * cs + 4;
            const x2 = (e.x + 1) * cs - 4;
            this.drawDashedLine(this.hintGfx, x1, y, x2, y, 7, 5);
          }
        }
      }
    }
    drawChalkSegmentList(gfx, edges, coreColor, outlineColor, thickness, alpha) {
      const cs = this.cellSize;
      gfx.lineStyle(thickness + 3, outlineColor, alpha * 0.72);
      for (const e of edges) {
        if (e.orientation === "v") {
          gfx.lineBetween(e.x * cs, e.y * cs, e.x * cs, (e.y + 1) * cs);
        } else {
          gfx.lineBetween(e.x * cs, e.y * cs, (e.x + 1) * cs, e.y * cs);
        }
      }
      gfx.lineStyle(thickness, coreColor, alpha);
      for (const e of edges) {
        if (e.orientation === "v") {
          gfx.lineBetween(e.x * cs, e.y * cs, e.x * cs, (e.y + 1) * cs);
        } else {
          gfx.lineBetween(e.x * cs, e.y * cs, (e.x + 1) * cs, e.y * cs);
        }
      }
    }
    drawDashedLine(gfx, x1, y1, x2, y2, dashLen, gapLen) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      const dist = Math.hypot(dx, dy);
      if (dist <= 0) return;
      const ux = dx / dist;
      const uy = dy / dist;
      let d = 0;
      while (d < dist) {
        const segEnd = Math.min(d + dashLen, dist);
        gfx.lineBetween(x1 + ux * d, y1 + uy * d, x1 + ux * segEnd, y1 + uy * segEnd);
        d += dashLen + gapLen;
      }
    }
    pickNearestInteriorEdge(worldX, worldY) {
      const lx = worldX - this.boardOriginX;
      const ly = worldY - this.boardOriginY;
      const cs = this.cellSize;
      const gx = lx / cs;
      const gy = ly / cs;
      if (gx < -0.2 || gy < -0.2 || gx > this.gridW + 0.2 || gy > this.gridH + 0.2) {
        return null;
      }
      const nearestCol = Math.round(gx);
      const nearestRow = Math.round(gy);
      const cellX = Math.floor(gx);
      const cellY = Math.floor(gy);
      const distV = Math.abs(gx - nearestCol);
      const distH = Math.abs(gy - nearestRow);
      const maxDist = 0.36;
      const candV = { orientation: "v", x: nearestCol, y: cellY };
      const candH = { orientation: "h", x: cellX, y: nearestRow };
      const vValid = distV <= maxDist && isValidInteriorEdge(candV, this.cellSet);
      const hValid = distH <= maxDist && isValidInteriorEdge(candH, this.cellSet);
      if (vValid && hValid) {
        return distV <= distH ? candV : candH;
      }
      if (vValid) return candV;
      if (hValid) return candH;
      return null;
    }
    onPointerMove(pointer) {
      if (!this.isGameActive || this.phase === "laying" || this.phase === "inspected") {
        this.previewGfx.clear();
        return;
      }
      const edge = this.pickNearestInteriorEdge(pointer.x, pointer.y);
      this.hoveredEdge = edge;
      this.previewGfx.clear();
      if (!edge) return;
      const existingCut = this.findCutContainingEdge(edge);
      if (existingCut) {
        this.drawChalkSegmentList(this.previewGfx, existingCut.edges, 16765634, 13130290, 6, 0.9);
        return;
      }
      const previewEdges = expandCutLine(edge, this.cellSet, this.cuts);
      if (previewEdges.length > 0) {
        this.drawChalkSegmentList(this.previewGfx, previewEdges, 16775382, 14261030, 4.5, 0.72);
      }
    }
    onPointerDown(pointer) {
      if (!this.isGameActive || this.phase === "laying" || this.phase === "inspected") return;
      this.dragStartWorld = { x: pointer.x, y: pointer.y };
    }
    onPointerUp(pointer) {
      if (!this.isGameActive || this.phase === "laying" || this.phase === "inspected") {
        this.dragStartWorld = null;
        return;
      }
      let sampleX = pointer.x;
      let sampleY = pointer.y;
      if (this.dragStartWorld) {
        const dragDist = Math.hypot(
          pointer.x - this.dragStartWorld.x,
          pointer.y - this.dragStartWorld.y
        );
        if (dragDist > 12) {
          sampleX = (pointer.x + this.dragStartWorld.x) / 2;
          sampleY = (pointer.y + this.dragStartWorld.y) / 2;
        }
      }
      this.dragStartWorld = null;
      const edge = this.pickNearestInteriorEdge(sampleX, sampleY) ?? this.hoveredEdge;
      if (!edge) return;
      const existingIdx = this.cuts.findIndex(
        (c) => c.edges.some((e) => edgeKey(e) === edgeKey(edge))
      );
      if (existingIdx >= 0) {
        this.cuts.splice(existingIdx, 1);
        this.bus?.emit("sfx", "erase");
      } else {
        const expanded = expandCutLine(edge, this.cellSet, this.cuts);
        if (expanded.length === 0) return;
        this.cuts.push({
          id: `cut_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          orientation: edge.orientation,
          edges: expanded
        });
        this.spawnChalkDust(expanded);
        this.bus?.emit("sfx", "chalk");
      }
      this.previewGfx.clear();
      this.recomputeRegions();
      this.redrawDynamicLayers();
      this.emitState();
    }
    findCutContainingEdge(edge) {
      const key = edgeKey(edge);
      return this.cuts.find((c) => c.edges.some((e) => edgeKey(e) === key));
    }
    recomputeRegions() {
      const result = decomposeRegions(this.cells, this.cellSet, this.cuts);
      this.regions = result.regions;
      this.allValidRectangles = result.allValidRectangles;
      if (this.phase !== "laying" && this.phase !== "inspected") {
        this.phase = this.allValidRectangles ? "calculating" : "slicing";
      }
    }
    spawnChalkDust(edges) {
      const cs = this.cellSize;
      for (const e of edges) {
        const cx = e.orientation === "v" ? e.x * cs : (e.x + 0.5) * cs;
        const cy = e.orientation === "v" ? (e.y + 0.5) * cs : e.y * cs;
        for (let i = 0; i < 3; i++) {
          const dot = this.add.circle(
            cx + import_phaser.default.Math.Between(-6, 6),
            cy + import_phaser.default.Math.Between(-6, 6),
            import_phaser.default.Math.Between(2, 4),
            16775920,
            0.9
          );
          this.particleContainer.add(dot);
          this.sparkleParticles.push({
            go: dot,
            vx: import_phaser.default.Math.Between(-35, 35),
            vy: import_phaser.default.Math.Between(-45, -10),
            life: 0,
            maxLife: 0.45
          });
        }
      }
    }
    spawnCelebrationSparkles() {
      const cs = this.cellSize;
      const colors = [16174949, 16775920, 3044036, 14248771];
      for (let i = 0; i < 28; i++) {
        const cell = this.cells[i % this.cells.length];
        const cx = (cell.x + Math.random()) * cs;
        const cy = (cell.y + Math.random()) * cs;
        const star = this.add.circle(cx, cy, import_phaser.default.Math.Between(3, 6), colors[i % colors.length], 1);
        this.particleContainer.add(star);
        this.sparkleParticles.push({
          go: star,
          vx: import_phaser.default.Math.Between(-75, 75),
          vy: import_phaser.default.Math.Between(-120, -35),
          life: 0,
          maxLife: 0.9 + Math.random() * 0.4
        });
      }
    }
    emitState() {
      const payload = {
        level: this.level,
        phase: this.phase,
        regions: this.regions,
        allValidRectangles: this.allValidRectangles,
        cutCount: this.cuts.length,
        actualArea: this.cells.length,
        hintVisible: this.hintVisible
      };
      this.bus?.emit("studio-state", payload);
    }
  };

  // src/ui.ts
  var StudioUI = class {
    actions;
    titleOverlay = document.getElementById("title-overlay");
    topBar = document.getElementById("top-bar");
    playArea = document.getElementById("play-area");
    btnStart = document.getElementById("btn-start");
    btnRooms = document.getElementById("btn-rooms");
    hudRoomNum = document.getElementById("hud-room-num");
    hudRoomName = document.getElementById("hud-room-name");
    hudCoins = document.getElementById("hud-coins");
    btnShop = document.getElementById("btn-shop");
    btnMute = document.getElementById("btn-mute");
    stepBanner = document.getElementById("step-banner");
    btnUndo = document.getElementById("btn-undo");
    btnClear = document.getElementById("btn-clear");
    btnHint = document.getElementById("btn-hint");
    trayStatus = document.getElementById("tray-status");
    trayTip = document.getElementById("tray-tip");
    regionList = document.getElementById("region-list");
    inputTotal = document.getElementById("input-total");
    btnTotalDec = document.getElementById("btn-total-dec");
    btnTotalInc = document.getElementById("btn-total-inc");
    btnSumSections = document.getElementById("btn-sum-sections");
    btnInspect = document.getElementById("btn-inspect");
    inspectModal = document.getElementById("inspect-modal");
    inspectTitle = document.getElementById("inspect-title");
    inspectStamp = document.getElementById("inspect-stamp");
    inspectSummary = document.getElementById("inspect-summary");
    inspectReward = document.getElementById("inspect-reward");
    inspectActions = document.getElementById("inspect-actions");
    shopModal = document.getElementById("shop-modal");
    btnShopClose = document.getElementById("btn-shop-close");
    shopTilesGrid = document.getElementById("shop-tiles-grid");
    shopTrimsGrid = document.getElementById("shop-trims-grid");
    roomsModal = document.getElementById("rooms-modal");
    btnRoomsClose = document.getElementById("btn-rooms-close");
    roomsGrid = document.getElementById("rooms-grid");
    sectionValues = /* @__PURE__ */ new Map();
    lastRegionsKey = "";
    currentRegions = [];
    canInspect = false;
    constructor(actions) {
      this.actions = actions;
      this.bindEvents();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.actions.onStart();
      });
      this.btnUndo.addEventListener("click", () => this.actions.onUndo());
      this.btnClear.addEventListener("click", () => this.actions.onClear());
      this.btnHint.addEventListener("click", () => this.actions.onToggleHint());
      this.btnMute.addEventListener("click", () => this.actions.onToggleMute());
      this.btnShop.addEventListener("click", () => {
        this.actions.onUiClick();
        this.shopModal.classList.remove("hidden");
      });
      this.btnShopClose.addEventListener("click", () => {
        this.actions.onUiClick();
        this.shopModal.classList.add("hidden");
      });
      this.btnRooms.addEventListener("click", () => {
        this.actions.onUiClick();
        this.roomsModal.classList.remove("hidden");
      });
      this.btnRoomsClose.addEventListener("click", () => {
        this.actions.onUiClick();
        this.roomsModal.classList.add("hidden");
      });
      this.btnTotalDec.addEventListener("click", () => {
        this.actions.onUiClick();
        this.setTotalValue(Math.max(0, this.getTotalValue() - 1));
      });
      this.btnTotalInc.addEventListener("click", () => {
        this.actions.onUiClick();
        this.setTotalValue(Math.min(200, this.getTotalValue() + 1));
      });
      this.inputTotal.addEventListener("input", () => {
        this.updateInspectButtonState();
      });
      this.btnSumSections.addEventListener("click", () => {
        this.actions.onUiClick();
        let sum = 0;
        for (const reg of this.currentRegions) {
          sum += this.sectionValues.get(reg.id) ?? 0;
        }
        this.setTotalValue(sum);
      });
      this.btnInspect.addEventListener("click", () => {
        const total = this.getTotalValue();
        if (total > 0 && this.canInspect) {
          this.actions.onInspect(total);
        }
      });
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.topBar.classList.add("hidden");
      this.playArea.classList.add("hidden");
      this.inspectModal.classList.add("hidden");
      this.shopModal.classList.add("hidden");
      this.roomsModal.classList.add("hidden");
    }
    showGameplay() {
      this.titleOverlay.classList.add("hidden");
      this.topBar.classList.remove("hidden");
      this.playArea.classList.remove("hidden");
    }
    hideInspectionModal() {
      this.inspectModal.classList.add("hidden");
    }
    getTotalValue() {
      const val = parseInt(this.inputTotal.value, 10);
      return Number.isFinite(val) && val >= 0 ? val : 0;
    }
    setTotalValue(val) {
      const clamped = Math.max(0, Math.min(200, Math.floor(val)));
      this.inputTotal.value = String(clamped);
      this.updateInspectButtonState();
    }
    resetOrderInputs() {
      this.sectionValues.clear();
      this.lastRegionsKey = "";
      this.setTotalValue(0);
    }
    updateSaveHud(save, currentLevelIndex) {
      this.hudCoins.textContent = String(save.coins);
      this.btnMute.textContent = save.muted ? "Sound: Off" : "Sound: On";
      this.renderShop(save);
      this.renderRoomSelect(save, currentLevelIndex);
    }
    updateStudioState(state) {
      this.hudRoomNum.textContent = `Room ${state.level.index + 1}/${ROOM_LEVELS.length}`;
      this.hudRoomName.textContent = state.level.name;
      this.btnUndo.disabled = state.cutCount === 0 || state.phase === "laying";
      this.btnClear.disabled = state.cutCount === 0 || state.phase === "laying";
      this.btnHint.classList.toggle("btn-active", state.hintVisible);
      this.btnHint.textContent = state.hintVisible ? "Hide Hint" : "Blueprint Hint";
      this.currentRegions = state.regions;
      this.canInspect = state.allValidRectangles && state.phase === "calculating";
      if (state.phase === "laying") {
        this.stepBanner.innerHTML = "<strong>Laying Tiles...</strong> Counting every mosaic square!";
        this.trayStatus.textContent = "Laying mosaic tiles...";
        this.btnInspect.disabled = true;
        return;
      }
      if (!state.allValidRectangles) {
        this.stepBanner.innerHTML = "<strong>Step 1:</strong> Tap or drag along a gridline to slice the floor into rectangles.";
        this.trayStatus.textContent = state.level.shapeLabel;
        this.trayTip.classList.remove("hidden");
        this.trayTip.innerHTML = `<strong>Tip:</strong> ${state.level.clientQuote}`;
        this.regionList.innerHTML = "";
        this.btnSumSections.classList.add("hidden");
        this.lastRegionsKey = "";
        this.updateInspectButtonState();
        return;
      }
      this.stepBanner.innerHTML = "<strong>Step 2:</strong> Multiply Length \xD7 Width for each rectangle, sum them, and order tiles!";
      this.trayStatus.textContent = `${state.regions.length} rectangles ready!`;
      this.trayTip.classList.add("hidden");
      this.btnSumSections.classList.remove("hidden");
      const regionsKey = state.regions.map((r) => `${r.id}:${r.w}x${r.h}`).join("|");
      if (regionsKey !== this.lastRegionsKey) {
        this.lastRegionsKey = regionsKey;
        this.renderRegionCards(state.regions);
      }
      this.updateInspectButtonState();
    }
    renderRegionCards(regions) {
      this.regionList.innerHTML = "";
      for (const reg of regions) {
        const existingVal = this.sectionValues.get(reg.id) ?? 0;
        const card = document.createElement("div");
        card.className = "region-card";
        const labelWrap = document.createElement("div");
        labelWrap.className = "region-label";
        const swatch = document.createElement("span");
        swatch.className = "region-swatch";
        swatch.style.background = reg.cssColor;
        swatch.textContent = reg.label;
        const dim = document.createElement("span");
        dim.className = "region-dim";
        dim.textContent = `${reg.w} \xD7 ${reg.h} =`;
        labelWrap.append(swatch, dim);
        const stepper = document.createElement("div");
        stepper.className = "stepper";
        const decBtn = document.createElement("button");
        decBtn.className = "step-btn";
        decBtn.type = "button";
        decBtn.textContent = "\u2212";
        const input = document.createElement("input");
        input.className = "num-input";
        input.type = "number";
        input.min = "0";
        input.max = "100";
        input.inputMode = "numeric";
        input.value = existingVal > 0 ? String(existingVal) : "";
        input.placeholder = "?";
        const incBtn = document.createElement("button");
        incBtn.className = "step-btn";
        incBtn.type = "button";
        incBtn.textContent = "+";
        const syncVal = (next) => {
          const clamped = Math.max(0, Math.min(100, Math.floor(next)));
          this.sectionValues.set(reg.id, clamped);
          input.value = clamped > 0 ? String(clamped) : "";
        };
        decBtn.addEventListener("click", () => {
          this.actions.onUiClick();
          syncVal((this.sectionValues.get(reg.id) ?? 0) - 1);
        });
        incBtn.addEventListener("click", () => {
          this.actions.onUiClick();
          syncVal((this.sectionValues.get(reg.id) ?? 0) + 1);
        });
        input.addEventListener("input", () => {
          const parsed = parseInt(input.value, 10);
          this.sectionValues.set(reg.id, Number.isFinite(parsed) && parsed >= 0 ? parsed : 0);
        });
        stepper.append(decBtn, input, incBtn);
        card.append(labelWrap, stepper);
        this.regionList.append(card);
      }
    }
    updateInspectButtonState() {
      const total = this.getTotalValue();
      this.btnInspect.disabled = !(this.canInspect && total > 0);
    }
    showInspectionResult(result, levelIndex, regions) {
      const breakdown = regions.map((r) => `${r.label} (${r.w}\xD7${r.h}=${r.area})`).join(" + ");
      if (result.passed) {
        this.inspectTitle.textContent = "Palace Inspection Complete!";
        this.inspectStamp.textContent = "APPROVED!";
        this.inspectStamp.className = "stamp stamp-pass";
        this.inspectSummary.innerHTML = `
        <strong>Exact match: ${result.actual} square units!</strong><br/>
        Zero bare concrete and zero wasted tiles.<br/>
        <span style="font-size:13px;color:var(--ink-soft);">${breakdown} = ${result.actual}</span>
      `;
        this.inspectReward.classList.remove("hidden");
        const bonusNote = result.firstClear && !result.usedHint ? " (includes +10 No-Hint Bonus!)" : "";
        this.inspectReward.innerHTML = `<span class="coin-dot">G</span> +${result.coinsEarned} Gold Coin Tips${bonusNote}`;
        this.inspectActions.innerHTML = "";
        const shopBtn = document.createElement("button");
        shopBtn.className = "btn btn-gold";
        shopBtn.type = "button";
        shopBtn.textContent = "Visit Shop";
        shopBtn.addEventListener("click", () => {
          this.actions.onUiClick();
          this.inspectModal.classList.add("hidden");
          this.shopModal.classList.remove("hidden");
        });
        const nextBtn = document.createElement("button");
        nextBtn.className = "btn btn-primary";
        nextBtn.type = "button";
        nextBtn.textContent = levelIndex + 1 < ROOM_LEVELS.length ? "Next Palace Room" : "Replay Room 1";
        nextBtn.addEventListener("click", () => {
          this.inspectModal.classList.add("hidden");
          this.actions.onNextLevel();
        });
        this.inspectActions.append(shopBtn, nextBtn);
      } else {
        this.inspectTitle.textContent = "Inspection Failed";
        this.inspectStamp.textContent = result.diff < 0 ? "TOO FEW TILES" : "TOO MANY TILES";
        this.inspectStamp.className = "stamp stamp-fail";
        if (result.diff < 0) {
          const missing = Math.abs(result.diff);
          this.inspectSummary.innerHTML = `
          You ordered <strong>${result.ordered}</strong> tiles, leaving <strong>${missing}</strong> bare concrete square${missing === 1 ? "" : "s"}!<br/>
          Double-check each rectangle's Length \xD7 Width and add them again.
        `;
        } else {
          this.inspectSummary.innerHTML = `
          You ordered <strong>${result.ordered}</strong> tiles, leaving <strong>${result.diff}</strong> wasted surplus tile${result.diff === 1 ? "" : "s"} over budget!<br/>
          Double-check your multiplication and sum, then try again.
        `;
        }
        this.inspectReward.classList.add("hidden");
        this.inspectActions.innerHTML = "";
        const retryBtn = document.createElement("button");
        retryBtn.className = "btn btn-primary";
        retryBtn.type = "button";
        retryBtn.textContent = "Adjust Tile Order";
        retryBtn.addEventListener("click", () => {
          this.inspectModal.classList.add("hidden");
          this.actions.onAdjustOrder();
        });
        this.inspectActions.append(retryBtn);
      }
      this.inspectModal.classList.remove("hidden");
    }
    renderShop(save) {
      this.shopTilesGrid.innerHTML = "";
      for (const item of TILE_SHOP_ITEMS) {
        const owned = save.unlockedTiles.includes(item.id);
        const equipped = save.equippedTile === item.id;
        const card = document.createElement("div");
        card.className = `shop-card${equipped ? " equipped" : ""}`;
        const img = document.createElement("img");
        img.className = "shop-preview-img";
        img.src = item.imagePath;
        img.alt = item.name;
        const name = document.createElement("div");
        name.className = "shop-name";
        name.textContent = item.name;
        const btn = document.createElement("button");
        btn.type = "button";
        if (equipped) {
          btn.className = "btn btn-cobalt";
          btn.textContent = "Equipped";
          btn.disabled = true;
        } else if (owned) {
          btn.className = "btn";
          btn.textContent = "Equip";
        } else {
          btn.className = "btn btn-gold";
          btn.textContent = `Buy (${item.price} G)`;
          btn.disabled = save.coins < item.price;
        }
        btn.addEventListener("click", () => this.actions.onBuyOrEquipTile(item.id));
        card.append(img, name, btn);
        this.shopTilesGrid.append(card);
      }
      this.shopTrimsGrid.innerHTML = "";
      for (const item of TRIM_SHOP_ITEMS) {
        const owned = save.unlockedTrims.includes(item.id);
        const equipped = save.equippedTrim === item.id;
        const card = document.createElement("div");
        card.className = `shop-card${equipped ? " equipped" : ""}`;
        const swatch = document.createElement("div");
        swatch.className = "trim-swatch";
        swatch.style.background = item.cssInner;
        swatch.style.borderColor = item.cssOuter;
        swatch.style.boxShadow = `inset 0 0 0 3px ${item.cssAccent}`;
        const name = document.createElement("div");
        name.className = "shop-name";
        name.textContent = item.name;
        const btn = document.createElement("button");
        btn.type = "button";
        if (equipped) {
          btn.className = "btn btn-cobalt";
          btn.textContent = "Equipped";
          btn.disabled = true;
        } else if (owned) {
          btn.className = "btn";
          btn.textContent = "Equip";
        } else {
          btn.className = "btn btn-gold";
          btn.textContent = `Buy (${item.price} G)`;
          btn.disabled = save.coins < item.price;
        }
        btn.addEventListener("click", () => this.actions.onBuyOrEquipTrim(item.id));
        card.append(swatch, name, btn);
        this.shopTrimsGrid.append(card);
      }
    }
    renderRoomSelect(save, currentLevelIndex) {
      this.roomsGrid.innerHTML = "";
      for (const lvl of ROOM_LEVELS) {
        const completed = save.completedLevels.includes(lvl.id);
        const isCurrent = lvl.index === currentLevelIndex;
        const card = document.createElement("button");
        card.type = "button";
        card.className = `level-card${isCurrent ? " current" : ""}${completed ? " completed" : ""}`;
        const title = document.createElement("div");
        title.className = "level-card-title";
        title.textContent = `${lvl.index + 1}. ${lvl.name}`;
        const meta = document.createElement("div");
        meta.className = "level-card-meta";
        meta.textContent = `${lvl.shapeLabel} \u2022 ${completed ? "\u2713 Tiled" : `+${lvl.rewardCoins} G`}`;
        card.append(title, meta);
        card.addEventListener("click", () => {
          this.roomsModal.classList.add("hidden");
          this.actions.onSelectLevel(lvl.index);
        });
        this.roomsGrid.append(card);
      }
    }
  };

  // src/main.ts
  var MosaicMastermindApp = class {
    bus = new eventemitter3_default();
    audio = new AudioManager(false);
    save = structuredClone(DEFAULT_SAVE);
    screen = "title";
    phase = "slicing";
    currentLevelIndex = 0;
    lastActualArea = 16;
    lastAllValid = false;
    lastRegionCount = 1;
    lastOrderedTiles = 0;
    scene;
    phaserGame;
    ui;
    sceneReady = false;
    constructor() {
      this.scene = new StudioScene();
      this.scene.setEventBus(this.bus);
      this.ui = new StudioUI({
        onStart: () => this.startGame(),
        onUndo: () => this.scene.undoCut(),
        onClear: () => this.scene.clearCuts(),
        onToggleHint: () => {
          this.scene.toggleHint();
        },
        onToggleMute: () => {
          const muted = this.audio.toggleMute();
          this.save.muted = muted;
          this.ui.updateSaveHud(this.save, this.currentLevelIndex);
          void persistSaveData(this.save);
        },
        onSelectLevel: (idx) => this.selectLevel(idx),
        onInspect: (total) => this.runInspection(total),
        onAdjustOrder: () => {
          this.audio.play("click");
          this.scene.resetInspectionVisuals();
        },
        onNextLevel: () => {
          this.audio.play("click");
          const nextIdx = (this.currentLevelIndex + 1) % ROOM_LEVELS.length;
          this.selectLevel(nextIdx);
        },
        onBuyOrEquipTile: (id) => this.handleBuyOrEquipTile(id),
        onBuyOrEquipTrim: (id) => this.handleBuyOrEquipTrim(id),
        onUiClick: () => {
          this.audio.unlockAndStartBgm();
          this.audio.play("click");
        }
      });
      this.bindBusEvents();
      const config = {
        type: import_phaser2.default.AUTO,
        parent: "game-container",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#e6d3b3",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scene: [this.scene]
      };
      this.phaserGame = new import_phaser2.default.Game(config);
      this.phaserGame.events.once("ready", () => {
        const canvas = this.phaserGame.canvas;
        if (canvas) {
          canvas.addEventListener("webglcontextlost", (ev) => {
            ev.preventDefault();
          });
        }
      });
      this.exposeWindowHandle();
      void this.hydrateSave();
    }
    bindBusEvents() {
      this.bus.on("scene-ready", () => {
        this.sceneReady = true;
        this.scene.setCosmetics(this.save.equippedTile, this.save.equippedTrim);
        this.scene.loadLevel(ROOM_LEVELS[this.currentLevelIndex], true);
        if (this.screen === "playing") {
          this.scene.setGameActive(true);
        }
      });
      this.bus.on("studio-state", (state) => {
        this.phase = state.phase;
        this.lastActualArea = state.actualArea;
        this.lastAllValid = state.allValidRectangles;
        this.lastRegionCount = state.regions.length;
        this.ui.updateStudioState(state);
        this.syncWindowState();
      });
      this.bus.on("sfx", (name, rate) => {
        this.audio.play(name, rate ?? 1);
      });
    }
    async hydrateSave() {
      this.save = await loadSaveData();
      this.currentLevelIndex = this.save.currentLevelIndex;
      this.audio.setMuted(this.save.muted);
      this.ui.updateSaveHud(this.save, this.currentLevelIndex);
      if (this.sceneReady) {
        this.scene.setCosmetics(this.save.equippedTile, this.save.equippedTrim);
        this.scene.loadLevel(ROOM_LEVELS[this.currentLevelIndex], true);
      }
      registerAutoSave(() => ({
        ...this.save,
        currentLevelIndex: this.currentLevelIndex
      }));
      this.syncWindowState();
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.play("click");
      this.screen = "playing";
      this.ui.showGameplay();
      this.ui.updateSaveHud(this.save, this.currentLevelIndex);
      if (this.sceneReady) {
        this.scene.setGameActive(true);
        this.scene.loadLevel(ROOM_LEVELS[this.currentLevelIndex], true);
      }
      this.ui.resetOrderInputs();
      this.syncWindowState();
    }
    selectLevel(index) {
      this.audio.unlockAndStartBgm();
      this.audio.play("click");
      this.currentLevelIndex = Math.max(0, Math.min(ROOM_LEVELS.length - 1, index));
      this.save.currentLevelIndex = this.currentLevelIndex;
      this.ui.hideInspectionModal();
      this.ui.resetOrderInputs();
      this.ui.updateSaveHud(this.save, this.currentLevelIndex);
      if (this.sceneReady) {
        this.scene.loadLevel(ROOM_LEVELS[this.currentLevelIndex], true);
      }
      void persistSaveData(this.save);
      this.syncWindowState();
    }
    runInspection(totalTiles) {
      this.audio.unlockAndStartBgm();
      this.lastOrderedTiles = totalTiles;
      const lvl = ROOM_LEVELS[this.currentLevelIndex];
      const alreadyCompleted = this.save.completedLevels.includes(lvl.id);
      this.scene.layTilesAndInspect(totalTiles, alreadyCompleted, (result) => {
        if (result.passed) {
          this.save.coins += result.coinsEarned;
          if (!this.save.completedLevels.includes(lvl.id)) {
            this.save.completedLevels.push(lvl.id);
          }
          this.audio.play("coin");
          this.ui.updateSaveHud(this.save, this.currentLevelIndex);
          void persistSaveData(this.save);
        }
        const snap = this.scene.getStateSnapshot();
        this.ui.showInspectionResult(result, this.currentLevelIndex, snap.regions);
        this.syncWindowState();
      });
      this.syncWindowState();
    }
    handleBuyOrEquipTile(id) {
      this.audio.unlockAndStartBgm();
      const item = TILE_SHOP_ITEMS.find((t) => t.id === id);
      if (!item) return;
      if (!this.save.unlockedTiles.includes(id)) {
        if (this.save.coins < item.price) return;
        this.save.coins -= item.price;
        this.save.unlockedTiles.push(id);
        this.audio.play("coin");
      } else {
        this.audio.play("click");
      }
      this.save.equippedTile = id;
      this.scene.setCosmetics(this.save.equippedTile, this.save.equippedTrim);
      this.ui.updateSaveHud(this.save, this.currentLevelIndex);
      void persistSaveData(this.save);
      this.syncWindowState();
    }
    handleBuyOrEquipTrim(id) {
      this.audio.unlockAndStartBgm();
      const item = TRIM_SHOP_ITEMS.find((t) => t.id === id);
      if (!item) return;
      if (!this.save.unlockedTrims.includes(id)) {
        if (this.save.coins < item.price) return;
        this.save.coins -= item.price;
        this.save.unlockedTrims.push(id);
        this.audio.play("coin");
      } else {
        this.audio.play("click");
      }
      this.save.equippedTrim = id;
      this.scene.setCosmetics(this.save.equippedTile, this.save.equippedTrim);
      this.ui.updateSaveHud(this.save, this.currentLevelIndex);
      void persistSaveData(this.save);
      this.syncWindowState();
    }
    exposeWindowHandle() {
      window.game = {
        state: {
          screen: this.screen,
          phase: this.phase,
          score: this.save.coins,
          coins: this.save.coins,
          lives: 3,
          levelIndex: this.currentLevelIndex,
          levelName: ROOM_LEVELS[this.currentLevelIndex].name,
          actualArea: this.lastActualArea,
          allValidRectangles: this.lastAllValid,
          regionCount: this.lastRegionCount,
          orderedTiles: this.lastOrderedTiles,
          player: { x: 0, y: 0 }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepMs = 1e3 / 60;
          for (let i = 0; i < steps; i++) {
            this.phaserGame.step(performance.now() + i * stepMs, stepMs);
          }
        },
        pause: () => {
          this.scene.scene.pause();
        },
        resume: () => {
          this.scene.scene.resume();
        },
        startNewGame: () => {
          this.startGame();
        },
        applyHintCut: () => {
          this.scene.applyHintCuts();
        },
        submitOrder: (total) => {
          this.ui.setTotalValue(total);
          this.runInspection(total);
        }
      };
    }
    syncWindowState() {
      if (!window.game) return;
      window.game.state.screen = this.screen;
      window.game.state.phase = this.phase;
      window.game.state.score = this.save.coins;
      window.game.state.coins = this.save.coins;
      window.game.state.levelIndex = this.currentLevelIndex;
      window.game.state.levelName = ROOM_LEVELS[this.currentLevelIndex].name;
      window.game.state.actualArea = this.lastActualArea;
      window.game.state.allValidRectangles = this.lastAllValid;
      window.game.state.regionCount = this.lastRegionCount;
      window.game.state.orderedTiles = this.lastOrderedTiles;
    }
  };
  async function boot() {
    if (document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    }
    new MosaicMastermindApp();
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXlkV1djaS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2hvd2xlci9kaXN0L2hvd2xlci5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvZGF0YS50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3NjZW5lcy9TdHVkaW9TY2VuZS50cyIsICIuLi9zcmMvZ2VvbWV0cnkudHMiLCAiLi4vc3JjL3VpLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgIid1c2Ugc3RyaWN0JztcblxudmFyIGhhcyA9IE9iamVjdC5wcm90b3R5cGUuaGFzT3duUHJvcGVydHlcbiAgLCBwcmVmaXggPSAnfic7XG5cbi8qKlxuICogQ29uc3RydWN0b3IgdG8gY3JlYXRlIGEgc3RvcmFnZSBmb3Igb3VyIGBFRWAgb2JqZWN0cy5cbiAqIEFuIGBFdmVudHNgIGluc3RhbmNlIGlzIGEgcGxhaW4gb2JqZWN0IHdob3NlIHByb3BlcnRpZXMgYXJlIGV2ZW50IG5hbWVzLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRXZlbnRzKCkge31cblxuLy9cbi8vIFdlIHRyeSB0byBub3QgaW5oZXJpdCBmcm9tIGBPYmplY3QucHJvdG90eXBlYC4gSW4gc29tZSBlbmdpbmVzIGNyZWF0aW5nIGFuXG4vLyBpbnN0YW5jZSBpbiB0aGlzIHdheSBpcyBmYXN0ZXIgdGhhbiBjYWxsaW5nIGBPYmplY3QuY3JlYXRlKG51bGwpYCBkaXJlY3RseS5cbi8vIElmIGBPYmplY3QuY3JlYXRlKG51bGwpYCBpcyBub3Qgc3VwcG9ydGVkIHdlIHByZWZpeCB0aGUgZXZlbnQgbmFtZXMgd2l0aCBhXG4vLyBjaGFyYWN0ZXIgdG8gbWFrZSBzdXJlIHRoYXQgdGhlIGJ1aWx0LWluIG9iamVjdCBwcm9wZXJ0aWVzIGFyZSBub3Rcbi8vIG92ZXJyaWRkZW4gb3IgdXNlZCBhcyBhbiBhdHRhY2sgdmVjdG9yLlxuLy9cbmlmIChPYmplY3QuY3JlYXRlKSB7XG4gIEV2ZW50cy5wcm90b3R5cGUgPSBPYmplY3QuY3JlYXRlKG51bGwpO1xuXG4gIC8vXG4gIC8vIFRoaXMgaGFjayBpcyBuZWVkZWQgYmVjYXVzZSB0aGUgYF9fcHJvdG9fX2AgcHJvcGVydHkgaXMgc3RpbGwgaW5oZXJpdGVkIGluXG4gIC8vIHNvbWUgb2xkIGJyb3dzZXJzIGxpa2UgQW5kcm9pZCA0LCBpUGhvbmUgNS4xLCBPcGVyYSAxMSBhbmQgU2FmYXJpIDUuXG4gIC8vXG4gIGlmICghbmV3IEV2ZW50cygpLl9fcHJvdG9fXykgcHJlZml4ID0gZmFsc2U7XG59XG5cbi8qKlxuICogUmVwcmVzZW50YXRpb24gb2YgYSBzaW5nbGUgZXZlbnQgbGlzdGVuZXIuXG4gKlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gW29uY2U9ZmFsc2VdIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEVFKGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHRoaXMuZm4gPSBmbjtcbiAgdGhpcy5jb250ZXh0ID0gY29udGV4dDtcbiAgdGhpcy5vbmNlID0gb25jZSB8fCBmYWxzZTtcbn1cblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn1cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGFkZExpc3RlbmVyKGVtaXR0ZXIsIGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICBpZiAodHlwZW9mIGZuICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgdGhyb3cgbmV3IFR5cGVFcnJvcignVGhlIGxpc3RlbmVyIG11c3QgYmUgYSBmdW5jdGlvbicpO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVyID0gbmV3IEVFKGZuLCBjb250ZXh0IHx8IGVtaXR0ZXIsIG9uY2UpXG4gICAgLCBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0pIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gbGlzdGVuZXIsIGVtaXR0ZXIuX2V2ZW50c0NvdW50Kys7XG4gIGVsc2UgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XS5mbikgZW1pdHRlci5fZXZlbnRzW2V2dF0ucHVzaChsaXN0ZW5lcik7XG4gIGVsc2UgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBbZW1pdHRlci5fZXZlbnRzW2V2dF0sIGxpc3RlbmVyXTtcblxuICByZXR1cm4gZW1pdHRlcjtcbn1cblxuLyoqXG4gKiBDbGVhciBldmVudCBieSBuYW1lLlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZ0IFRoZSBFdmVudCBuYW1lLlxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gY2xlYXJFdmVudChlbWl0dGVyLCBldnQpIHtcbiAgaWYgKC0tZW1pdHRlci5fZXZlbnRzQ291bnQgPT09IDApIGVtaXR0ZXIuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgZWxzZSBkZWxldGUgZW1pdHRlci5fZXZlbnRzW2V2dF07XG59XG5cbi8qKlxuICogTWluaW1hbCBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UgdGhhdCBpcyBtb2xkZWQgYWdhaW5zdCB0aGUgTm9kZS5qc1xuICogYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlLlxuICpcbiAqIEBjb25zdHJ1Y3RvclxuICogQHB1YmxpY1xuICovXG5mdW5jdGlvbiBFdmVudEVtaXR0ZXIoKSB7XG4gIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xufVxuXG4vKipcbiAqIFJldHVybiBhbiBhcnJheSBsaXN0aW5nIHRoZSBldmVudHMgZm9yIHdoaWNoIHRoZSBlbWl0dGVyIGhhcyByZWdpc3RlcmVkXG4gKiBsaXN0ZW5lcnMuXG4gKlxuICogQHJldHVybnMge0FycmF5fVxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmV2ZW50TmFtZXMgPSBmdW5jdGlvbiBldmVudE5hbWVzKCkge1xuICB2YXIgbmFtZXMgPSBbXVxuICAgICwgZXZlbnRzXG4gICAgLCBuYW1lO1xuXG4gIGlmICh0aGlzLl9ldmVudHNDb3VudCA9PT0gMCkgcmV0dXJuIG5hbWVzO1xuXG4gIGZvciAobmFtZSBpbiAoZXZlbnRzID0gdGhpcy5fZXZlbnRzKSkge1xuICAgIGlmIChoYXMuY2FsbChldmVudHMsIG5hbWUpKSBuYW1lcy5wdXNoKHByZWZpeCA/IG5hbWUuc2xpY2UoMSkgOiBuYW1lKTtcbiAgfVxuXG4gIGlmIChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKSB7XG4gICAgcmV0dXJuIG5hbWVzLmNvbmNhdChPYmplY3QuZ2V0T3duUHJvcGVydHlTeW1ib2xzKGV2ZW50cykpO1xuICB9XG5cbiAgcmV0dXJuIG5hbWVzO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtBcnJheX0gVGhlIHJlZ2lzdGVyZWQgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVycyA9IGZ1bmN0aW9uIGxpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgaGFuZGxlcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWhhbmRsZXJzKSByZXR1cm4gW107XG4gIGlmIChoYW5kbGVycy5mbikgcmV0dXJuIFtoYW5kbGVycy5mbl07XG5cbiAgZm9yICh2YXIgaSA9IDAsIGwgPSBoYW5kbGVycy5sZW5ndGgsIGVlID0gbmV3IEFycmF5KGwpOyBpIDwgbDsgaSsrKSB7XG4gICAgZWVbaV0gPSBoYW5kbGVyc1tpXS5mbjtcbiAgfVxuXG4gIHJldHVybiBlZTtcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBudW1iZXIgb2YgbGlzdGVuZXJzIGxpc3RlbmluZyB0byBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtOdW1iZXJ9IFRoZSBudW1iZXIgb2YgbGlzdGVuZXJzLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmxpc3RlbmVyQ291bnQgPSBmdW5jdGlvbiBsaXN0ZW5lckNvdW50KGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAoIWxpc3RlbmVycykgcmV0dXJuIDA7XG4gIGlmIChsaXN0ZW5lcnMuZm4pIHJldHVybiAxO1xuICByZXR1cm4gbGlzdGVuZXJzLmxlbmd0aDtcbn07XG5cbi8qKlxuICogQ2FsbHMgZWFjaCBvZiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0Jvb2xlYW59IGB0cnVlYCBpZiB0aGUgZXZlbnQgaGFkIGxpc3RlbmVycywgZWxzZSBgZmFsc2VgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmVtaXQgPSBmdW5jdGlvbiBlbWl0KGV2ZW50LCBhMSwgYTIsIGEzLCBhNCwgYTUpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIGZhbHNlO1xuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XVxuICAgICwgbGVuID0gYXJndW1lbnRzLmxlbmd0aFxuICAgICwgYXJnc1xuICAgICwgaTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKGxpc3RlbmVycy5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnMuZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgY2FzZSAxOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQpLCB0cnVlO1xuICAgICAgY2FzZSAyOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExKSwgdHJ1ZTtcbiAgICAgIGNhc2UgMzogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIpLCB0cnVlO1xuICAgICAgY2FzZSA0OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMpLCB0cnVlO1xuICAgICAgY2FzZSA1OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgNjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCwgYTUpLCB0cnVlO1xuICAgIH1cblxuICAgIGZvciAoaSA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaSA8IGxlbjsgaSsrKSB7XG4gICAgICBhcmdzW2kgLSAxXSA9IGFyZ3VtZW50c1tpXTtcbiAgICB9XG5cbiAgICBsaXN0ZW5lcnMuZm4uYXBwbHkobGlzdGVuZXJzLmNvbnRleHQsIGFyZ3MpO1xuICB9IGVsc2Uge1xuICAgIHZhciBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoXG4gICAgICAsIGo7XG5cbiAgICBmb3IgKGkgPSAwOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChsaXN0ZW5lcnNbaV0ub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzW2ldLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgICBzd2l0Y2ggKGxlbikge1xuICAgICAgICBjYXNlIDE6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0KTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMjogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgMzogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMik7IGJyZWFrO1xuICAgICAgICBjYXNlIDQ6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIsIGEzKTsgYnJlYWs7XG4gICAgICAgIGRlZmF1bHQ6XG4gICAgICAgICAgaWYgKCFhcmdzKSBmb3IgKGogPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGogPCBsZW47IGorKykge1xuICAgICAgICAgICAgYXJnc1tqIC0gMV0gPSBhcmd1bWVudHNbal07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgbGlzdGVuZXJzW2ldLmZuLmFwcGx5KGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhcmdzKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4gdHJ1ZTtcbn07XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub24gPSBmdW5jdGlvbiBvbihldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgZmFsc2UpO1xufTtcblxuLyoqXG4gKiBBZGQgYSBvbmUtdGltZSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbmNlID0gZnVuY3Rpb24gb25jZShldmVudCwgZm4sIGNvbnRleHQpIHtcbiAgcmV0dXJuIGFkZExpc3RlbmVyKHRoaXMsIGV2ZW50LCBmbiwgY29udGV4dCwgdHJ1ZSk7XG59O1xuXG4vKipcbiAqIFJlbW92ZSB0aGUgbGlzdGVuZXJzIG9mIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IG1hdGNoIHRoaXMgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgT25seSByZW1vdmUgdGhlIGxpc3RlbmVycyB0aGF0IGhhdmUgdGhpcyBjb250ZXh0LlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIE9ubHkgcmVtb3ZlIG9uZS10aW1lIGxpc3RlbmVycy5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lciA9IGZ1bmN0aW9uIHJlbW92ZUxpc3RlbmVyKGV2ZW50LCBmbiwgY29udGV4dCwgb25jZSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gdGhpcztcbiAgaWYgKCFmbikge1xuICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICByZXR1cm4gdGhpcztcbiAgfVxuXG4gIHZhciBsaXN0ZW5lcnMgPSB0aGlzLl9ldmVudHNbZXZ0XTtcblxuICBpZiAobGlzdGVuZXJzLmZuKSB7XG4gICAgaWYgKFxuICAgICAgbGlzdGVuZXJzLmZuID09PSBmbiAmJlxuICAgICAgKCFvbmNlIHx8IGxpc3RlbmVycy5vbmNlKSAmJlxuICAgICAgKCFjb250ZXh0IHx8IGxpc3RlbmVycy5jb250ZXh0ID09PSBjb250ZXh0KVxuICAgICkge1xuICAgICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICBmb3IgKHZhciBpID0gMCwgZXZlbnRzID0gW10sIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGg7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKFxuICAgICAgICBsaXN0ZW5lcnNbaV0uZm4gIT09IGZuIHx8XG4gICAgICAgIChvbmNlICYmICFsaXN0ZW5lcnNbaV0ub25jZSkgfHxcbiAgICAgICAgKGNvbnRleHQgJiYgbGlzdGVuZXJzW2ldLmNvbnRleHQgIT09IGNvbnRleHQpXG4gICAgICApIHtcbiAgICAgICAgZXZlbnRzLnB1c2gobGlzdGVuZXJzW2ldKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvL1xuICAgIC8vIFJlc2V0IHRoZSBhcnJheSwgb3IgcmVtb3ZlIGl0IGNvbXBsZXRlbHkgaWYgd2UgaGF2ZSBubyBtb3JlIGxpc3RlbmVycy5cbiAgICAvL1xuICAgIGlmIChldmVudHMubGVuZ3RoKSB0aGlzLl9ldmVudHNbZXZ0XSA9IGV2ZW50cy5sZW5ndGggPT09IDEgPyBldmVudHNbMF0gOiBldmVudHM7XG4gICAgZWxzZSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8qKlxuICogUmVtb3ZlIGFsbCBsaXN0ZW5lcnMsIG9yIHRob3NlIG9mIHRoZSBzcGVjaWZpZWQgZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IFtldmVudF0gVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlQWxsTGlzdGVuZXJzID0gZnVuY3Rpb24gcmVtb3ZlQWxsTGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQ7XG5cbiAgaWYgKGV2ZW50KSB7XG4gICAgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcbiAgICBpZiAodGhpcy5fZXZlbnRzW2V2dF0pIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfSBlbHNlIHtcbiAgICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gICAgdGhpcy5fZXZlbnRzQ291bnQgPSAwO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vL1xuLy8gQWxpYXMgbWV0aG9kcyBuYW1lcyBiZWNhdXNlIHBlb3BsZSByb2xsIGxpa2UgdGhhdC5cbi8vXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9mZiA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXI7XG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLmFkZExpc3RlbmVyID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgcHJlZml4LlxuLy9cbkV2ZW50RW1pdHRlci5wcmVmaXhlZCA9IHByZWZpeDtcblxuLy9cbi8vIEFsbG93IGBFdmVudEVtaXR0ZXJgIHRvIGJlIGltcG9ydGVkIGFzIG1vZHVsZSBuYW1lc3BhY2UuXG4vL1xuRXZlbnRFbWl0dGVyLkV2ZW50RW1pdHRlciA9IEV2ZW50RW1pdHRlcjtcblxuLy9cbi8vIEV4cG9zZSB0aGUgbW9kdWxlLlxuLy9cbmlmICgndW5kZWZpbmVkJyAhPT0gdHlwZW9mIG1vZHVsZSkge1xuICBtb2R1bGUuZXhwb3J0cyA9IEV2ZW50RW1pdHRlcjtcbn1cbiIsICIvKiFcbiAqICBob3dsZXIuanMgdjIuMi40XG4gKiAgaG93bGVyanMuY29tXG4gKlxuICogIChjKSAyMDEzLTIwMjAsIEphbWVzIFNpbXBzb24gb2YgR29sZEZpcmUgU3R1ZGlvc1xuICogIGdvbGRmaXJlc3R1ZGlvcy5jb21cbiAqXG4gKiAgTUlUIExpY2Vuc2VcbiAqL1xuXG4oZnVuY3Rpb24oKSB7XG5cbiAgJ3VzZSBzdHJpY3QnO1xuXG4gIC8qKiBHbG9iYWwgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIHRoZSBnbG9iYWwgY29udHJvbGxlci4gQWxsIGNvbnRhaW5lZCBtZXRob2RzIGFuZCBwcm9wZXJ0aWVzIGFwcGx5XG4gICAqIHRvIGFsbCBzb3VuZHMgdGhhdCBhcmUgY3VycmVudGx5IHBsYXlpbmcgb3Igd2lsbCBiZSBpbiB0aGUgZnV0dXJlLlxuICAgKi9cbiAgdmFyIEhvd2xlckdsb2JhbCA9IGZ1bmN0aW9uKCkge1xuICAgIHRoaXMuaW5pdCgpO1xuICB9O1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgdGhlIGdsb2JhbCBIb3dsZXIgb2JqZWN0LlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBpbml0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIENyZWF0ZSBhIGdsb2JhbCBJRCBjb3VudGVyLlxuICAgICAgc2VsZi5fY291bnRlciA9IDEwMDA7XG5cbiAgICAgIC8vIFBvb2wgb2YgdW5sb2NrZWQgSFRNTDUgQXVkaW8gb2JqZWN0cy5cbiAgICAgIHNlbGYuX2h0bWw1QXVkaW9Qb29sID0gW107XG4gICAgICBzZWxmLmh0bWw1UG9vbFNpemUgPSAxMDtcblxuICAgICAgLy8gSW50ZXJuYWwgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2NvZGVjcyA9IHt9O1xuICAgICAgc2VsZi5faG93bHMgPSBbXTtcbiAgICAgIHNlbGYuX211dGVkID0gZmFsc2U7XG4gICAgICBzZWxmLl92b2x1bWUgPSAxO1xuICAgICAgc2VsZi5fY2FuUGxheUV2ZW50ID0gJ2NhbnBsYXl0aHJvdWdoJztcbiAgICAgIHNlbGYuX25hdmlnYXRvciA9ICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiB3aW5kb3cubmF2aWdhdG9yKSA/IHdpbmRvdy5uYXZpZ2F0b3IgOiBudWxsO1xuXG4gICAgICAvLyBQdWJsaWMgcHJvcGVydGllcy5cbiAgICAgIHNlbGYubWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBzZWxmLm5vQXVkaW8gPSBmYWxzZTtcbiAgICAgIHNlbGYudXNpbmdXZWJBdWRpbyA9IHRydWU7XG4gICAgICBzZWxmLmF1dG9TdXNwZW5kID0gdHJ1ZTtcbiAgICAgIHNlbGYuY3R4ID0gbnVsbDtcblxuICAgICAgLy8gU2V0IHRvIGZhbHNlIHRvIGRpc2FibGUgdGhlIGF1dG8gYXVkaW8gdW5sb2NrZXIuXG4gICAgICBzZWxmLmF1dG9VbmxvY2sgPSB0cnVlO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgdmFyaW91cyBzdGF0ZSB2YWx1ZXMgZm9yIGdsb2JhbCB0cmFja2luZy5cbiAgICAgIHNlbGYuX3NldHVwKCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBnbG9iYWwgdm9sdW1lIGZvciBhbGwgc291bmRzLlxuICAgICAqIEBwYXJhbSAge0Zsb2F0fSB2b2wgVm9sdW1lIGZyb20gMC4wIHRvIDEuMC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXIvRmxvYXR9ICAgICBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCB2b2x1bWUuXG4gICAgICovXG4gICAgdm9sdW1lOiBmdW5jdGlvbih2b2wpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG4gICAgICB2b2wgPSBwYXJzZUZsb2F0KHZvbCk7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFzZWxmLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICBpZiAodHlwZW9mIHZvbCAhPT0gJ3VuZGVmaW5lZCcgJiYgdm9sID49IDAgJiYgdm9sIDw9IDEpIHtcbiAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuXG4gICAgICAgIC8vIERvbid0IHVwZGF0ZSBhbnkgb2YgdGhlIG5vZGVzIGlmIHdlIGFyZSBtdXRlZC5cbiAgICAgICAgaWYgKHNlbGYuX211dGVkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBXaGVuIHVzaW5nIFdlYiBBdWRpbywgd2UganVzdCBuZWVkIHRvIGFkanVzdCB0aGUgbWFzdGVyIGdhaW4uXG4gICAgICAgIGlmIChzZWxmLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgICAgICBzZWxmLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFuZCBjaGFuZ2Ugdm9sdW1lIGZvciBhbGwgSFRNTDUgYXVkaW8gbm9kZXMuXG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgY2hhbmdlIHRoZSB2b2x1bWVzLlxuICAgICAgICAgICAgZm9yICh2YXIgaj0wOyBqPGlkcy5sZW5ndGg7IGorKykge1xuICAgICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUudm9sdW1lID0gc291bmQuX3ZvbHVtZSAqIHZvbDtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZi5fdm9sdW1lO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIYW5kbGUgbXV0aW5nIGFuZCB1bm11dGluZyBnbG9iYWxseS5cbiAgICAgKiBAcGFyYW0gIHtCb29sZWFufSBtdXRlZCBJcyBtdXRlZCBvciBub3QuXG4gICAgICovXG4gICAgbXV0ZTogZnVuY3Rpb24obXV0ZWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIElmIHdlIGRvbid0IGhhdmUgYW4gQXVkaW9Db250ZXh0IGNyZWF0ZWQgeWV0LCBydW4gdGhlIHNldHVwLlxuICAgICAgaWYgKCFzZWxmLmN0eCkge1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICBzZWxmLl9tdXRlZCA9IG11dGVkO1xuXG4gICAgICAvLyBXaXRoIFdlYiBBdWRpbywgd2UganVzdCBuZWVkIHRvIG11dGUgdGhlIG1hc3RlciBnYWluLlxuICAgICAgaWYgKHNlbGYudXNpbmdXZWJBdWRpbykge1xuICAgICAgICBzZWxmLm1hc3RlckdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZShtdXRlZCA/IDAgOiBzZWxmLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfVxuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYW5kIG11dGUgYWxsIEhUTUw1IEF1ZGlvIG5vZGVzLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgLy8gR2V0IGFsbCBvZiB0aGUgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgICAgICB2YXIgaWRzID0gc2VsZi5faG93bHNbaV0uX2dldFNvdW5kSWRzKCk7XG5cbiAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgbWFyayB0aGUgYXVkaW8gbm9kZSBhcyBtdXRlZC5cbiAgICAgICAgICBmb3IgKHZhciBqPTA7IGo8aWRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9ob3dsc1tpXS5fc291bmRCeUlkKGlkc1tqXSk7XG5cbiAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5tdXRlZCA9IChtdXRlZCkgPyB0cnVlIDogc291bmQuX211dGVkO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSGFuZGxlIHN0b3BwaW5nIGFsbCBzb3VuZHMgZ2xvYmFsbHkuXG4gICAgICovXG4gICAgc3RvcDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYWxsIEhvd2xzIGFuZCBzdG9wIHRoZW0uXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgc2VsZi5faG93bHNbaV0uc3RvcCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogVW5sb2FkIGFuZCBkZXN0cm95IGFsbCBjdXJyZW50bHkgbG9hZGVkIEhvd2wgb2JqZWN0cy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgdW5sb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIGZvciAodmFyIGk9c2VsZi5faG93bHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgICBzZWxmLl9ob3dsc1tpXS51bmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ3JlYXRlIGEgbmV3IEF1ZGlvQ29udGV4dCB0byBtYWtlIHN1cmUgaXQgaXMgZnVsbHkgcmVzZXQuXG4gICAgICBpZiAoc2VsZi51c2luZ1dlYkF1ZGlvICYmIHNlbGYuY3R4ICYmIHR5cGVvZiBzZWxmLmN0eC5jbG9zZSAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc2VsZi5jdHguY2xvc2UoKTtcbiAgICAgICAgc2VsZi5jdHggPSBudWxsO1xuICAgICAgICBzZXR1cEF1ZGlvQ29udGV4dCgpO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgZm9yIGNvZGVjIHN1cHBvcnQgb2Ygc3BlY2lmaWMgZXh0ZW5zaW9uLlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gZXh0IEF1ZGlvIGZpbGUgZXh0ZW50aW9uLlxuICAgICAqIEByZXR1cm4ge0Jvb2xlYW59XG4gICAgICovXG4gICAgY29kZWNzOiBmdW5jdGlvbihleHQpIHtcbiAgICAgIHJldHVybiAodGhpcyB8fCBIb3dsZXIpLl9jb2RlY3NbZXh0LnJlcGxhY2UoL154LS8sICcnKV07XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNldHVwIHZhcmlvdXMgc3RhdGUgdmFsdWVzIGZvciBnbG9iYWwgdHJhY2tpbmcuXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9zZXR1cDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBLZWVwcyB0cmFjayBvZiB0aGUgc3VzcGVuZC9yZXN1bWUgc3RhdGUgb2YgdGhlIEF1ZGlvQ29udGV4dC5cbiAgICAgIHNlbGYuc3RhdGUgPSBzZWxmLmN0eCA/IHNlbGYuY3R4LnN0YXRlIHx8ICdzdXNwZW5kZWQnIDogJ3N1c3BlbmRlZCc7XG5cbiAgICAgIC8vIEF1dG9tYXRpY2FsbHkgYmVnaW4gdGhlIDMwLXNlY29uZCBzdXNwZW5kIHByb2Nlc3NcbiAgICAgIHNlbGYuX2F1dG9TdXNwZW5kKCk7XG5cbiAgICAgIC8vIENoZWNrIGlmIGF1ZGlvIGlzIGF2YWlsYWJsZS5cbiAgICAgIGlmICghc2VsZi51c2luZ1dlYkF1ZGlvKSB7XG4gICAgICAgIC8vIE5vIGF1ZGlvIGlzIGF2YWlsYWJsZSBvbiB0aGlzIHN5c3RlbSBpZiBub0F1ZGlvIGlzIHNldCB0byB0cnVlLlxuICAgICAgICBpZiAodHlwZW9mIEF1ZGlvICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgdGVzdCA9IG5ldyBBdWRpbygpO1xuXG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGUgY2FucGxheXRocm91Z2ggZXZlbnQgaXMgYXZhaWxhYmxlLlxuICAgICAgICAgICAgaWYgKHR5cGVvZiB0ZXN0Lm9uY2FucGxheXRocm91Z2ggPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2NhblBsYXlFdmVudCA9ICdjYW5wbGF5JztcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9IGNhdGNoKGUpIHtcbiAgICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gVGVzdCB0byBtYWtlIHN1cmUgYXVkaW8gaXNuJ3QgZGlzYWJsZWQgaW4gSW50ZXJuZXQgRXhwbG9yZXIuXG4gICAgICB0cnkge1xuICAgICAgICB2YXIgdGVzdCA9IG5ldyBBdWRpbygpO1xuICAgICAgICBpZiAodGVzdC5tdXRlZCkge1xuICAgICAgICAgIHNlbGYubm9BdWRpbyA9IHRydWU7XG4gICAgICAgIH1cbiAgICAgIH0gY2F0Y2ggKGUpIHt9XG5cbiAgICAgIC8vIENoZWNrIGZvciBzdXBwb3J0ZWQgY29kZWNzLlxuICAgICAgaWYgKCFzZWxmLm5vQXVkaW8pIHtcbiAgICAgICAgc2VsZi5fc2V0dXBDb2RlY3MoKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENoZWNrIGZvciBicm93c2VyIHN1cHBvcnQgZm9yIHZhcmlvdXMgY29kZWNzIGFuZCBjYWNoZSB0aGUgcmVzdWx0cy5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX3NldHVwQ29kZWNzOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG4gICAgICB2YXIgYXVkaW9UZXN0ID0gbnVsbDtcblxuICAgICAgLy8gTXVzdCB3cmFwIGluIGEgdHJ5L2NhdGNoIGJlY2F1c2UgSUUxMSBpbiBzZXJ2ZXIgbW9kZSB0aHJvd3MgYW4gZXJyb3IuXG4gICAgICB0cnkge1xuICAgICAgICBhdWRpb1Rlc3QgPSAodHlwZW9mIEF1ZGlvICE9PSAndW5kZWZpbmVkJykgPyBuZXcgQXVkaW8oKSA6IG51bGw7XG4gICAgICB9IGNhdGNoIChlcnIpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIGlmICghYXVkaW9UZXN0IHx8IHR5cGVvZiBhdWRpb1Rlc3QuY2FuUGxheVR5cGUgIT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIHZhciBtcGVnVGVzdCA9IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXBlZzsnKS5yZXBsYWNlKC9ebm8kLywgJycpO1xuXG4gICAgICAvLyBPcGVyYSB2ZXJzaW9uIDwzMyBoYXMgbWl4ZWQgTVAzIHN1cHBvcnQsIHNvIHdlIG5lZWQgdG8gY2hlY2sgZm9yIGFuZCBibG9jayBpdC5cbiAgICAgIHZhciB1YSA9IHNlbGYuX25hdmlnYXRvciA/IHNlbGYuX25hdmlnYXRvci51c2VyQWdlbnQgOiAnJztcbiAgICAgIHZhciBjaGVja09wZXJhID0gdWEubWF0Y2goL09QUlxcLyhcXGQrKS9nKTtcbiAgICAgIHZhciBpc09sZE9wZXJhID0gKGNoZWNrT3BlcmEgJiYgcGFyc2VJbnQoY2hlY2tPcGVyYVswXS5zcGxpdCgnLycpWzFdLCAxMCkgPCAzMyk7XG4gICAgICB2YXIgY2hlY2tTYWZhcmkgPSB1YS5pbmRleE9mKCdTYWZhcmknKSAhPT0gLTEgJiYgdWEuaW5kZXhPZignQ2hyb21lJykgPT09IC0xO1xuICAgICAgdmFyIHNhZmFyaVZlcnNpb24gPSB1YS5tYXRjaCgvVmVyc2lvblxcLyguKj8pIC8pO1xuICAgICAgdmFyIGlzT2xkU2FmYXJpID0gKGNoZWNrU2FmYXJpICYmIHNhZmFyaVZlcnNpb24gJiYgcGFyc2VJbnQoc2FmYXJpVmVyc2lvblsxXSwgMTApIDwgMTUpO1xuXG4gICAgICBzZWxmLl9jb2RlY3MgPSB7XG4gICAgICAgIG1wMzogISEoIWlzT2xkT3BlcmEgJiYgKG1wZWdUZXN0IHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbXAzOycpLnJlcGxhY2UoL15ubyQvLCAnJykpKSxcbiAgICAgICAgbXBlZzogISFtcGVnVGVzdCxcbiAgICAgICAgb3B1czogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwib3B1c1wiJykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgb2dnOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vb2dnOyBjb2RlY3M9XCJ2b3JiaXNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG9nYTogISFhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL29nZzsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICB3YXY6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2F2OyBjb2RlY3M9XCIxXCInKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3dhdicpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBhYWM6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgY2FmOiAhIWF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1jYWY7JykucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgbTRhOiAhIShhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL3gtbTRhOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vbTRhOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vYWFjOycpKS5yZXBsYWNlKC9ebm8kLywgJycpLFxuICAgICAgICBtNGI6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1tNGI7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tNGI7JykgfHwgYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9hYWM7JykpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIG1wNDogISEoYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby94LW1wNDsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL21wNDsnKSB8fCBhdWRpb1Rlc3QuY2FuUGxheVR5cGUoJ2F1ZGlvL2FhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKSxcbiAgICAgICAgd2ViYTogISEoIWlzT2xkU2FmYXJpICYmIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2VibTsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpKSxcbiAgICAgICAgd2VibTogISEoIWlzT2xkU2FmYXJpICYmIGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vd2VibTsgY29kZWNzPVwidm9yYmlzXCInKS5yZXBsYWNlKC9ebm8kLywgJycpKSxcbiAgICAgICAgZG9sYnk6ICEhYXVkaW9UZXN0LmNhblBsYXlUeXBlKCdhdWRpby9tcDQ7IGNvZGVjcz1cImVjLTNcIicpLnJlcGxhY2UoL15ubyQvLCAnJyksXG4gICAgICAgIGZsYWM6ICEhKGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8veC1mbGFjOycpIHx8IGF1ZGlvVGVzdC5jYW5QbGF5VHlwZSgnYXVkaW8vZmxhYzsnKSkucmVwbGFjZSgvXm5vJC8sICcnKVxuICAgICAgfTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFNvbWUgYnJvd3NlcnMvZGV2aWNlcyB3aWxsIG9ubHkgYWxsb3cgYXVkaW8gdG8gYmUgcGxheWVkIGFmdGVyIGEgdXNlciBpbnRlcmFjdGlvbi5cbiAgICAgKiBBdHRlbXB0IHRvIGF1dG9tYXRpY2FsbHkgdW5sb2NrIGF1ZGlvIG9uIHRoZSBmaXJzdCB1c2VyIGludGVyYWN0aW9uLlxuICAgICAqIENvbmNlcHQgZnJvbTogaHR0cDovL3BhdWxiYWthdXMuY29tL3R1dG9yaWFscy9odG1sNS93ZWItYXVkaW8tb24taW9zL1xuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfdW5sb2NrQXVkaW86IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzIHx8IEhvd2xlcjtcblxuICAgICAgLy8gT25seSBydW4gdGhpcyBpZiBXZWIgQXVkaW8gaXMgc3VwcG9ydGVkIGFuZCBpdCBoYXNuJ3QgYWxyZWFkeSBiZWVuIHVubG9ja2VkLlxuICAgICAgaWYgKHNlbGYuX2F1ZGlvVW5sb2NrZWQgfHwgIXNlbGYuY3R4KSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgc2VsZi5fYXVkaW9VbmxvY2tlZCA9IGZhbHNlO1xuICAgICAgc2VsZi5hdXRvVW5sb2NrID0gZmFsc2U7XG5cbiAgICAgIC8vIFNvbWUgbW9iaWxlIGRldmljZXMvcGxhdGZvcm1zIGhhdmUgZGlzdG9ydGlvbiBpc3N1ZXMgd2hlbiBvcGVuaW5nL2Nsb3NpbmcgdGFicyBhbmQvb3Igd2ViIHZpZXdzLlxuICAgICAgLy8gQnVncyBpbiB0aGUgYnJvd3NlciAoZXNwZWNpYWxseSBNb2JpbGUgU2FmYXJpKSBjYW4gY2F1c2UgdGhlIHNhbXBsZVJhdGUgdG8gY2hhbmdlIGZyb20gNDQxMDAgdG8gNDgwMDAuXG4gICAgICAvLyBCeSBjYWxsaW5nIEhvd2xlci51bmxvYWQoKSwgd2UgY3JlYXRlIGEgbmV3IEF1ZGlvQ29udGV4dCB3aXRoIHRoZSBjb3JyZWN0IHNhbXBsZVJhdGUuXG4gICAgICBpZiAoIXNlbGYuX21vYmlsZVVubG9hZGVkICYmIHNlbGYuY3R4LnNhbXBsZVJhdGUgIT09IDQ0MTAwKSB7XG4gICAgICAgIHNlbGYuX21vYmlsZVVubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgc2VsZi51bmxvYWQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2NyYXRjaCBidWZmZXIgZm9yIGVuYWJsaW5nIGlPUyB0byBkaXNwb3NlIG9mIHdlYiBhdWRpbyBidWZmZXJzIGNvcnJlY3RseSwgYXMgcGVyOlxuICAgICAgLy8gaHR0cDovL3N0YWNrb3ZlcmZsb3cuY29tL3F1ZXN0aW9ucy8yNDExOTY4NFxuICAgICAgc2VsZi5fc2NyYXRjaEJ1ZmZlciA9IHNlbGYuY3R4LmNyZWF0ZUJ1ZmZlcigxLCAxLCAyMjA1MCk7XG5cbiAgICAgIC8vIENhbGwgdGhpcyBtZXRob2Qgb24gdG91Y2ggc3RhcnQgdG8gY3JlYXRlIGFuZCBwbGF5IGEgYnVmZmVyLFxuICAgICAgLy8gdGhlbiBjaGVjayBpZiB0aGUgYXVkaW8gYWN0dWFsbHkgcGxheWVkIHRvIGRldGVybWluZSBpZlxuICAgICAgLy8gYXVkaW8gaGFzIG5vdyBiZWVuIHVubG9ja2VkIG9uIGlPUywgQW5kcm9pZCwgZXRjLlxuICAgICAgdmFyIHVubG9jayA9IGZ1bmN0aW9uKGUpIHtcbiAgICAgICAgLy8gQ3JlYXRlIGEgcG9vbCBvZiB1bmxvY2tlZCBIVE1MNSBBdWRpbyBvYmplY3RzIHRoYXQgY2FuXG4gICAgICAgIC8vIGJlIHVzZWQgZm9yIHBsYXlpbmcgc291bmRzIHdpdGhvdXQgdXNlciBpbnRlcmFjdGlvbi4gSFRNTDVcbiAgICAgICAgLy8gQXVkaW8gb2JqZWN0cyBtdXN0IGJlIGluZGl2aWR1YWxseSB1bmxvY2tlZCwgYXMgb3Bwb3NlZFxuICAgICAgICAvLyB0byB0aGUgV2ViQXVkaW8gQVBJIHdoaWNoIG9ubHkgbmVlZHMgYSBzaW5nbGUgYWN0aXZhdGlvbi5cbiAgICAgICAgLy8gVGhpcyBtdXN0IG9jY3VyIGJlZm9yZSBXZWJBdWRpbyBzZXR1cCBvciB0aGUgc291cmNlLm9uZW5kZWRcbiAgICAgICAgLy8gZXZlbnQgd2lsbCBub3QgZmlyZS5cbiAgICAgICAgd2hpbGUgKHNlbGYuX2h0bWw1QXVkaW9Qb29sLmxlbmd0aCA8IHNlbGYuaHRtbDVQb29sU2l6ZSkge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICB2YXIgYXVkaW9Ob2RlID0gbmV3IEF1ZGlvKCk7XG5cbiAgICAgICAgICAgIC8vIE1hcmsgdGhpcyBBdWRpbyBvYmplY3QgYXMgdW5sb2NrZWQgdG8gZW5zdXJlIGl0IGNhbiBnZXQgcmV0dXJuZWRcbiAgICAgICAgICAgIC8vIHRvIHRoZSB1bmxvY2tlZCBwb29sIHdoZW4gcmVsZWFzZWQuXG4gICAgICAgICAgICBhdWRpb05vZGUuX3VubG9ja2VkID0gdHJ1ZTtcblxuICAgICAgICAgICAgLy8gQWRkIHRoZSBhdWRpbyBub2RlIHRvIHRoZSBwb29sLlxuICAgICAgICAgICAgc2VsZi5fcmVsZWFzZUh0bWw1QXVkaW8oYXVkaW9Ob2RlKTtcbiAgICAgICAgICB9IGNhdGNoIChlKSB7XG4gICAgICAgICAgICBzZWxmLm5vQXVkaW8gPSB0cnVlO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gTG9vcCB0aHJvdWdoIGFueSBhc3NpZ25lZCBhdWRpbyBub2RlcyBhbmQgdW5sb2NrIHRoZW0uXG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICghc2VsZi5faG93bHNbaV0uX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgICAvLyBHZXQgYWxsIG9mIHRoZSBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAgICAgICAgdmFyIGlkcyA9IHNlbGYuX2hvd2xzW2ldLl9nZXRTb3VuZElkcygpO1xuXG4gICAgICAgICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgdW5sb2NrIHRoZSBhdWRpbyBub2Rlcy5cbiAgICAgICAgICAgIGZvciAodmFyIGo9MDsgajxpZHMubGVuZ3RoOyBqKyspIHtcbiAgICAgICAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5faG93bHNbaV0uX3NvdW5kQnlJZChpZHNbal0pO1xuXG4gICAgICAgICAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5fbm9kZSAmJiAhc291bmQuX25vZGUuX3VubG9ja2VkKSB7XG4gICAgICAgICAgICAgICAgc291bmQuX25vZGUuX3VubG9ja2VkID0gdHJ1ZTtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5sb2FkKCk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBGaXggQW5kcm9pZCBjYW4gbm90IHBsYXkgaW4gc3VzcGVuZCBzdGF0ZS5cbiAgICAgICAgc2VsZi5fYXV0b1Jlc3VtZSgpO1xuXG4gICAgICAgIC8vIENyZWF0ZSBhbiBlbXB0eSBidWZmZXIuXG4gICAgICAgIHZhciBzb3VyY2UgPSBzZWxmLmN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IHNlbGYuX3NjcmF0Y2hCdWZmZXI7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KHNlbGYuY3R4LmRlc3RpbmF0aW9uKTtcblxuICAgICAgICAvLyBQbGF5IHRoZSBlbXB0eSBidWZmZXIuXG4gICAgICAgIGlmICh0eXBlb2Ygc291cmNlLnN0YXJ0ID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgIHNvdXJjZS5ub3RlT24oMCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc291cmNlLnN0YXJ0KDApO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2FsbGluZyByZXN1bWUoKSBvbiBhIHN0YWNrIGluaXRpYXRlZCBieSB1c2VyIGdlc3R1cmUgaXMgd2hhdCBhY3R1YWxseSB1bmxvY2tzIHRoZSBhdWRpbyBvbiBBbmRyb2lkIENocm9tZSA+PSA1NS5cbiAgICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5yZXN1bWUgPT09ICdmdW5jdGlvbicpIHtcbiAgICAgICAgICBzZWxmLmN0eC5yZXN1bWUoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFNldHVwIGEgdGltZW91dCB0byBjaGVjayB0aGF0IHdlIGFyZSB1bmxvY2tlZCBvbiB0aGUgbmV4dCBldmVudCBsb29wLlxuICAgICAgICBzb3VyY2Uub25lbmRlZCA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAgIHNvdXJjZS5kaXNjb25uZWN0KDApO1xuXG4gICAgICAgICAgLy8gVXBkYXRlIHRoZSB1bmxvY2tlZCBzdGF0ZSBhbmQgcHJldmVudCB0aGlzIGNoZWNrIGZyb20gaGFwcGVuaW5nIGFnYWluLlxuICAgICAgICAgIHNlbGYuX2F1ZGlvVW5sb2NrZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gUmVtb3ZlIHRoZSB0b3VjaCBzdGFydCBsaXN0ZW5lci5cbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCd0b3VjaHN0YXJ0JywgdW5sb2NrLCB0cnVlKTtcbiAgICAgICAgICBkb2N1bWVudC5yZW1vdmVFdmVudExpc3RlbmVyKCd0b3VjaGVuZCcsIHVubG9jaywgdHJ1ZSk7XG4gICAgICAgICAgZG9jdW1lbnQucmVtb3ZlRXZlbnRMaXN0ZW5lcignY2xpY2snLCB1bmxvY2ssIHRydWUpO1xuICAgICAgICAgIGRvY3VtZW50LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2ssIHRydWUpO1xuXG4gICAgICAgICAgLy8gTGV0IGFsbCBzb3VuZHMga25vdyB0aGF0IGF1ZGlvIGhhcyBiZWVuIHVubG9ja2VkLlxuICAgICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9ob3dscy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgc2VsZi5faG93bHNbaV0uX2VtaXQoJ3VubG9jaycpO1xuICAgICAgICAgIH1cbiAgICAgICAgfTtcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGEgdG91Y2ggc3RhcnQgbGlzdGVuZXIgdG8gYXR0ZW1wdCBhbiB1bmxvY2sgaW4uXG4gICAgICBkb2N1bWVudC5hZGRFdmVudExpc3RlbmVyKCd0b3VjaHN0YXJ0JywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ3RvdWNoZW5kJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgdW5sb2NrLCB0cnVlKTtcbiAgICAgIGRvY3VtZW50LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2ssIHRydWUpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0IGFuIHVubG9ja2VkIEhUTUw1IEF1ZGlvIG9iamVjdCBmcm9tIHRoZSBwb29sLiBJZiBub25lIGFyZSBsZWZ0LFxuICAgICAqIHJldHVybiBhIG5ldyBBdWRpbyBvYmplY3QgYW5kIHRocm93IGEgd2FybmluZy5cbiAgICAgKiBAcmV0dXJuIHtBdWRpb30gSFRNTDUgQXVkaW8gb2JqZWN0LlxuICAgICAqL1xuICAgIF9vYnRhaW5IdG1sNUF1ZGlvOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcyB8fCBIb3dsZXI7XG5cbiAgICAgIC8vIFJldHVybiB0aGUgbmV4dCBvYmplY3QgZnJvbSB0aGUgcG9vbCBpZiBvbmUgZXhpc3RzLlxuICAgICAgaWYgKHNlbGYuX2h0bWw1QXVkaW9Qb29sLmxlbmd0aCkge1xuICAgICAgICByZXR1cm4gc2VsZi5faHRtbDVBdWRpb1Bvb2wucG9wKCk7XG4gICAgICB9XG5cbiAgICAgIC8vLkNoZWNrIGlmIHRoZSBhdWRpbyBpcyBsb2NrZWQgYW5kIHRocm93IGEgd2FybmluZy5cbiAgICAgIHZhciB0ZXN0UGxheSA9IG5ldyBBdWRpbygpLnBsYXkoKTtcbiAgICAgIGlmICh0ZXN0UGxheSAmJiB0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgKHRlc3RQbGF5IGluc3RhbmNlb2YgUHJvbWlzZSB8fCB0eXBlb2YgdGVzdFBsYXkudGhlbiA9PT0gJ2Z1bmN0aW9uJykpIHtcbiAgICAgICAgdGVzdFBsYXkuY2F0Y2goZnVuY3Rpb24oKSB7XG4gICAgICAgICAgY29uc29sZS53YXJuKCdIVE1MNSBBdWRpbyBwb29sIGV4aGF1c3RlZCwgcmV0dXJuaW5nIHBvdGVudGlhbGx5IGxvY2tlZCBhdWRpbyBvYmplY3QuJyk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gbmV3IEF1ZGlvKCk7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiBhbiBhY3RpdmF0ZWQgSFRNTDUgQXVkaW8gb2JqZWN0IHRvIHRoZSBwb29sLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBfcmVsZWFzZUh0bWw1QXVkaW86IGZ1bmN0aW9uKGF1ZGlvKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXMgfHwgSG93bGVyO1xuXG4gICAgICAvLyBEb24ndCBhZGQgYXVkaW8gdG8gdGhlIHBvb2wgaWYgd2UgZG9uJ3Qga25vdyBpZiBpdCBoYXMgYmVlbiB1bmxvY2tlZC5cbiAgICAgIGlmIChhdWRpby5fdW5sb2NrZWQpIHtcbiAgICAgICAgc2VsZi5faHRtbDVBdWRpb1Bvb2wucHVzaChhdWRpbyk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBBdXRvbWF0aWNhbGx5IHN1c3BlbmQgdGhlIFdlYiBBdWRpbyBBdWRpb0NvbnRleHQgYWZ0ZXIgbm8gc291bmQgaGFzIHBsYXllZCBmb3IgMzAgc2Vjb25kcy5cbiAgICAgKiBUaGlzIHNhdmVzIHByb2Nlc3NpbmcvZW5lcmd5IGFuZCBmaXhlcyB2YXJpb3VzIGJyb3dzZXItc3BlY2lmaWMgYnVncyB3aXRoIGF1ZGlvIGdldHRpbmcgc3R1Y2suXG4gICAgICogQHJldHVybiB7SG93bGVyfVxuICAgICAqL1xuICAgIF9hdXRvU3VzcGVuZDogZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIGlmICghc2VsZi5hdXRvU3VzcGVuZCB8fCAhc2VsZi5jdHggfHwgdHlwZW9mIHNlbGYuY3R4LnN1c3BlbmQgPT09ICd1bmRlZmluZWQnIHx8ICFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGlmIGFueSBzb3VuZHMgYXJlIHBsYXlpbmcuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5faG93bHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX2hvd2xzW2ldLl93ZWJBdWRpbykge1xuICAgICAgICAgIGZvciAodmFyIGo9MDsgajxzZWxmLl9ob3dsc1tpXS5fc291bmRzLmxlbmd0aDsgaisrKSB7XG4gICAgICAgICAgICBpZiAoIXNlbGYuX2hvd2xzW2ldLl9zb3VuZHNbal0uX3BhdXNlZCkge1xuICAgICAgICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKHNlbGYuX3N1c3BlbmRUaW1lcikge1xuICAgICAgICBjbGVhclRpbWVvdXQoc2VsZi5fc3VzcGVuZFRpbWVyKTtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gc291bmQgaGFzIHBsYXllZCBhZnRlciAzMCBzZWNvbmRzLCBzdXNwZW5kIHRoZSBjb250ZXh0LlxuICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gc2V0VGltZW91dChmdW5jdGlvbigpIHtcbiAgICAgICAgaWYgKCFzZWxmLmF1dG9TdXNwZW5kKSB7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgICAgc2VsZi5zdGF0ZSA9ICdzdXNwZW5kaW5nJztcblxuICAgICAgICAvLyBIYW5kbGUgdXBkYXRpbmcgdGhlIHN0YXRlIG9mIHRoZSBhdWRpbyBjb250ZXh0IGFmdGVyIHN1c3BlbmRpbmcuXG4gICAgICAgIHZhciBoYW5kbGVTdXNwZW5zaW9uID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5zdGF0ZSA9ICdzdXNwZW5kZWQnO1xuXG4gICAgICAgICAgaWYgKHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZCkge1xuICAgICAgICAgICAgZGVsZXRlIHNlbGYuX3Jlc3VtZUFmdGVyU3VzcGVuZDtcbiAgICAgICAgICAgIHNlbGYuX2F1dG9SZXN1bWUoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH07XG5cbiAgICAgICAgLy8gRWl0aGVyIHRoZSBzdGF0ZSBnZXRzIHN1c3BlbmRlZCBvciBpdCBpcyBpbnRlcnJ1cHRlZC5cbiAgICAgICAgLy8gRWl0aGVyIHdheSwgd2UgbmVlZCB0byB1cGRhdGUgdGhlIHN0YXRlIHRvIHN1c3BlbmRlZC5cbiAgICAgICAgc2VsZi5jdHguc3VzcGVuZCgpLnRoZW4oaGFuZGxlU3VzcGVuc2lvbiwgaGFuZGxlU3VzcGVuc2lvbik7XG4gICAgICB9LCAzMDAwMCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBBdXRvbWF0aWNhbGx5IHJlc3VtZSB0aGUgV2ViIEF1ZGlvIEF1ZGlvQ29udGV4dCB3aGVuIGEgbmV3IHNvdW5kIGlzIHBsYXllZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsZXJ9XG4gICAgICovXG4gICAgX2F1dG9SZXN1bWU6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoIXNlbGYuY3R4IHx8IHR5cGVvZiBzZWxmLmN0eC5yZXN1bWUgPT09ICd1bmRlZmluZWQnIHx8ICFIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChzZWxmLnN0YXRlID09PSAncnVubmluZycgJiYgc2VsZi5jdHguc3RhdGUgIT09ICdpbnRlcnJ1cHRlZCcgJiYgc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgIGNsZWFyVGltZW91dChzZWxmLl9zdXNwZW5kVGltZXIpO1xuICAgICAgICBzZWxmLl9zdXNwZW5kVGltZXIgPSBudWxsO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCBzZWxmLnN0YXRlID09PSAncnVubmluZycgJiYgc2VsZi5jdHguc3RhdGUgPT09ICdpbnRlcnJ1cHRlZCcpIHtcbiAgICAgICAgc2VsZi5jdHgucmVzdW1lKCkudGhlbihmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0YXRlID0gJ3J1bm5pbmcnO1xuXG4gICAgICAgICAgLy8gRW1pdCB0byBhbGwgSG93bHMgdGhhdCB0aGUgYXVkaW8gaGFzIHJlc3VtZWQuXG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgICBzZWxmLl9ob3dsc1tpXS5fZW1pdCgncmVzdW1lJyk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICBpZiAoc2VsZi5fc3VzcGVuZFRpbWVyKSB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX3N1c3BlbmRUaW1lcik7XG4gICAgICAgICAgc2VsZi5fc3VzcGVuZFRpbWVyID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChzZWxmLnN0YXRlID09PSAnc3VzcGVuZGluZycpIHtcbiAgICAgICAgc2VsZi5fcmVzdW1lQWZ0ZXJTdXNwZW5kID0gdHJ1ZTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuICB9O1xuXG4gIC8vIFNldHVwIHRoZSBnbG9iYWwgYXVkaW8gY29udHJvbGxlci5cbiAgdmFyIEhvd2xlciA9IG5ldyBIb3dsZXJHbG9iYWwoKTtcblxuICAvKiogR3JvdXAgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIGFuIGF1ZGlvIGdyb3VwIGNvbnRyb2xsZXIuXG4gICAqIEBwYXJhbSB7T2JqZWN0fSBvIFBhc3NlZCBpbiBwcm9wZXJ0aWVzIGZvciB0aGlzIGdyb3VwLlxuICAgKi9cbiAgdmFyIEhvd2wgPSBmdW5jdGlvbihvKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gVGhyb3cgYW4gZXJyb3IgaWYgbm8gc291cmNlIGlzIHByb3ZpZGVkLlxuICAgIGlmICghby5zcmMgfHwgby5zcmMubGVuZ3RoID09PSAwKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdBbiBhcnJheSBvZiBzb3VyY2UgZmlsZXMgbXVzdCBiZSBwYXNzZWQgd2l0aCBhbnkgbmV3IEhvd2wuJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgc2VsZi5pbml0KG8pO1xuICB9O1xuICBIb3dsLnByb3RvdHlwZSA9IHtcbiAgICAvKipcbiAgICAgKiBJbml0aWFsaXplIGEgbmV3IEhvd2wgZ3JvdXAgb2JqZWN0LlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbyBQYXNzZWQgaW4gcHJvcGVydGllcyBmb3IgdGhpcyBncm91cC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKG8pIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgd2UgZG9uJ3QgaGF2ZSBhbiBBdWRpb0NvbnRleHQgY3JlYXRlZCB5ZXQsIHJ1biB0aGUgc2V0dXAuXG4gICAgICBpZiAoIUhvd2xlci5jdHgpIHtcbiAgICAgICAgc2V0dXBBdWRpb0NvbnRleHQoKTtcbiAgICAgIH1cblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX2F1dG9wbGF5ID0gby5hdXRvcGxheSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX2Zvcm1hdCA9ICh0eXBlb2Ygby5mb3JtYXQgIT09ICdzdHJpbmcnKSA/IG8uZm9ybWF0IDogW28uZm9ybWF0XTtcbiAgICAgIHNlbGYuX2h0bWw1ID0gby5odG1sNSB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX211dGVkID0gby5tdXRlIHx8IGZhbHNlO1xuICAgICAgc2VsZi5fbG9vcCA9IG8ubG9vcCB8fCBmYWxzZTtcbiAgICAgIHNlbGYuX3Bvb2wgPSBvLnBvb2wgfHwgNTtcbiAgICAgIHNlbGYuX3ByZWxvYWQgPSAodHlwZW9mIG8ucHJlbG9hZCA9PT0gJ2Jvb2xlYW4nIHx8IG8ucHJlbG9hZCA9PT0gJ21ldGFkYXRhJykgPyBvLnByZWxvYWQgOiB0cnVlO1xuICAgICAgc2VsZi5fcmF0ZSA9IG8ucmF0ZSB8fCAxO1xuICAgICAgc2VsZi5fc3ByaXRlID0gby5zcHJpdGUgfHwge307XG4gICAgICBzZWxmLl9zcmMgPSAodHlwZW9mIG8uc3JjICE9PSAnc3RyaW5nJykgPyBvLnNyYyA6IFtvLnNyY107XG4gICAgICBzZWxmLl92b2x1bWUgPSBvLnZvbHVtZSAhPT0gdW5kZWZpbmVkID8gby52b2x1bWUgOiAxO1xuICAgICAgc2VsZi5feGhyID0ge1xuICAgICAgICBtZXRob2Q6IG8ueGhyICYmIG8ueGhyLm1ldGhvZCA/IG8ueGhyLm1ldGhvZCA6ICdHRVQnLFxuICAgICAgICBoZWFkZXJzOiBvLnhociAmJiBvLnhoci5oZWFkZXJzID8gby54aHIuaGVhZGVycyA6IG51bGwsXG4gICAgICAgIHdpdGhDcmVkZW50aWFsczogby54aHIgJiYgby54aHIud2l0aENyZWRlbnRpYWxzID8gby54aHIud2l0aENyZWRlbnRpYWxzIDogZmFsc2UsXG4gICAgICB9O1xuXG4gICAgICAvLyBTZXR1cCBhbGwgb3RoZXIgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fZHVyYXRpb24gPSAwO1xuICAgICAgc2VsZi5fc3RhdGUgPSAndW5sb2FkZWQnO1xuICAgICAgc2VsZi5fc291bmRzID0gW107XG4gICAgICBzZWxmLl9lbmRUaW1lcnMgPSB7fTtcbiAgICAgIHNlbGYuX3F1ZXVlID0gW107XG4gICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuXG4gICAgICAvLyBTZXR1cCBldmVudCBsaXN0ZW5lcnMuXG4gICAgICBzZWxmLl9vbmVuZCA9IG8ub25lbmQgPyBbe2ZuOiBvLm9uZW5kfV0gOiBbXTtcbiAgICAgIHNlbGYuX29uZmFkZSA9IG8ub25mYWRlID8gW3tmbjogby5vbmZhZGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25sb2FkID0gby5vbmxvYWQgPyBbe2ZuOiBvLm9ubG9hZH1dIDogW107XG4gICAgICBzZWxmLl9vbmxvYWRlcnJvciA9IG8ub25sb2FkZXJyb3IgPyBbe2ZuOiBvLm9ubG9hZGVycm9yfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucGxheWVycm9yID0gby5vbnBsYXllcnJvciA/IFt7Zm46IG8ub25wbGF5ZXJyb3J9XSA6IFtdO1xuICAgICAgc2VsZi5fb25wYXVzZSA9IG8ub25wYXVzZSA/IFt7Zm46IG8ub25wYXVzZX1dIDogW107XG4gICAgICBzZWxmLl9vbnBsYXkgPSBvLm9ucGxheSA/IFt7Zm46IG8ub25wbGF5fV0gOiBbXTtcbiAgICAgIHNlbGYuX29uc3RvcCA9IG8ub25zdG9wID8gW3tmbjogby5vbnN0b3B9XSA6IFtdO1xuICAgICAgc2VsZi5fb25tdXRlID0gby5vbm11dGUgPyBbe2ZuOiBvLm9ubXV0ZX1dIDogW107XG4gICAgICBzZWxmLl9vbnZvbHVtZSA9IG8ub252b2x1bWUgPyBbe2ZuOiBvLm9udm9sdW1lfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucmF0ZSA9IG8ub25yYXRlID8gW3tmbjogby5vbnJhdGV9XSA6IFtdO1xuICAgICAgc2VsZi5fb25zZWVrID0gby5vbnNlZWsgPyBbe2ZuOiBvLm9uc2Vla31dIDogW107XG4gICAgICBzZWxmLl9vbnVubG9jayA9IG8ub251bmxvY2sgPyBbe2ZuOiBvLm9udW5sb2NrfV0gOiBbXTtcbiAgICAgIHNlbGYuX29ucmVzdW1lID0gW107XG5cbiAgICAgIC8vIFdlYiBBdWRpbyBvciBIVE1MNSBBdWRpbz9cbiAgICAgIHNlbGYuX3dlYkF1ZGlvID0gSG93bGVyLnVzaW5nV2ViQXVkaW8gJiYgIXNlbGYuX2h0bWw1O1xuXG4gICAgICAvLyBBdXRvbWF0aWNhbGx5IHRyeSB0byBlbmFibGUgYXVkaW8uXG4gICAgICBpZiAodHlwZW9mIEhvd2xlci5jdHggIT09ICd1bmRlZmluZWQnICYmIEhvd2xlci5jdHggJiYgSG93bGVyLmF1dG9VbmxvY2spIHtcbiAgICAgICAgSG93bGVyLl91bmxvY2tBdWRpbygpO1xuICAgICAgfVxuXG4gICAgICAvLyBLZWVwIHRyYWNrIG9mIHRoaXMgSG93bCBncm91cCBpbiB0aGUgZ2xvYmFsIGNvbnRyb2xsZXIuXG4gICAgICBIb3dsZXIuX2hvd2xzLnB1c2goc2VsZik7XG5cbiAgICAgIC8vIElmIHRoZXkgc2VsZWN0ZWQgYXV0b3BsYXksIGFkZCBhIHBsYXkgZXZlbnQgdG8gdGhlIGxvYWQgcXVldWUuXG4gICAgICBpZiAoc2VsZi5fYXV0b3BsYXkpIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdwbGF5JyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wbGF5KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgLy8gTG9hZCB0aGUgc291cmNlIGZpbGUgdW5sZXNzIG90aGVyd2lzZSBzcGVjaWZpZWQuXG4gICAgICBpZiAoc2VsZi5fcHJlbG9hZCAmJiBzZWxmLl9wcmVsb2FkICE9PSAnbm9uZScpIHtcbiAgICAgICAgc2VsZi5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBMb2FkIHRoZSBhdWRpbyBmaWxlLlxuICAgICAqIEByZXR1cm4ge0hvd2xlcn1cbiAgICAgKi9cbiAgICBsb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciB1cmwgPSBudWxsO1xuXG4gICAgICAvLyBJZiBubyBhdWRpbyBpcyBhdmFpbGFibGUsIHF1aXQgaW1tZWRpYXRlbHkuXG4gICAgICBpZiAoSG93bGVyLm5vQXVkaW8pIHtcbiAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ05vIGF1ZGlvIHN1cHBvcnQuJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIG91ciBzb3VyY2UgaXMgaW4gYW4gYXJyYXkuXG4gICAgICBpZiAodHlwZW9mIHNlbGYuX3NyYyA9PT0gJ3N0cmluZycpIHtcbiAgICAgICAgc2VsZi5fc3JjID0gW3NlbGYuX3NyY107XG4gICAgICB9XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCB0aGUgc291cmNlcyBhbmQgcGljayB0aGUgZmlyc3Qgb25lIHRoYXQgaXMgY29tcGF0aWJsZS5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zcmMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgdmFyIGV4dCwgc3RyO1xuXG4gICAgICAgIGlmIChzZWxmLl9mb3JtYXQgJiYgc2VsZi5fZm9ybWF0W2ldKSB7XG4gICAgICAgICAgLy8gSWYgYW4gZXh0ZW5zaW9uIHdhcyBzcGVjaWZpZWQsIHVzZSB0aGF0IGluc3RlYWQuXG4gICAgICAgICAgZXh0ID0gc2VsZi5fZm9ybWF0W2ldO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgc291cmNlIGlzIGEgc3RyaW5nLlxuICAgICAgICAgIHN0ciA9IHNlbGYuX3NyY1tpXTtcbiAgICAgICAgICBpZiAodHlwZW9mIHN0ciAhPT0gJ3N0cmluZycpIHtcbiAgICAgICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdOb24tc3RyaW5nIGZvdW5kIGluIHNlbGVjdGVkIGF1ZGlvIHNvdXJjZXMgLSBpZ25vcmluZy4nKTtcbiAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIEV4dHJhY3QgdGhlIGZpbGUgZXh0ZW5zaW9uIGZyb20gdGhlIFVSTCBvciBiYXNlNjQgZGF0YSBVUkkuXG4gICAgICAgICAgZXh0ID0gL15kYXRhOmF1ZGlvXFwvKFteOyxdKyk7L2kuZXhlYyhzdHIpO1xuICAgICAgICAgIGlmICghZXh0KSB7XG4gICAgICAgICAgICBleHQgPSAvXFwuKFteLl0rKSQvLmV4ZWMoc3RyLnNwbGl0KCc/JywgMSlbMF0pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChleHQpIHtcbiAgICAgICAgICAgIGV4dCA9IGV4dFsxXS50b0xvd2VyQ2FzZSgpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIExvZyBhIHdhcm5pbmcgaWYgbm8gZXh0ZW5zaW9uIHdhcyBmb3VuZC5cbiAgICAgICAgaWYgKCFleHQpIHtcbiAgICAgICAgICBjb25zb2xlLndhcm4oJ05vIGZpbGUgZXh0ZW5zaW9uIHdhcyBmb3VuZC4gQ29uc2lkZXIgdXNpbmcgdGhlIFwiZm9ybWF0XCIgcHJvcGVydHkgb3Igc3BlY2lmeSBhbiBleHRlbnNpb24uJyk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBDaGVjayBpZiB0aGlzIGV4dGVuc2lvbiBpcyBhdmFpbGFibGUuXG4gICAgICAgIGlmIChleHQgJiYgSG93bGVyLmNvZGVjcyhleHQpKSB7XG4gICAgICAgICAgdXJsID0gc2VsZi5fc3JjW2ldO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmICghdXJsKSB7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2xvYWRlcnJvcicsIG51bGwsICdObyBjb2RlYyBzdXBwb3J0IGZvciBzZWxlY3RlZCBhdWRpbyBzb3VyY2VzLicpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIHNlbGYuX3NyYyA9IHVybDtcbiAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRpbmcnO1xuXG4gICAgICAvLyBJZiB0aGUgaG9zdGluZyBwYWdlIGlzIEhUVFBTIGFuZCB0aGUgc291cmNlIGlzbid0LFxuICAgICAgLy8gZHJvcCBkb3duIHRvIEhUTUw1IEF1ZGlvIHRvIGF2b2lkIE1peGVkIENvbnRlbnQgZXJyb3JzLlxuICAgICAgaWYgKHdpbmRvdy5sb2NhdGlvbi5wcm90b2NvbCA9PT0gJ2h0dHBzOicgJiYgdXJsLnNsaWNlKDAsIDUpID09PSAnaHR0cDonKSB7XG4gICAgICAgIHNlbGYuX2h0bWw1ID0gdHJ1ZTtcbiAgICAgICAgc2VsZi5fd2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgLy8gQ3JlYXRlIGEgbmV3IHNvdW5kIG9iamVjdCBhbmQgYWRkIGl0IHRvIHRoZSBwb29sLlxuICAgICAgbmV3IFNvdW5kKHNlbGYpO1xuXG4gICAgICAvLyBMb2FkIGFuZCBkZWNvZGUgdGhlIGF1ZGlvIGRhdGEgZm9yIHBsYXliYWNrLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIGxvYWRCdWZmZXIoc2VsZik7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBQbGF5IGEgc291bmQgb3IgcmVzdW1lIHByZXZpb3VzIHBsYXliYWNrLlxuICAgICAqIEBwYXJhbSAge1N0cmluZy9OdW1iZXJ9IHNwcml0ZSAgIFNwcml0ZSBuYW1lIGZvciBzcHJpdGUgcGxheWJhY2sgb3Igc291bmQgaWQgdG8gY29udGludWUgcHJldmlvdXMuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaW50ZXJuYWwgSW50ZXJuYWwgVXNlOiB0cnVlIHByZXZlbnRzIGV2ZW50IGZpcmluZy5cbiAgICAgKiBAcmV0dXJuIHtOdW1iZXJ9ICAgICAgICAgIFNvdW5kIElELlxuICAgICAqL1xuICAgIHBsYXk6IGZ1bmN0aW9uKHNwcml0ZSwgaW50ZXJuYWwpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBpZCA9IG51bGw7XG5cbiAgICAgIC8vIERldGVybWluZSBpZiBhIHNwcml0ZSwgc291bmQgaWQgb3Igbm90aGluZyB3YXMgcGFzc2VkXG4gICAgICBpZiAodHlwZW9mIHNwcml0ZSA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgaWQgPSBzcHJpdGU7XG4gICAgICAgIHNwcml0ZSA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICdzdHJpbmcnICYmIHNlbGYuX3N0YXRlID09PSAnbG9hZGVkJyAmJiAhc2VsZi5fc3ByaXRlW3Nwcml0ZV0pIHtcbiAgICAgICAgLy8gSWYgdGhlIHBhc3NlZCBzcHJpdGUgZG9lc24ndCBleGlzdCwgZG8gbm90aGluZy5cbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiBzcHJpdGUgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIC8vIFVzZSB0aGUgZGVmYXVsdCBzb3VuZCBzcHJpdGUgKHBsYXlzIHRoZSBmdWxsIGF1ZGlvIGxlbmd0aCkuXG4gICAgICAgIHNwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgc2luZ2xlIHBhdXNlZCBzb3VuZCB0aGF0IGlzbid0IGVuZGVkLlxuICAgICAgICAvLyBJZiB0aGVyZSBpcywgcGxheSB0aGF0IHNvdW5kLiBJZiBub3QsIGNvbnRpbnVlIGFzIHVzdWFsLlxuICAgICAgICBpZiAoIXNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgdmFyIG51bSA9IDA7XG4gICAgICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fcGF1c2VkICYmICFzZWxmLl9zb3VuZHNbaV0uX2VuZGVkKSB7XG4gICAgICAgICAgICAgIG51bSsrO1xuICAgICAgICAgICAgICBpZCA9IHNlbGYuX3NvdW5kc1tpXS5faWQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKG51bSA9PT0gMSkge1xuICAgICAgICAgICAgc3ByaXRlID0gbnVsbDtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgaWQgPSBudWxsO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBHZXQgdGhlIHNlbGVjdGVkIG5vZGUsIG9yIGdldCBvbmUgZnJvbSB0aGUgcG9vbC5cbiAgICAgIHZhciBzb3VuZCA9IGlkID8gc2VsZi5fc291bmRCeUlkKGlkKSA6IHNlbGYuX2luYWN0aXZlU291bmQoKTtcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGRvZXNuJ3QgZXhpc3QsIGRvIG5vdGhpbmcuXG4gICAgICBpZiAoIXNvdW5kKSB7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfVxuXG4gICAgICAvLyBTZWxlY3QgdGhlIHNwcml0ZSBkZWZpbml0aW9uLlxuICAgICAgaWYgKGlkICYmICFzcHJpdGUpIHtcbiAgICAgICAgc3ByaXRlID0gc291bmQuX3Nwcml0ZSB8fCAnX19kZWZhdWx0JztcbiAgICAgIH1cblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIHdlIG11c3Qgd2FpdCB0byBnZXQgdGhlIGF1ZGlvJ3MgZHVyYXRpb24uXG4gICAgICAvLyBXZSBhbHNvIG5lZWQgdG8gd2FpdCB0byBtYWtlIHN1cmUgd2UgZG9uJ3QgcnVuIGludG8gcmFjZSBjb25kaXRpb25zIHdpdGhcbiAgICAgIC8vIHRoZSBvcmRlciBvZiBmdW5jdGlvbiBjYWxscy5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcpIHtcbiAgICAgICAgLy8gU2V0IHRoZSBzcHJpdGUgdmFsdWUgb24gdGhpcyBzb3VuZC5cbiAgICAgICAgc291bmQuX3Nwcml0ZSA9IHNwcml0ZTtcblxuICAgICAgICAvLyBNYXJrIHRoaXMgc291bmQgYXMgbm90IGVuZGVkIGluIGNhc2UgYW5vdGhlciBzb3VuZCBpcyBwbGF5ZWQgYmVmb3JlIHRoaXMgb25lIGxvYWRzLlxuICAgICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcblxuICAgICAgICAvLyBBZGQgdGhlIHNvdW5kIHRvIHRoZSBxdWV1ZSB0byBiZSBwbGF5ZWQgb24gbG9hZC5cbiAgICAgICAgdmFyIHNvdW5kSWQgPSBzb3VuZC5faWQ7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAncGxheScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYucGxheShzb3VuZElkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzb3VuZElkO1xuICAgICAgfVxuXG4gICAgICAvLyBEb24ndCBwbGF5IHRoZSBzb3VuZCBpZiBhbiBpZCB3YXMgcGFzc2VkIGFuZCBpdCBpcyBhbHJlYWR5IHBsYXlpbmcuXG4gICAgICBpZiAoaWQgJiYgIXNvdW5kLl9wYXVzZWQpIHtcbiAgICAgICAgLy8gVHJpZ2dlciB0aGUgcGxheSBldmVudCwgaW4gb3JkZXIgdG8ga2VlcCBpdGVyYXRpbmcgdGhyb3VnaCBxdWV1ZS5cbiAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgncGxheScpO1xuICAgICAgICB9XG5cbiAgICAgICAgcmV0dXJuIHNvdW5kLl9pZDtcbiAgICAgIH1cblxuICAgICAgLy8gTWFrZSBzdXJlIHRoZSBBdWRpb0NvbnRleHQgaXNuJ3Qgc3VzcGVuZGVkLCBhbmQgcmVzdW1lIGl0IGlmIGl0IGlzLlxuICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgIEhvd2xlci5fYXV0b1Jlc3VtZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBEZXRlcm1pbmUgaG93IGxvbmcgdG8gcGxheSBmb3IgYW5kIHdoZXJlIHRvIHN0YXJ0IHBsYXlpbmcuXG4gICAgICB2YXIgc2VlayA9IE1hdGgubWF4KDAsIHNvdW5kLl9zZWVrID4gMCA/IHNvdW5kLl9zZWVrIDogc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gLyAxMDAwKTtcbiAgICAgIHZhciBkdXJhdGlvbiA9IE1hdGgubWF4KDAsICgoc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMF0gKyBzZWxmLl9zcHJpdGVbc3ByaXRlXVsxXSkgLyAxMDAwKSAtIHNlZWspO1xuICAgICAgdmFyIHRpbWVvdXQgPSAoZHVyYXRpb24gKiAxMDAwKSAvIE1hdGguYWJzKHNvdW5kLl9yYXRlKTtcbiAgICAgIHZhciBzdGFydCA9IHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdIC8gMTAwMDtcbiAgICAgIHZhciBzdG9wID0gKHNlbGYuX3Nwcml0ZVtzcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMV0pIC8gMTAwMDtcbiAgICAgIHNvdW5kLl9zcHJpdGUgPSBzcHJpdGU7XG5cbiAgICAgIC8vIE1hcmsgdGhlIHNvdW5kIGFzIGVuZGVkIGluc3RhbnRseSBzbyB0aGF0IHRoaXMgYXN5bmMgcGxheWJhY2tcbiAgICAgIC8vIGRvZXNuJ3QgZ2V0IGdyYWJiZWQgYnkgYW5vdGhlciBjYWxsIHRvIHBsYXkgd2hpbGUgdGhpcyBvbmUgd2FpdHMgdG8gc3RhcnQuXG4gICAgICBzb3VuZC5fZW5kZWQgPSBmYWxzZTtcblxuICAgICAgLy8gVXBkYXRlIHRoZSBwYXJhbWV0ZXJzIG9mIHRoZSBzb3VuZC5cbiAgICAgIHZhciBzZXRQYXJhbXMgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgc291bmQuX3BhdXNlZCA9IGZhbHNlO1xuICAgICAgICBzb3VuZC5fc2VlayA9IHNlZWs7XG4gICAgICAgIHNvdW5kLl9zdGFydCA9IHN0YXJ0O1xuICAgICAgICBzb3VuZC5fc3RvcCA9IHN0b3A7XG4gICAgICAgIHNvdW5kLl9sb29wID0gISEoc291bmQuX2xvb3AgfHwgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMl0pO1xuICAgICAgfTtcblxuICAgICAgLy8gRW5kIHRoZSBzb3VuZCBpbnN0YW50bHkgaWYgc2VlayBpcyBhdCB0aGUgZW5kLlxuICAgICAgaWYgKHNlZWsgPj0gc3RvcCkge1xuICAgICAgICBzZWxmLl9lbmRlZChzb3VuZCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQmVnaW4gdGhlIGFjdHVhbCBwbGF5YmFjay5cbiAgICAgIHZhciBub2RlID0gc291bmQuX25vZGU7XG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgLy8gRmlyZSB0aGlzIHdoZW4gdGhlIHNvdW5kIGlzIHJlYWR5IHRvIHBsYXkgdG8gYmVnaW4gV2ViIEF1ZGlvIHBsYXliYWNrLlxuICAgICAgICB2YXIgcGxheVdlYkF1ZGlvID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICBzZXRQYXJhbXMoKTtcbiAgICAgICAgICBzZWxmLl9yZWZyZXNoQnVmZmVyKHNvdW5kKTtcblxuICAgICAgICAgIC8vIFNldHVwIHRoZSBwbGF5YmFjayBwYXJhbXMuXG4gICAgICAgICAgdmFyIHZvbCA9IChzb3VuZC5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQpID8gMCA6IHNvdW5kLl92b2x1bWU7XG4gICAgICAgICAgbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG5cbiAgICAgICAgICAvLyBQbGF5IHRoZSBzb3VuZCB1c2luZyB0aGUgc3VwcG9ydGVkIG1ldGhvZC5cbiAgICAgICAgICBpZiAodHlwZW9mIG5vZGUuYnVmZmVyU291cmNlLnN0YXJ0ID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgc291bmQuX2xvb3AgPyBub2RlLmJ1ZmZlclNvdXJjZS5ub3RlR3JhaW5PbigwLCBzZWVrLCA4NjQwMCkgOiBub2RlLmJ1ZmZlclNvdXJjZS5ub3RlR3JhaW5PbigwLCBzZWVrLCBkdXJhdGlvbik7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHNvdW5kLl9sb29wID8gbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQoMCwgc2VlaywgODY0MDApIDogbm9kZS5idWZmZXJTb3VyY2Uuc3RhcnQoMCwgc2VlaywgZHVyYXRpb24pO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIC8vIFN0YXJ0IGEgbmV3IHRpbWVyIGlmIG5vbmUgaXMgcHJlc2VudC5cbiAgICAgICAgICBpZiAodGltZW91dCAhPT0gSW5maW5pdHkpIHtcbiAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gc2V0VGltZW91dChzZWxmLl9lbmRlZC5iaW5kKHNlbGYsIHNvdW5kKSwgdGltZW91dCk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgc2V0VGltZW91dChmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICAgICAgfSwgMCk7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIGlmIChIb3dsZXIuc3RhdGUgPT09ICdydW5uaW5nJyAmJiBIb3dsZXIuY3R4LnN0YXRlICE9PSAnaW50ZXJydXB0ZWQnKSB7XG4gICAgICAgICAgcGxheVdlYkF1ZGlvKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gV2FpdCBmb3IgdGhlIGF1ZGlvIGNvbnRleHQgdG8gcmVzdW1lIGJlZm9yZSBwbGF5aW5nLlxuICAgICAgICAgIHNlbGYub25jZSgncmVzdW1lJywgcGxheVdlYkF1ZGlvKTtcblxuICAgICAgICAgIC8vIENhbmNlbCB0aGUgZW5kIHRpbWVyLlxuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmQuX2lkKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gRmlyZSB0aGlzIHdoZW4gdGhlIHNvdW5kIGlzIHJlYWR5IHRvIHBsYXkgdG8gYmVnaW4gSFRNTDUgQXVkaW8gcGxheWJhY2suXG4gICAgICAgIHZhciBwbGF5SHRtbDUgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgICBub2RlLmN1cnJlbnRUaW1lID0gc2VlaztcbiAgICAgICAgICBub2RlLm11dGVkID0gc291bmQuX211dGVkIHx8IHNlbGYuX211dGVkIHx8IEhvd2xlci5fbXV0ZWQgfHwgbm9kZS5tdXRlZDtcbiAgICAgICAgICBub2RlLnZvbHVtZSA9IHNvdW5kLl92b2x1bWUgKiBIb3dsZXIudm9sdW1lKCk7XG4gICAgICAgICAgbm9kZS5wbGF5YmFja1JhdGUgPSBzb3VuZC5fcmF0ZTtcblxuICAgICAgICAgIC8vIFNvbWUgYnJvd3NlcnMgd2lsbCB0aHJvdyBhbiBlcnJvciBpZiB0aGlzIGlzIGNhbGxlZCB3aXRob3V0IHVzZXIgaW50ZXJhY3Rpb24uXG4gICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgIHZhciBwbGF5ID0gbm9kZS5wbGF5KCk7XG5cbiAgICAgICAgICAgIC8vIFN1cHBvcnQgb2xkZXIgYnJvd3NlcnMgdGhhdCBkb24ndCBzdXBwb3J0IHByb21pc2VzLCBhbmQgdGh1cyBkb24ndCBoYXZlIHRoaXMgaXNzdWUuXG4gICAgICAgICAgICBpZiAocGxheSAmJiB0eXBlb2YgUHJvbWlzZSAhPT0gJ3VuZGVmaW5lZCcgJiYgKHBsYXkgaW5zdGFuY2VvZiBQcm9taXNlIHx8IHR5cGVvZiBwbGF5LnRoZW4gPT09ICdmdW5jdGlvbicpKSB7XG4gICAgICAgICAgICAgIC8vIEltcGxlbWVudHMgYSBsb2NrIHRvIHByZXZlbnQgRE9NRXhjZXB0aW9uOiBUaGUgcGxheSgpIHJlcXVlc3Qgd2FzIGludGVycnVwdGVkIGJ5IGEgY2FsbCB0byBwYXVzZSgpLlxuICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IHRydWU7XG5cbiAgICAgICAgICAgICAgLy8gU2V0IHBhcmFtIHZhbHVlcyBpbW1lZGlhdGVseS5cbiAgICAgICAgICAgICAgc2V0UGFyYW1zKCk7XG5cbiAgICAgICAgICAgICAgLy8gUmVsZWFzZXMgdGhlIGxvY2sgYW5kIGV4ZWN1dGVzIHF1ZXVlZCBhY3Rpb25zLlxuICAgICAgICAgICAgICBwbGF5XG4gICAgICAgICAgICAgICAgLnRoZW4oZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICAgICAgbm9kZS5fdW5sb2NrZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgICAgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAgICAgLmNhdGNoKGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSBmYWxzZTtcbiAgICAgICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgJ1BsYXliYWNrIHdhcyB1bmFibGUgdG8gc3RhcnQuIFRoaXMgaXMgbW9zdCBjb21tb25seSBhbiBpc3N1ZSAnICtcbiAgICAgICAgICAgICAgICAgICAgJ29uIG1vYmlsZSBkZXZpY2VzIGFuZCBDaHJvbWUgd2hlcmUgcGxheWJhY2sgd2FzIG5vdCB3aXRoaW4gYSB1c2VyIGludGVyYWN0aW9uLicpO1xuXG4gICAgICAgICAgICAgICAgICAvLyBSZXNldCB0aGUgZW5kZWQgYW5kIHBhdXNlZCB2YWx1ZXMuXG4gICAgICAgICAgICAgICAgICBzb3VuZC5fZW5kZWQgPSB0cnVlO1xuICAgICAgICAgICAgICAgICAgc291bmQuX3BhdXNlZCA9IHRydWU7XG4gICAgICAgICAgICAgICAgfSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpbnRlcm5hbCkge1xuICAgICAgICAgICAgICBzZWxmLl9wbGF5TG9jayA9IGZhbHNlO1xuICAgICAgICAgICAgICBzZXRQYXJhbXMoKTtcbiAgICAgICAgICAgICAgc2VsZi5fZW1pdCgncGxheScsIHNvdW5kLl9pZCk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIC8vIFNldHRpbmcgcmF0ZSBiZWZvcmUgcGxheWluZyB3b24ndCB3b3JrIGluIElFLCBzbyB3ZSBzZXQgaXQgYWdhaW4gaGVyZS5cbiAgICAgICAgICAgIG5vZGUucGxheWJhY2tSYXRlID0gc291bmQuX3JhdGU7XG5cbiAgICAgICAgICAgIC8vIElmIHRoZSBub2RlIGlzIHN0aWxsIHBhdXNlZCwgdGhlbiB3ZSBjYW4gYXNzdW1lIHRoZXJlIHdhcyBhIHBsYXliYWNrIGlzc3VlLlxuICAgICAgICAgICAgaWYgKG5vZGUucGF1c2VkKSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VtaXQoJ3BsYXllcnJvcicsIHNvdW5kLl9pZCwgJ1BsYXliYWNrIHdhcyB1bmFibGUgdG8gc3RhcnQuIFRoaXMgaXMgbW9zdCBjb21tb25seSBhbiBpc3N1ZSAnICtcbiAgICAgICAgICAgICAgICAnb24gbW9iaWxlIGRldmljZXMgYW5kIENocm9tZSB3aGVyZSBwbGF5YmFjayB3YXMgbm90IHdpdGhpbiBhIHVzZXIgaW50ZXJhY3Rpb24uJyk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gU2V0dXAgdGhlIGVuZCB0aW1lciBvbiBzcHJpdGVzIG9yIGxpc3RlbiBmb3IgdGhlIGVuZGVkIGV2ZW50LlxuICAgICAgICAgICAgaWYgKHNwcml0ZSAhPT0gJ19fZGVmYXVsdCcgfHwgc291bmQuX2xvb3ApIHtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0gPSBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCB0aW1lb3V0KTtcbiAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgICAgLy8gRmlyZSBlbmRlZCBvbiB0aGlzIGF1ZGlvIG5vZGUuXG4gICAgICAgICAgICAgICAgc2VsZi5fZW5kZWQoc291bmQpO1xuXG4gICAgICAgICAgICAgICAgLy8gQ2xlYXIgdGhpcyBsaXN0ZW5lci5cbiAgICAgICAgICAgICAgICBub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2VuZGVkJywgc2VsZi5fZW5kVGltZXJzW3NvdW5kLl9pZF0sIGZhbHNlKTtcbiAgICAgICAgICAgICAgfTtcbiAgICAgICAgICAgICAgbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tzb3VuZC5faWRdLCBmYWxzZSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSBjYXRjaCAoZXJyKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdwbGF5ZXJyb3InLCBzb3VuZC5faWQsIGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9O1xuXG4gICAgICAgIC8vIElmIHRoaXMgaXMgc3RyZWFtaW5nIGF1ZGlvLCBtYWtlIHN1cmUgdGhlIHNyYyBpcyBzZXQgYW5kIGxvYWQgYWdhaW4uXG4gICAgICAgIGlmIChub2RlLnNyYyA9PT0gJ2RhdGE6YXVkaW8vd2F2O2Jhc2U2NCxVa2xHUmlnQUFBQlhRVlpGWm0xMElCSUFBQUFCQUFFQVJLd0FBSWhZQVFBQ0FCQUFBQUJrWVhSaEFnQUFBQUVBJykge1xuICAgICAgICAgIG5vZGUuc3JjID0gc2VsZi5fc3JjO1xuICAgICAgICAgIG5vZGUubG9hZCgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUGxheSBpbW1lZGlhdGVseSBpZiByZWFkeSwgb3Igd2FpdCBmb3IgdGhlICdjYW5wbGF5dGhyb3VnaCdlIHZlbnQuXG4gICAgICAgIHZhciBsb2FkZWROb1JlYWR5U3RhdGUgPSAod2luZG93ICYmIHdpbmRvdy5lamVjdGEpIHx8ICghbm9kZS5yZWFkeVN0YXRlICYmIEhvd2xlci5fbmF2aWdhdG9yLmlzQ29jb29uSlMpO1xuICAgICAgICBpZiAobm9kZS5yZWFkeVN0YXRlID49IDMgfHwgbG9hZGVkTm9SZWFkeVN0YXRlKSB7XG4gICAgICAgICAgcGxheUh0bWw1KCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi5fcGxheUxvY2sgPSB0cnVlO1xuICAgICAgICAgIHNlbGYuX3N0YXRlID0gJ2xvYWRpbmcnO1xuXG4gICAgICAgICAgdmFyIGxpc3RlbmVyID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgICAgICAgXG4gICAgICAgICAgICAvLyBCZWdpbiBwbGF5YmFjay5cbiAgICAgICAgICAgIHBsYXlIdG1sNSgpO1xuXG4gICAgICAgICAgICAvLyBDbGVhciB0aGlzIGxpc3RlbmVyLlxuICAgICAgICAgICAgbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBsaXN0ZW5lciwgZmFsc2UpO1xuICAgICAgICAgIH07XG4gICAgICAgICAgbm9kZS5hZGRFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBsaXN0ZW5lciwgZmFsc2UpO1xuXG4gICAgICAgICAgLy8gQ2FuY2VsIHRoZSBlbmQgdGltZXIuXG4gICAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzb3VuZC5faWQ7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFBhdXNlIHBsYXliYWNrIGFuZCBzYXZlIGN1cnJlbnQgcG9zaXRpb24uXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQgKGVtcHR5IHRvIHBhdXNlIGFsbCBpbiBncm91cCkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBwYXVzZTogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQgb3IgYSBwbGF5KCkgcHJvbWlzZSBpcyBwZW5kaW5nLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gcGF1c2Ugd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJyB8fCBzZWxmLl9wbGF5TG9jaykge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3BhdXNlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5wYXVzZShpZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gSWYgbm8gaWQgaXMgcGFzc2VkLCBnZXQgYWxsIElEJ3MgdG8gYmUgcGF1c2VkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBDbGVhciB0aGUgZW5kIHRpbWVyLlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kICYmICFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICAgICAgLy8gUmVzZXQgdGhlIHNlZWsgcG9zaXRpb24uXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzZWxmLnNlZWsoaWRzW2ldKTtcbiAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuXG4gICAgICAgICAgLy8gU3RvcCBjdXJyZW50bHkgcnVubmluZyBmYWRlcy5cbiAgICAgICAgICBzZWxmLl9zdG9wRmFkZShpZHNbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICAgICAgLy8gTWFrZSBzdXJlIHRoZSBzb3VuZCBoYXMgYmVlbiBjcmVhdGVkLlxuICAgICAgICAgICAgICBpZiAoIXNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZSkge1xuICAgICAgICAgICAgICAgIGNvbnRpbnVlO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uubm90ZU9mZigwKTtcbiAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2Uuc3RvcCgwKTtcbiAgICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICB9IGVsc2UgaWYgKCFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikgfHwgc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnBhdXNlKCk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG5cbiAgICAgICAgLy8gRmlyZSB0aGUgcGF1c2UgZXZlbnQsIHVubGVzcyBgdHJ1ZWAgaXMgcGFzc2VkIGFzIHRoZSAybmQgYXJndW1lbnQuXG4gICAgICAgIGlmICghYXJndW1lbnRzWzFdKSB7XG4gICAgICAgICAgc2VsZi5fZW1pdCgncGF1c2UnLCBzb3VuZCA/IHNvdW5kLl9pZCA6IG51bGwpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTdG9wIHBsYXliYWNrIGFuZCByZXNldCB0byBzdGFydC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBJRCAoZW1wdHkgdG8gc3RvcCBhbGwgaW4gZ3JvdXApLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IGludGVybmFsIEludGVybmFsIFVzZTogdHJ1ZSBwcmV2ZW50cyBldmVudCBmaXJpbmcuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBzdG9wOiBmdW5jdGlvbihpZCwgaW50ZXJuYWwpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBzdG9wIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdzdG9wJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5zdG9wKGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBzdG9wcGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBDbGVhciB0aGUgZW5kIHRpbWVyLlxuICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgLy8gUmVzZXQgdGhlIHNlZWsgcG9zaXRpb24uXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgICBzb3VuZC5fcmF0ZVNlZWsgPSAwO1xuICAgICAgICAgIHNvdW5kLl9wYXVzZWQgPSB0cnVlO1xuICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IHRydWU7XG5cbiAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkc1tpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgdGhlIHNvdW5kJ3MgQXVkaW9CdWZmZXJTb3VyY2VOb2RlIGhhcyBiZWVuIGNyZWF0ZWQuXG4gICAgICAgICAgICAgIGlmIChzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLm5vdGVPZmYoMCk7XG4gICAgICAgICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5zdG9wKDApO1xuICAgICAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICAgICAgICAgIHNlbGYuX2NsZWFuQnVmZmVyKHNvdW5kLl9ub2RlKTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfSBlbHNlIGlmICghaXNOYU4oc291bmQuX25vZGUuZHVyYXRpb24pIHx8IHNvdW5kLl9ub2RlLmR1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5jdXJyZW50VGltZSA9IHNvdW5kLl9zdGFydCB8fCAwO1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5wYXVzZSgpO1xuXG4gICAgICAgICAgICAgIC8vIElmIHRoaXMgaXMgYSBsaXZlIHN0cmVhbSwgc3RvcCBkb3dubG9hZCBvbmNlIHRoZSBhdWRpbyBpcyBzdG9wcGVkLlxuICAgICAgICAgICAgICBpZiAoc291bmQuX25vZGUuZHVyYXRpb24gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgICAgICAgc2VsZi5fY2xlYXJTb3VuZChzb3VuZC5fbm9kZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG5cbiAgICAgICAgICBpZiAoIWludGVybmFsKSB7XG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdzdG9wJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIE11dGUvdW5tdXRlIGEgc2luZ2xlIHNvdW5kIG9yIGFsbCBzb3VuZHMgaW4gdGhpcyBIb3dsIGdyb3VwLlxuICAgICAqIEBwYXJhbSAge0Jvb2xlYW59IG11dGVkIFNldCB0byB0cnVlIHRvIG11dGUgYW5kIGZhbHNlIHRvIHVubXV0ZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgIFRoZSBzb3VuZCBJRCB0byB1cGRhdGUgKG9taXQgdG8gbXV0ZS91bm11dGUgYWxsKS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG11dGU6IGZ1bmN0aW9uKG11dGVkLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIG11dGUgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJ3x8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgIHNlbGYuX3F1ZXVlLnB1c2goe1xuICAgICAgICAgIGV2ZW50OiAnbXV0ZScsXG4gICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgIHNlbGYubXV0ZShtdXRlZCwgaWQpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIGFwcGx5aW5nIG11dGUvdW5tdXRlIHRvIGFsbCBzb3VuZHMsIHVwZGF0ZSB0aGUgZ3JvdXAncyB2YWx1ZS5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIGlmICh0eXBlb2YgbXV0ZWQgPT09ICdib29sZWFuJykge1xuICAgICAgICAgIHNlbGYuX211dGVkID0gbXV0ZWQ7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX211dGVkO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIElmIG5vIGlkIGlzIHBhc3NlZCwgZ2V0IGFsbCBJRCdzIHRvIGJlIG11dGVkLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcblxuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICAvLyBHZXQgdGhlIHNvdW5kLlxuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICBzb3VuZC5fbXV0ZWQgPSBtdXRlZDtcblxuICAgICAgICAgIC8vIENhbmNlbCBhY3RpdmUgZmFkZSBhbmQgc2V0IHRoZSB2b2x1bWUgdG8gdGhlIGVuZCB2YWx1ZS5cbiAgICAgICAgICBpZiAoc291bmQuX2ludGVydmFsKSB7XG4gICAgICAgICAgICBzZWxmLl9zdG9wRmFkZShzb3VuZC5faWQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSkge1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZShtdXRlZCA/IDAgOiBzb3VuZC5fdm9sdW1lLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5tdXRlZCA9IEhvd2xlci5fbXV0ZWQgPyB0cnVlIDogbXV0ZWQ7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgc2VsZi5fZW1pdCgnbXV0ZScsIHNvdW5kLl9pZCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHZvbHVtZSBvZiB0aGlzIHNvdW5kIG9yIG9mIHRoZSBIb3dsIGdyb3VwLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICB2b2x1bWUoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIHZvbHVtZSB2YWx1ZS5cbiAgICAgKiAgIHZvbHVtZShpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBjdXJyZW50IHZvbHVtZS5cbiAgICAgKiAgIHZvbHVtZSh2b2wpIC0+IFNldHMgdGhlIHZvbHVtZSBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIHZvbHVtZSh2b2wsIGlkKSAtPiBTZXRzIHRoZSB2b2x1bWUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgY3VycmVudCB2b2x1bWUuXG4gICAgICovXG4gICAgdm9sdW1lOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHZvbCwgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBSZXR1cm4gdGhlIHZhbHVlIG9mIHRoZSBncm91cHMnIHZvbHVtZS5cbiAgICAgICAgcmV0dXJuIHNlbGYuX3ZvbHVtZTtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEgfHwgYXJncy5sZW5ndGggPT09IDIgJiYgdHlwZW9mIGFyZ3NbMV0gPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyB2b2x1bWUuXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB2b2wgPSBwYXJzZUZsb2F0KGFyZ3NbMF0pO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID49IDIpIHtcbiAgICAgICAgdm9sID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIG9yIHJldHVybiB0aGUgY3VycmVudCB2b2x1bWUuXG4gICAgICB2YXIgc291bmQ7XG4gICAgICBpZiAodHlwZW9mIHZvbCAhPT0gJ3VuZGVmaW5lZCcgJiYgdm9sID49IDAgJiYgdm9sIDw9IDEpIHtcbiAgICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugdm9sdW1lIHdoZW4gY2FwYWJsZS5cbiAgICAgICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJ3x8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgICBldmVudDogJ3ZvbHVtZScsXG4gICAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgICBzZWxmLnZvbHVtZS5hcHBseShzZWxmLCBhcmdzKTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcblxuICAgICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCB2b2x1bWUuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc2VsZi5fdm9sdW1lID0gdm9sO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gVXBkYXRlIG9uZSBvciBhbGwgdm9sdW1lcy5cbiAgICAgICAgaWQgPSBzZWxmLl9nZXRTb3VuZElkcyhpZCk7XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxpZC5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICAgICAgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRbaV0pO1xuXG4gICAgICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgICAgICBzb3VuZC5fdm9sdW1lID0gdm9sO1xuXG4gICAgICAgICAgICAvLyBTdG9wIGN1cnJlbnRseSBydW5uaW5nIGZhZGVzLlxuICAgICAgICAgICAgaWYgKCFhcmdzWzJdKSB7XG4gICAgICAgICAgICAgIHNlbGYuX3N0b3BGYWRlKGlkW2ldKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFzb3VuZC5fbXV0ZWQpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZSh2b2wsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfSBlbHNlIGlmIChzb3VuZC5fbm9kZSAmJiAhc291bmQuX211dGVkKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLnZvbHVtZSA9IHZvbCAqIEhvd2xlci52b2x1bWUoKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgc2VsZi5fZW1pdCgndm9sdW1lJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kID0gaWQgPyBzZWxmLl9zb3VuZEJ5SWQoaWQpIDogc2VsZi5fc291bmRzWzBdO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fdm9sdW1lIDogMDtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEZhZGUgYSBjdXJyZW50bHkgcGxheWluZyBzb3VuZCBiZXR3ZWVuIHR3byB2b2x1bWVzIChpZiBubyBpZCBpcyBwYXNzZWQsIGFsbCBzb3VuZHMgd2lsbCBmYWRlKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGZyb20gVGhlIHZhbHVlIHRvIGZhZGUgZnJvbSAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSB0byAgIFRoZSB2b2x1bWUgdG8gZmFkZSB0byAoMC4wIHRvIDEuMCkuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBsZW4gIFRpbWUgaW4gbWlsbGlzZWNvbmRzIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgIFRoZSBzb3VuZCBpZCAob21pdCB0byBmYWRlIGFsbCBzb3VuZHMpLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgZmFkZTogZnVuY3Rpb24oZnJvbSwgdG8sIGxlbiwgaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBmYWRlIHdoZW4gY2FwYWJsZS5cbiAgICAgIGlmIChzZWxmLl9zdGF0ZSAhPT0gJ2xvYWRlZCcgfHwgc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgZXZlbnQ6ICdmYWRlJyxcbiAgICAgICAgICBhY3Rpb246IGZ1bmN0aW9uKCkge1xuICAgICAgICAgICAgc2VsZi5mYWRlKGZyb20sIHRvLCBsZW4sIGlkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuXG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICAvLyBNYWtlIHN1cmUgdGhlIHRvL2Zyb20vbGVuIHZhbHVlcyBhcmUgbnVtYmVycy5cbiAgICAgIGZyb20gPSBNYXRoLm1pbihNYXRoLm1heCgwLCBwYXJzZUZsb2F0KGZyb20pKSwgMSk7XG4gICAgICB0byA9IE1hdGgubWluKE1hdGgubWF4KDAsIHBhcnNlRmxvYXQodG8pKSwgMSk7XG4gICAgICBsZW4gPSBwYXJzZUZsb2F0KGxlbik7XG5cbiAgICAgIC8vIFNldCB0aGUgdm9sdW1lIHRvIHRoZSBzdGFydCBwb3NpdGlvbi5cbiAgICAgIHNlbGYudm9sdW1lKGZyb20sIGlkKTtcblxuICAgICAgLy8gRmFkZSB0aGUgdm9sdW1lIG9mIG9uZSBvciBhbGwgc291bmRzLlxuICAgICAgdmFyIGlkcyA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgICAgLy8gQ3JlYXRlIGEgbGluZWFyIGZhZGUgb3IgZmFsbCBiYWNrIHRvIHRpbWVvdXRzIHdpdGggSFRNTDUgQXVkaW8uXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIC8vIFN0b3AgdGhlIHByZXZpb3VzIGZhZGUgaWYgbm8gc3ByaXRlIGlzIGJlaW5nIHVzZWQgKG90aGVyd2lzZSwgdm9sdW1lIGhhbmRsZXMgdGhpcykuXG4gICAgICAgICAgaWYgKCFpZCkge1xuICAgICAgICAgICAgc2VsZi5fc3RvcEZhZGUoaWRzW2ldKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBJZiB3ZSBhcmUgdXNpbmcgV2ViIEF1ZGlvLCBsZXQgdGhlIG5hdGl2ZSBtZXRob2RzIGRvIHRoZSBhY3R1YWwgZmFkZS5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgIXNvdW5kLl9tdXRlZCkge1xuICAgICAgICAgICAgdmFyIGN1cnJlbnRUaW1lID0gSG93bGVyLmN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgICAgIHZhciBlbmQgPSBjdXJyZW50VGltZSArIChsZW4gLyAxMDAwKTtcbiAgICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSBmcm9tO1xuICAgICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5zZXRWYWx1ZUF0VGltZShmcm9tLCBjdXJyZW50VGltZSk7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRvLCBlbmQpO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX3N0YXJ0RmFkZUludGVydmFsKHNvdW5kLCBmcm9tLCB0bywgbGVuLCBpZHNbaV0sIHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBTdGFydHMgdGhlIGludGVybmFsIGludGVydmFsIHRvIGZhZGUgYSBzb3VuZC5cbiAgICAgKiBAcGFyYW0gIHtPYmplY3R9IHNvdW5kIFJlZmVyZW5jZSB0byBzb3VuZCB0byBmYWRlLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gZnJvbSBUaGUgdmFsdWUgdG8gZmFkZSBmcm9tICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHRvICAgVGhlIHZvbHVtZSB0byBmYWRlIHRvICgwLjAgdG8gMS4wKS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGxlbiAgVGltZSBpbiBtaWxsaXNlY29uZHMgdG8gZmFkZS5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkICAgVGhlIHNvdW5kIGlkIHRvIGZhZGUuXG4gICAgICogQHBhcmFtICB7Qm9vbGVhbn0gaXNHcm91cCAgIElmIHRydWUsIHNldCB0aGUgdm9sdW1lIG9uIHRoZSBncm91cC5cbiAgICAgKi9cbiAgICBfc3RhcnRGYWRlSW50ZXJ2YWw6IGZ1bmN0aW9uKHNvdW5kLCBmcm9tLCB0bywgbGVuLCBpZCwgaXNHcm91cCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHZvbCA9IGZyb207XG4gICAgICB2YXIgZGlmZiA9IHRvIC0gZnJvbTtcbiAgICAgIHZhciBzdGVwcyA9IE1hdGguYWJzKGRpZmYgLyAwLjAxKTtcbiAgICAgIHZhciBzdGVwTGVuID0gTWF0aC5tYXgoNCwgKHN0ZXBzID4gMCkgPyBsZW4gLyBzdGVwcyA6IGxlbik7XG4gICAgICB2YXIgbGFzdFRpY2sgPSBEYXRlLm5vdygpO1xuXG4gICAgICAvLyBTdG9yZSB0aGUgdmFsdWUgYmVpbmcgZmFkZWQgdG8uXG4gICAgICBzb3VuZC5fZmFkZVRvID0gdG87XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgdm9sdW1lIHZhbHVlIG9uIGVhY2ggaW50ZXJ2YWwgdGljay5cbiAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IHNldEludGVydmFsKGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBVcGRhdGUgdGhlIHZvbHVtZSBiYXNlZCBvbiB0aGUgdGltZSBzaW5jZSB0aGUgbGFzdCB0aWNrLlxuICAgICAgICB2YXIgdGljayA9IChEYXRlLm5vdygpIC0gbGFzdFRpY2spIC8gbGVuO1xuICAgICAgICBsYXN0VGljayA9IERhdGUubm93KCk7XG4gICAgICAgIHZvbCArPSBkaWZmICogdGljaztcblxuICAgICAgICAvLyBSb3VuZCB0byB3aXRoaW4gMiBkZWNpbWFsIHBvaW50cy5cbiAgICAgICAgdm9sID0gTWF0aC5yb3VuZCh2b2wgKiAxMDApIC8gMTAwO1xuXG4gICAgICAgIC8vIE1ha2Ugc3VyZSB0aGUgdm9sdW1lIGlzIGluIHRoZSByaWdodCBib3VuZHMuXG4gICAgICAgIGlmIChkaWZmIDwgMCkge1xuICAgICAgICAgIHZvbCA9IE1hdGgubWF4KHRvLCB2b2wpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZvbCA9IE1hdGgubWluKHRvLCB2b2wpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ2hhbmdlIHRoZSB2b2x1bWUuXG4gICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgIHNvdW5kLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgc2VsZi52b2x1bWUodm9sLCBzb3VuZC5faWQsIHRydWUpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2V0IHRoZSBncm91cCdzIHZvbHVtZS5cbiAgICAgICAgaWYgKGlzR3JvdXApIHtcbiAgICAgICAgICBzZWxmLl92b2x1bWUgPSB2b2w7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBXaGVuIHRoZSBmYWRlIGlzIGNvbXBsZXRlLCBzdG9wIGl0IGFuZCBmaXJlIGV2ZW50LlxuICAgICAgICBpZiAoKHRvIDwgZnJvbSAmJiB2b2wgPD0gdG8pIHx8ICh0byA+IGZyb20gJiYgdm9sID49IHRvKSkge1xuICAgICAgICAgIGNsZWFySW50ZXJ2YWwoc291bmQuX2ludGVydmFsKTtcbiAgICAgICAgICBzb3VuZC5faW50ZXJ2YWwgPSBudWxsO1xuICAgICAgICAgIHNvdW5kLl9mYWRlVG8gPSBudWxsO1xuICAgICAgICAgIHNlbGYudm9sdW1lKHRvLCBzb3VuZC5faWQpO1xuICAgICAgICAgIHNlbGYuX2VtaXQoJ2ZhZGUnLCBzb3VuZC5faWQpO1xuICAgICAgICB9XG4gICAgICB9LCBzdGVwTGVuKTtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogSW50ZXJuYWwgbWV0aG9kIHRoYXQgc3RvcHMgdGhlIGN1cnJlbnRseSBwbGF5aW5nIGZhZGUgd2hlblxuICAgICAqIGEgbmV3IGZhZGUgc3RhcnRzLCB2b2x1bWUgaXMgY2hhbmdlZCBvciB0aGUgc291bmQgaXMgc3RvcHBlZC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFRoZSBzb3VuZCBpZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9zdG9wRmFkZTogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG5cbiAgICAgIGlmIChzb3VuZCAmJiBzb3VuZC5faW50ZXJ2YWwpIHtcbiAgICAgICAgaWYgKHNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgc291bmQuX25vZGUuZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXMoSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIH1cblxuICAgICAgICBjbGVhckludGVydmFsKHNvdW5kLl9pbnRlcnZhbCk7XG4gICAgICAgIHNvdW5kLl9pbnRlcnZhbCA9IG51bGw7XG4gICAgICAgIHNlbGYudm9sdW1lKHNvdW5kLl9mYWRlVG8sIGlkKTtcbiAgICAgICAgc291bmQuX2ZhZGVUbyA9IG51bGw7XG4gICAgICAgIHNlbGYuX2VtaXQoJ2ZhZGUnLCBpZCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBHZXQvc2V0IHRoZSBsb29wIHBhcmFtZXRlciBvbiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICBsb29wKCkgLT4gUmV0dXJucyB0aGUgZ3JvdXAncyBsb29wIHZhbHVlLlxuICAgICAqICAgbG9vcChpZCkgLT4gUmV0dXJucyB0aGUgc291bmQgaWQncyBsb29wIHZhbHVlLlxuICAgICAqICAgbG9vcChsb29wKSAtPiBTZXRzIHRoZSBsb29wIHZhbHVlIGZvciBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIGxvb3AobG9vcCwgaWQpIC0+IFNldHMgdGhlIGxvb3AgdmFsdWUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvQm9vbGVhbn0gUmV0dXJucyBzZWxmIG9yIGN1cnJlbnQgbG9vcCB2YWx1ZS5cbiAgICAgKi9cbiAgICBsb29wOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIGxvb3AsIGlkLCBzb3VuZDtcblxuICAgICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgZm9yIGxvb3AgYW5kIGlkLlxuICAgICAgaWYgKGFyZ3MubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIC8vIFJldHVybiB0aGUgZ3JvdSdzIGxvb3AgdmFsdWUuXG4gICAgICAgIHJldHVybiBzZWxmLl9sb29wO1xuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICBpZiAodHlwZW9mIGFyZ3NbMF0gPT09ICdib29sZWFuJykge1xuICAgICAgICAgIGxvb3AgPSBhcmdzWzBdO1xuICAgICAgICAgIHNlbGYuX2xvb3AgPSBsb29wO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFJldHVybiB0aGlzIHNvdW5kJ3MgbG9vcCB2YWx1ZS5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChwYXJzZUludChhcmdzWzBdLCAxMCkpO1xuICAgICAgICAgIHJldHVybiBzb3VuZCA/IHNvdW5kLl9sb29wIDogZmFsc2U7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgbG9vcCA9IGFyZ3NbMF07XG4gICAgICAgIGlkID0gcGFyc2VJbnQoYXJnc1sxXSwgMTApO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpZCBpcyBwYXNzZWQsIGdldCBhbGwgSUQncyB0byBiZSBsb29wZWQuXG4gICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgICAgZm9yICh2YXIgaT0wOyBpPGlkcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZHNbaV0pO1xuXG4gICAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAgIHNvdW5kLl9sb29wID0gbG9vcDtcbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgc291bmQuX25vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcCA9IGxvb3A7XG4gICAgICAgICAgICBpZiAobG9vcCkge1xuICAgICAgICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcFN0YXJ0ID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wRW5kID0gc291bmQuX3N0b3A7XG5cbiAgICAgICAgICAgICAgLy8gSWYgcGxheWluZywgcmVzdGFydCBwbGF5YmFjayB0byBlbnN1cmUgbG9vcGluZyB1cGRhdGVzLlxuICAgICAgICAgICAgICBpZiAoc2VsZi5wbGF5aW5nKGlkc1tpXSkpIHtcbiAgICAgICAgICAgICAgICBzZWxmLnBhdXNlKGlkc1tpXSwgdHJ1ZSk7XG4gICAgICAgICAgICAgICAgc2VsZi5wbGF5KGlkc1tpXSwgdHJ1ZSk7XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldC9zZXQgdGhlIHBsYXliYWNrIHJhdGUgb2YgYSBzb3VuZC4gVGhpcyBtZXRob2QgY2FuIG9wdGlvbmFsbHkgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgICAqICAgcmF0ZSgpIC0+IFJldHVybnMgdGhlIGZpcnN0IHNvdW5kIG5vZGUncyBjdXJyZW50IHBsYXliYWNrIHJhdGUuXG4gICAgICogICByYXRlKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKiAgIHJhdGUocmF0ZSkgLT4gU2V0cyB0aGUgcGxheWJhY2sgcmF0ZSBvZiBhbGwgc291bmRzIGluIHRoaXMgSG93bCBncm91cC5cbiAgICAgKiAgIHJhdGUocmF0ZSwgaWQpIC0+IFNldHMgdGhlIHBsYXliYWNrIHJhdGUgb2YgcGFzc2VkIHNvdW5kIGlkLlxuICAgICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgcGxheWJhY2sgcmF0ZS5cbiAgICAgKi9cbiAgICByYXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBhcmdzID0gYXJndW1lbnRzO1xuICAgICAgdmFyIHJhdGUsIGlkO1xuXG4gICAgICAvLyBEZXRlcm1pbmUgdGhlIHZhbHVlcyBiYXNlZCBvbiBhcmd1bWVudHMuXG4gICAgICBpZiAoYXJncy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgLy8gV2Ugd2lsbCBzaW1wbHkgcmV0dXJuIHRoZSBjdXJyZW50IHJhdGUgb2YgdGhlIGZpcnN0IG5vZGUuXG4gICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgIH0gZWxzZSBpZiAoYXJncy5sZW5ndGggPT09IDEpIHtcbiAgICAgICAgLy8gRmlyc3QgY2hlY2sgaWYgdGhpcyBpcyBhbiBJRCwgYW5kIGlmIG5vdCwgYXNzdW1lIGl0IGlzIGEgbmV3IHJhdGUgdmFsdWUuXG4gICAgICAgIHZhciBpZHMgPSBzZWxmLl9nZXRTb3VuZElkcygpO1xuICAgICAgICB2YXIgaW5kZXggPSBpZHMuaW5kZXhPZihhcmdzWzBdKTtcbiAgICAgICAgaWYgKGluZGV4ID49IDApIHtcbiAgICAgICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMF0sIDEwKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByYXRlID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICByYXRlID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFVwZGF0ZSB0aGUgcGxheWJhY2sgcmF0ZSBvciByZXR1cm4gdGhlIGN1cnJlbnQgdmFsdWUuXG4gICAgICB2YXIgc291bmQ7XG4gICAgICBpZiAodHlwZW9mIHJhdGUgPT09ICdudW1iZXInKSB7XG4gICAgICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIHBsYXliYWNrIHJhdGUgd2hlbiBjYXBhYmxlLlxuICAgICAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSB7XG4gICAgICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgICAgICBldmVudDogJ3JhdGUnLFxuICAgICAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICAgICAgc2VsZi5yYXRlLmFwcGx5KHNlbGYsIGFyZ3MpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuXG4gICAgICAgICAgcmV0dXJuIHNlbGY7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3VwIHJhdGUuXG4gICAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgc2VsZi5fcmF0ZSA9IHJhdGU7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBVcGRhdGUgb25lIG9yIGFsbCB2b2x1bWVzLlxuICAgICAgICBpZCA9IHNlbGYuX2dldFNvdW5kSWRzKGlkKTtcbiAgICAgICAgZm9yICh2YXIgaT0wOyBpPGlkLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZFtpXSk7XG5cbiAgICAgICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgICAgIC8vIEtlZXAgdHJhY2sgb2Ygb3VyIHBvc2l0aW9uIHdoZW4gdGhlIHJhdGUgY2hhbmdlZCBhbmQgdXBkYXRlIHRoZSBwbGF5YmFja1xuICAgICAgICAgICAgLy8gc3RhcnQgcG9zaXRpb24gc28gd2UgY2FuIHByb3Blcmx5IGFkanVzdCB0aGUgc2VlayBwb3NpdGlvbiBmb3IgdGltZSBlbGFwc2VkLlxuICAgICAgICAgICAgaWYgKHNlbGYucGxheWluZyhpZFtpXSkpIHtcbiAgICAgICAgICAgICAgc291bmQuX3JhdGVTZWVrID0gc2VsZi5zZWVrKGlkW2ldKTtcbiAgICAgICAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IHNlbGYuX3dlYkF1ZGlvID8gSG93bGVyLmN0eC5jdXJyZW50VGltZSA6IHNvdW5kLl9wbGF5U3RhcnQ7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBzb3VuZC5fcmF0ZSA9IHJhdGU7XG5cbiAgICAgICAgICAgIC8vIENoYW5nZSB0aGUgcGxheWJhY2sgcmF0ZS5cbiAgICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiBzb3VuZC5fbm9kZSAmJiBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLnBsYXliYWNrUmF0ZS5zZXRWYWx1ZUF0VGltZShyYXRlLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgIH0gZWxzZSBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgICAgc291bmQuX25vZGUucGxheWJhY2tSYXRlID0gcmF0ZTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgLy8gUmVzZXQgdGhlIHRpbWVycy5cbiAgICAgICAgICAgIHZhciBzZWVrID0gc2VsZi5zZWVrKGlkW2ldKTtcbiAgICAgICAgICAgIHZhciBkdXJhdGlvbiA9ICgoc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzBdICsgc2VsZi5fc3ByaXRlW3NvdW5kLl9zcHJpdGVdWzFdKSAvIDEwMDApIC0gc2VlaztcbiAgICAgICAgICAgIHZhciB0aW1lb3V0ID0gKGR1cmF0aW9uICogMTAwMCkgLyBNYXRoLmFicyhzb3VuZC5fcmF0ZSk7XG5cbiAgICAgICAgICAgIC8vIFN0YXJ0IGEgbmV3IGVuZCB0aW1lciBpZiBzb3VuZCBpcyBhbHJlYWR5IHBsYXlpbmcuXG4gICAgICAgICAgICBpZiAoc2VsZi5fZW5kVGltZXJzW2lkW2ldXSB8fCAhc291bmQuX3BhdXNlZCkge1xuICAgICAgICAgICAgICBzZWxmLl9jbGVhclRpbWVyKGlkW2ldKTtcbiAgICAgICAgICAgICAgc2VsZi5fZW5kVGltZXJzW2lkW2ldXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdyYXRlJywgc291bmQuX2lkKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkKTtcbiAgICAgICAgcmV0dXJuIHNvdW5kID8gc291bmQuX3JhdGUgOiBzZWxmLl9yYXRlO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogR2V0L3NldCB0aGUgc2VlayBwb3NpdGlvbiBvZiBhIHNvdW5kLiBUaGlzIG1ldGhvZCBjYW4gb3B0aW9uYWxseSB0YWtlIDAsIDEgb3IgMiBhcmd1bWVudHMuXG4gICAgICogICBzZWVrKCkgLT4gUmV0dXJucyB0aGUgZmlyc3Qgc291bmQgbm9kZSdzIGN1cnJlbnQgc2VlayBwb3NpdGlvbi5cbiAgICAgKiAgIHNlZWsoaWQpIC0+IFJldHVybnMgdGhlIHNvdW5kIGlkJ3MgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqICAgc2VlayhzZWVrKSAtPiBTZXRzIHRoZSBzZWVrIHBvc2l0aW9uIG9mIHRoZSBmaXJzdCBzb3VuZCBub2RlLlxuICAgICAqICAgc2VlayhzZWVrLCBpZCkgLT4gU2V0cyB0aGUgc2VlayBwb3NpdGlvbiBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAgICogQHJldHVybiB7SG93bC9OdW1iZXJ9IFJldHVybnMgc2VsZiBvciB0aGUgY3VycmVudCBzZWVrIHBvc2l0aW9uLlxuICAgICAqL1xuICAgIHNlZWs6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGFyZ3MgPSBhcmd1bWVudHM7XG4gICAgICB2YXIgc2VlaywgaWQ7XG5cbiAgICAgIC8vIERldGVybWluZSB0aGUgdmFsdWVzIGJhc2VkIG9uIGFyZ3VtZW50cy5cbiAgICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgICAvLyBXZSB3aWxsIHNpbXBseSByZXR1cm4gdGhlIGN1cnJlbnQgcG9zaXRpb24gb2YgdGhlIGZpcnN0IG5vZGUuXG4gICAgICAgIGlmIChzZWxmLl9zb3VuZHMubGVuZ3RoKSB7XG4gICAgICAgICAgaWQgPSBzZWxmLl9zb3VuZHNbMF0uX2lkO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGFyZ3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIC8vIEZpcnN0IGNoZWNrIGlmIHRoaXMgaXMgYW4gSUQsIGFuZCBpZiBub3QsIGFzc3VtZSBpdCBpcyBhIG5ldyBzZWVrIHBvc2l0aW9uLlxuICAgICAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoKTtcbiAgICAgICAgdmFyIGluZGV4ID0gaWRzLmluZGV4T2YoYXJnc1swXSk7XG4gICAgICAgIGlmIChpbmRleCA+PSAwKSB7XG4gICAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzBdLCAxMCk7XG4gICAgICAgIH0gZWxzZSBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCkge1xuICAgICAgICAgIGlkID0gc2VsZi5fc291bmRzWzBdLl9pZDtcbiAgICAgICAgICBzZWVrID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgICBzZWVrID0gcGFyc2VGbG9hdChhcmdzWzBdKTtcbiAgICAgICAgaWQgPSBwYXJzZUludChhcmdzWzFdLCAxMCk7XG4gICAgICB9XG5cbiAgICAgIC8vIElmIHRoZXJlIGlzIG5vIElELCBiYWlsIG91dC5cbiAgICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHJldHVybiAwO1xuICAgICAgfVxuXG4gICAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIHNlZWsgd2hlbiBjYXBhYmxlLlxuICAgICAgaWYgKHR5cGVvZiBzZWVrID09PSAnbnVtYmVyJyAmJiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnIHx8IHNlbGYuX3BsYXlMb2NrKSkge1xuICAgICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgICBldmVudDogJ3NlZWsnLFxuICAgICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICBzZWxmLnNlZWsuYXBwbHkoc2VsZiwgYXJncyk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcblxuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gR2V0IHRoZSBzb3VuZC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICBpZiAodHlwZW9mIHNlZWsgPT09ICdudW1iZXInICYmIHNlZWsgPj0gMCkge1xuICAgICAgICAgIC8vIFBhdXNlIHRoZSBzb3VuZCBhbmQgdXBkYXRlIHBvc2l0aW9uIGZvciByZXN0YXJ0aW5nIHBsYXliYWNrLlxuICAgICAgICAgIHZhciBwbGF5aW5nID0gc2VsZi5wbGF5aW5nKGlkKTtcbiAgICAgICAgICBpZiAocGxheWluZykge1xuICAgICAgICAgICAgc2VsZi5wYXVzZShpZCwgdHJ1ZSk7XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gTW92ZSB0aGUgcG9zaXRpb24gb2YgdGhlIHRyYWNrIGFuZCBjYW5jZWwgdGltZXIuXG4gICAgICAgICAgc291bmQuX3NlZWsgPSBzZWVrO1xuICAgICAgICAgIHNvdW5kLl9lbmRlZCA9IGZhbHNlO1xuICAgICAgICAgIHNlbGYuX2NsZWFyVGltZXIoaWQpO1xuXG4gICAgICAgICAgLy8gVXBkYXRlIHRoZSBzZWVrIHBvc2l0aW9uIGZvciBIVE1MNSBBdWRpby5cbiAgICAgICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvICYmIHNvdW5kLl9ub2RlICYmICFpc05hTihzb3VuZC5fbm9kZS5kdXJhdGlvbikpIHtcbiAgICAgICAgICAgIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lID0gc2VlaztcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBTZWVrIGFuZCBlbWl0IHdoZW4gcmVhZHkuXG4gICAgICAgICAgdmFyIHNlZWtBbmRFbWl0ID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAvLyBSZXN0YXJ0IHRoZSBwbGF5YmFjayBpZiB0aGUgc291bmQgd2FzIHBsYXlpbmcuXG4gICAgICAgICAgICBpZiAocGxheWluZykge1xuICAgICAgICAgICAgICBzZWxmLnBsYXkoaWQsIHRydWUpO1xuICAgICAgICAgICAgfVxuXG4gICAgICAgICAgICBzZWxmLl9lbWl0KCdzZWVrJywgaWQpO1xuICAgICAgICAgIH07XG5cbiAgICAgICAgICAvLyBXYWl0IGZvciB0aGUgcGxheSBsb2NrIHRvIGJlIHVuc2V0IGJlZm9yZSBlbWl0dGluZyAoSFRNTDUgQXVkaW8pLlxuICAgICAgICAgIGlmIChwbGF5aW5nICYmICFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgdmFyIGVtaXRTZWVrID0gZnVuY3Rpb24oKSB7XG4gICAgICAgICAgICAgIGlmICghc2VsZi5fcGxheUxvY2spIHtcbiAgICAgICAgICAgICAgICBzZWVrQW5kRW1pdCgpO1xuICAgICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICAgIHNldFRpbWVvdXQoZW1pdFNlZWssIDApO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9O1xuICAgICAgICAgICAgc2V0VGltZW91dChlbWl0U2VlaywgMCk7XG4gICAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAgIHNlZWtBbmRFbWl0KCk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGlmIChzZWxmLl93ZWJBdWRpbykge1xuICAgICAgICAgICAgdmFyIHJlYWxUaW1lID0gc2VsZi5wbGF5aW5nKGlkKSA/IEhvd2xlci5jdHguY3VycmVudFRpbWUgLSBzb3VuZC5fcGxheVN0YXJ0IDogMDtcbiAgICAgICAgICAgIHZhciByYXRlU2VlayA9IHNvdW5kLl9yYXRlU2VlayA/IHNvdW5kLl9yYXRlU2VlayAtIHNvdW5kLl9zZWVrIDogMDtcbiAgICAgICAgICAgIHJldHVybiBzb3VuZC5fc2VlayArIChyYXRlU2VlayArIHJlYWxUaW1lICogTWF0aC5hYnMoc291bmQuX3JhdGUpKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgcmV0dXJuIHNvdW5kLl9ub2RlLmN1cnJlbnRUaW1lO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogQ2hlY2sgaWYgYSBzcGVjaWZpYyBzb3VuZCBpcyBjdXJyZW50bHkgcGxheWluZyBvciBub3QgKGlmIGlkIGlzIHByb3ZpZGVkKSwgb3IgY2hlY2sgaWYgYXQgbGVhc3Qgb25lIG9mIHRoZSBzb3VuZHMgaW4gdGhlIGdyb3VwIGlzIHBsYXlpbmcgb3Igbm90LlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gIGlkIFRoZSBzb3VuZCBpZCB0byBjaGVjay4gSWYgbm9uZSBpcyBwYXNzZWQsIHRoZSB3aG9sZSBzb3VuZCBncm91cCBpcyBjaGVja2VkLlxuICAgICAqIEByZXR1cm4ge0Jvb2xlYW59IFRydWUgaWYgcGxheWluZyBhbmQgZmFsc2UgaWYgbm90LlxuICAgICAqL1xuICAgIHBsYXlpbmc6IGZ1bmN0aW9uKGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIENoZWNrIHRoZSBwYXNzZWQgc291bmQgSUQgKGlmIGFueSkuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAnbnVtYmVyJykge1xuICAgICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWQpO1xuICAgICAgICByZXR1cm4gc291bmQgPyAhc291bmQuX3BhdXNlZCA6IGZhbHNlO1xuICAgICAgfVxuXG4gICAgICAvLyBPdGhlcndpc2UsIGxvb3AgdGhyb3VnaCBhbGwgc291bmRzIGFuZCBjaGVjayBpZiBhbnkgYXJlIHBsYXlpbmcuXG4gICAgICBmb3IgKHZhciBpPTA7IGk8c2VsZi5fc291bmRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmICghc2VsZi5fc291bmRzW2ldLl9wYXVzZWQpIHtcbiAgICAgICAgICByZXR1cm4gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCB0aGUgZHVyYXRpb24gb2YgdGhpcyBzb3VuZC4gUGFzc2luZyBhIHNvdW5kIGlkIHdpbGwgcmV0dXJuIHRoZSBzcHJpdGUgZHVyYXRpb24uXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgaWQgdG8gY2hlY2suIElmIG5vbmUgaXMgcGFzc2VkLCByZXR1cm4gZnVsbCBzb3VyY2UgZHVyYXRpb24uXG4gICAgICogQHJldHVybiB7TnVtYmVyfSBBdWRpbyBkdXJhdGlvbiBpbiBzZWNvbmRzLlxuICAgICAqL1xuICAgIGR1cmF0aW9uOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGR1cmF0aW9uID0gc2VsZi5fZHVyYXRpb247XG5cbiAgICAgIC8vIElmIHdlIHBhc3MgYW4gSUQsIGdldCB0aGUgc291bmQgYW5kIHJldHVybiB0aGUgc3ByaXRlIGxlbmd0aC5cbiAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICBpZiAoc291bmQpIHtcbiAgICAgICAgZHVyYXRpb24gPSBzZWxmLl9zcHJpdGVbc291bmQuX3Nwcml0ZV1bMV0gLyAxMDAwO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gZHVyYXRpb247XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybnMgdGhlIGN1cnJlbnQgbG9hZGVkIHN0YXRlIG9mIHRoaXMgSG93bC5cbiAgICAgKiBAcmV0dXJuIHtTdHJpbmd9ICd1bmxvYWRlZCcsICdsb2FkaW5nJywgJ2xvYWRlZCdcbiAgICAgKi9cbiAgICBzdGF0ZTogZnVuY3Rpb24oKSB7XG4gICAgICByZXR1cm4gdGhpcy5fc3RhdGU7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFVubG9hZCBhbmQgZGVzdHJveSB0aGUgY3VycmVudCBIb3dsIG9iamVjdC5cbiAgICAgKiBUaGlzIHdpbGwgaW1tZWRpYXRlbHkgc3RvcCBhbGwgc291bmQgaW5zdGFuY2VzIGF0dGFjaGVkIHRvIHRoaXMgZ3JvdXAuXG4gICAgICovXG4gICAgdW5sb2FkOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gU3RvcCBwbGF5aW5nIGFueSBhY3RpdmUgc291bmRzLlxuICAgICAgdmFyIHNvdW5kcyA9IHNlbGYuX3NvdW5kcztcbiAgICAgIGZvciAodmFyIGk9MDsgaTxzb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgLy8gU3RvcCB0aGUgc291bmQgaWYgaXQgaXMgY3VycmVudGx5IHBsYXlpbmcuXG4gICAgICAgIGlmICghc291bmRzW2ldLl9wYXVzZWQpIHtcbiAgICAgICAgICBzZWxmLnN0b3Aoc291bmRzW2ldLl9pZCk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSZW1vdmUgdGhlIHNvdXJjZSBvciBkaXNjb25uZWN0LlxuICAgICAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICAgICAgLy8gU2V0IHRoZSBzb3VyY2UgdG8gMC1zZWNvbmQgc2lsZW5jZSB0byBzdG9wIGFueSBkb3dubG9hZGluZyAoZXhjZXB0IGluIElFKS5cbiAgICAgICAgICBzZWxmLl9jbGVhclNvdW5kKHNvdW5kc1tpXS5fbm9kZSk7XG5cbiAgICAgICAgICAvLyBSZW1vdmUgYW55IGV2ZW50IGxpc3RlbmVycy5cbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZXJyb3InLCBzb3VuZHNbaV0uX2Vycm9yRm4sIGZhbHNlKTtcbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcihIb3dsZXIuX2NhblBsYXlFdmVudCwgc291bmRzW2ldLl9sb2FkRm4sIGZhbHNlKTtcbiAgICAgICAgICBzb3VuZHNbaV0uX25vZGUucmVtb3ZlRXZlbnRMaXN0ZW5lcignZW5kZWQnLCBzb3VuZHNbaV0uX2VuZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgICAvLyBSZWxlYXNlIHRoZSBBdWRpbyBvYmplY3QgYmFjayB0byB0aGUgcG9vbC5cbiAgICAgICAgICBIb3dsZXIuX3JlbGVhc2VIdG1sNUF1ZGlvKHNvdW5kc1tpXS5fbm9kZSk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBFbXB0eSBvdXQgYWxsIG9mIHRoZSBub2Rlcy5cbiAgICAgICAgZGVsZXRlIHNvdW5kc1tpXS5fbm9kZTtcblxuICAgICAgICAvLyBNYWtlIHN1cmUgYWxsIHRpbWVycyBhcmUgY2xlYXJlZCBvdXQuXG4gICAgICAgIHNlbGYuX2NsZWFyVGltZXIoc291bmRzW2ldLl9pZCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFJlbW92ZSB0aGUgcmVmZXJlbmNlcyBpbiB0aGUgZ2xvYmFsIEhvd2xlciBvYmplY3QuXG4gICAgICB2YXIgaW5kZXggPSBIb3dsZXIuX2hvd2xzLmluZGV4T2Yoc2VsZik7XG4gICAgICBpZiAoaW5kZXggPj0gMCkge1xuICAgICAgICBIb3dsZXIuX2hvd2xzLnNwbGljZShpbmRleCwgMSk7XG4gICAgICB9XG5cbiAgICAgIC8vIERlbGV0ZSB0aGlzIHNvdW5kIGZyb20gdGhlIGNhY2hlIChpZiBubyBvdGhlciBIb3dsIGlzIHVzaW5nIGl0KS5cbiAgICAgIHZhciByZW1DYWNoZSA9IHRydWU7XG4gICAgICBmb3IgKGk9MDsgaTxIb3dsZXIuX2hvd2xzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGlmIChIb3dsZXIuX2hvd2xzW2ldLl9zcmMgPT09IHNlbGYuX3NyYyB8fCBzZWxmLl9zcmMuaW5kZXhPZihIb3dsZXIuX2hvd2xzW2ldLl9zcmMpID49IDApIHtcbiAgICAgICAgICByZW1DYWNoZSA9IGZhbHNlO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGlmIChjYWNoZSAmJiByZW1DYWNoZSkge1xuICAgICAgICBkZWxldGUgY2FjaGVbc2VsZi5fc3JjXTtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xlYXIgZ2xvYmFsIGVycm9ycy5cbiAgICAgIEhvd2xlci5ub0F1ZGlvID0gZmFsc2U7XG5cbiAgICAgIC8vIENsZWFyIG91dCBgc2VsZmAuXG4gICAgICBzZWxmLl9zdGF0ZSA9ICd1bmxvYWRlZCc7XG4gICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgIHNlbGYgPSBudWxsO1xuXG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTGlzdGVuIHRvIGEgY3VzdG9tIGV2ZW50LlxuICAgICAqIEBwYXJhbSAge1N0cmluZ30gICBldmVudCBFdmVudCBuYW1lLlxuICAgICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBmbiAgICBMaXN0ZW5lciB0byBjYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgbGlzdGVuIHRvIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgb25jZSAgKElOVEVSTkFMKSBNYXJrcyBldmVudCB0byBmaXJlIG9ubHkgb25jZS5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9uOiBmdW5jdGlvbihldmVudCwgZm4sIGlkLCBvbmNlKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgZXZlbnRzID0gc2VsZlsnX29uJyArIGV2ZW50XTtcblxuICAgICAgaWYgKHR5cGVvZiBmbiA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgICBldmVudHMucHVzaChvbmNlID8ge2lkOiBpZCwgZm46IGZuLCBvbmNlOiBvbmNlfSA6IHtpZDogaWQsIGZuOiBmbn0pO1xuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmVtb3ZlIGEgY3VzdG9tIGV2ZW50LiBDYWxsIHdpdGhvdXQgcGFyYW1ldGVycyB0byByZW1vdmUgYWxsIGV2ZW50cy5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gcmVtb3ZlLiBMZWF2ZSBlbXB0eSB0byByZW1vdmUgYWxsLlxuICAgICAqIEBwYXJhbSAge051bWJlcn0gICBpZCAgICAob3B0aW9uYWwpIE9ubHkgcmVtb3ZlIGV2ZW50cyBmb3IgdGhpcyBzb3VuZC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIG9mZjogZnVuY3Rpb24oZXZlbnQsIGZuLCBpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG4gICAgICB2YXIgaSA9IDA7XG5cbiAgICAgIC8vIEFsbG93IHBhc3NpbmcganVzdCBhbiBldmVudCBhbmQgSUQuXG4gICAgICBpZiAodHlwZW9mIGZuID09PSAnbnVtYmVyJykge1xuICAgICAgICBpZCA9IGZuO1xuICAgICAgICBmbiA9IG51bGw7XG4gICAgICB9XG5cbiAgICAgIGlmIChmbiB8fCBpZCkge1xuICAgICAgICAvLyBMb29wIHRocm91Z2ggZXZlbnQgc3RvcmUgYW5kIHJlbW92ZSB0aGUgcGFzc2VkIGZ1bmN0aW9uLlxuICAgICAgICBmb3IgKGk9MDsgaTxldmVudHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICB2YXIgaXNJZCA9IChpZCA9PT0gZXZlbnRzW2ldLmlkKTtcbiAgICAgICAgICBpZiAoZm4gPT09IGV2ZW50c1tpXS5mbiAmJiBpc0lkIHx8ICFmbiAmJiBpc0lkKSB7XG4gICAgICAgICAgICBldmVudHMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgICAgYnJlYWs7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGV2ZW50KSB7XG4gICAgICAgIC8vIENsZWFyIG91dCBhbGwgZXZlbnRzIG9mIHRoaXMgdHlwZS5cbiAgICAgICAgc2VsZlsnX29uJyArIGV2ZW50XSA9IFtdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gQ2xlYXIgb3V0IGFsbCBldmVudHMgb2YgZXZlcnkgdHlwZS5cbiAgICAgICAgdmFyIGtleXMgPSBPYmplY3Qua2V5cyhzZWxmKTtcbiAgICAgICAgZm9yIChpPTA7IGk8a2V5cy5sZW5ndGg7IGkrKykge1xuICAgICAgICAgIGlmICgoa2V5c1tpXS5pbmRleE9mKCdfb24nKSA9PT0gMCkgJiYgQXJyYXkuaXNBcnJheShzZWxmW2tleXNbaV1dKSkge1xuICAgICAgICAgICAgc2VsZltrZXlzW2ldXSA9IFtdO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTGlzdGVuIHRvIGEgY3VzdG9tIGV2ZW50IGFuZCByZW1vdmUgaXQgb25jZSBmaXJlZC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9ICAgZXZlbnQgRXZlbnQgbmFtZS5cbiAgICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gZm4gICAgTGlzdGVuZXIgdG8gY2FsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9ICAgaWQgICAgKG9wdGlvbmFsKSBPbmx5IGxpc3RlbiB0byBldmVudHMgZm9yIHRoaXMgc291bmQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBvbmNlOiBmdW5jdGlvbihldmVudCwgZm4sIGlkKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAgIC8vIFNldHVwIHRoZSBldmVudCBsaXN0ZW5lci5cbiAgICAgIHNlbGYub24oZXZlbnQsIGZuLCBpZCwgMSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBFbWl0IGFsbCBldmVudHMgb2YgYSBzcGVjaWZpYyB0eXBlIGFuZCBwYXNzIHRoZSBzb3VuZCBpZC5cbiAgICAgKiBAcGFyYW0gIHtTdHJpbmd9IGV2ZW50IEV2ZW50IG5hbWUuXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAgICBTb3VuZCBJRC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IG1zZyAgIE1lc3NhZ2UgdG8gZ28gd2l0aCBldmVudC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9lbWl0OiBmdW5jdGlvbihldmVudCwgaWQsIG1zZykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGV2ZW50cyA9IHNlbGZbJ19vbicgKyBldmVudF07XG5cbiAgICAgIC8vIExvb3AgdGhyb3VnaCBldmVudCBzdG9yZSBhbmQgZmlyZSBhbGwgZnVuY3Rpb25zLlxuICAgICAgZm9yICh2YXIgaT1ldmVudHMubGVuZ3RoLTE7IGk+PTA7IGktLSkge1xuICAgICAgICAvLyBPbmx5IGZpcmUgdGhlIGxpc3RlbmVyIGlmIHRoZSBjb3JyZWN0IElEIGlzIHVzZWQuXG4gICAgICAgIGlmICghZXZlbnRzW2ldLmlkIHx8IGV2ZW50c1tpXS5pZCA9PT0gaWQgfHwgZXZlbnQgPT09ICdsb2FkJykge1xuICAgICAgICAgIHNldFRpbWVvdXQoZnVuY3Rpb24oZm4pIHtcbiAgICAgICAgICAgIGZuLmNhbGwodGhpcywgaWQsIG1zZyk7XG4gICAgICAgICAgfS5iaW5kKHNlbGYsIGV2ZW50c1tpXS5mbiksIDApO1xuXG4gICAgICAgICAgLy8gSWYgdGhpcyBldmVudCB3YXMgc2V0dXAgd2l0aCBgb25jZWAsIHJlbW92ZSBpdC5cbiAgICAgICAgICBpZiAoZXZlbnRzW2ldLm9uY2UpIHtcbiAgICAgICAgICAgIHNlbGYub2ZmKGV2ZW50LCBldmVudHNbaV0uZm4sIGV2ZW50c1tpXS5pZCk7XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIFBhc3MgdGhlIGV2ZW50IHR5cGUgaW50byBsb2FkIHF1ZXVlIHNvIHRoYXQgaXQgY2FuIGNvbnRpbnVlIHN0ZXBwaW5nLlxuICAgICAgc2VsZi5fbG9hZFF1ZXVlKGV2ZW50KTtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFF1ZXVlIG9mIGFjdGlvbnMgaW5pdGlhdGVkIGJlZm9yZSB0aGUgc291bmQgaGFzIGxvYWRlZC5cbiAgICAgKiBUaGVzZSB3aWxsIGJlIGNhbGxlZCBpbiBzZXF1ZW5jZSwgd2l0aCB0aGUgbmV4dCBvbmx5IGZpcmluZ1xuICAgICAqIGFmdGVyIHRoZSBwcmV2aW91cyBoYXMgZmluaXNoZWQgZXhlY3V0aW5nIChldmVuIGlmIGFzeW5jIGxpa2UgcGxheSkuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfbG9hZFF1ZXVlOiBmdW5jdGlvbihldmVudCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAoc2VsZi5fcXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgICB2YXIgdGFzayA9IHNlbGYuX3F1ZXVlWzBdO1xuXG4gICAgICAgIC8vIFJlbW92ZSB0aGlzIHRhc2sgaWYgYSBtYXRjaGluZyBldmVudCB3YXMgcGFzc2VkLlxuICAgICAgICBpZiAodGFzay5ldmVudCA9PT0gZXZlbnQpIHtcbiAgICAgICAgICBzZWxmLl9xdWV1ZS5zaGlmdCgpO1xuICAgICAgICAgIHNlbGYuX2xvYWRRdWV1ZSgpO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gUnVuIHRoZSB0YXNrIGlmIG5vIGV2ZW50IHR5cGUgaXMgcGFzc2VkLlxuICAgICAgICBpZiAoIWV2ZW50KSB7XG4gICAgICAgICAgdGFzay5hY3Rpb24oKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogRmlyZWQgd2hlbiBwbGF5YmFjayBlbmRzIGF0IHRoZSBlbmQgb2YgdGhlIGR1cmF0aW9uLlxuICAgICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBUaGUgc291bmQgb2JqZWN0IHRvIHdvcmsgd2l0aC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9lbmRlZDogZnVuY3Rpb24oc291bmQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBzcHJpdGUgPSBzb3VuZC5fc3ByaXRlO1xuXG4gICAgICAvLyBJZiB3ZSBhcmUgdXNpbmcgSUUgYW5kIHRoZXJlIHdhcyBuZXR3b3JrIGxhdGVuY3kgd2UgbWF5IGJlIGNsaXBwaW5nXG4gICAgICAvLyBhdWRpbyBiZWZvcmUgaXQgY29tcGxldGVzIHBsYXlpbmcuIExldHMgY2hlY2sgdGhlIG5vZGUgdG8gbWFrZSBzdXJlIGl0XG4gICAgICAvLyBiZWxpZXZlcyBpdCBoYXMgY29tcGxldGVkLCBiZWZvcmUgZW5kaW5nIHRoZSBwbGF5YmFjay5cbiAgICAgIGlmICghc2VsZi5fd2ViQXVkaW8gJiYgc291bmQuX25vZGUgJiYgIXNvdW5kLl9ub2RlLnBhdXNlZCAmJiAhc291bmQuX25vZGUuZW5kZWQgJiYgc291bmQuX25vZGUuY3VycmVudFRpbWUgPCBzb3VuZC5fc3RvcCkge1xuICAgICAgICBzZXRUaW1lb3V0KHNlbGYuX2VuZGVkLmJpbmQoc2VsZiwgc291bmQpLCAxMDApO1xuICAgICAgICByZXR1cm4gc2VsZjtcbiAgICAgIH1cblxuICAgICAgLy8gU2hvdWxkIHRoaXMgc291bmQgbG9vcD9cbiAgICAgIHZhciBsb29wID0gISEoc291bmQuX2xvb3AgfHwgc2VsZi5fc3ByaXRlW3Nwcml0ZV1bMl0pO1xuXG4gICAgICAvLyBGaXJlIHRoZSBlbmRlZCBldmVudC5cbiAgICAgIHNlbGYuX2VtaXQoJ2VuZCcsIHNvdW5kLl9pZCk7XG5cbiAgICAgIC8vIFJlc3RhcnQgdGhlIHBsYXliYWNrIGZvciBIVE1MNSBBdWRpbyBsb29wLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiBsb29wKSB7XG4gICAgICAgIHNlbGYuc3RvcChzb3VuZC5faWQsIHRydWUpLnBsYXkoc291bmQuX2lkKTtcbiAgICAgIH1cblxuICAgICAgLy8gUmVzdGFydCB0aGlzIHRpbWVyIGlmIG9uIGEgV2ViIEF1ZGlvIGxvb3AuXG4gICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgbG9vcCkge1xuICAgICAgICBzZWxmLl9lbWl0KCdwbGF5Jywgc291bmQuX2lkKTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgc291bmQuX3BsYXlTdGFydCA9IEhvd2xlci5jdHguY3VycmVudFRpbWU7XG5cbiAgICAgICAgdmFyIHRpbWVvdXQgPSAoKHNvdW5kLl9zdG9wIC0gc291bmQuX3N0YXJ0KSAqIDEwMDApIC8gTWF0aC5hYnMoc291bmQuX3JhdGUpO1xuICAgICAgICBzZWxmLl9lbmRUaW1lcnNbc291bmQuX2lkXSA9IHNldFRpbWVvdXQoc2VsZi5fZW5kZWQuYmluZChzZWxmLCBzb3VuZCksIHRpbWVvdXQpO1xuICAgICAgfVxuXG4gICAgICAvLyBNYXJrIHRoZSBub2RlIGFzIHBhdXNlZC5cbiAgICAgIGlmIChzZWxmLl93ZWJBdWRpbyAmJiAhbG9vcCkge1xuICAgICAgICBzb3VuZC5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgc291bmQuX2VuZGVkID0gdHJ1ZTtcbiAgICAgICAgc291bmQuX3NlZWsgPSBzb3VuZC5fc3RhcnQgfHwgMDtcbiAgICAgICAgc291bmQuX3JhdGVTZWVrID0gMDtcbiAgICAgICAgc2VsZi5fY2xlYXJUaW1lcihzb3VuZC5faWQpO1xuXG4gICAgICAgIC8vIENsZWFuIHVwIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAgICBzZWxmLl9jbGVhbkJ1ZmZlcihzb3VuZC5fbm9kZSk7XG5cbiAgICAgICAgLy8gQXR0ZW1wdCB0byBhdXRvLXN1c3BlbmQgQXVkaW9Db250ZXh0IGlmIG5vIHNvdW5kcyBhcmUgc3RpbGwgcGxheWluZy5cbiAgICAgICAgSG93bGVyLl9hdXRvU3VzcGVuZCgpO1xuICAgICAgfVxuXG4gICAgICAvLyBXaGVuIHVzaW5nIGEgc3ByaXRlLCBlbmQgdGhlIHRyYWNrLlxuICAgICAgaWYgKCFzZWxmLl93ZWJBdWRpbyAmJiAhbG9vcCkge1xuICAgICAgICBzZWxmLnN0b3Aoc291bmQuX2lkLCB0cnVlKTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIENsZWFyIHRoZSBlbmQgdGltZXIgZm9yIGEgc291bmQgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7TnVtYmVyfSBpZCBUaGUgc291bmQgSUQuXG4gICAgICogQHJldHVybiB7SG93bH1cbiAgICAgKi9cbiAgICBfY2xlYXJUaW1lcjogZnVuY3Rpb24oaWQpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgaWYgKHNlbGYuX2VuZFRpbWVyc1tpZF0pIHtcbiAgICAgICAgLy8gQ2xlYXIgdGhlIHRpbWVvdXQgb3IgcmVtb3ZlIHRoZSBlbmRlZCBsaXN0ZW5lci5cbiAgICAgICAgaWYgKHR5cGVvZiBzZWxmLl9lbmRUaW1lcnNbaWRdICE9PSAnZnVuY3Rpb24nKSB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHNlbGYuX2VuZFRpbWVyc1tpZF0pO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHZhciBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChpZCk7XG4gICAgICAgICAgaWYgKHNvdW5kICYmIHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICBzb3VuZC5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZFRpbWVyc1tpZF0sIGZhbHNlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICBkZWxldGUgc2VsZi5fZW5kVGltZXJzW2lkXTtcbiAgICAgIH1cblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIFJldHVybiB0aGUgc291bmQgaWRlbnRpZmllZCBieSB0aGlzIElELCBvciByZXR1cm4gbnVsbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIFNvdW5kIElEXG4gICAgICogQHJldHVybiB7T2JqZWN0fSAgICBTb3VuZCBvYmplY3Qgb3IgbnVsbC5cbiAgICAgKi9cbiAgICBfc291bmRCeUlkOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBMb29wIHRocm91Z2ggYWxsIHNvdW5kcyBhbmQgZmluZCB0aGUgb25lIHdpdGggdGhpcyBJRC5cbiAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKGlkID09PSBzZWxmLl9zb3VuZHNbaV0uX2lkKSB7XG4gICAgICAgICAgcmV0dXJuIHNlbGYuX3NvdW5kc1tpXTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUmV0dXJuIGFuIGluYWN0aXZlIHNvdW5kIGZyb20gdGhlIHBvb2wgb3IgY3JlYXRlIGEgbmV3IG9uZS5cbiAgICAgKiBAcmV0dXJuIHtTb3VuZH0gU291bmQgcGxheWJhY2sgb2JqZWN0LlxuICAgICAqL1xuICAgIF9pbmFjdGl2ZVNvdW5kOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgc2VsZi5fZHJhaW4oKTtcblxuICAgICAgLy8gRmluZCB0aGUgZmlyc3QgaW5hY3RpdmUgbm9kZSB0byByZWN5Y2xlLlxuICAgICAgZm9yICh2YXIgaT0wOyBpPHNlbGYuX3NvdW5kcy5sZW5ndGg7IGkrKykge1xuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIHJldHVybiBzZWxmLl9zb3VuZHNbaV0ucmVzZXQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBJZiBubyBpbmFjdGl2ZSBub2RlIHdhcyBmb3VuZCwgY3JlYXRlIGEgbmV3IG9uZS5cbiAgICAgIHJldHVybiBuZXcgU291bmQoc2VsZik7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIERyYWluIGV4Y2VzcyBpbmFjdGl2ZSBzb3VuZHMgZnJvbSB0aGUgcG9vbC5cbiAgICAgKi9cbiAgICBfZHJhaW46IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIGxpbWl0ID0gc2VsZi5fcG9vbDtcbiAgICAgIHZhciBjbnQgPSAwO1xuICAgICAgdmFyIGkgPSAwO1xuXG4gICAgICAvLyBJZiB0aGVyZSBhcmUgbGVzcyBzb3VuZHMgdGhhbiB0aGUgbWF4IHBvb2wgc2l6ZSwgd2UgYXJlIGRvbmUuXG4gICAgICBpZiAoc2VsZi5fc291bmRzLmxlbmd0aCA8IGxpbWl0KSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ291bnQgdGhlIG51bWJlciBvZiBpbmFjdGl2ZSBzb3VuZHMuXG4gICAgICBmb3IgKGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgaWYgKHNlbGYuX3NvdW5kc1tpXS5fZW5kZWQpIHtcbiAgICAgICAgICBjbnQrKztcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBSZW1vdmUgZXhjZXNzIGluYWN0aXZlIHNvdW5kcywgZ29pbmcgaW4gcmV2ZXJzZSBvcmRlci5cbiAgICAgIGZvciAoaT1zZWxmLl9zb3VuZHMubGVuZ3RoIC0gMTsgaT49MDsgaS0tKSB7XG4gICAgICAgIGlmIChjbnQgPD0gbGltaXQpIHtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoc2VsZi5fc291bmRzW2ldLl9lbmRlZCkge1xuICAgICAgICAgIC8vIERpc2Nvbm5lY3QgdGhlIGF1ZGlvIHNvdXJjZSB3aGVuIHVzaW5nIFdlYiBBdWRpby5cbiAgICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8gJiYgc2VsZi5fc291bmRzW2ldLl9ub2RlKSB7XG4gICAgICAgICAgICBzZWxmLl9zb3VuZHNbaV0uX25vZGUuZGlzY29ubmVjdCgwKTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICAvLyBSZW1vdmUgc291bmRzIHVudGlsIHdlIGhhdmUgdGhlIHBvb2wgc2l6ZS5cbiAgICAgICAgICBzZWxmLl9zb3VuZHMuc3BsaWNlKGksIDEpO1xuICAgICAgICAgIGNudC0tO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEdldCBhbGwgSUQncyBmcm9tIHRoZSBzb3VuZHMgcG9vbC5cbiAgICAgKiBAcGFyYW0gIHtOdW1iZXJ9IGlkIE9ubHkgcmV0dXJuIG9uZSBJRCBpZiBvbmUgaXMgcGFzc2VkLlxuICAgICAqIEByZXR1cm4ge0FycmF5fSAgICBBcnJheSBvZiBJRHMuXG4gICAgICovXG4gICAgX2dldFNvdW5kSWRzOiBmdW5jdGlvbihpZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgICB2YXIgaWRzID0gW107XG4gICAgICAgIGZvciAodmFyIGk9MDsgaTxzZWxmLl9zb3VuZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgICBpZHMucHVzaChzZWxmLl9zb3VuZHNbaV0uX2lkKTtcbiAgICAgICAgfVxuXG4gICAgICAgIHJldHVybiBpZHM7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gW2lkXTtcbiAgICAgIH1cbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogTG9hZCB0aGUgc291bmQgYmFjayBpbnRvIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAqIEBwYXJhbSAge1NvdW5kfSBzb3VuZCBUaGUgc291bmQgb2JqZWN0IHRvIHdvcmsgd2l0aC5cbiAgICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgICAqL1xuICAgIF9yZWZyZXNoQnVmZmVyOiBmdW5jdGlvbihzb3VuZCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB0aGUgYnVmZmVyIHNvdXJjZSBmb3IgcGxheWJhY2suXG4gICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UgPSBIb3dsZXIuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmJ1ZmZlciA9IGNhY2hlW3NlbGYuX3NyY107XG5cbiAgICAgIC8vIENvbm5lY3QgdG8gdGhlIGNvcnJlY3Qgbm9kZS5cbiAgICAgIGlmIChzb3VuZC5fcGFubmVyKSB7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5jb25uZWN0KHNvdW5kLl9wYW5uZXIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmNvbm5lY3Qoc291bmQuX25vZGUpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZXR1cCBsb29waW5nIGFuZCBwbGF5YmFjayByYXRlLlxuICAgICAgc291bmQuX25vZGUuYnVmZmVyU291cmNlLmxvb3AgPSBzb3VuZC5fbG9vcDtcbiAgICAgIGlmIChzb3VuZC5fbG9vcCkge1xuICAgICAgICBzb3VuZC5fbm9kZS5idWZmZXJTb3VyY2UubG9vcFN0YXJ0ID0gc291bmQuX3N0YXJ0IHx8IDA7XG4gICAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5sb29wRW5kID0gc291bmQuX3N0b3AgfHwgMDtcbiAgICAgIH1cbiAgICAgIHNvdW5kLl9ub2RlLmJ1ZmZlclNvdXJjZS5wbGF5YmFja1JhdGUuc2V0VmFsdWVBdFRpbWUoc291bmQuX3JhdGUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogUHJldmVudCBtZW1vcnkgbGVha3MgYnkgY2xlYW5pbmcgdXAgdGhlIGJ1ZmZlciBzb3VyY2UgYWZ0ZXIgcGxheWJhY2suXG4gICAgICogQHBhcmFtICB7T2JqZWN0fSBub2RlIFNvdW5kJ3MgYXVkaW8gbm9kZSBjb250YWluaW5nIHRoZSBidWZmZXIgc291cmNlLlxuICAgICAqIEByZXR1cm4ge0hvd2x9XG4gICAgICovXG4gICAgX2NsZWFuQnVmZmVyOiBmdW5jdGlvbihub2RlKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgaXNJT1MgPSBIb3dsZXIuX25hdmlnYXRvciAmJiBIb3dsZXIuX25hdmlnYXRvci52ZW5kb3IuaW5kZXhPZignQXBwbGUnKSA+PSAwO1xuXG4gICAgICBpZiAoIW5vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgIHJldHVybiBzZWxmO1xuICAgICAgfVxuXG4gICAgICBpZiAoSG93bGVyLl9zY3JhdGNoQnVmZmVyICYmIG5vZGUuYnVmZmVyU291cmNlKSB7XG4gICAgICAgIG5vZGUuYnVmZmVyU291cmNlLm9uZW5kZWQgPSBudWxsO1xuICAgICAgICBub2RlLmJ1ZmZlclNvdXJjZS5kaXNjb25uZWN0KDApO1xuICAgICAgICBpZiAoaXNJT1MpIHtcbiAgICAgICAgICB0cnkgeyBub2RlLmJ1ZmZlclNvdXJjZS5idWZmZXIgPSBIb3dsZXIuX3NjcmF0Y2hCdWZmZXI7IH0gY2F0Y2goZSkge31cbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgbm9kZS5idWZmZXJTb3VyY2UgPSBudWxsO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9LFxuXG4gICAgLyoqXG4gICAgICogU2V0IHRoZSBzb3VyY2UgdG8gYSAwLXNlY29uZCBzaWxlbmNlIHRvIHN0b3AgYW55IGRvd25sb2FkaW5nIChleGNlcHQgaW4gSUUpLlxuICAgICAqIEBwYXJhbSAge09iamVjdH0gbm9kZSBBdWRpbyBub2RlIHRvIGNsZWFyLlxuICAgICAqL1xuICAgIF9jbGVhclNvdW5kOiBmdW5jdGlvbihub2RlKSB7XG4gICAgICB2YXIgY2hlY2tJRSA9IC9NU0lFIHxUcmlkZW50XFwvLy50ZXN0KEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLnVzZXJBZ2VudCk7XG4gICAgICBpZiAoIWNoZWNrSUUpIHtcbiAgICAgICAgbm9kZS5zcmMgPSAnZGF0YTphdWRpby93YXY7YmFzZTY0LFVrbEdSaWdBQUFCWFFWWkZabTEwSUJJQUFBQUJBQUVBUkt3QUFJaFlBUUFDQUJBQUFBQmtZWFJoQWdBQUFBRUEnO1xuICAgICAgfVxuICAgIH1cbiAgfTtcblxuICAvKiogU2luZ2xlIFNvdW5kIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIFNldHVwIHRoZSBzb3VuZCBvYmplY3QsIHdoaWNoIGVhY2ggbm9kZSBhdHRhY2hlZCB0byBhIEhvd2wgZ3JvdXAgaXMgY29udGFpbmVkIGluLlxuICAgKiBAcGFyYW0ge09iamVjdH0gaG93bCBUaGUgSG93bCBwYXJlbnQgZ3JvdXAuXG4gICAqL1xuICB2YXIgU291bmQgPSBmdW5jdGlvbihob3dsKSB7XG4gICAgdGhpcy5fcGFyZW50ID0gaG93bDtcbiAgICB0aGlzLmluaXQoKTtcbiAgfTtcbiAgU291bmQucHJvdG90eXBlID0ge1xuICAgIC8qKlxuICAgICAqIEluaXRpYWxpemUgYSBuZXcgU291bmQgb2JqZWN0LlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIGluaXQ6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gU2V0dXAgdGhlIGRlZmF1bHQgcGFyYW1ldGVycy5cbiAgICAgIHNlbGYuX211dGVkID0gcGFyZW50Ll9tdXRlZDtcbiAgICAgIHNlbGYuX2xvb3AgPSBwYXJlbnQuX2xvb3A7XG4gICAgICBzZWxmLl92b2x1bWUgPSBwYXJlbnQuX3ZvbHVtZTtcbiAgICAgIHNlbGYuX3JhdGUgPSBwYXJlbnQuX3JhdGU7XG4gICAgICBzZWxmLl9zZWVrID0gMDtcbiAgICAgIHNlbGYuX3BhdXNlZCA9IHRydWU7XG4gICAgICBzZWxmLl9lbmRlZCA9IHRydWU7XG4gICAgICBzZWxmLl9zcHJpdGUgPSAnX19kZWZhdWx0JztcblxuICAgICAgLy8gR2VuZXJhdGUgYSB1bmlxdWUgSUQgZm9yIHRoaXMgc291bmQuXG4gICAgICBzZWxmLl9pZCA9ICsrSG93bGVyLl9jb3VudGVyO1xuXG4gICAgICAvLyBBZGQgaXRzZWxmIHRvIHRoZSBwYXJlbnQncyBwb29sLlxuICAgICAgcGFyZW50Ll9zb3VuZHMucHVzaChzZWxmKTtcblxuICAgICAgLy8gQ3JlYXRlIHRoZSBuZXcgbm9kZS5cbiAgICAgIHNlbGYuY3JlYXRlKCk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBDcmVhdGUgYW5kIHNldHVwIGEgbmV3IHNvdW5kIG9iamVjdCwgd2hldGhlciBIVE1MNSBBdWRpbyBvciBXZWIgQXVkaW8uXG4gICAgICogQHJldHVybiB7U291bmR9XG4gICAgICovXG4gICAgY3JlYXRlOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG4gICAgICB2YXIgdm9sdW1lID0gKEhvd2xlci5fbXV0ZWQgfHwgc2VsZi5fbXV0ZWQgfHwgc2VsZi5fcGFyZW50Ll9tdXRlZCkgPyAwIDogc2VsZi5fdm9sdW1lO1xuXG4gICAgICBpZiAocGFyZW50Ll93ZWJBdWRpbykge1xuICAgICAgICAvLyBDcmVhdGUgdGhlIGdhaW4gbm9kZSBmb3IgY29udHJvbGxpbmcgdm9sdW1lICh0aGUgc291cmNlIHdpbGwgY29ubmVjdCB0byB0aGlzKS5cbiAgICAgICAgc2VsZi5fbm9kZSA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVHYWluID09PSAndW5kZWZpbmVkJykgPyBIb3dsZXIuY3R4LmNyZWF0ZUdhaW5Ob2RlKCkgOiBIb3dsZXIuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc2VsZi5fbm9kZS5nYWluLnNldFZhbHVlQXRUaW1lKHZvbHVtZSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNlbGYuX25vZGUucGF1c2VkID0gdHJ1ZTtcbiAgICAgICAgc2VsZi5fbm9kZS5jb25uZWN0KEhvd2xlci5tYXN0ZXJHYWluKTtcbiAgICAgIH0gZWxzZSBpZiAoIUhvd2xlci5ub0F1ZGlvKSB7XG4gICAgICAgIC8vIEdldCBhbiB1bmxvY2tlZCBBdWRpbyBvYmplY3QgZnJvbSB0aGUgcG9vbC5cbiAgICAgICAgc2VsZi5fbm9kZSA9IEhvd2xlci5fb2J0YWluSHRtbDVBdWRpbygpO1xuXG4gICAgICAgIC8vIExpc3RlbiBmb3IgZXJyb3JzIChodHRwOi8vZGV2LnczLm9yZy9odG1sNS9zcGVjLWF1dGhvci12aWV3L3NwZWMuaHRtbCNtZWRpYWVycm9yKS5cbiAgICAgICAgc2VsZi5fZXJyb3JGbiA9IHNlbGYuX2Vycm9yTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlcnJvcicsIHNlbGYuX2Vycm9yRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yICdjYW5wbGF5dGhyb3VnaCcgZXZlbnQgdG8gbGV0IHVzIGtub3cgdGhlIHNvdW5kIGlzIHJlYWR5LlxuICAgICAgICBzZWxmLl9sb2FkRm4gPSBzZWxmLl9sb2FkTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKEhvd2xlci5fY2FuUGxheUV2ZW50LCBzZWxmLl9sb2FkRm4sIGZhbHNlKTtcblxuICAgICAgICAvLyBMaXN0ZW4gZm9yIHRoZSAnZW5kZWQnIGV2ZW50IG9uIHRoZSBzb3VuZCB0byBhY2NvdW50IGZvciBlZGdlLWNhc2Ugd2hlcmVcbiAgICAgICAgLy8gYSBmaW5pdGUgc291bmQgaGFzIGEgZHVyYXRpb24gb2YgSW5maW5pdHkuXG4gICAgICAgIHNlbGYuX2VuZEZuID0gc2VsZi5fZW5kTGlzdGVuZXIuYmluZChzZWxmKTtcbiAgICAgICAgc2VsZi5fbm9kZS5hZGRFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZEZuLCBmYWxzZSk7XG5cbiAgICAgICAgLy8gU2V0dXAgdGhlIG5ldyBhdWRpbyBub2RlLlxuICAgICAgICBzZWxmLl9ub2RlLnNyYyA9IHBhcmVudC5fc3JjO1xuICAgICAgICBzZWxmLl9ub2RlLnByZWxvYWQgPSBwYXJlbnQuX3ByZWxvYWQgPT09IHRydWUgPyAnYXV0bycgOiBwYXJlbnQuX3ByZWxvYWQ7XG4gICAgICAgIHNlbGYuX25vZGUudm9sdW1lID0gdm9sdW1lICogSG93bGVyLnZvbHVtZSgpO1xuXG4gICAgICAgIC8vIEJlZ2luIGxvYWRpbmcgdGhlIHNvdXJjZS5cbiAgICAgICAgc2VsZi5fbm9kZS5sb2FkKCk7XG4gICAgICB9XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBSZXNldCB0aGUgcGFyYW1ldGVycyBvZiB0aGlzIHNvdW5kIHRvIHRoZSBvcmlnaW5hbCBzdGF0ZSAoZm9yIHJlY3ljbGUpLlxuICAgICAqIEByZXR1cm4ge1NvdW5kfVxuICAgICAqL1xuICAgIHJlc2V0OiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJlc2V0IGFsbCBvZiB0aGUgcGFyYW1ldGVycyBvZiB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5fbXV0ZWQgPSBwYXJlbnQuX211dGVkO1xuICAgICAgc2VsZi5fbG9vcCA9IHBhcmVudC5fbG9vcDtcbiAgICAgIHNlbGYuX3ZvbHVtZSA9IHBhcmVudC5fdm9sdW1lO1xuICAgICAgc2VsZi5fcmF0ZSA9IHBhcmVudC5fcmF0ZTtcbiAgICAgIHNlbGYuX3NlZWsgPSAwO1xuICAgICAgc2VsZi5fcmF0ZVNlZWsgPSAwO1xuICAgICAgc2VsZi5fcGF1c2VkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX2VuZGVkID0gdHJ1ZTtcbiAgICAgIHNlbGYuX3Nwcml0ZSA9ICdfX2RlZmF1bHQnO1xuXG4gICAgICAvLyBHZW5lcmF0ZSBhIG5ldyBJRCBzbyB0aGF0IGl0IGlzbid0IGNvbmZ1c2VkIHdpdGggdGhlIHByZXZpb3VzIHNvdW5kLlxuICAgICAgc2VsZi5faWQgPSArK0hvd2xlci5fY291bnRlcjtcblxuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfSxcblxuICAgIC8qKlxuICAgICAqIEhUTUw1IEF1ZGlvIGVycm9yIGxpc3RlbmVyIGNhbGxiYWNrLlxuICAgICAqL1xuICAgIF9lcnJvckxpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgICAgLy8gRmlyZSBhbiBlcnJvciBldmVudCBhbmQgcGFzcyBiYWNrIHRoZSBjb2RlLlxuICAgICAgc2VsZi5fcGFyZW50Ll9lbWl0KCdsb2FkZXJyb3InLCBzZWxmLl9pZCwgc2VsZi5fbm9kZS5lcnJvciA/IHNlbGYuX25vZGUuZXJyb3IuY29kZSA6IDApO1xuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2Vycm9yJywgc2VsZi5fZXJyb3JGbiwgZmFsc2UpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBjYW5wbGF5dGhyb3VnaCBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfbG9hZExpc3RlbmVyOiBmdW5jdGlvbigpIHtcbiAgICAgIHZhciBzZWxmID0gdGhpcztcbiAgICAgIHZhciBwYXJlbnQgPSBzZWxmLl9wYXJlbnQ7XG5cbiAgICAgIC8vIFJvdW5kIHVwIHRoZSBkdXJhdGlvbiB0byBhY2NvdW50IGZvciB0aGUgbG93ZXIgcHJlY2lzaW9uIGluIEhUTUw1IEF1ZGlvLlxuICAgICAgcGFyZW50Ll9kdXJhdGlvbiA9IE1hdGguY2VpbChzZWxmLl9ub2RlLmR1cmF0aW9uICogMTApIC8gMTA7XG5cbiAgICAgIC8vIFNldHVwIGEgc3ByaXRlIGlmIG5vbmUgaXMgZGVmaW5lZC5cbiAgICAgIGlmIChPYmplY3Qua2V5cyhwYXJlbnQuX3Nwcml0ZSkubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHBhcmVudC5fc3ByaXRlID0ge19fZGVmYXVsdDogWzAsIHBhcmVudC5fZHVyYXRpb24gKiAxMDAwXX07XG4gICAgICB9XG5cbiAgICAgIGlmIChwYXJlbnQuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgICBwYXJlbnQuX3N0YXRlID0gJ2xvYWRlZCc7XG4gICAgICAgIHBhcmVudC5fZW1pdCgnbG9hZCcpO1xuICAgICAgICBwYXJlbnQuX2xvYWRRdWV1ZSgpO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIuXG4gICAgICBzZWxmLl9ub2RlLnJlbW92ZUV2ZW50TGlzdGVuZXIoSG93bGVyLl9jYW5QbGF5RXZlbnQsIHNlbGYuX2xvYWRGbiwgZmFsc2UpO1xuICAgIH0sXG5cbiAgICAvKipcbiAgICAgKiBIVE1MNSBBdWRpbyBlbmRlZCBsaXN0ZW5lciBjYWxsYmFjay5cbiAgICAgKi9cbiAgICBfZW5kTGlzdGVuZXI6IGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gT25seSBoYW5kbGUgdGhlIGBlbmRlZGBgIGV2ZW50IGlmIHRoZSBkdXJhdGlvbiBpcyBJbmZpbml0eS5cbiAgICAgIGlmIChwYXJlbnQuX2R1cmF0aW9uID09PSBJbmZpbml0eSkge1xuICAgICAgICAvLyBVcGRhdGUgdGhlIHBhcmVudCBkdXJhdGlvbiB0byBtYXRjaCB0aGUgcmVhbCBhdWRpbyBkdXJhdGlvbi5cbiAgICAgICAgLy8gUm91bmQgdXAgdGhlIGR1cmF0aW9uIHRvIGFjY291bnQgZm9yIHRoZSBsb3dlciBwcmVjaXNpb24gaW4gSFRNTDUgQXVkaW8uXG4gICAgICAgIHBhcmVudC5fZHVyYXRpb24gPSBNYXRoLmNlaWwoc2VsZi5fbm9kZS5kdXJhdGlvbiAqIDEwKSAvIDEwO1xuXG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgc3ByaXRlIHRoYXQgY29ycmVzcG9uZHMgdG8gdGhlIHJlYWwgZHVyYXRpb24uXG4gICAgICAgIGlmIChwYXJlbnQuX3Nwcml0ZS5fX2RlZmF1bHRbMV0gPT09IEluZmluaXR5KSB7XG4gICAgICAgICAgcGFyZW50Ll9zcHJpdGUuX19kZWZhdWx0WzFdID0gcGFyZW50Ll9kdXJhdGlvbiAqIDEwMDA7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBSdW4gdGhlIHJlZ3VsYXIgZW5kZWQgbWV0aG9kLlxuICAgICAgICBwYXJlbnQuX2VuZGVkKHNlbGYpO1xuICAgICAgfVxuXG4gICAgICAvLyBDbGVhciB0aGUgZXZlbnQgbGlzdGVuZXIgc2luY2UgdGhlIGR1cmF0aW9uIGlzIG5vdyBjb3JyZWN0LlxuICAgICAgc2VsZi5fbm9kZS5yZW1vdmVFdmVudExpc3RlbmVyKCdlbmRlZCcsIHNlbGYuX2VuZEZuLCBmYWxzZSk7XG4gICAgfVxuICB9O1xuXG4gIC8qKiBIZWxwZXIgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICB2YXIgY2FjaGUgPSB7fTtcblxuICAvKipcbiAgICogQnVmZmVyIGEgc291bmQgZnJvbSBVUkwsIERhdGEgVVJJIG9yIGNhY2hlIGFuZCBkZWNvZGUgdG8gYXVkaW8gc291cmNlIChXZWIgQXVkaW8gQVBJKS5cbiAgICogQHBhcmFtICB7SG93bH0gc2VsZlxuICAgKi9cbiAgdmFyIGxvYWRCdWZmZXIgPSBmdW5jdGlvbihzZWxmKSB7XG4gICAgdmFyIHVybCA9IHNlbGYuX3NyYztcblxuICAgIC8vIENoZWNrIGlmIHRoZSBidWZmZXIgaGFzIGFscmVhZHkgYmVlbiBjYWNoZWQgYW5kIHVzZSBpdCBpbnN0ZWFkLlxuICAgIGlmIChjYWNoZVt1cmxdKSB7XG4gICAgICAvLyBTZXQgdGhlIGR1cmF0aW9uIGZyb20gdGhlIGNhY2hlLlxuICAgICAgc2VsZi5fZHVyYXRpb24gPSBjYWNoZVt1cmxdLmR1cmF0aW9uO1xuXG4gICAgICAvLyBMb2FkIHRoZSBzb3VuZCBpbnRvIHRoaXMgSG93bC5cbiAgICAgIGxvYWRTb3VuZChzZWxmKTtcblxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICgvXmRhdGE6W147XSs7YmFzZTY0LC8udGVzdCh1cmwpKSB7XG4gICAgICAvLyBEZWNvZGUgdGhlIGJhc2U2NCBkYXRhIFVSSSB3aXRob3V0IFhIUiwgc2luY2Ugc29tZSBicm93c2VycyBkb24ndCBzdXBwb3J0IGl0LlxuICAgICAgdmFyIGRhdGEgPSBhdG9iKHVybC5zcGxpdCgnLCcpWzFdKTtcbiAgICAgIHZhciBkYXRhVmlldyA9IG5ldyBVaW50OEFycmF5KGRhdGEubGVuZ3RoKTtcbiAgICAgIGZvciAodmFyIGk9MDsgaTxkYXRhLmxlbmd0aDsgKytpKSB7XG4gICAgICAgIGRhdGFWaWV3W2ldID0gZGF0YS5jaGFyQ29kZUF0KGkpO1xuICAgICAgfVxuXG4gICAgICBkZWNvZGVBdWRpb0RhdGEoZGF0YVZpZXcuYnVmZmVyLCBzZWxmKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gTG9hZCB0aGUgYnVmZmVyIGZyb20gdGhlIFVSTC5cbiAgICAgIHZhciB4aHIgPSBuZXcgWE1MSHR0cFJlcXVlc3QoKTtcbiAgICAgIHhoci5vcGVuKHNlbGYuX3hoci5tZXRob2QsIHVybCwgdHJ1ZSk7XG4gICAgICB4aHIud2l0aENyZWRlbnRpYWxzID0gc2VsZi5feGhyLndpdGhDcmVkZW50aWFscztcbiAgICAgIHhoci5yZXNwb25zZVR5cGUgPSAnYXJyYXlidWZmZXInO1xuXG4gICAgICAvLyBBcHBseSBhbnkgY3VzdG9tIGhlYWRlcnMgdG8gdGhlIHJlcXVlc3QuXG4gICAgICBpZiAoc2VsZi5feGhyLmhlYWRlcnMpIHtcbiAgICAgICAgT2JqZWN0LmtleXMoc2VsZi5feGhyLmhlYWRlcnMpLmZvckVhY2goZnVuY3Rpb24oa2V5KSB7XG4gICAgICAgICAgeGhyLnNldFJlcXVlc3RIZWFkZXIoa2V5LCBzZWxmLl94aHIuaGVhZGVyc1trZXldKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG5cbiAgICAgIHhoci5vbmxvYWQgPSBmdW5jdGlvbigpIHtcbiAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGdldCBhIHN1Y2Nlc3NmdWwgcmVzcG9uc2UgYmFjay5cbiAgICAgICAgdmFyIGNvZGUgPSAoeGhyLnN0YXR1cyArICcnKVswXTtcbiAgICAgICAgaWYgKGNvZGUgIT09ICcwJyAmJiBjb2RlICE9PSAnMicgJiYgY29kZSAhPT0gJzMnKSB7XG4gICAgICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ0ZhaWxlZCBsb2FkaW5nIGF1ZGlvIGZpbGUgd2l0aCBzdGF0dXM6ICcgKyB4aHIuc3RhdHVzICsgJy4nKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBkZWNvZGVBdWRpb0RhdGEoeGhyLnJlc3BvbnNlLCBzZWxmKTtcbiAgICAgIH07XG4gICAgICB4aHIub25lcnJvciA9IGZ1bmN0aW9uKCkge1xuICAgICAgICAvLyBJZiB0aGVyZSBpcyBhbiBlcnJvciwgc3dpdGNoIHRvIEhUTUw1IEF1ZGlvLlxuICAgICAgICBpZiAoc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgICAgICBzZWxmLl9odG1sNSA9IHRydWU7XG4gICAgICAgICAgc2VsZi5fd2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgICAgICBzZWxmLl9zb3VuZHMgPSBbXTtcbiAgICAgICAgICBkZWxldGUgY2FjaGVbdXJsXTtcbiAgICAgICAgICBzZWxmLmxvYWQoKTtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNhZmVYaHJTZW5kKHhocik7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBTZW5kIHRoZSBYSFIgcmVxdWVzdCB3cmFwcGVkIGluIGEgdHJ5L2NhdGNoLlxuICAgKiBAcGFyYW0gIHtPYmplY3R9IHhociBYSFIgdG8gc2VuZC5cbiAgICovXG4gIHZhciBzYWZlWGhyU2VuZCA9IGZ1bmN0aW9uKHhocikge1xuICAgIHRyeSB7XG4gICAgICB4aHIuc2VuZCgpO1xuICAgIH0gY2F0Y2ggKGUpIHtcbiAgICAgIHhoci5vbmVycm9yKCk7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBEZWNvZGUgYXVkaW8gZGF0YSBmcm9tIGFuIGFycmF5IGJ1ZmZlci5cbiAgICogQHBhcmFtICB7QXJyYXlCdWZmZXJ9IGFycmF5YnVmZmVyIFRoZSBhdWRpbyBkYXRhLlxuICAgKiBAcGFyYW0gIHtIb3dsfSAgICAgICAgc2VsZlxuICAgKi9cbiAgdmFyIGRlY29kZUF1ZGlvRGF0YSA9IGZ1bmN0aW9uKGFycmF5YnVmZmVyLCBzZWxmKSB7XG4gICAgLy8gRmlyZSBhIGxvYWQgZXJyb3IgaWYgc29tZXRoaW5nIGJyb2tlLlxuICAgIHZhciBlcnJvciA9IGZ1bmN0aW9uKCkge1xuICAgICAgc2VsZi5fZW1pdCgnbG9hZGVycm9yJywgbnVsbCwgJ0RlY29kaW5nIGF1ZGlvIGRhdGEgZmFpbGVkLicpO1xuICAgIH07XG5cbiAgICAvLyBMb2FkIHRoZSBzb3VuZCBvbiBzdWNjZXNzLlxuICAgIHZhciBzdWNjZXNzID0gZnVuY3Rpb24oYnVmZmVyKSB7XG4gICAgICBpZiAoYnVmZmVyICYmIHNlbGYuX3NvdW5kcy5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNhY2hlW3NlbGYuX3NyY10gPSBidWZmZXI7XG4gICAgICAgIGxvYWRTb3VuZChzZWxmLCBidWZmZXIpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZXJyb3IoKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgLy8gRGVjb2RlIHRoZSBidWZmZXIgaW50byBhbiBhdWRpbyBzb3VyY2UuXG4gICAgaWYgKHR5cGVvZiBQcm9taXNlICE9PSAndW5kZWZpbmVkJyAmJiBIb3dsZXIuY3R4LmRlY29kZUF1ZGlvRGF0YS5sZW5ndGggPT09IDEpIHtcbiAgICAgIEhvd2xlci5jdHguZGVjb2RlQXVkaW9EYXRhKGFycmF5YnVmZmVyKS50aGVuKHN1Y2Nlc3MpLmNhdGNoKGVycm9yKTtcbiAgICB9IGVsc2Uge1xuICAgICAgSG93bGVyLmN0eC5kZWNvZGVBdWRpb0RhdGEoYXJyYXlidWZmZXIsIHN1Y2Nlc3MsIGVycm9yKTtcbiAgICB9XG4gIH1cblxuICAvKipcbiAgICogU291bmQgaXMgbm93IGxvYWRlZCwgc28gZmluaXNoIHNldHRpbmcgZXZlcnl0aGluZyB1cCBhbmQgZmlyZSB0aGUgbG9hZGVkIGV2ZW50LlxuICAgKiBAcGFyYW0gIHtIb3dsfSBzZWxmXG4gICAqIEBwYXJhbSAge09iamVjdH0gYnVmZmVyIFRoZSBkZWNvZGVkIGJ1ZmZlciBzb3VuZCBzb3VyY2UuXG4gICAqL1xuICB2YXIgbG9hZFNvdW5kID0gZnVuY3Rpb24oc2VsZiwgYnVmZmVyKSB7XG4gICAgLy8gU2V0IHRoZSBkdXJhdGlvbi5cbiAgICBpZiAoYnVmZmVyICYmICFzZWxmLl9kdXJhdGlvbikge1xuICAgICAgc2VsZi5fZHVyYXRpb24gPSBidWZmZXIuZHVyYXRpb247XG4gICAgfVxuXG4gICAgLy8gU2V0dXAgYSBzcHJpdGUgaWYgbm9uZSBpcyBkZWZpbmVkLlxuICAgIGlmIChPYmplY3Qua2V5cyhzZWxmLl9zcHJpdGUpLmxlbmd0aCA9PT0gMCkge1xuICAgICAgc2VsZi5fc3ByaXRlID0ge19fZGVmYXVsdDogWzAsIHNlbGYuX2R1cmF0aW9uICogMTAwMF19O1xuICAgIH1cblxuICAgIC8vIEZpcmUgdGhlIGxvYWRlZCBldmVudC5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9zdGF0ZSA9ICdsb2FkZWQnO1xuICAgICAgc2VsZi5fZW1pdCgnbG9hZCcpO1xuICAgICAgc2VsZi5fbG9hZFF1ZXVlKCk7XG4gICAgfVxuICB9O1xuXG4gIC8qKlxuICAgKiBTZXR1cCB0aGUgYXVkaW8gY29udGV4dCB3aGVuIGF2YWlsYWJsZSwgb3Igc3dpdGNoIHRvIEhUTUw1IEF1ZGlvIG1vZGUuXG4gICAqL1xuICB2YXIgc2V0dXBBdWRpb0NvbnRleHQgPSBmdW5jdGlvbigpIHtcbiAgICAvLyBJZiB3ZSBoYXZlIGFscmVhZHkgZGV0ZWN0ZWQgdGhhdCBXZWIgQXVkaW8gaXNuJ3Qgc3VwcG9ydGVkLCBkb24ndCBydW4gdGhpcyBzdGVwIGFnYWluLlxuICAgIGlmICghSG93bGVyLnVzaW5nV2ViQXVkaW8pIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiB3ZSBhcmUgdXNpbmcgV2ViIEF1ZGlvIGFuZCBzZXR1cCB0aGUgQXVkaW9Db250ZXh0IGlmIHdlIGFyZS5cbiAgICB0cnkge1xuICAgICAgaWYgKHR5cGVvZiBBdWRpb0NvbnRleHQgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIEhvd2xlci5jdHggPSBuZXcgQXVkaW9Db250ZXh0KCk7XG4gICAgICB9IGVsc2UgaWYgKHR5cGVvZiB3ZWJraXRBdWRpb0NvbnRleHQgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIEhvd2xlci5jdHggPSBuZXcgd2Via2l0QXVkaW9Db250ZXh0KCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgICAgfVxuICAgIH0gY2F0Y2goZSkge1xuICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgYXVkaW8gY29udGV4dCBjcmVhdGlvbiBzdGlsbCBmYWlsZWQsIHNldCB1c2luZyB3ZWIgYXVkaW8gdG8gZmFsc2UuXG4gICAgaWYgKCFIb3dsZXIuY3R4KSB7XG4gICAgICBIb3dsZXIudXNpbmdXZWJBdWRpbyA9IGZhbHNlO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIGEgd2VidmlldyBpcyBiZWluZyB1c2VkIG9uIGlPUzggb3IgZWFybGllciAocmF0aGVyIHRoYW4gdGhlIGJyb3dzZXIpLlxuICAgIC8vIElmIGl0IGlzLCBkaXNhYmxlIFdlYiBBdWRpbyBhcyBpdCBjYXVzZXMgY3Jhc2hpbmcuXG4gICAgdmFyIGlPUyA9ICgvaVAoaG9uZXxvZHxhZCkvLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IucGxhdGZvcm0pKTtcbiAgICB2YXIgYXBwVmVyc2lvbiA9IEhvd2xlci5fbmF2aWdhdG9yICYmIEhvd2xlci5fbmF2aWdhdG9yLmFwcFZlcnNpb24ubWF0Y2goL09TIChcXGQrKV8oXFxkKylfPyhcXGQrKT8vKTtcbiAgICB2YXIgdmVyc2lvbiA9IGFwcFZlcnNpb24gPyBwYXJzZUludChhcHBWZXJzaW9uWzFdLCAxMCkgOiBudWxsO1xuICAgIGlmIChpT1MgJiYgdmVyc2lvbiAmJiB2ZXJzaW9uIDwgOSkge1xuICAgICAgdmFyIHNhZmFyaSA9IC9zYWZhcmkvLnRlc3QoSG93bGVyLl9uYXZpZ2F0b3IgJiYgSG93bGVyLl9uYXZpZ2F0b3IudXNlckFnZW50LnRvTG93ZXJDYXNlKCkpO1xuICAgICAgaWYgKEhvd2xlci5fbmF2aWdhdG9yICYmICFzYWZhcmkpIHtcbiAgICAgICAgSG93bGVyLnVzaW5nV2ViQXVkaW8gPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDcmVhdGUgYW5kIGV4cG9zZSB0aGUgbWFzdGVyIEdhaW5Ob2RlIHdoZW4gdXNpbmcgV2ViIEF1ZGlvICh1c2VmdWwgZm9yIHBsdWdpbnMgb3IgYWR2YW5jZWQgdXNhZ2UpLlxuICAgIGlmIChIb3dsZXIudXNpbmdXZWJBdWRpbykge1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4gPSAodHlwZW9mIEhvd2xlci5jdHguY3JlYXRlR2FpbiA9PT0gJ3VuZGVmaW5lZCcpID8gSG93bGVyLmN0eC5jcmVhdGVHYWluTm9kZSgpIDogSG93bGVyLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBIb3dsZXIubWFzdGVyR2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKEhvd2xlci5fbXV0ZWQgPyAwIDogSG93bGVyLl92b2x1bWUsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgSG93bGVyLm1hc3RlckdhaW4uY29ubmVjdChIb3dsZXIuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICB9XG5cbiAgICAvLyBSZS1ydW4gdGhlIHNldHVwIG9uIEhvd2xlci5cbiAgICBIb3dsZXIuX3NldHVwKCk7XG4gIH07XG5cbiAgLy8gQWRkIHN1cHBvcnQgZm9yIEFNRCAoQXN5bmNocm9ub3VzIE1vZHVsZSBEZWZpbml0aW9uKSBsaWJyYXJpZXMgc3VjaCBhcyByZXF1aXJlLmpzLlxuICBpZiAodHlwZW9mIGRlZmluZSA9PT0gJ2Z1bmN0aW9uJyAmJiBkZWZpbmUuYW1kKSB7XG4gICAgZGVmaW5lKFtdLCBmdW5jdGlvbigpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIEhvd2xlcjogSG93bGVyLFxuICAgICAgICBIb3dsOiBIb3dsXG4gICAgICB9O1xuICAgIH0pO1xuICB9XG5cbiAgLy8gQWRkIHN1cHBvcnQgZm9yIENvbW1vbkpTIGxpYnJhcmllcyBzdWNoIGFzIGJyb3dzZXJpZnkuXG4gIGlmICh0eXBlb2YgZXhwb3J0cyAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICBleHBvcnRzLkhvd2xlciA9IEhvd2xlcjtcbiAgICBleHBvcnRzLkhvd2wgPSBIb3dsO1xuICB9XG5cbiAgLy8gQWRkIHRvIGdsb2JhbCBpbiBOb2RlLmpzIChmb3IgdGVzdGluZywgZXRjKS5cbiAgaWYgKHR5cGVvZiBnbG9iYWwgIT09ICd1bmRlZmluZWQnKSB7XG4gICAgZ2xvYmFsLkhvd2xlckdsb2JhbCA9IEhvd2xlckdsb2JhbDtcbiAgICBnbG9iYWwuSG93bGVyID0gSG93bGVyO1xuICAgIGdsb2JhbC5Ib3dsID0gSG93bDtcbiAgICBnbG9iYWwuU291bmQgPSBTb3VuZDtcbiAgfSBlbHNlIGlmICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJykgeyAgLy8gRGVmaW5lIGdsb2JhbGx5IGluIGNhc2UgQU1EIGlzIG5vdCBhdmFpbGFibGUgb3IgdW51c2VkLlxuICAgIHdpbmRvdy5Ib3dsZXJHbG9iYWwgPSBIb3dsZXJHbG9iYWw7XG4gICAgd2luZG93Lkhvd2xlciA9IEhvd2xlcjtcbiAgICB3aW5kb3cuSG93bCA9IEhvd2w7XG4gICAgd2luZG93LlNvdW5kID0gU291bmQ7XG4gIH1cbn0pKCk7XG5cblxuLyohXG4gKiAgU3BhdGlhbCBQbHVnaW4gLSBBZGRzIHN1cHBvcnQgZm9yIHN0ZXJlbyBhbmQgM0QgYXVkaW8gd2hlcmUgV2ViIEF1ZGlvIGlzIHN1cHBvcnRlZC5cbiAqICBcbiAqICBob3dsZXIuanMgdjIuMi40XG4gKiAgaG93bGVyanMuY29tXG4gKlxuICogIChjKSAyMDEzLTIwMjAsIEphbWVzIFNpbXBzb24gb2YgR29sZEZpcmUgU3R1ZGlvc1xuICogIGdvbGRmaXJlc3R1ZGlvcy5jb21cbiAqXG4gKiAgTUlUIExpY2Vuc2VcbiAqL1xuXG4oZnVuY3Rpb24oKSB7XG5cbiAgJ3VzZSBzdHJpY3QnO1xuXG4gIC8vIFNldHVwIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgSG93bGVyR2xvYmFsLnByb3RvdHlwZS5fcG9zID0gWzAsIDAsIDBdO1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLl9vcmllbnRhdGlvbiA9IFswLCAwLCAtMSwgMCwgMSwgMF07XG5cbiAgLyoqIEdsb2JhbCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBIZWxwZXIgbWV0aG9kIHRvIHVwZGF0ZSB0aGUgc3RlcmVvIHBhbm5pbmcgcG9zaXRpb24gb2YgYWxsIGN1cnJlbnQgSG93bHMuXG4gICAqIEZ1dHVyZSBIb3dscyB3aWxsIG5vdCB1c2UgdGhpcyB2YWx1ZSB1bmxlc3MgZXhwbGljaXRseSBzZXQuXG4gICAqIEBwYXJhbSAge051bWJlcn0gcGFuIEEgdmFsdWUgb2YgLTEuMCBpcyBhbGwgdGhlIHdheSBsZWZ0IGFuZCAxLjAgaXMgYWxsIHRoZSB3YXkgcmlnaHQuXG4gICAqIEByZXR1cm4ge0hvd2xlci9OdW1iZXJ9ICAgICBTZWxmIG9yIGN1cnJlbnQgc3RlcmVvIHBhbm5pbmcgdmFsdWUuXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLnN0ZXJlbyA9IGZ1bmN0aW9uKHBhbikge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5jdHggfHwgIXNlbGYuY3R4Lmxpc3RlbmVyKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBMb29wIHRocm91Z2ggYWxsIEhvd2xzIGFuZCB1cGRhdGUgdGhlaXIgc3RlcmVvIHBhbm5pbmcuXG4gICAgZm9yICh2YXIgaT1zZWxmLl9ob3dscy5sZW5ndGgtMTsgaT49MDsgaS0tKSB7XG4gICAgICBzZWxmLl9ob3dsc1tpXS5zdGVyZW8ocGFuKTtcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgcG9zaXRpb24gb2YgdGhlIGxpc3RlbmVyIGluIDNEIGNhcnRlc2lhbiBzcGFjZS4gU291bmRzIHVzaW5nXG4gICAqIDNEIHBvc2l0aW9uIHdpbGwgYmUgcmVsYXRpdmUgdG8gdGhlIGxpc3RlbmVyJ3MgcG9zaXRpb24uXG4gICAqIEBwYXJhbSAge051bWJlcn0geCBUaGUgeC1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSBUaGUgeS1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geiBUaGUgei1wb3NpdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEByZXR1cm4ge0hvd2xlci9BcnJheX0gICBTZWxmIG9yIGN1cnJlbnQgbGlzdGVuZXIgcG9zaXRpb24uXG4gICAqL1xuICBIb3dsZXJHbG9iYWwucHJvdG90eXBlLnBvcyA9IGZ1bmN0aW9uKHgsIHksIHopIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuY3R4IHx8ICFzZWxmLmN0eC5saXN0ZW5lcikge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gU2V0IHRoZSBkZWZhdWx0cyBmb3Igb3B0aW9uYWwgJ3knICYgJ3onLlxuICAgIHkgPSAodHlwZW9mIHkgIT09ICdudW1iZXInKSA/IHNlbGYuX3Bvc1sxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gc2VsZi5fcG9zWzJdIDogejtcblxuICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgIHNlbGYuX3BvcyA9IFt4LCB5LCB6XTtcblxuICAgICAgaWYgKHR5cGVvZiBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnBvc2l0aW9uWC5zZXRUYXJnZXRBdFRpbWUoc2VsZi5fcG9zWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5wb3NpdGlvblkuc2V0VGFyZ2V0QXRUaW1lKHNlbGYuX3Bvc1sxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIucG9zaXRpb25aLnNldFRhcmdldEF0VGltZShzZWxmLl9wb3NbMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5zZXRQb3NpdGlvbihzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIHNlbGYuX3BvcztcbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgZGlyZWN0aW9uIHRoZSBsaXN0ZW5lciBpcyBwb2ludGluZyBpbiB0aGUgM0QgY2FydGVzaWFuIHNwYWNlLlxuICAgKiBBIGZyb250IGFuZCB1cCB2ZWN0b3IgbXVzdCBiZSBwcm92aWRlZC4gVGhlIGZyb250IGlzIHRoZSBkaXJlY3Rpb24gdGhlXG4gICAqIGZhY2Ugb2YgdGhlIGxpc3RlbmVyIGlzIHBvaW50aW5nLCBhbmQgdXAgaXMgdGhlIGRpcmVjdGlvbiB0aGUgdG9wIG9mIHRoZVxuICAgKiBsaXN0ZW5lciBpcyBwb2ludGluZy4gVGh1cywgdGhlc2UgdmFsdWVzIGFyZSBleHBlY3RlZCB0byBiZSBhdCByaWdodCBhbmdsZXNcbiAgICogZnJvbSBlYWNoIG90aGVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHggICBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geSAgIFRoZSB5LW9yaWVudGF0aW9uIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB6ICAgVGhlIHotb3JpZW50YXRpb24gb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHhVcCBUaGUgeC1vcmllbnRhdGlvbiBvZiB0aGUgdG9wIG9mIHRoZSBsaXN0ZW5lci5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5VXAgVGhlIHktb3JpZW50YXRpb24gb2YgdGhlIHRvcCBvZiB0aGUgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0gelVwIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSB0b3Agb2YgdGhlIGxpc3RlbmVyLlxuICAgKiBAcmV0dXJuIHtIb3dsZXIvQXJyYXl9ICAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgb3JpZW50YXRpb24gdmVjdG9ycy5cbiAgICovXG4gIEhvd2xlckdsb2JhbC5wcm90b3R5cGUub3JpZW50YXRpb24gPSBmdW5jdGlvbih4LCB5LCB6LCB4VXAsIHlVcCwgelVwKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLmN0eCB8fCAhc2VsZi5jdHgubGlzdGVuZXIpIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIFNldCB0aGUgZGVmYXVsdHMgZm9yIG9wdGlvbmFsICd5JyAmICd6Jy5cbiAgICB2YXIgb3IgPSBzZWxmLl9vcmllbnRhdGlvbjtcbiAgICB5ID0gKHR5cGVvZiB5ICE9PSAnbnVtYmVyJykgPyBvclsxXSA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gb3JbMl0gOiB6O1xuICAgIHhVcCA9ICh0eXBlb2YgeFVwICE9PSAnbnVtYmVyJykgPyBvclszXSA6IHhVcDtcbiAgICB5VXAgPSAodHlwZW9mIHlVcCAhPT0gJ251bWJlcicpID8gb3JbNF0gOiB5VXA7XG4gICAgelVwID0gKHR5cGVvZiB6VXAgIT09ICdudW1iZXInKSA/IG9yWzVdIDogelVwO1xuXG4gICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBbeCwgeSwgeiwgeFVwLCB5VXAsIHpVcF07XG5cbiAgICAgIGlmICh0eXBlb2Ygc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLmZvcndhcmRYLnNldFRhcmdldEF0VGltZSh4LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5mb3J3YXJkWS5zZXRUYXJnZXRBdFRpbWUoeSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIuZm9yd2FyZFouc2V0VGFyZ2V0QXRUaW1lKHosIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICAgIHNlbGYuY3R4Lmxpc3RlbmVyLnVwWC5zZXRUYXJnZXRBdFRpbWUoeFVwLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lLCAwLjEpO1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci51cFkuc2V0VGFyZ2V0QXRUaW1lKHlVcCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSwgMC4xKTtcbiAgICAgICAgc2VsZi5jdHgubGlzdGVuZXIudXBaLnNldFRhcmdldEF0VGltZSh6VXAsIEhvd2xlci5jdHguY3VycmVudFRpbWUsIDAuMSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBzZWxmLmN0eC5saXN0ZW5lci5zZXRPcmllbnRhdGlvbih4LCB5LCB6LCB4VXAsIHlVcCwgelVwKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgcmV0dXJuIG9yO1xuICAgIH1cblxuICAgIHJldHVybiBzZWxmO1xuICB9O1xuXG4gIC8qKiBHcm91cCBNZXRob2RzICoqL1xuICAvKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqL1xuXG4gIC8qKlxuICAgKiBBZGQgbmV3IHByb3BlcnRpZXMgdG8gdGhlIGNvcmUgaW5pdC5cbiAgICogQHBhcmFtICB7RnVuY3Rpb259IF9zdXBlciBDb3JlIGluaXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtIb3dsfVxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUuaW5pdCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24obykge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgICAvLyBTZXR1cCB1c2VyLWRlZmluZWQgZGVmYXVsdCBwcm9wZXJ0aWVzLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBvLm9yaWVudGF0aW9uIHx8IFsxLCAwLCAwXTtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IG8uc3RlcmVvIHx8IG51bGw7XG4gICAgICBzZWxmLl9wb3MgPSBvLnBvcyB8fCBudWxsO1xuICAgICAgc2VsZi5fcGFubmVyQXR0ciA9IHtcbiAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLmNvbmVJbm5lckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZUlubmVyQW5nbGUgOiAzNjAsXG4gICAgICAgIGNvbmVPdXRlckFuZ2xlOiB0eXBlb2Ygby5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVPdXRlckFuZ2xlIDogMzYwLFxuICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyR2FpbiA6IDAsXG4gICAgICAgIGRpc3RhbmNlTW9kZWw6IHR5cGVvZiBvLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5kaXN0YW5jZU1vZGVsIDogJ2ludmVyc2UnLFxuICAgICAgICBtYXhEaXN0YW5jZTogdHlwZW9mIG8ubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5tYXhEaXN0YW5jZSA6IDEwMDAwLFxuICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5pbmdNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5pbmdNb2RlbCA6ICdIUlRGJyxcbiAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucmVmRGlzdGFuY2UgOiAxLFxuICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucm9sbG9mZkZhY3RvciA6IDFcbiAgICAgIH07XG5cbiAgICAgIC8vIFNldHVwIGV2ZW50IGxpc3RlbmVycy5cbiAgICAgIHNlbGYuX29uc3RlcmVvID0gby5vbnN0ZXJlbyA/IFt7Zm46IG8ub25zdGVyZW99XSA6IFtdO1xuICAgICAgc2VsZi5fb25wb3MgPSBvLm9ucG9zID8gW3tmbjogby5vbnBvc31dIDogW107XG4gICAgICBzZWxmLl9vbm9yaWVudGF0aW9uID0gby5vbm9yaWVudGF0aW9uID8gW3tmbjogby5vbm9yaWVudGF0aW9ufV0gOiBbXTtcblxuICAgICAgLy8gQ29tcGxldGUgaW5pdGlsaXphdGlvbiB3aXRoIGhvd2xlci5qcyBjb3JlJ3MgaW5pdCBmdW5jdGlvbi5cbiAgICAgIHJldHVybiBfc3VwZXIuY2FsbCh0aGlzLCBvKTtcbiAgICB9O1xuICB9KShIb3dsLnByb3RvdHlwZS5pbml0KTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgc3RlcmVvIHBhbm5pbmcgb2YgdGhlIGF1ZGlvIHNvdXJjZSBmb3IgdGhpcyBzb3VuZCBvciBhbGwgaW4gdGhlIGdyb3VwLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHBhbiAgQSB2YWx1ZSBvZiAtMS4wIGlzIGFsbCB0aGUgd2F5IGxlZnQgYW5kIDEuMCBpcyBhbGwgdGhlIHdheSByaWdodC5cbiAgICogQHBhcmFtICB7TnVtYmVyfSBpZCAob3B0aW9uYWwpIFRoZSBzb3VuZCBJRC4gSWYgbm9uZSBpcyBwYXNzZWQsIGFsbCBpbiBncm91cCB3aWxsIGJlIHVwZGF0ZWQuXG4gICAqIEByZXR1cm4ge0hvd2wvTnVtYmVyfSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgc3RlcmVvIHBhbm5pbmcgdmFsdWUuXG4gICAqL1xuICBIb3dsLnByb3RvdHlwZS5zdGVyZW8gPSBmdW5jdGlvbihwYW4sIGlkKSB7XG4gICAgdmFyIHNlbGYgPSB0aGlzO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gSWYgdGhlIHNvdW5kIGhhc24ndCBsb2FkZWQsIGFkZCBpdCB0byB0aGUgbG9hZCBxdWV1ZSB0byBjaGFuZ2Ugc3RlcmVvIHBhbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAnc3RlcmVvJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnN0ZXJlbyhwYW4sIGlkKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG5cbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGZvciBQYW5uZXJTdGVyZW9Ob2RlIHN1cHBvcnQgYW5kIGZhbGxiYWNrIHRvIFBhbm5lck5vZGUgaWYgaXQgZG9lc24ndCBleGlzdC5cbiAgICB2YXIgcGFubmVyVHlwZSA9ICh0eXBlb2YgSG93bGVyLmN0eC5jcmVhdGVTdGVyZW9QYW5uZXIgPT09ICd1bmRlZmluZWQnKSA/ICdzcGF0aWFsJyA6ICdzdGVyZW8nO1xuXG4gICAgLy8gU2V0dXAgdGhlIGdyb3VwJ3Mgc3RlcmVvIHBhbm5pbmcgaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3RlcmVvIHBhbm5pbmcgaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiBwYW4gPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhbjtcbiAgICAgICAgc2VsZi5fcG9zID0gW3BhbiwgMCwgMF07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fc3RlcmVvO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3RyZW8gcGFubmluZyBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgcGFuID09PSAnbnVtYmVyJykge1xuICAgICAgICAgIHNvdW5kLl9zdGVyZW8gPSBwYW47XG4gICAgICAgICAgc291bmQuX3BvcyA9IFtwYW4sIDAsIDBdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBJZiB3ZSBhcmUgZmFsbGluZyBiYWNrLCBtYWtlIHN1cmUgdGhlIHBhbm5pbmdNb2RlbCBpcyBlcXVhbHBvd2VyLlxuICAgICAgICAgICAgc291bmQuX3Bhbm5lckF0dHIucGFubmluZ01vZGVsID0gJ2VxdWFscG93ZXInO1xuXG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIgfHwgIXNvdW5kLl9wYW5uZXIucGFuKSB7XG4gICAgICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCBwYW5uZXJUeXBlKTtcbiAgICAgICAgICAgIH1cblxuICAgICAgICAgICAgaWYgKHBhbm5lclR5cGUgPT09ICdzcGF0aWFsJykge1xuICAgICAgICAgICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHBhbiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoMCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoMCwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbihwYW4sIDAsIDApO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBhbi5zZXRWYWx1ZUF0VGltZShwYW4sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ3N0ZXJlbycsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9zdGVyZW87XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgM0Qgc3BhdGlhbCBwb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlIGZvciB0aGlzIHNvdW5kIG9yIGdyb3VwIHJlbGF0aXZlIHRvIHRoZSBnbG9iYWwgbGlzdGVuZXIuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgVGhlIHgtcG9zaXRpb24gb2YgdGhlIGF1ZGlvIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICBUaGUgeS1wb3NpdGlvbiBvZiB0aGUgYXVkaW8gc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogIFRoZSB6LXBvc2l0aW9uIG9mIHRoZSBhdWRpbyBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL0FycmF5fSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgM0Qgc3BhdGlhbCBwb3NpdGlvbjogW3gsIHksIHpdLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUucG9zID0gZnVuY3Rpb24oeCwgeSwgeiwgaWQpIHtcbiAgICB2YXIgc2VsZiA9IHRoaXM7XG5cbiAgICAvLyBTdG9wIHJpZ2h0IGhlcmUgaWYgbm90IHVzaW5nIFdlYiBBdWRpby5cbiAgICBpZiAoIXNlbGYuX3dlYkF1ZGlvKSB7XG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBJZiB0aGUgc291bmQgaGFzbid0IGxvYWRlZCwgYWRkIGl0IHRvIHRoZSBsb2FkIHF1ZXVlIHRvIGNoYW5nZSBwb3NpdGlvbiB3aGVuIGNhcGFibGUuXG4gICAgaWYgKHNlbGYuX3N0YXRlICE9PSAnbG9hZGVkJykge1xuICAgICAgc2VsZi5fcXVldWUucHVzaCh7XG4gICAgICAgIGV2ZW50OiAncG9zJyxcbiAgICAgICAgYWN0aW9uOiBmdW5jdGlvbigpIHtcbiAgICAgICAgICBzZWxmLnBvcyh4LCB5LCB6LCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gMCA6IHk7XG4gICAgeiA9ICh0eXBlb2YgeiAhPT0gJ251bWJlcicpID8gLTAuNSA6IHo7XG5cbiAgICAvLyBTZXR1cCB0aGUgZ3JvdXAncyBzcGF0aWFsIHBvc2l0aW9uIGlmIG5vIElEIGlzIHBhc3NlZC5cbiAgICBpZiAodHlwZW9mIGlkID09PSAndW5kZWZpbmVkJykge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHNwYXRpYWwgcG9zaXRpb24gaWYgbm8gcGFyYW1ldGVycyBhcmUgcGFzc2VkLlxuICAgICAgaWYgKHR5cGVvZiB4ID09PSAnbnVtYmVyJykge1xuICAgICAgICBzZWxmLl9wb3MgPSBbeCwgeSwgel07XG4gICAgICB9IGVsc2Uge1xuICAgICAgICByZXR1cm4gc2VsZi5fcG9zO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3BhdGlhbCBwb3NpdGlvbiBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fcG9zID0gW3gsIHksIHpdO1xuXG4gICAgICAgICAgaWYgKHNvdW5kLl9ub2RlKSB7XG4gICAgICAgICAgICAvLyBDaGVjayBpZiB0aGVyZSBpcyBhIHBhbm5lciBzZXR1cCBhbmQgY3JlYXRlIGEgbmV3IG9uZSBpZiBub3QuXG4gICAgICAgICAgICBpZiAoIXNvdW5kLl9wYW5uZXIgfHwgc291bmQuX3Bhbm5lci5wYW4pIHtcbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5wb3NpdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YLnNldFZhbHVlQXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWS5zZXRWYWx1ZUF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblouc2V0VmFsdWVBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldFBvc2l0aW9uKHgsIHksIHopO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ3BvcycsIHNvdW5kLl9pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgcmV0dXJuIHNvdW5kLl9wb3M7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKipcbiAgICogR2V0L3NldCB0aGUgZGlyZWN0aW9uIHRoZSBhdWRpbyBzb3VyY2UgaXMgcG9pbnRpbmcgaW4gdGhlIDNEIGNhcnRlc2lhbiBjb29yZGluYXRlXG4gICAqIHNwYWNlLiBEZXBlbmRpbmcgb24gaG93IGRpcmVjdGlvbiB0aGUgc291bmQgaXMsIGJhc2VkIG9uIHRoZSBgY29uZWAgYXR0cmlidXRlcyxcbiAgICogYSBzb3VuZCBwb2ludGluZyBhd2F5IGZyb20gdGhlIGxpc3RlbmVyIGNhbiBiZSBxdWlldCBvciBzaWxlbnQuXG4gICAqIEBwYXJhbSAge051bWJlcn0geCAgVGhlIHgtb3JpZW50YXRpb24gb2YgdGhlIHNvdXJjZS5cbiAgICogQHBhcmFtICB7TnVtYmVyfSB5ICBUaGUgeS1vcmllbnRhdGlvbiBvZiB0aGUgc291cmNlLlxuICAgKiBAcGFyYW0gIHtOdW1iZXJ9IHogIFRoZSB6LW9yaWVudGF0aW9uIG9mIHRoZSBzb3VyY2UuXG4gICAqIEBwYXJhbSAge051bWJlcn0gaWQgKG9wdGlvbmFsKSBUaGUgc291bmQgSUQuIElmIG5vbmUgaXMgcGFzc2VkLCBhbGwgaW4gZ3JvdXAgd2lsbCBiZSB1cGRhdGVkLlxuICAgKiBAcmV0dXJuIHtIb3dsL0FycmF5fSAgICBSZXR1cm5zIHNlbGYgb3IgdGhlIGN1cnJlbnQgM0Qgc3BhdGlhbCBvcmllbnRhdGlvbjogW3gsIHksIHpdLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUub3JpZW50YXRpb24gPSBmdW5jdGlvbih4LCB5LCB6LCBpZCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcblxuICAgIC8vIFN0b3AgcmlnaHQgaGVyZSBpZiBub3QgdXNpbmcgV2ViIEF1ZGlvLlxuICAgIGlmICghc2VsZi5fd2ViQXVkaW8pIHtcbiAgICAgIHJldHVybiBzZWxmO1xuICAgIH1cblxuICAgIC8vIElmIHRoZSBzb3VuZCBoYXNuJ3QgbG9hZGVkLCBhZGQgaXQgdG8gdGhlIGxvYWQgcXVldWUgdG8gY2hhbmdlIG9yaWVudGF0aW9uIHdoZW4gY2FwYWJsZS5cbiAgICBpZiAoc2VsZi5fc3RhdGUgIT09ICdsb2FkZWQnKSB7XG4gICAgICBzZWxmLl9xdWV1ZS5wdXNoKHtcbiAgICAgICAgZXZlbnQ6ICdvcmllbnRhdGlvbicsXG4gICAgICAgIGFjdGlvbjogZnVuY3Rpb24oKSB7XG4gICAgICAgICAgc2VsZi5vcmllbnRhdGlvbih4LCB5LCB6LCBpZCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICByZXR1cm4gc2VsZjtcbiAgICB9XG5cbiAgICAvLyBTZXQgdGhlIGRlZmF1bHRzIGZvciBvcHRpb25hbCAneScgJiAneicuXG4gICAgeSA9ICh0eXBlb2YgeSAhPT0gJ251bWJlcicpID8gc2VsZi5fb3JpZW50YXRpb25bMV0gOiB5O1xuICAgIHogPSAodHlwZW9mIHogIT09ICdudW1iZXInKSA/IHNlbGYuX29yaWVudGF0aW9uWzJdIDogejtcblxuICAgIC8vIFNldHVwIHRoZSBncm91cCdzIHNwYXRpYWwgb3JpZW50YXRpb24gaWYgbm8gSUQgaXMgcGFzc2VkLlxuICAgIGlmICh0eXBlb2YgaWQgPT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAvLyBSZXR1cm4gdGhlIGdyb3VwJ3Mgc3BhdGlhbCBvcmllbnRhdGlvbiBpZiBubyBwYXJhbWV0ZXJzIGFyZSBwYXNzZWQuXG4gICAgICBpZiAodHlwZW9mIHggPT09ICdudW1iZXInKSB7XG4gICAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gW3gsIHksIHpdO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcmV0dXJuIHNlbGYuX29yaWVudGF0aW9uO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoYW5nZSB0aGUgc3BhdGlhbCBvcmllbnRhdGlvbiBvZiBvbmUgb3IgYWxsIHNvdW5kcyBpbiBncm91cC5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIC8vIEdldCB0aGUgc291bmQuXG4gICAgICB2YXIgc291bmQgPSBzZWxmLl9zb3VuZEJ5SWQoaWRzW2ldKTtcblxuICAgICAgaWYgKHNvdW5kKSB7XG4gICAgICAgIGlmICh0eXBlb2YgeCA9PT0gJ251bWJlcicpIHtcbiAgICAgICAgICBzb3VuZC5fb3JpZW50YXRpb24gPSBbeCwgeSwgel07XG5cbiAgICAgICAgICBpZiAoc291bmQuX25vZGUpIHtcbiAgICAgICAgICAgIC8vIENoZWNrIGlmIHRoZXJlIGlzIGEgcGFubmVyIHNldHVwIGFuZCBjcmVhdGUgYSBuZXcgb25lIGlmIG5vdC5cbiAgICAgICAgICAgIGlmICghc291bmQuX3Bhbm5lcikge1xuICAgICAgICAgICAgICAvLyBNYWtlIHN1cmUgd2UgaGF2ZSBhIHBvc2l0aW9uIHRvIHNldHVwIHRoZSBub2RlIHdpdGguXG4gICAgICAgICAgICAgIGlmICghc291bmQuX3Bvcykge1xuICAgICAgICAgICAgICAgIHNvdW5kLl9wb3MgPSBzZWxmLl9wb3MgfHwgWzAsIDAsIC0wLjVdO1xuICAgICAgICAgICAgICB9XG5cbiAgICAgICAgICAgICAgc2V0dXBQYW5uZXIoc291bmQsICdzcGF0aWFsJyk7XG4gICAgICAgICAgICB9XG5cbiAgICAgICAgICAgIGlmICh0eXBlb2Ygc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblggIT09ICd1bmRlZmluZWQnKSB7XG4gICAgICAgICAgICAgIHNvdW5kLl9wYW5uZXIub3JpZW50YXRpb25YLnNldFZhbHVlQXRUaW1lKHgsIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWS5zZXRWYWx1ZUF0VGltZSh5LCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblouc2V0VmFsdWVBdFRpbWUoeiwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgICBzb3VuZC5fcGFubmVyLnNldE9yaWVudGF0aW9uKHgsIHksIHopO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cblxuICAgICAgICAgIHNlbGYuX2VtaXQoJ29yaWVudGF0aW9uJywgc291bmQuX2lkKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICByZXR1cm4gc291bmQuX29yaWVudGF0aW9uO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgcmV0dXJuIHNlbGY7XG4gIH07XG5cbiAgLyoqXG4gICAqIEdldC9zZXQgdGhlIHBhbm5lciBub2RlJ3MgYXR0cmlidXRlcyBmb3IgYSBzb3VuZCBvciBncm91cCBvZiBzb3VuZHMuXG4gICAqIFRoaXMgbWV0aG9kIGNhbiBvcHRpb25hbGwgdGFrZSAwLCAxIG9yIDIgYXJndW1lbnRzLlxuICAgKiAgIHBhbm5lckF0dHIoKSAtPiBSZXR1cm5zIHRoZSBncm91cCdzIHZhbHVlcy5cbiAgICogICBwYW5uZXJBdHRyKGlkKSAtPiBSZXR1cm5zIHRoZSBzb3VuZCBpZCdzIHZhbHVlcy5cbiAgICogICBwYW5uZXJBdHRyKG8pIC0+IFNldCdzIHRoZSB2YWx1ZXMgb2YgYWxsIHNvdW5kcyBpbiB0aGlzIEhvd2wgZ3JvdXAuXG4gICAqICAgcGFubmVyQXR0cihvLCBpZCkgLT4gU2V0J3MgdGhlIHZhbHVlcyBvZiBwYXNzZWQgc291bmQgaWQuXG4gICAqXG4gICAqICAgQXR0cmlidXRlczpcbiAgICogICAgIGNvbmVJbm5lckFuZ2xlIC0gKDM2MCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyBhbiBhbmdsZSwgaW4gZGVncmVlcyxcbiAgICogICAgICAgICAgICAgICAgICAgICAgaW5zaWRlIG9mIHdoaWNoIHRoZXJlIHdpbGwgYmUgbm8gdm9sdW1lIHJlZHVjdGlvbi5cbiAgICogICAgIGNvbmVPdXRlckFuZ2xlIC0gKDM2MCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyBhbiBhbmdsZSwgaW4gZGVncmVlcyxcbiAgICogICAgICAgICAgICAgICAgICAgICAgb3V0c2lkZSBvZiB3aGljaCB0aGUgdm9sdW1lIHdpbGwgYmUgcmVkdWNlZCB0byBhIGNvbnN0YW50IHZhbHVlIG9mIGBjb25lT3V0ZXJHYWluYC5cbiAgICogICAgIGNvbmVPdXRlckdhaW4gLSAoMCBieSBkZWZhdWx0KSBBIHBhcmFtZXRlciBmb3IgZGlyZWN0aW9uYWwgYXVkaW8gc291cmNlcywgdGhpcyBpcyB0aGUgZ2FpbiBvdXRzaWRlIG9mIHRoZVxuICAgKiAgICAgICAgICAgICAgICAgICAgIGBjb25lT3V0ZXJBbmdsZWAuIEl0IGlzIGEgbGluZWFyIHZhbHVlIGluIHRoZSByYW5nZSBgWzAsIDFdYC5cbiAgICogICAgIGRpc3RhbmNlTW9kZWwgLSAoJ2ludmVyc2UnIGJ5IGRlZmF1bHQpIERldGVybWluZXMgYWxnb3JpdGhtIHVzZWQgdG8gcmVkdWNlIHZvbHVtZSBhcyBhdWRpbyBtb3ZlcyBhd2F5IGZyb21cbiAgICogICAgICAgICAgICAgICAgICAgICBsaXN0ZW5lci4gQ2FuIGJlIGBsaW5lYXJgLCBgaW52ZXJzZWAgb3IgYGV4cG9uZW50aWFsLlxuICAgKiAgICAgbWF4RGlzdGFuY2UgLSAoMTAwMDAgYnkgZGVmYXVsdCkgVGhlIG1heGltdW0gZGlzdGFuY2UgYmV0d2VlbiBzb3VyY2UgYW5kIGxpc3RlbmVyLCBhZnRlciB3aGljaCB0aGUgdm9sdW1lXG4gICAqICAgICAgICAgICAgICAgICAgIHdpbGwgbm90IGJlIHJlZHVjZWQgYW55IGZ1cnRoZXIuXG4gICAqICAgICByZWZEaXN0YW5jZSAtICgxIGJ5IGRlZmF1bHQpIEEgcmVmZXJlbmNlIGRpc3RhbmNlIGZvciByZWR1Y2luZyB2b2x1bWUgYXMgc291cmNlIG1vdmVzIGZ1cnRoZXIgZnJvbSB0aGUgbGlzdGVuZXIuXG4gICAqICAgICAgICAgICAgICAgICAgIFRoaXMgaXMgc2ltcGx5IGEgdmFyaWFibGUgb2YgdGhlIGRpc3RhbmNlIG1vZGVsIGFuZCBoYXMgYSBkaWZmZXJlbnQgZWZmZWN0IGRlcGVuZGluZyBvbiB3aGljaCBtb2RlbFxuICAgKiAgICAgICAgICAgICAgICAgICBpcyB1c2VkIGFuZCB0aGUgc2NhbGUgb2YgeW91ciBjb29yZGluYXRlcy4gR2VuZXJhbGx5LCB2b2x1bWUgd2lsbCBiZSBlcXVhbCB0byAxIGF0IHRoaXMgZGlzdGFuY2UuXG4gICAqICAgICByb2xsb2ZmRmFjdG9yIC0gKDEgYnkgZGVmYXVsdCkgSG93IHF1aWNrbHkgdGhlIHZvbHVtZSByZWR1Y2VzIGFzIHNvdXJjZSBtb3ZlcyBmcm9tIGxpc3RlbmVyLiBUaGlzIGlzIHNpbXBseSBhXG4gICAqICAgICAgICAgICAgICAgICAgICAgdmFyaWFibGUgb2YgdGhlIGRpc3RhbmNlIG1vZGVsIGFuZCBjYW4gYmUgaW4gdGhlIHJhbmdlIG9mIGBbMCwgMV1gIHdpdGggYGxpbmVhcmAgYW5kIGBbMCwgXHUyMjFFXWBcbiAgICogICAgICAgICAgICAgICAgICAgICB3aXRoIGBpbnZlcnNlYCBhbmQgYGV4cG9uZW50aWFsYC5cbiAgICogICAgIHBhbm5pbmdNb2RlbCAtICgnSFJURicgYnkgZGVmYXVsdCkgRGV0ZXJtaW5lcyB3aGljaCBzcGF0aWFsaXphdGlvbiBhbGdvcml0aG0gaXMgdXNlZCB0byBwb3NpdGlvbiBhdWRpby5cbiAgICogICAgICAgICAgICAgICAgICAgICBDYW4gYmUgYEhSVEZgIG9yIGBlcXVhbHBvd2VyYC5cbiAgICpcbiAgICogQHJldHVybiB7SG93bC9PYmplY3R9IFJldHVybnMgc2VsZiBvciBjdXJyZW50IHBhbm5lciBhdHRyaWJ1dGVzLlxuICAgKi9cbiAgSG93bC5wcm90b3R5cGUucGFubmVyQXR0ciA9IGZ1bmN0aW9uKCkge1xuICAgIHZhciBzZWxmID0gdGhpcztcbiAgICB2YXIgYXJncyA9IGFyZ3VtZW50cztcbiAgICB2YXIgbywgaWQsIHNvdW5kO1xuXG4gICAgLy8gU3RvcCByaWdodCBoZXJlIGlmIG5vdCB1c2luZyBXZWIgQXVkaW8uXG4gICAgaWYgKCFzZWxmLl93ZWJBdWRpbykge1xuICAgICAgcmV0dXJuIHNlbGY7XG4gICAgfVxuXG4gICAgLy8gRGV0ZXJtaW5lIHRoZSB2YWx1ZXMgYmFzZWQgb24gYXJndW1lbnRzLlxuICAgIGlmIChhcmdzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgLy8gUmV0dXJuIHRoZSBncm91cCdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgcmV0dXJuIHNlbGYuX3Bhbm5lckF0dHI7XG4gICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgaWYgKHR5cGVvZiBhcmdzWzBdID09PSAnb2JqZWN0Jykge1xuICAgICAgICBvID0gYXJnc1swXTtcblxuICAgICAgICAvLyBTZXQgdGhlIGdyb3UncyBwYW5uZXIgYXR0cmlidXRlIHZhbHVlcy5cbiAgICAgICAgaWYgKHR5cGVvZiBpZCA9PT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgICBpZiAoIW8ucGFubmVyQXR0cikge1xuICAgICAgICAgICAgby5wYW5uZXJBdHRyID0ge1xuICAgICAgICAgICAgICBjb25lSW5uZXJBbmdsZTogby5jb25lSW5uZXJBbmdsZSxcbiAgICAgICAgICAgICAgY29uZU91dGVyQW5nbGU6IG8uY29uZU91dGVyQW5nbGUsXG4gICAgICAgICAgICAgIGNvbmVPdXRlckdhaW46IG8uY29uZU91dGVyR2FpbixcbiAgICAgICAgICAgICAgZGlzdGFuY2VNb2RlbDogby5kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgICAgICBtYXhEaXN0YW5jZTogby5tYXhEaXN0YW5jZSxcbiAgICAgICAgICAgICAgcmVmRGlzdGFuY2U6IG8ucmVmRGlzdGFuY2UsXG4gICAgICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IG8ucm9sbG9mZkZhY3RvcixcbiAgICAgICAgICAgICAgcGFubmluZ01vZGVsOiBvLnBhbm5pbmdNb2RlbFxuICAgICAgICAgICAgfTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBzZWxmLl9wYW5uZXJBdHRyID0ge1xuICAgICAgICAgICAgY29uZUlubmVyQW5nbGU6IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZUlubmVyQW5nbGUgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmNvbmVJbm5lckFuZ2xlIDogc2VsZi5fY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgICBjb25lT3V0ZXJBbmdsZTogdHlwZW9mIG8ucGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZU91dGVyQW5nbGUgOiBzZWxmLl9jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICAgIGNvbmVPdXRlckdhaW46IHR5cGVvZiBvLnBhbm5lckF0dHIuY29uZU91dGVyR2FpbiAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIuY29uZU91dGVyR2FpbiA6IHNlbGYuX2NvbmVPdXRlckdhaW4sXG4gICAgICAgICAgICBkaXN0YW5jZU1vZGVsOiB0eXBlb2Ygby5wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLmRpc3RhbmNlTW9kZWwgOiBzZWxmLl9kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgICAgbWF4RGlzdGFuY2U6IHR5cGVvZiBvLnBhbm5lckF0dHIubWF4RGlzdGFuY2UgIT09ICd1bmRlZmluZWQnID8gby5wYW5uZXJBdHRyLm1heERpc3RhbmNlIDogc2VsZi5fbWF4RGlzdGFuY2UsXG4gICAgICAgICAgICByZWZEaXN0YW5jZTogdHlwZW9mIG8ucGFubmVyQXR0ci5yZWZEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucmVmRGlzdGFuY2UgOiBzZWxmLl9yZWZEaXN0YW5jZSxcbiAgICAgICAgICAgIHJvbGxvZmZGYWN0b3I6IHR5cGVvZiBvLnBhbm5lckF0dHIucm9sbG9mZkZhY3RvciAhPT0gJ3VuZGVmaW5lZCcgPyBvLnBhbm5lckF0dHIucm9sbG9mZkZhY3RvciA6IHNlbGYuX3JvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgICBwYW5uaW5nTW9kZWw6IHR5cGVvZiBvLnBhbm5lckF0dHIucGFubmluZ01vZGVsICE9PSAndW5kZWZpbmVkJyA/IG8ucGFubmVyQXR0ci5wYW5uaW5nTW9kZWwgOiBzZWxmLl9wYW5uaW5nTW9kZWxcbiAgICAgICAgICB9O1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBSZXR1cm4gdGhpcyBzb3VuZCdzIHBhbm5lciBhdHRyaWJ1dGUgdmFsdWVzLlxuICAgICAgICBzb3VuZCA9IHNlbGYuX3NvdW5kQnlJZChwYXJzZUludChhcmdzWzBdLCAxMCkpO1xuICAgICAgICByZXR1cm4gc291bmQgPyBzb3VuZC5fcGFubmVyQXR0ciA6IHNlbGYuX3Bhbm5lckF0dHI7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChhcmdzLmxlbmd0aCA9PT0gMikge1xuICAgICAgbyA9IGFyZ3NbMF07XG4gICAgICBpZCA9IHBhcnNlSW50KGFyZ3NbMV0sIDEwKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgdGhlIHZhbHVlcyBvZiB0aGUgc3BlY2lmaWVkIHNvdW5kcy5cbiAgICB2YXIgaWRzID0gc2VsZi5fZ2V0U291bmRJZHMoaWQpO1xuICAgIGZvciAodmFyIGk9MDsgaTxpZHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHNvdW5kID0gc2VsZi5fc291bmRCeUlkKGlkc1tpXSk7XG5cbiAgICAgIGlmIChzb3VuZCkge1xuICAgICAgICAvLyBNZXJnZSB0aGUgbmV3IHZhbHVlcyBpbnRvIHRoZSBzb3VuZC5cbiAgICAgICAgdmFyIHBhID0gc291bmQuX3Bhbm5lckF0dHI7XG4gICAgICAgIHBhID0ge1xuICAgICAgICAgIGNvbmVJbm5lckFuZ2xlOiB0eXBlb2Ygby5jb25lSW5uZXJBbmdsZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLmNvbmVJbm5lckFuZ2xlIDogcGEuY29uZUlubmVyQW5nbGUsXG4gICAgICAgICAgY29uZU91dGVyQW5nbGU6IHR5cGVvZiBvLmNvbmVPdXRlckFuZ2xlICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyQW5nbGUgOiBwYS5jb25lT3V0ZXJBbmdsZSxcbiAgICAgICAgICBjb25lT3V0ZXJHYWluOiB0eXBlb2Ygby5jb25lT3V0ZXJHYWluICE9PSAndW5kZWZpbmVkJyA/IG8uY29uZU91dGVyR2FpbiA6IHBhLmNvbmVPdXRlckdhaW4sXG4gICAgICAgICAgZGlzdGFuY2VNb2RlbDogdHlwZW9mIG8uZGlzdGFuY2VNb2RlbCAhPT0gJ3VuZGVmaW5lZCcgPyBvLmRpc3RhbmNlTW9kZWwgOiBwYS5kaXN0YW5jZU1vZGVsLFxuICAgICAgICAgIG1heERpc3RhbmNlOiB0eXBlb2Ygby5tYXhEaXN0YW5jZSAhPT0gJ3VuZGVmaW5lZCcgPyBvLm1heERpc3RhbmNlIDogcGEubWF4RGlzdGFuY2UsXG4gICAgICAgICAgcmVmRGlzdGFuY2U6IHR5cGVvZiBvLnJlZkRpc3RhbmNlICE9PSAndW5kZWZpbmVkJyA/IG8ucmVmRGlzdGFuY2UgOiBwYS5yZWZEaXN0YW5jZSxcbiAgICAgICAgICByb2xsb2ZmRmFjdG9yOiB0eXBlb2Ygby5yb2xsb2ZmRmFjdG9yICE9PSAndW5kZWZpbmVkJyA/IG8ucm9sbG9mZkZhY3RvciA6IHBhLnJvbGxvZmZGYWN0b3IsXG4gICAgICAgICAgcGFubmluZ01vZGVsOiB0eXBlb2Ygby5wYW5uaW5nTW9kZWwgIT09ICd1bmRlZmluZWQnID8gby5wYW5uaW5nTW9kZWwgOiBwYS5wYW5uaW5nTW9kZWxcbiAgICAgICAgfTtcblxuICAgICAgICAvLyBDcmVhdGUgYSBuZXcgcGFubmVyIG5vZGUgaWYgb25lIGRvZXNuJ3QgYWxyZWFkeSBleGlzdC5cbiAgICAgICAgdmFyIHBhbm5lciA9IHNvdW5kLl9wYW5uZXI7XG4gICAgICAgIGlmICghcGFubmVyKSB7XG4gICAgICAgICAgLy8gTWFrZSBzdXJlIHdlIGhhdmUgYSBwb3NpdGlvbiB0byBzZXR1cCB0aGUgbm9kZSB3aXRoLlxuICAgICAgICAgIGlmICghc291bmQuX3Bvcykge1xuICAgICAgICAgICAgc291bmQuX3BvcyA9IHNlbGYuX3BvcyB8fCBbMCwgMCwgLTAuNV07XG4gICAgICAgICAgfVxuXG4gICAgICAgICAgLy8gQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlLlxuICAgICAgICAgIHNldHVwUGFubmVyKHNvdW5kLCAnc3BhdGlhbCcpO1xuICAgICAgICAgIHBhbm5lciA9IHNvdW5kLl9wYW5uZXJcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSB0aGUgcGFubmVyIHZhbHVlcyBvciBjcmVhdGUgYSBuZXcgcGFubmVyIGlmIG5vbmUgZXhpc3RzLlxuICAgICAgICBwYW5uZXIuY29uZUlubmVyQW5nbGUgPSBwYS5jb25lSW5uZXJBbmdsZTtcbiAgICAgICAgcGFubmVyLmNvbmVPdXRlckFuZ2xlID0gcGEuY29uZU91dGVyQW5nbGU7XG4gICAgICAgIHBhbm5lci5jb25lT3V0ZXJHYWluID0gcGEuY29uZU91dGVyR2FpbjtcbiAgICAgICAgcGFubmVyLmRpc3RhbmNlTW9kZWwgPSBwYS5kaXN0YW5jZU1vZGVsO1xuICAgICAgICBwYW5uZXIubWF4RGlzdGFuY2UgPSBwYS5tYXhEaXN0YW5jZTtcbiAgICAgICAgcGFubmVyLnJlZkRpc3RhbmNlID0gcGEucmVmRGlzdGFuY2U7XG4gICAgICAgIHBhbm5lci5yb2xsb2ZmRmFjdG9yID0gcGEucm9sbG9mZkZhY3RvcjtcbiAgICAgICAgcGFubmVyLnBhbm5pbmdNb2RlbCA9IHBhLnBhbm5pbmdNb2RlbDtcbiAgICAgIH1cbiAgICB9XG5cbiAgICByZXR1cm4gc2VsZjtcbiAgfTtcblxuICAvKiogU2luZ2xlIFNvdW5kIE1ldGhvZHMgKiovXG4gIC8qKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKiovXG5cbiAgLyoqXG4gICAqIEFkZCBuZXcgcHJvcGVydGllcyB0byB0aGUgY29yZSBTb3VuZCBpbml0LlxuICAgKiBAcGFyYW0gIHtGdW5jdGlvbn0gX3N1cGVyIENvcmUgU291bmQgaW5pdCBtZXRob2QuXG4gICAqIEByZXR1cm4ge1NvdW5kfVxuICAgKi9cbiAgU291bmQucHJvdG90eXBlLmluaXQgPSAoZnVuY3Rpb24oX3N1cGVyKSB7XG4gICAgcmV0dXJuIGZ1bmN0aW9uKCkge1xuICAgICAgdmFyIHNlbGYgPSB0aGlzO1xuICAgICAgdmFyIHBhcmVudCA9IHNlbGYuX3BhcmVudDtcblxuICAgICAgLy8gU2V0dXAgdXNlci1kZWZpbmVkIGRlZmF1bHQgcHJvcGVydGllcy5cbiAgICAgIHNlbGYuX29yaWVudGF0aW9uID0gcGFyZW50Ll9vcmllbnRhdGlvbjtcbiAgICAgIHNlbGYuX3N0ZXJlbyA9IHBhcmVudC5fc3RlcmVvO1xuICAgICAgc2VsZi5fcG9zID0gcGFyZW50Ll9wb3M7XG4gICAgICBzZWxmLl9wYW5uZXJBdHRyID0gcGFyZW50Ll9wYW5uZXJBdHRyO1xuXG4gICAgICAvLyBDb21wbGV0ZSBpbml0aWxpemF0aW9uIHdpdGggaG93bGVyLmpzIGNvcmUgU291bmQncyBpbml0IGZ1bmN0aW9uLlxuICAgICAgX3N1cGVyLmNhbGwodGhpcyk7XG5cbiAgICAgIC8vIElmIGEgc3RlcmVvIG9yIHBvc2l0aW9uIHdhcyBzcGVjaWZpZWQsIHNldCBpdCB1cC5cbiAgICAgIGlmIChzZWxmLl9zdGVyZW8pIHtcbiAgICAgICAgcGFyZW50LnN0ZXJlbyhzZWxmLl9zdGVyZW8pO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wb3MpIHtcbiAgICAgICAgcGFyZW50LnBvcyhzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdLCBzZWxmLl9pZCk7XG4gICAgICB9XG4gICAgfTtcbiAgfSkoU291bmQucHJvdG90eXBlLmluaXQpO1xuXG4gIC8qKlxuICAgKiBPdmVycmlkZSB0aGUgU291bmQucmVzZXQgbWV0aG9kIHRvIGNsZWFuIHVwIHByb3BlcnRpZXMgZnJvbSB0aGUgc3BhdGlhbCBwbHVnaW4uXG4gICAqIEBwYXJhbSAge0Z1bmN0aW9ufSBfc3VwZXIgU291bmQgcmVzZXQgbWV0aG9kLlxuICAgKiBAcmV0dXJuIHtTb3VuZH1cbiAgICovXG4gIFNvdW5kLnByb3RvdHlwZS5yZXNldCA9IChmdW5jdGlvbihfc3VwZXIpIHtcbiAgICByZXR1cm4gZnVuY3Rpb24oKSB7XG4gICAgICB2YXIgc2VsZiA9IHRoaXM7XG4gICAgICB2YXIgcGFyZW50ID0gc2VsZi5fcGFyZW50O1xuXG4gICAgICAvLyBSZXNldCBhbGwgc3BhdGlhbCBwbHVnaW4gcHJvcGVydGllcyBvbiB0aGlzIHNvdW5kLlxuICAgICAgc2VsZi5fb3JpZW50YXRpb24gPSBwYXJlbnQuX29yaWVudGF0aW9uO1xuICAgICAgc2VsZi5fc3RlcmVvID0gcGFyZW50Ll9zdGVyZW87XG4gICAgICBzZWxmLl9wb3MgPSBwYXJlbnQuX3BvcztcbiAgICAgIHNlbGYuX3Bhbm5lckF0dHIgPSBwYXJlbnQuX3Bhbm5lckF0dHI7XG5cbiAgICAgIC8vIElmIGEgc3RlcmVvIG9yIHBvc2l0aW9uIHdhcyBzcGVjaWZpZWQsIHNldCBpdCB1cC5cbiAgICAgIGlmIChzZWxmLl9zdGVyZW8pIHtcbiAgICAgICAgcGFyZW50LnN0ZXJlbyhzZWxmLl9zdGVyZW8pO1xuICAgICAgfSBlbHNlIGlmIChzZWxmLl9wb3MpIHtcbiAgICAgICAgcGFyZW50LnBvcyhzZWxmLl9wb3NbMF0sIHNlbGYuX3Bvc1sxXSwgc2VsZi5fcG9zWzJdLCBzZWxmLl9pZCk7XG4gICAgICB9IGVsc2UgaWYgKHNlbGYuX3Bhbm5lcikge1xuICAgICAgICAvLyBEaXNjb25uZWN0IHRoZSBwYW5uZXIuXG4gICAgICAgIHNlbGYuX3Bhbm5lci5kaXNjb25uZWN0KDApO1xuICAgICAgICBzZWxmLl9wYW5uZXIgPSB1bmRlZmluZWQ7XG4gICAgICAgIHBhcmVudC5fcmVmcmVzaEJ1ZmZlcihzZWxmKTtcbiAgICAgIH1cblxuICAgICAgLy8gQ29tcGxldGUgcmVzZXR0aW5nIG9mIHRoZSBzb3VuZC5cbiAgICAgIHJldHVybiBfc3VwZXIuY2FsbCh0aGlzKTtcbiAgICB9O1xuICB9KShTb3VuZC5wcm90b3R5cGUucmVzZXQpO1xuXG4gIC8qKiBIZWxwZXIgTWV0aG9kcyAqKi9cbiAgLyoqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKioqKi9cblxuICAvKipcbiAgICogQ3JlYXRlIGEgbmV3IHBhbm5lciBub2RlIGFuZCBzYXZlIGl0IG9uIHRoZSBzb3VuZC5cbiAgICogQHBhcmFtICB7U291bmR9IHNvdW5kIFNwZWNpZmljIHNvdW5kIHRvIHNldHVwIHBhbm5pbmcgb24uXG4gICAqIEBwYXJhbSB7U3RyaW5nfSB0eXBlIFR5cGUgb2YgcGFubmVyIHRvIGNyZWF0ZTogJ3N0ZXJlbycgb3IgJ3NwYXRpYWwnLlxuICAgKi9cbiAgdmFyIHNldHVwUGFubmVyID0gZnVuY3Rpb24oc291bmQsIHR5cGUpIHtcbiAgICB0eXBlID0gdHlwZSB8fCAnc3BhdGlhbCc7XG5cbiAgICAvLyBDcmVhdGUgdGhlIG5ldyBwYW5uZXIgbm9kZS5cbiAgICBpZiAodHlwZSA9PT0gJ3NwYXRpYWwnKSB7XG4gICAgICBzb3VuZC5fcGFubmVyID0gSG93bGVyLmN0eC5jcmVhdGVQYW5uZXIoKTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZUlubmVyQW5nbGUgPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lSW5uZXJBbmdsZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZU91dGVyQW5nbGUgPSBzb3VuZC5fcGFubmVyQXR0ci5jb25lT3V0ZXJBbmdsZTtcbiAgICAgIHNvdW5kLl9wYW5uZXIuY29uZU91dGVyR2FpbiA9IHNvdW5kLl9wYW5uZXJBdHRyLmNvbmVPdXRlckdhaW47XG4gICAgICBzb3VuZC5fcGFubmVyLmRpc3RhbmNlTW9kZWwgPSBzb3VuZC5fcGFubmVyQXR0ci5kaXN0YW5jZU1vZGVsO1xuICAgICAgc291bmQuX3Bhbm5lci5tYXhEaXN0YW5jZSA9IHNvdW5kLl9wYW5uZXJBdHRyLm1heERpc3RhbmNlO1xuICAgICAgc291bmQuX3Bhbm5lci5yZWZEaXN0YW5jZSA9IHNvdW5kLl9wYW5uZXJBdHRyLnJlZkRpc3RhbmNlO1xuICAgICAgc291bmQuX3Bhbm5lci5yb2xsb2ZmRmFjdG9yID0gc291bmQuX3Bhbm5lckF0dHIucm9sbG9mZkZhY3RvcjtcbiAgICAgIHNvdW5kLl9wYW5uZXIucGFubmluZ01vZGVsID0gc291bmQuX3Bhbm5lckF0dHIucGFubmluZ01vZGVsO1xuXG4gICAgICBpZiAodHlwZW9mIHNvdW5kLl9wYW5uZXIucG9zaXRpb25YICE9PSAndW5kZWZpbmVkJykge1xuICAgICAgICBzb3VuZC5fcGFubmVyLnBvc2l0aW9uWC5zZXRWYWx1ZUF0VGltZShzb3VuZC5fcG9zWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5wb3NpdGlvblkuc2V0VmFsdWVBdFRpbWUoc291bmQuX3Bvc1sxXSwgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIucG9zaXRpb25aLnNldFZhbHVlQXRUaW1lKHNvdW5kLl9wb3NbMl0sIEhvd2xlci5jdHguY3VycmVudFRpbWUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5zZXRQb3NpdGlvbihzb3VuZC5fcG9zWzBdLCBzb3VuZC5fcG9zWzFdLCBzb3VuZC5fcG9zWzJdKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHR5cGVvZiBzb3VuZC5fcGFubmVyLm9yaWVudGF0aW9uWCAhPT0gJ3VuZGVmaW5lZCcpIHtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblguc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzBdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblkuc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzFdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgICAgc291bmQuX3Bhbm5lci5vcmllbnRhdGlvblouc2V0VmFsdWVBdFRpbWUoc291bmQuX29yaWVudGF0aW9uWzJdLCBIb3dsZXIuY3R4LmN1cnJlbnRUaW1lKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNvdW5kLl9wYW5uZXIuc2V0T3JpZW50YXRpb24oc291bmQuX29yaWVudGF0aW9uWzBdLCBzb3VuZC5fb3JpZW50YXRpb25bMV0sIHNvdW5kLl9vcmllbnRhdGlvblsyXSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHNvdW5kLl9wYW5uZXIgPSBIb3dsZXIuY3R4LmNyZWF0ZVN0ZXJlb1Bhbm5lcigpO1xuICAgICAgc291bmQuX3Bhbm5lci5wYW4uc2V0VmFsdWVBdFRpbWUoc291bmQuX3N0ZXJlbywgSG93bGVyLmN0eC5jdXJyZW50VGltZSk7XG4gICAgfVxuXG4gICAgc291bmQuX3Bhbm5lci5jb25uZWN0KHNvdW5kLl9ub2RlKTtcblxuICAgIC8vIFVwZGF0ZSB0aGUgY29ubmVjdGlvbnMuXG4gICAgaWYgKCFzb3VuZC5fcGF1c2VkKSB7XG4gICAgICBzb3VuZC5fcGFyZW50LnBhdXNlKHNvdW5kLl9pZCwgdHJ1ZSkucGxheShzb3VuZC5faWQsIHRydWUpO1xuICAgIH1cbiAgfTtcbn0pKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciwgU2Z4TmFtZSB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgUk9PTV9MRVZFTFMsIFRJTEVfU0hPUF9JVEVNUywgVFJJTV9TSE9QX0lURU1TIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7IERFRkFVTFRfU0FWRSwgbG9hZFNhdmVEYXRhLCBwZXJzaXN0U2F2ZURhdGEsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICcuL3BsYXRmb3JtJztcbmltcG9ydCB7IFN0dWRpb1NjZW5lLCBTdHVkaW9TY2VuZVN0YXRlRXZlbnQgfSBmcm9tICcuL3NjZW5lcy9TdHVkaW9TY2VuZSc7XG5pbXBvcnQgeyBTdHVkaW9VSSB9IGZyb20gJy4vdWknO1xuaW1wb3J0IHsgR2FtZVNjcmVlbiwgUm9vbVBoYXNlLCBTYXZlRGF0YSwgVGlsZVN0eWxlSWQsIFdhbGxUcmltSWQgfSBmcm9tICcuL3R5cGVzJztcblxuY2xhc3MgTW9zYWljTWFzdGVybWluZEFwcCB7XG4gIHByaXZhdGUgYnVzID0gbmV3IEV2ZW50RW1pdHRlcigpO1xuICBwcml2YXRlIGF1ZGlvID0gbmV3IEF1ZGlvTWFuYWdlcihmYWxzZSk7XG4gIHByaXZhdGUgc2F2ZTogU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHBoYXNlOiBSb29tUGhhc2UgPSAnc2xpY2luZyc7XG4gIHByaXZhdGUgY3VycmVudExldmVsSW5kZXggPSAwO1xuICBwcml2YXRlIGxhc3RBY3R1YWxBcmVhID0gMTY7XG4gIHByaXZhdGUgbGFzdEFsbFZhbGlkID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFJlZ2lvbkNvdW50ID0gMTtcbiAgcHJpdmF0ZSBsYXN0T3JkZXJlZFRpbGVzID0gMDtcblxuICBwcml2YXRlIHNjZW5lOiBTdHVkaW9TY2VuZTtcbiAgcHJpdmF0ZSBwaGFzZXJHYW1lOiBQaGFzZXIuR2FtZTtcbiAgcHJpdmF0ZSB1aTogU3R1ZGlvVUk7XG4gIHByaXZhdGUgc2NlbmVSZWFkeSA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuc2NlbmUgPSBuZXcgU3R1ZGlvU2NlbmUoKTtcbiAgICB0aGlzLnNjZW5lLnNldEV2ZW50QnVzKHRoaXMuYnVzKTtcblxuICAgIHRoaXMudWkgPSBuZXcgU3R1ZGlvVUkoe1xuICAgICAgb25TdGFydDogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICAgIG9uVW5kbzogKCkgPT4gdGhpcy5zY2VuZS51bmRvQ3V0KCksXG4gICAgICBvbkNsZWFyOiAoKSA9PiB0aGlzLnNjZW5lLmNsZWFyQ3V0cygpLFxuICAgICAgb25Ub2dnbGVIaW50OiAoKSA9PiB7XG4gICAgICAgIHRoaXMuc2NlbmUudG9nZ2xlSGludCgpO1xuICAgICAgfSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnNhdmUubXV0ZWQgPSBtdXRlZDtcbiAgICAgICAgdGhpcy51aS51cGRhdGVTYXZlSHVkKHRoaXMuc2F2ZSwgdGhpcy5jdXJyZW50TGV2ZWxJbmRleCk7XG4gICAgICAgIHZvaWQgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZSk7XG4gICAgICB9LFxuICAgICAgb25TZWxlY3RMZXZlbDogKGlkeCkgPT4gdGhpcy5zZWxlY3RMZXZlbChpZHgpLFxuICAgICAgb25JbnNwZWN0OiAodG90YWwpID0+IHRoaXMucnVuSW5zcGVjdGlvbih0b3RhbCksXG4gICAgICBvbkFkanVzdE9yZGVyOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgICAgdGhpcy5zY2VuZS5yZXNldEluc3BlY3Rpb25WaXN1YWxzKCk7XG4gICAgICB9LFxuICAgICAgb25OZXh0TGV2ZWw6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgICBjb25zdCBuZXh0SWR4ID0gKHRoaXMuY3VycmVudExldmVsSW5kZXggKyAxKSAlIFJPT01fTEVWRUxTLmxlbmd0aDtcbiAgICAgICAgdGhpcy5zZWxlY3RMZXZlbChuZXh0SWR4KTtcbiAgICAgIH0sXG4gICAgICBvbkJ1eU9yRXF1aXBUaWxlOiAoaWQpID0+IHRoaXMuaGFuZGxlQnV5T3JFcXVpcFRpbGUoaWQpLFxuICAgICAgb25CdXlPckVxdWlwVHJpbTogKGlkKSA9PiB0aGlzLmhhbmRsZUJ1eU9yRXF1aXBUcmltKGlkKSxcbiAgICAgIG9uVWlDbGljazogKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICB0aGlzLmJpbmRCdXNFdmVudHMoKTtcblxuICAgIGNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZTZkM2IzJyxcbiAgICAgIHNjYWxlOiB7XG4gICAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgICB9LFxuICAgICAgcmVuZGVyOiB7XG4gICAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgICAgfSxcbiAgICAgIHNjZW5lOiBbdGhpcy5zY2VuZV0sXG4gICAgfTtcblxuICAgIHRoaXMucGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gICAgLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG4gICAgdGhpcy5waGFzZXJHYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICAgIGNvbnN0IGNhbnZhcyA9IHRoaXMucGhhc2VyR2FtZS5jYW52YXM7XG4gICAgICBpZiAoY2FudmFzKSB7XG4gICAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGV2KSA9PiB7XG4gICAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmV4cG9zZVdpbmRvd0hhbmRsZSgpO1xuICAgIHZvaWQgdGhpcy5oeWRyYXRlU2F2ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kQnVzRXZlbnRzKCk6IHZvaWQge1xuICAgIHRoaXMuYnVzLm9uKCdzY2VuZS1yZWFkeScsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmVSZWFkeSA9IHRydWU7XG4gICAgICB0aGlzLnNjZW5lLnNldENvc21ldGljcyh0aGlzLnNhdmUuZXF1aXBwZWRUaWxlLCB0aGlzLnNhdmUuZXF1aXBwZWRUcmltKTtcbiAgICAgIHRoaXMuc2NlbmUubG9hZExldmVsKFJPT01fTEVWRUxTW3RoaXMuY3VycmVudExldmVsSW5kZXhdLCB0cnVlKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuc2NlbmUuc2V0R2FtZUFjdGl2ZSh0cnVlKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYnVzLm9uKCdzdHVkaW8tc3RhdGUnLCAoc3RhdGU6IFN0dWRpb1NjZW5lU3RhdGVFdmVudCkgPT4ge1xuICAgICAgdGhpcy5waGFzZSA9IHN0YXRlLnBoYXNlO1xuICAgICAgdGhpcy5sYXN0QWN0dWFsQXJlYSA9IHN0YXRlLmFjdHVhbEFyZWE7XG4gICAgICB0aGlzLmxhc3RBbGxWYWxpZCA9IHN0YXRlLmFsbFZhbGlkUmVjdGFuZ2xlcztcbiAgICAgIHRoaXMubGFzdFJlZ2lvbkNvdW50ID0gc3RhdGUucmVnaW9ucy5sZW5ndGg7XG4gICAgICB0aGlzLnVpLnVwZGF0ZVN0dWRpb1N0YXRlKHN0YXRlKTtcbiAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ1cy5vbignc2Z4JywgKG5hbWU6IFNmeE5hbWUsIHJhdGU/OiBudW1iZXIpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheShuYW1lLCByYXRlID8/IDEuMCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRoaXMuc2F2ZSA9IGF3YWl0IGxvYWRTYXZlRGF0YSgpO1xuICAgIHRoaXMuY3VycmVudExldmVsSW5kZXggPSB0aGlzLnNhdmUuY3VycmVudExldmVsSW5kZXg7XG4gICAgdGhpcy5hdWRpby5zZXRNdXRlZCh0aGlzLnNhdmUubXV0ZWQpO1xuICAgIHRoaXMudWkudXBkYXRlU2F2ZUh1ZCh0aGlzLnNhdmUsIHRoaXMuY3VycmVudExldmVsSW5kZXgpO1xuXG4gICAgaWYgKHRoaXMuc2NlbmVSZWFkeSkge1xuICAgICAgdGhpcy5zY2VuZS5zZXRDb3NtZXRpY3ModGhpcy5zYXZlLmVxdWlwcGVkVGlsZSwgdGhpcy5zYXZlLmVxdWlwcGVkVHJpbSk7XG4gICAgICB0aGlzLnNjZW5lLmxvYWRMZXZlbChST09NX0xFVkVMU1t0aGlzLmN1cnJlbnRMZXZlbEluZGV4XSwgdHJ1ZSk7XG4gICAgfVxuXG4gICAgcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoe1xuICAgICAgLi4udGhpcy5zYXZlLFxuICAgICAgY3VycmVudExldmVsSW5kZXg6IHRoaXMuY3VycmVudExldmVsSW5kZXgsXG4gICAgfSkpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy51aS5zaG93R2FtZXBsYXkoKTtcbiAgICB0aGlzLnVpLnVwZGF0ZVNhdmVIdWQodGhpcy5zYXZlLCB0aGlzLmN1cnJlbnRMZXZlbEluZGV4KTtcbiAgICBpZiAodGhpcy5zY2VuZVJlYWR5KSB7XG4gICAgICB0aGlzLnNjZW5lLnNldEdhbWVBY3RpdmUodHJ1ZSk7XG4gICAgICB0aGlzLnNjZW5lLmxvYWRMZXZlbChST09NX0xFVkVMU1t0aGlzLmN1cnJlbnRMZXZlbEluZGV4XSwgdHJ1ZSk7XG4gICAgfVxuICAgIHRoaXMudWkucmVzZXRPcmRlcklucHV0cygpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdExldmVsKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgIHRoaXMuY3VycmVudExldmVsSW5kZXggPSBNYXRoLm1heCgwLCBNYXRoLm1pbihST09NX0xFVkVMUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIHRoaXMuc2F2ZS5jdXJyZW50TGV2ZWxJbmRleCA9IHRoaXMuY3VycmVudExldmVsSW5kZXg7XG4gICAgdGhpcy51aS5oaWRlSW5zcGVjdGlvbk1vZGFsKCk7XG4gICAgdGhpcy51aS5yZXNldE9yZGVySW5wdXRzKCk7XG4gICAgdGhpcy51aS51cGRhdGVTYXZlSHVkKHRoaXMuc2F2ZSwgdGhpcy5jdXJyZW50TGV2ZWxJbmRleCk7XG4gICAgaWYgKHRoaXMuc2NlbmVSZWFkeSkge1xuICAgICAgdGhpcy5zY2VuZS5sb2FkTGV2ZWwoUk9PTV9MRVZFTFNbdGhpcy5jdXJyZW50TGV2ZWxJbmRleF0sIHRydWUpO1xuICAgIH1cbiAgICB2b2lkIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmUpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJ1bkluc3BlY3Rpb24odG90YWxUaWxlczogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMubGFzdE9yZGVyZWRUaWxlcyA9IHRvdGFsVGlsZXM7XG4gICAgY29uc3QgbHZsID0gUk9PTV9MRVZFTFNbdGhpcy5jdXJyZW50TGV2ZWxJbmRleF07XG4gICAgY29uc3QgYWxyZWFkeUNvbXBsZXRlZCA9IHRoaXMuc2F2ZS5jb21wbGV0ZWRMZXZlbHMuaW5jbHVkZXMobHZsLmlkKTtcblxuICAgIHRoaXMuc2NlbmUubGF5VGlsZXNBbmRJbnNwZWN0KHRvdGFsVGlsZXMsIGFscmVhZHlDb21wbGV0ZWQsIChyZXN1bHQpID0+IHtcbiAgICAgIGlmIChyZXN1bHQucGFzc2VkKSB7XG4gICAgICAgIHRoaXMuc2F2ZS5jb2lucyArPSByZXN1bHQuY29pbnNFYXJuZWQ7XG4gICAgICAgIGlmICghdGhpcy5zYXZlLmNvbXBsZXRlZExldmVscy5pbmNsdWRlcyhsdmwuaWQpKSB7XG4gICAgICAgICAgdGhpcy5zYXZlLmNvbXBsZXRlZExldmVscy5wdXNoKGx2bC5pZCk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdjb2luJyk7XG4gICAgICAgIHRoaXMudWkudXBkYXRlU2F2ZUh1ZCh0aGlzLnNhdmUsIHRoaXMuY3VycmVudExldmVsSW5kZXgpO1xuICAgICAgICB2b2lkIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmUpO1xuICAgICAgfVxuICAgICAgY29uc3Qgc25hcCA9IHRoaXMuc2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgICAgdGhpcy51aS5zaG93SW5zcGVjdGlvblJlc3VsdChyZXN1bHQsIHRoaXMuY3VycmVudExldmVsSW5kZXgsIHNuYXAucmVnaW9ucyk7XG4gICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0pO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUJ1eU9yRXF1aXBUaWxlKGlkOiBUaWxlU3R5bGVJZCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCBpdGVtID0gVElMRV9TSE9QX0lURU1TLmZpbmQoKHQpID0+IHQuaWQgPT09IGlkKTtcbiAgICBpZiAoIWl0ZW0pIHJldHVybjtcblxuICAgIGlmICghdGhpcy5zYXZlLnVubG9ja2VkVGlsZXMuaW5jbHVkZXMoaWQpKSB7XG4gICAgICBpZiAodGhpcy5zYXZlLmNvaW5zIDwgaXRlbS5wcmljZSkgcmV0dXJuO1xuICAgICAgdGhpcy5zYXZlLmNvaW5zIC09IGl0ZW0ucHJpY2U7XG4gICAgICB0aGlzLnNhdmUudW5sb2NrZWRUaWxlcy5wdXNoKGlkKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnY29pbicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgfVxuXG4gICAgdGhpcy5zYXZlLmVxdWlwcGVkVGlsZSA9IGlkO1xuICAgIHRoaXMuc2NlbmUuc2V0Q29zbWV0aWNzKHRoaXMuc2F2ZS5lcXVpcHBlZFRpbGUsIHRoaXMuc2F2ZS5lcXVpcHBlZFRyaW0pO1xuICAgIHRoaXMudWkudXBkYXRlU2F2ZUh1ZCh0aGlzLnNhdmUsIHRoaXMuY3VycmVudExldmVsSW5kZXgpO1xuICAgIHZvaWQgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZSk7XG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQnV5T3JFcXVpcFRyaW0oaWQ6IFdhbGxUcmltSWQpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgY29uc3QgaXRlbSA9IFRSSU1fU0hPUF9JVEVNUy5maW5kKCh0KSA9PiB0LmlkID09PSBpZCk7XG4gICAgaWYgKCFpdGVtKSByZXR1cm47XG5cbiAgICBpZiAoIXRoaXMuc2F2ZS51bmxvY2tlZFRyaW1zLmluY2x1ZGVzKGlkKSkge1xuICAgICAgaWYgKHRoaXMuc2F2ZS5jb2lucyA8IGl0ZW0ucHJpY2UpIHJldHVybjtcbiAgICAgIHRoaXMuc2F2ZS5jb2lucyAtPSBpdGVtLnByaWNlO1xuICAgICAgdGhpcy5zYXZlLnVubG9ja2VkVHJpbXMucHVzaChpZCk7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2NvaW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdjbGljaycpO1xuICAgIH1cblxuICAgIHRoaXMuc2F2ZS5lcXVpcHBlZFRyaW0gPSBpZDtcbiAgICB0aGlzLnNjZW5lLnNldENvc21ldGljcyh0aGlzLnNhdmUuZXF1aXBwZWRUaWxlLCB0aGlzLnNhdmUuZXF1aXBwZWRUcmltKTtcbiAgICB0aGlzLnVpLnVwZGF0ZVNhdmVIdWQodGhpcy5zYXZlLCB0aGlzLmN1cnJlbnRMZXZlbEluZGV4KTtcbiAgICB2b2lkIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmUpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGV4cG9zZVdpbmRvd0hhbmRsZSgpOiB2b2lkIHtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgICBzY29yZTogdGhpcy5zYXZlLmNvaW5zLFxuICAgICAgICBjb2luczogdGhpcy5zYXZlLmNvaW5zLFxuICAgICAgICBsaXZlczogMyxcbiAgICAgICAgbGV2ZWxJbmRleDogdGhpcy5jdXJyZW50TGV2ZWxJbmRleCxcbiAgICAgICAgbGV2ZWxOYW1lOiBST09NX0xFVkVMU1t0aGlzLmN1cnJlbnRMZXZlbEluZGV4XS5uYW1lLFxuICAgICAgICBhY3R1YWxBcmVhOiB0aGlzLmxhc3RBY3R1YWxBcmVhLFxuICAgICAgICBhbGxWYWxpZFJlY3RhbmdsZXM6IHRoaXMubGFzdEFsbFZhbGlkLFxuICAgICAgICByZWdpb25Db3VudDogdGhpcy5sYXN0UmVnaW9uQ291bnQsXG4gICAgICAgIG9yZGVyZWRUaWxlczogdGhpcy5sYXN0T3JkZXJlZFRpbGVzLFxuICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCB9LFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IHN0ZXBNcyA9IDEwMDAgLyA2MDtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5waGFzZXJHYW1lLnN0ZXAocGVyZm9ybWFuY2Uubm93KCkgKyBpICogc3RlcE1zLCBzdGVwTXMpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zY2VuZS5zY2VuZS5wYXVzZSgpO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnNjZW5lLnNjZW5lLnJlc3VtZSgpO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0TmV3R2FtZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgfSxcbiAgICAgIGFwcGx5SGludEN1dDogKCkgPT4ge1xuICAgICAgICB0aGlzLnNjZW5lLmFwcGx5SGludEN1dHMoKTtcbiAgICAgIH0sXG4gICAgICBzdWJtaXRPcmRlcjogKHRvdGFsOiBudW1iZXIpID0+IHtcbiAgICAgICAgdGhpcy51aS5zZXRUb3RhbFZhbHVlKHRvdGFsKTtcbiAgICAgICAgdGhpcy5ydW5JbnNwZWN0aW9uKHRvdGFsKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd1N0YXRlKCk6IHZvaWQge1xuICAgIGlmICghd2luZG93LmdhbWUpIHJldHVybjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5zY3JlZW4gPSB0aGlzLnNjcmVlbjtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5waGFzZSA9IHRoaXMucGhhc2U7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuc2NvcmUgPSB0aGlzLnNhdmUuY29pbnM7XG4gICAgd2luZG93LmdhbWUuc3RhdGUuY29pbnMgPSB0aGlzLnNhdmUuY29pbnM7XG4gICAgd2luZG93LmdhbWUuc3RhdGUubGV2ZWxJbmRleCA9IHRoaXMuY3VycmVudExldmVsSW5kZXg7XG4gICAgd2luZG93LmdhbWUuc3RhdGUubGV2ZWxOYW1lID0gUk9PTV9MRVZFTFNbdGhpcy5jdXJyZW50TGV2ZWxJbmRleF0ubmFtZTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5hY3R1YWxBcmVhID0gdGhpcy5sYXN0QWN0dWFsQXJlYTtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5hbGxWYWxpZFJlY3RhbmdsZXMgPSB0aGlzLmxhc3RBbGxWYWxpZDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5yZWdpb25Db3VudCA9IHRoaXMubGFzdFJlZ2lvbkNvdW50O1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlLm9yZGVyZWRUaWxlcyA9IHRoaXMubGFzdE9yZGVyZWRUaWxlcztcbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gICAgXSk7XG4gIH1cbiAgbmV3IE1vc2FpY01hc3Rlcm1pbmRBcHAoKTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IHsgSG93bCwgSG93bGVyIH0gZnJvbSAnaG93bGVyJztcblxuZXhwb3J0IHR5cGUgU2Z4TmFtZSA9ICdjaGFsaycgfCAndGlsZUNsYWNrJyB8ICdjb2luJyB8ICdwYXNzJyB8ICdmYWlsJyB8ICdjbGljaycgfCAnZXJhc2UnO1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBiZ206IEhvd2wgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzZng6IFBhcnRpYWw8UmVjb3JkPFNmeE5hbWUsIEhvd2w+PiA9IHt9O1xuICBwcml2YXRlIG11dGVkID0gZmFsc2U7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoaW5pdGlhbE11dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLm11dGVkID0gaW5pdGlhbE11dGVkO1xuICAgIEhvd2xlci5tdXRlKHRoaXMubXV0ZWQpO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuYmdtKSByZXR1cm47XG5cbiAgICB0aGlzLmJnbSA9IG5ldyBIb3dsKHtcbiAgICAgIHNyYzogWydhc3NldHMvYXVkaW8vYmdtX21lZGl0ZXJyYW5lYW4ubXAzJ10sXG4gICAgICBsb29wOiB0cnVlLFxuICAgICAgdm9sdW1lOiAwLjMyLFxuICAgICAgcHJlbG9hZDogdHJ1ZSxcbiAgICB9KTtcblxuICAgIHRoaXMuc2Z4LmNoYWxrID0gbmV3IEhvd2woeyBzcmM6IFsnYXNzZXRzL2F1ZGlvL3NmeF9jaGFsay53YXYnXSwgdm9sdW1lOiAwLjU1IH0pO1xuICAgIHRoaXMuc2Z4LnRpbGVDbGFjayA9IG5ldyBIb3dsKHsgc3JjOiBbJ2Fzc2V0cy9hdWRpby9zZnhfdGlsZV9jbGFjay53YXYnXSwgdm9sdW1lOiAwLjQ1IH0pO1xuICAgIHRoaXMuc2Z4LmNvaW4gPSBuZXcgSG93bCh7IHNyYzogWydhc3NldHMvYXVkaW8vc2Z4X2NvaW4ud2F2J10sIHZvbHVtZTogMC41NSB9KTtcbiAgICB0aGlzLnNmeC5wYXNzID0gbmV3IEhvd2woeyBzcmM6IFsnYXNzZXRzL2F1ZGlvL3NmeF9wYXNzLndhdiddLCB2b2x1bWU6IDAuNiB9KTtcbiAgICB0aGlzLnNmeC5mYWlsID0gbmV3IEhvd2woeyBzcmM6IFsnYXNzZXRzL2F1ZGlvL3NmeF9mYWlsLndhdiddLCB2b2x1bWU6IDAuNTUgfSk7XG4gICAgdGhpcy5zZnguY2xpY2sgPSBuZXcgSG93bCh7IHNyYzogWydhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdiddLCB2b2x1bWU6IDAuNCB9KTtcbiAgICB0aGlzLnNmeC5lcmFzZSA9IG5ldyBIb3dsKHsgc3JjOiBbJ2Fzc2V0cy9hdWRpby9zZnhfZXJhc2Uud2F2J10sIHZvbHVtZTogMC40NSB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLmluaXQoKTtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHtcbiAgICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgICAgaWYgKEhvd2xlci5jdHggJiYgSG93bGVyLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgSG93bGVyLmN0eC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgICB9XG4gICAgfVxuICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgaWYgKCF0aGlzLmJnbS5wbGF5aW5nKCkpIHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KG5hbWU6IFNmeE5hbWUsIHJhdGUgPSAxLjApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGNvbnN0IHNvdW5kID0gdGhpcy5zZnhbbmFtZV07XG4gICAgaWYgKCFzb3VuZCkgcmV0dXJuO1xuICAgIGNvbnN0IGlkID0gc291bmQucGxheSgpO1xuICAgIGlmIChyYXRlICE9PSAxLjApIHtcbiAgICAgIHNvdW5kLnJhdGUocmF0ZSwgaWQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgICBIb3dsZXIubXV0ZShtdXRlZCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuc2V0TXV0ZWQoIXRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgUm9vbUxldmVsLCBUaWxlU2hvcEl0ZW0sIFRyaW1TaG9wSXRlbSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgUkVHSU9OX1BBTEVUVEU6IEFycmF5PHsgaGV4OiBudW1iZXI7IGNzczogc3RyaW5nIH0+ID0gW1xuICB7IGhleDogMHhkOTZiNDMsIGNzczogJyNjODVhMzInIH0sIC8vIFRlcnJhY290dGFcbiAgeyBoZXg6IDB4MmU3MmM0LCBjc3M6ICcjMWU0ZThjJyB9LCAvLyBDb2JhbHRcbiAgeyBoZXg6IDB4NGI4YjViLCBjc3M6ICcjM2U3NTRjJyB9LCAvLyBPbGl2ZVxuICB7IGhleDogMHhkOTliMjYsIGNzczogJyNiODdkMTQnIH0sIC8vIFNhZmZyb24gR29sZFxuICB7IGhleDogMHg4YjVhOWUsIGNzczogJyM3MjQ2ODUnIH0sIC8vIEZpZyBQbHVtXG4gIHsgaGV4OiAweDJhOGM4YywgY3NzOiAnIzFlNmU2ZScgfSwgLy8gQWVnZWFuIFRlYWxcbl07XG5cbmV4cG9ydCBjb25zdCBST09NX0xFVkVMUzogUm9vbUxldmVsW10gPSBbXG4gIHtcbiAgICBpZDogJ3Jvb21fMV9jb3VydHlhcmQnLFxuICAgIGluZGV4OiAwLFxuICAgIG5hbWU6ICdTdW5saXQgQ291cnR5YXJkJyxcbiAgICBzaGFwZUxhYmVsOiAnU2ltcGxlIEwtU2hhcGUnLFxuICAgIGNsaWVudFF1b3RlOiAnU3BsaXQgdGhpcyBjb3p5IEwtc2hhcGVkIG5vb2sgaW50byB0d28gcmVjdGFuZ2xlcyBhbmQgY291bnQgdGhlIHRpbGVzIScsXG4gICAgcmV3YXJkQ29pbnM6IDMwLFxuICAgIGxheW91dDogW1xuICAgICAgJyMjIyMnLFxuICAgICAgJyMjIyMnLFxuICAgICAgJyMjIyMnLFxuICAgICAgJyMjLi4nLFxuICAgICAgJyMjLi4nLFxuICAgIF0sXG4gICAgaGludFNlZWRzOiBbeyBvcmllbnRhdGlvbjogJ2gnLCB4OiAwLCB5OiAzIH1dLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyb29tXzJfZW50cnl3YXknLFxuICAgIGluZGV4OiAxLFxuICAgIG5hbWU6ICdUZXJyYWNvdHRhIEVudHJ5d2F5JyxcbiAgICBzaGFwZUxhYmVsOiAnQ2xhc3NpYyBMLVNoYXBlJyxcbiAgICBjbGllbnRRdW90ZTogJ1NsaWNlIGFsb25nIGVpdGhlciBpbm5lciBjb3JuZXIgbGluZSBcdTIwMTQgYm90aCB3YXlzIGdpdmUgdGhlIGV4YWN0IHNhbWUgdG90YWwgYXJlYSEnLFxuICAgIHJld2FyZENvaW5zOiAzNSxcbiAgICBsYXlvdXQ6IFtcbiAgICAgICcjIyMjIycsXG4gICAgICAnIyMjIyMnLFxuICAgICAgJyMjIyMjJyxcbiAgICAgICcuLi4jIycsXG4gICAgICAnLi4uIyMnLFxuICAgICAgJy4uLiMjJyxcbiAgICAgICcuLi4jIycsXG4gICAgXSxcbiAgICBoaW50U2VlZHM6IFt7IG9yaWVudGF0aW9uOiAnaCcsIHg6IDMsIHk6IDMgfV0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Jvb21fM19hbGNvdmUnLFxuICAgIGluZGV4OiAyLFxuICAgIG5hbWU6ICdGb3VudGFpbiBBbGNvdmUnLFxuICAgIHNoYXBlTGFiZWw6ICdXaWRlIEwtU2hhcGUnLFxuICAgIGNsaWVudFF1b3RlOiAnV2F0Y2ggdGhlIHNuYXAgcnVsZXJzIGFsb25nIHRoZSBzdG9uZSB3YWxscyB0byBjaGVjayBlYWNoIHJlY3RhbmdsZSBzaWRlLicsXG4gICAgcmV3YXJkQ29pbnM6IDQwLFxuICAgIGxheW91dDogW1xuICAgICAgJyMjIy4uLicsXG4gICAgICAnIyMjLi4uJyxcbiAgICAgICcjIyMuLi4nLFxuICAgICAgJyMjIyMjIycsXG4gICAgICAnIyMjIyMjJyxcbiAgICBdLFxuICAgIGhpbnRTZWVkczogW3sgb3JpZW50YXRpb246ICdoJywgeDogMCwgeTogMyB9XSxcbiAgfSxcbiAge1xuICAgIGlkOiAncm9vbV80X29saXZlX2dhbGxlcnknLFxuICAgIGluZGV4OiAzLFxuICAgIG5hbWU6ICdPbGl2ZSBHYWxsZXJ5JyxcbiAgICBzaGFwZUxhYmVsOiAnU3ltbWV0cmljIFQtU2hhcGUnLFxuICAgIGNsaWVudFF1b3RlOiAnQSBncmFjZWZ1bCBULXNoYXBlZCBnYWxsZXJ5ISBPbmUgY2xlYW4gY2hhbGsgbGluZSBzcGxpdHMgaXQgaW50byB0d28gcmVjdGFuZ2xlcy4nLFxuICAgIHJld2FyZENvaW5zOiA0NSxcbiAgICBsYXlvdXQ6IFtcbiAgICAgICcjIyMjIyMnLFxuICAgICAgJyMjIyMjIycsXG4gICAgICAnLi4jIy4uJyxcbiAgICAgICcuLiMjLi4nLFxuICAgICAgJy4uIyMuLicsXG4gICAgXSxcbiAgICBoaW50U2VlZHM6IFt7IG9yaWVudGF0aW9uOiAnaCcsIHg6IDIsIHk6IDIgfV0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3Jvb21fNV9jb25zZXJ2YXRvcnknLFxuICAgIGluZGV4OiA0LFxuICAgIG5hbWU6ICdDb2JhbHQgQ29uc2VydmF0b3J5JyxcbiAgICBzaGFwZUxhYmVsOiAnR3JhbmQgVC1TaGFwZScsXG4gICAgY2xpZW50UXVvdGU6ICdDYXJlZnVsbHkgbXVsdGlwbHkgTGVuZ3RoIFx1MDBENyBXaWR0aCBmb3IgdGhlIHdpZGUgaGFsbCBhbmQgdGhlIHN1bnJvb20gc3RlbS4nLFxuICAgIHJld2FyZENvaW5zOiA1MCxcbiAgICBsYXlvdXQ6IFtcbiAgICAgICcjIyMjIyMjJyxcbiAgICAgICcjIyMjIyMjJyxcbiAgICAgICcuLiMjIy4uJyxcbiAgICAgICcuLiMjIy4uJyxcbiAgICAgICcuLiMjIy4uJyxcbiAgICAgICcuLiMjIy4uJyxcbiAgICBdLFxuICAgIGhpbnRTZWVkczogW3sgb3JpZW50YXRpb246ICdoJywgeDogMiwgeTogMiB9XSxcbiAgfSxcbiAge1xuICAgIGlkOiAncm9vbV82X2JhdGhob3VzZScsXG4gICAgaW5kZXg6IDUsXG4gICAgbmFtZTogJ1BhbGFjZSBCYXRoaG91c2UnLFxuICAgIHNoYXBlTGFiZWw6ICdVLVNoYXBlICgzIFJlY3RhbmdsZXMpJyxcbiAgICBjbGllbnRRdW90ZTogJ1RoaXMgVS1zaGFwZWQgY291cnR5YXJkIG5lZWRzIHR3byBjaGFsayBjdXRzIHRvIGRpdmlkZSBpbnRvIHRocmVlIG5lYXQgcmVjdGFuZ2xlcy4nLFxuICAgIHJld2FyZENvaW5zOiA2MCxcbiAgICBsYXlvdXQ6IFtcbiAgICAgICcjIy4uLiMjJyxcbiAgICAgICcjIy4uLiMjJyxcbiAgICAgICcjIy4uLiMjJyxcbiAgICAgICcjIyMjIyMjJyxcbiAgICAgICcjIyMjIyMjJyxcbiAgICBdLFxuICAgIGhpbnRTZWVkczogW1xuICAgICAgeyBvcmllbnRhdGlvbjogJ2gnLCB4OiAwLCB5OiAzIH0sXG4gICAgICB7IG9yaWVudGF0aW9uOiAnaCcsIHg6IDUsIHk6IDMgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdyb29tXzdfYXRyaXVtJyxcbiAgICBpbmRleDogNixcbiAgICBuYW1lOiAnTW9zYWljIEF0cml1bScsXG4gICAgc2hhcGVMYWJlbDogJ1N0ZXBwZWQgVGVycmFjZScsXG4gICAgY2xpZW50UXVvdGU6ICdUd28gaG9yaXpvbnRhbCBjdXRzIHR1cm4gdGhpcyBzdGVwcGVkIHRlcnJhY2UgaW50byB0aHJlZSBlYXN5IHJlY3RhbmdsZXMuJyxcbiAgICByZXdhcmRDb2luczogNjUsXG4gICAgbGF5b3V0OiBbXG4gICAgICAnIyMjLi4uLicsXG4gICAgICAnIyMjLi4uLicsXG4gICAgICAnIyMjIyMuLicsXG4gICAgICAnIyMjIyMuLicsXG4gICAgICAnLi4jIyMjIycsXG4gICAgICAnLi4jIyMjIycsXG4gICAgXSxcbiAgICBoaW50U2VlZHM6IFtcbiAgICAgIHsgb3JpZW50YXRpb246ICdoJywgeDogMCwgeTogMiB9LFxuICAgICAgeyBvcmllbnRhdGlvbjogJ2gnLCB4OiAyLCB5OiA0IH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAncm9vbV84X2dyYW5kX2hhbGwnLFxuICAgIGluZGV4OiA3LFxuICAgIG5hbWU6ICdHcmFuZCBQYWxhY2UgSGFsbCcsXG4gICAgc2hhcGVMYWJlbDogJ1JveWFsIENyb3NzIEhhbGwnLFxuICAgIGNsaWVudFF1b3RlOiAnT3VyIHJveWFsIG1hc3RlcnBpZWNlISBTbGljZSB0aGUgdG9wIGFuZCBib3R0b20gd2luZ3Mgb2ZmIHRoZSBjZW50cmFsIG5hdmUuJyxcbiAgICByZXdhcmRDb2luczogODAsXG4gICAgbGF5b3V0OiBbXG4gICAgICAnLi4jIyMuLicsXG4gICAgICAnLi4jIyMuLicsXG4gICAgICAnIyMjIyMjIycsXG4gICAgICAnIyMjIyMjIycsXG4gICAgICAnIyMjIyMjIycsXG4gICAgICAnLi4jIyMuLicsXG4gICAgICAnLi4jIyMuLicsXG4gICAgXSxcbiAgICBoaW50U2VlZHM6IFtcbiAgICAgIHsgb3JpZW50YXRpb246ICdoJywgeDogMiwgeTogMiB9LFxuICAgICAgeyBvcmllbnRhdGlvbjogJ2gnLCB4OiAyLCB5OiA1IH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBUSUxFX1NIT1BfSVRFTVM6IFRpbGVTaG9wSXRlbVtdID0gW1xuICB7XG4gICAgaWQ6ICd0ZXJyYWNvdHRhJyxcbiAgICBuYW1lOiAnQ2xhc3NpYyBUZXJyYWNvdHRhJyxcbiAgICBwcmljZTogMCxcbiAgICB0ZXh0dXJlS2V5OiAndGlsZV90ZXJyYWNvdHRhJyxcbiAgICBpbWFnZVBhdGg6ICdhc3NldHMvc3ByaXRlcy90aWxlX3RlcnJhY290dGEucG5nJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29iYWx0X3N0YXInLFxuICAgIG5hbWU6ICdDb2JhbHQgU3RhciBNb3NhaWMnLFxuICAgIHByaWNlOiAzNSxcbiAgICB0ZXh0dXJlS2V5OiAndGlsZV9jb2JhbHRfc3RhcicsXG4gICAgaW1hZ2VQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvdGlsZV9jb2JhbHRfc3Rhci5wbmcnLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0ZXJyYWNvdHRhX2RpYW1vbmQnLFxuICAgIG5hbWU6ICdUZXJyYWNvdHRhIERpYW1vbmQnLFxuICAgIHByaWNlOiA1NSxcbiAgICB0ZXh0dXJlS2V5OiAndGlsZV90ZXJyYWNvdHRhX2RpYW1vbmQnLFxuICAgIGltYWdlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3RpbGVfdGVycmFjb3R0YV9kaWFtb25kLnBuZycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2F6dXJlX3dhdmUnLFxuICAgIG5hbWU6ICdBenVyZSBXYXZlIEdsYXplJyxcbiAgICBwcmljZTogODAsXG4gICAgdGV4dHVyZUtleTogJ3RpbGVfYXp1cmVfd2F2ZScsXG4gICAgaW1hZ2VQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvdGlsZV9henVyZV93YXZlLnBuZycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2dvbGRfc3VuYnVyc3QnLFxuICAgIG5hbWU6ICdSb3lhbCBHb2xkIFN1bmJ1cnN0JyxcbiAgICBwcmljZTogMTE1LFxuICAgIHRleHR1cmVLZXk6ICd0aWxlX2dvbGRfc3VuYnVyc3QnLFxuICAgIGltYWdlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3RpbGVfZ29sZF9zdW5idXJzdC5wbmcnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFRSSU1fU0hPUF9JVEVNUzogVHJpbVNob3BJdGVtW10gPSBbXG4gIHtcbiAgICBpZDogJ3NhbmRzdG9uZScsXG4gICAgbmFtZTogJ1NhbmRzdG9uZSBQbGFzdGVyJyxcbiAgICBwcmljZTogMCxcbiAgICBvdXRlckNvbG9yOiAweDhiNmU0ZSxcbiAgICBpbm5lckNvbG9yOiAweGU2ZDJiMCxcbiAgICBhY2NlbnRDb2xvcjogMHhjOWFlODIsXG4gICAgY3NzT3V0ZXI6ICcjOGI2ZTRlJyxcbiAgICBjc3NJbm5lcjogJyNlNmQyYjAnLFxuICAgIGNzc0FjY2VudDogJyNjOWFlODInLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0ZXJyYWNvdHRhX2Nvcm5pY2UnLFxuICAgIG5hbWU6ICdUZXJyYWNvdHRhIENvcm5pY2UnLFxuICAgIHByaWNlOiAzMCxcbiAgICBvdXRlckNvbG9yOiAweDhjMzcxOCxcbiAgICBpbm5lckNvbG9yOiAweGQ5NmI0MyxcbiAgICBhY2NlbnRDb2xvcjogMHhmNGM3OWMsXG4gICAgY3NzT3V0ZXI6ICcjOGMzNzE4JyxcbiAgICBjc3NJbm5lcjogJyNkOTZiNDMnLFxuICAgIGNzc0FjY2VudDogJyNmNGM3OWMnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb2JhbHRfbWFqb2xpY2EnLFxuICAgIG5hbWU6ICdDb2JhbHQgTWFqb2xpY2EnLFxuICAgIHByaWNlOiA2NSxcbiAgICBvdXRlckNvbG9yOiAweDEzMzU2MyxcbiAgICBpbm5lckNvbG9yOiAweDI2NjFhYixcbiAgICBhY2NlbnRDb2xvcjogMHhlYWY0ZmYsXG4gICAgY3NzT3V0ZXI6ICcjMTMzNTYzJyxcbiAgICBjc3NJbm5lcjogJyMyNjYxYWInLFxuICAgIGNzc0FjY2VudDogJyNlYWY0ZmYnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdnaWxkZWRfbWFyYmxlJyxcbiAgICBuYW1lOiAnR2lsZGVkIFBhbGFjZSBNYXJibGUnLFxuICAgIHByaWNlOiAxMDAsXG4gICAgb3V0ZXJDb2xvcjogMHg5OTY1MTUsXG4gICAgaW5uZXJDb2xvcjogMHhmNmVlZGYsXG4gICAgYWNjZW50Q29sb3I6IDB4ZTZiNDNjLFxuICAgIGNzc091dGVyOiAnIzk5NjUxNScsXG4gICAgY3NzSW5uZXI6ICcjZjZlZWRmJyxcbiAgICBjc3NBY2NlbnQ6ICcjZTZiNDNjJyxcbiAgfSxcbl07XG4iLCAiaW1wb3J0IHsgUk9PTV9MRVZFTFMsIFRJTEVfU0hPUF9JVEVNUywgVFJJTV9TSE9QX0lURU1TIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7IFNhdmVEYXRhLCBUaWxlU3R5bGVJZCwgV2FsbFRyaW1JZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdtb3NhaWNfbWFzdGVybWluZF9zYXZlX3YxJztcbmNvbnN0IG1lbW9yeUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHVua25vd24+KCk7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjb2luczogMCxcbiAgY3VycmVudExldmVsSW5kZXg6IDAsXG4gIGNvbXBsZXRlZExldmVsczogW10sXG4gIHVubG9ja2VkVGlsZXM6IFsndGVycmFjb3R0YSddLFxuICB1bmxvY2tlZFRyaW1zOiBbJ3NhbmRzdG9uZSddLFxuICBlcXVpcHBlZFRpbGU6ICd0ZXJyYWNvdHRhJyxcbiAgZXF1aXBwZWRUcmltOiAnc2FuZHN0b25lJyxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuZnVuY3Rpb24gc2FuaXRpemVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIH1cbiAgY29uc3Qgb2JqID0gcmF3IGFzIFBhcnRpYWw8U2F2ZURhdGE+O1xuICBjb25zdCB2YWxpZFRpbGVJZHMgPSBuZXcgU2V0PFRpbGVTdHlsZUlkPihUSUxFX1NIT1BfSVRFTVMubWFwKCh0KSA9PiB0LmlkKSk7XG4gIGNvbnN0IHZhbGlkVHJpbUlkcyA9IG5ldyBTZXQ8V2FsbFRyaW1JZD4oVFJJTV9TSE9QX0lURU1TLm1hcCgodCkgPT4gdC5pZCkpO1xuICBjb25zdCB2YWxpZExldmVsSWRzID0gbmV3IFNldDxzdHJpbmc+KFJPT01fTEVWRUxTLm1hcCgobCkgPT4gbC5pZCkpO1xuXG4gIGNvbnN0IHVubG9ja2VkVGlsZXMgPSBBcnJheS5pc0FycmF5KG9iai51bmxvY2tlZFRpbGVzKVxuICAgID8gb2JqLnVubG9ja2VkVGlsZXMuZmlsdGVyKChpZCk6IGlkIGlzIFRpbGVTdHlsZUlkID0+IHZhbGlkVGlsZUlkcy5oYXMoaWQpKVxuICAgIDogW107XG4gIGlmICghdW5sb2NrZWRUaWxlcy5pbmNsdWRlcygndGVycmFjb3R0YScpKSB1bmxvY2tlZFRpbGVzLnVuc2hpZnQoJ3RlcnJhY290dGEnKTtcblxuICBjb25zdCB1bmxvY2tlZFRyaW1zID0gQXJyYXkuaXNBcnJheShvYmoudW5sb2NrZWRUcmltcylcbiAgICA/IG9iai51bmxvY2tlZFRyaW1zLmZpbHRlcigoaWQpOiBpZCBpcyBXYWxsVHJpbUlkID0+IHZhbGlkVHJpbUlkcy5oYXMoaWQpKVxuICAgIDogW107XG4gIGlmICghdW5sb2NrZWRUcmltcy5pbmNsdWRlcygnc2FuZHN0b25lJykpIHVubG9ja2VkVHJpbXMudW5zaGlmdCgnc2FuZHN0b25lJyk7XG5cbiAgY29uc3QgZXF1aXBwZWRUaWxlOiBUaWxlU3R5bGVJZCA9XG4gICAgb2JqLmVxdWlwcGVkVGlsZSAmJiB1bmxvY2tlZFRpbGVzLmluY2x1ZGVzKG9iai5lcXVpcHBlZFRpbGUpXG4gICAgICA/IG9iai5lcXVpcHBlZFRpbGVcbiAgICAgIDogJ3RlcnJhY290dGEnO1xuXG4gIGNvbnN0IGVxdWlwcGVkVHJpbTogV2FsbFRyaW1JZCA9XG4gICAgb2JqLmVxdWlwcGVkVHJpbSAmJiB1bmxvY2tlZFRyaW1zLmluY2x1ZGVzKG9iai5lcXVpcHBlZFRyaW0pXG4gICAgICA/IG9iai5lcXVpcHBlZFRyaW1cbiAgICAgIDogJ3NhbmRzdG9uZSc7XG5cbiAgY29uc3QgbGV2ZWxJZHggPVxuICAgIHR5cGVvZiBvYmouY3VycmVudExldmVsSW5kZXggPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShvYmouY3VycmVudExldmVsSW5kZXgpXG4gICAgICA/IE1hdGgubWF4KDAsIE1hdGgubWluKFJPT01fTEVWRUxTLmxlbmd0aCAtIDEsIE1hdGguZmxvb3Iob2JqLmN1cnJlbnRMZXZlbEluZGV4KSkpXG4gICAgICA6IDA7XG5cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGNvaW5zOlxuICAgICAgdHlwZW9mIG9iai5jb2lucyA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKG9iai5jb2lucykgJiYgb2JqLmNvaW5zID49IDBcbiAgICAgICAgPyBNYXRoLmZsb29yKG9iai5jb2lucylcbiAgICAgICAgOiAwLFxuICAgIGN1cnJlbnRMZXZlbEluZGV4OiBsZXZlbElkeCxcbiAgICBjb21wbGV0ZWRMZXZlbHM6IEFycmF5LmlzQXJyYXkob2JqLmNvbXBsZXRlZExldmVscylcbiAgICAgID8gb2JqLmNvbXBsZXRlZExldmVscy5maWx0ZXIoKGlkKTogaWQgaXMgc3RyaW5nID0+IHZhbGlkTGV2ZWxJZHMuaGFzKGlkKSlcbiAgICAgIDogW10sXG4gICAgdW5sb2NrZWRUaWxlcyxcbiAgICB1bmxvY2tlZFRyaW1zLFxuICAgIGVxdWlwcGVkVGlsZSxcbiAgICBlcXVpcHBlZFRyaW0sXG4gICAgbXV0ZWQ6IEJvb2xlYW4ob2JqLm11dGVkKSxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmF3ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQoU0FWRV9LRVksIG51bGwpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA4MDApKSxcbiAgICAgIF0pO1xuICAgICAgcmV0dXJuIHNhbml0aXplU2F2ZShyYXcpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICAgIH1cbiAgfVxuXG4gIHRyeSB7XG4gICAgY29uc3QgcmF3U3RyID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKFNBVkVfS0VZKTtcbiAgICBpZiAocmF3U3RyKSByZXR1cm4gc2FuaXRpemVTYXZlKEpTT04ucGFyc2UocmF3U3RyKSk7XG4gIH0gY2F0Y2gge1xuICAgIGlmIChtZW1vcnlGYWxsYmFjay5oYXMoU0FWRV9LRVkpKSB7XG4gICAgICByZXR1cm4gc2FuaXRpemVTYXZlKG1lbW9yeUZhbGxiYWNrLmdldChTQVZFX0tFWSkpO1xuICAgIH1cbiAgfVxuICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0U2F2ZURhdGEoZGF0YTogU2F2ZURhdGEpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3QgY2xlYW4gPSBzYW5pdGl6ZVNhdmUoZGF0YSk7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2UpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgc3RvcmFnZS5zZXQoU0FWRV9LRVksIGNsZWFuKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIGlnbm9yZSBJUEMgZXJyb3JzXG4gICAgfVxuICB9XG4gIG1lbW9yeUZhbGxiYWNrLnNldChTQVZFX0tFWSwgY2xlYW4pO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTQVZFX0tFWSwgSlNPTi5zdHJpbmdpZnkoY2xlYW4pKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gc2FuZGJveGVkIGlmcmFtZSB3aXRob3V0IGxvY2FsU3RvcmFnZVxuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKGdldFN0YXRlOiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShcbiAgICAgICgpID0+ICh7XG4gICAgICAgIFtTQVZFX0tFWV06IHNhbml0aXplU2F2ZShnZXRTdGF0ZSgpKSxcbiAgICAgIH0pLFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICAgKTtcbiAgfVxuICByZXR1cm4gKCkgPT4ge307XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IFJPT01fTEVWRUxTLCBUSUxFX1NIT1BfSVRFTVMsIFRSSU1fU0hPUF9JVEVNUyB9IGZyb20gJy4uL2RhdGEnO1xuaW1wb3J0IHtcbiAgY2VsbEtleSxcbiAgY29tcHV0ZVBlcmltZXRlclJ1bnMsXG4gIGRlY29tcG9zZVJlZ2lvbnMsXG4gIGVkZ2VLZXksXG4gIGV4cGFuZEN1dExpbmUsXG4gIGZpbmRDb25jYXZlQ29ybmVycyxcbiAgaXNWYWxpZEludGVyaW9yRWRnZSxcbiAgcGFyc2VMZXZlbENlbGxzLFxufSBmcm9tICcuLi9nZW9tZXRyeSc7XG5pbXBvcnQge1xuICBDZWxsQ29vcmQsXG4gIENoYWxrQ3V0LFxuICBDdXRFZGdlLFxuICBJbnNwZWN0aW9uUmVzdWx0LFxuICBQZXJpbWV0ZXJSdW4sXG4gIFJlY3RSZWdpb24sXG4gIFJvb21MZXZlbCxcbiAgUm9vbVBoYXNlLFxuICBUaWxlU3R5bGVJZCxcbiAgV2FsbFRyaW1JZCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFN0dWRpb1NjZW5lU3RhdGVFdmVudCB7XG4gIGxldmVsOiBSb29tTGV2ZWw7XG4gIHBoYXNlOiBSb29tUGhhc2U7XG4gIHJlZ2lvbnM6IFJlY3RSZWdpb25bXTtcbiAgYWxsVmFsaWRSZWN0YW5nbGVzOiBib29sZWFuO1xuICBjdXRDb3VudDogbnVtYmVyO1xuICBhY3R1YWxBcmVhOiBudW1iZXI7XG4gIGhpbnRWaXNpYmxlOiBib29sZWFuO1xufVxuXG5leHBvcnQgY2xhc3MgU3R1ZGlvU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgYnVzITogRXZlbnRFbWl0dGVyO1xuXG4gIHByaXZhdGUgYmdJbWFnZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBib2FyZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc2hhZG93R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdhbGxHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZmxvb3JTcHJpdGVzOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIGdyaWRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcmVnaW9uR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhpbnRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY3V0R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHByZXZpZXdHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGlsZUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgb3ZlcmxheUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBsYWJlbENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcnVsZXJDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHBhcnRpY2xlQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBMZXZlbCAmIGdlb21ldHJ5IHN0YXRlXG4gIHByaXZhdGUgbGV2ZWw6IFJvb21MZXZlbCA9IFJPT01fTEVWRUxTWzBdO1xuICBwcml2YXRlIGNlbGxzOiBDZWxsQ29vcmRbXSA9IFtdO1xuICBwcml2YXRlIGNlbGxTZXQgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgcHJpdmF0ZSBncmlkVyA9IDE7XG4gIHByaXZhdGUgZ3JpZEggPSAxO1xuICBwcml2YXRlIHBlcmltZXRlclJ1bnM6IFBlcmltZXRlclJ1bltdID0gW107XG4gIHByaXZhdGUgY29uY2F2ZUNvcm5lcnM6IENlbGxDb29yZFtdID0gW107XG5cbiAgcHJpdmF0ZSBjdXRzOiBDaGFsa0N1dFtdID0gW107XG4gIHByaXZhdGUgcmVnaW9uczogUmVjdFJlZ2lvbltdID0gW107XG4gIHByaXZhdGUgYWxsVmFsaWRSZWN0YW5nbGVzID0gZmFsc2U7XG4gIHByaXZhdGUgcGhhc2U6IFJvb21QaGFzZSA9ICdzbGljaW5nJztcbiAgcHJpdmF0ZSBoaW50VmlzaWJsZSA9IGZhbHNlO1xuICBwcml2YXRlIHVzZWRIaW50VGhpc1Jvb20gPSBmYWxzZTtcblxuICAvLyBFcXVpcHBlZCBjb3NtZXRpY3NcbiAgcHJpdmF0ZSBlcXVpcHBlZFRpbGU6IFRpbGVTdHlsZUlkID0gJ3RlcnJhY290dGEnO1xuICBwcml2YXRlIGVxdWlwcGVkVHJpbTogV2FsbFRyaW1JZCA9ICdzYW5kc3RvbmUnO1xuXG4gIC8vIExheW91dCBtZXRyaWNzXG4gIHByaXZhdGUgYm9hcmRPcmlnaW5YID0gMDtcbiAgcHJpdmF0ZSBib2FyZE9yaWdpblkgPSAwO1xuICBwcml2YXRlIGNlbGxTaXplID0gNjQ7XG5cbiAgLy8gUG9pbnRlciBob3Zlci9kcmFnIHN0YXRlXG4gIHByaXZhdGUgaG92ZXJlZEVkZ2U6IEN1dEVkZ2UgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRXb3JsZDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaXNHYW1lQWN0aXZlID0gZmFsc2U7XG5cbiAgLy8gVGlsZSBsYXlpbmcgYW5pbWF0aW9uIHF1ZXVlXG4gIHByaXZhdGUgbGF5aW5nVGltZXJzOiBQaGFzZXIuVGltZS5UaW1lckV2ZW50W10gPSBbXTtcbiAgcHJpdmF0ZSBzcGFya2xlUGFydGljbGVzOiBBcnJheTx7XG4gICAgZ286IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gICAgdng6IG51bWJlcjtcbiAgICB2eTogbnVtYmVyO1xuICAgIGxpZmU6IG51bWJlcjtcbiAgICBtYXhMaWZlOiBudW1iZXI7XG4gIH0+ID0gW107XG4gIHByaXZhdGUgcHVsc2VUaW1lID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1N0dWRpb1NjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRFdmVudEJ1cyhidXM6IEV2ZW50RW1pdHRlcik6IHZvaWQge1xuICAgIHRoaXMuYnVzID0gYnVzO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdHVkaW9fYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3N0dWRpb19iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Zsb29yX2NvbmNyZXRlJywgJ2Fzc2V0cy9zcHJpdGVzL2Zsb29yX2NvbmNyZXRlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWFzdGVyX3NldHRlcicsICdhc3NldHMvc3ByaXRlcy9tYXN0ZXJfc2V0dGVyLnBuZycpO1xuICAgIGZvciAoY29uc3QgdGlsZSBvZiBUSUxFX1NIT1BfSVRFTVMpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSh0aWxlLnRleHR1cmVLZXksIHRpbGUuaW1hZ2VQYXRoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMubGF5aW5nVGltZXJzID0gW107XG4gICAgdGhpcy5zcGFya2xlUGFydGljbGVzID0gW107XG4gICAgdGhpcy5mbG9vclNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLmhvdmVyZWRFZGdlID0gbnVsbDtcbiAgICB0aGlzLmRyYWdTdGFydFdvcmxkID0gbnVsbDtcblxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzdHVkaW9fYmcnKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuXG4gICAgdGhpcy5ib2FyZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLnNoYWRvd0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy53YWxsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmdyaWRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucmVnaW9uR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmhpbnRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuY3V0R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnByZXZpZXdHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudGlsZUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLm92ZXJsYXlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMucnVsZXJDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5sYWJlbENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLnBhcnRpY2xlQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgdGhpcy5ib2FyZENvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5zaGFkb3dHZngsXG4gICAgICB0aGlzLndhbGxHZngsXG4gICAgICB0aGlzLmdyaWRHZngsXG4gICAgICB0aGlzLnJlZ2lvbkdmeCxcbiAgICAgIHRoaXMudGlsZUNvbnRhaW5lcixcbiAgICAgIHRoaXMuaGludEdmeCxcbiAgICAgIHRoaXMuY3V0R2Z4LFxuICAgICAgdGhpcy5wcmV2aWV3R2Z4LFxuICAgICAgdGhpcy5vdmVybGF5R2Z4LFxuICAgICAgdGhpcy5ydWxlckNvbnRhaW5lcixcbiAgICAgIHRoaXMubGFiZWxDb250YWluZXIsXG4gICAgICB0aGlzLnBhcnRpY2xlQ29udGFpbmVyLFxuICAgIF0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCB0aGlzLm9uUG9pbnRlck1vdmUsIHRoaXMpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgdGhpcy5vblBvaW50ZXJEb3duLCB0aGlzKTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCB0aGlzLm9uUG9pbnRlclVwLCB0aGlzKTtcblxuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgICB0aGlzLmNsZWFyTGF5aW5nVGltZXJzKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsLCBmYWxzZSk7XG4gICAgdGhpcy5oYW5kbGVSZXNpemUoKTtcbiAgICB0aGlzLmJ1cz8uZW1pdCgnc2NlbmUtcmVhZHknKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnB1bHNlVGltZSArPSBkdDtcblxuICAgIC8vIEdlbnRsZSBwdWxzZSBvbiBCbHVlcHJpbnQgSGludCBvciBjb25jYXZlIGNvcm5lciBub3RjaGVzXG4gICAgaWYgKHRoaXMuaGludFZpc2libGUgJiYgKHRoaXMucGhhc2UgPT09ICdzbGljaW5nJyB8fCB0aGlzLnBoYXNlID09PSAnY2FsY3VsYXRpbmcnKSkge1xuICAgICAgdGhpcy5kcmF3SGludE92ZXJsYXkoKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgc3BhcmtsZS9jaGFsayBwYXJ0aWNsZXNcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya2xlUGFydGljbGVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5zcGFya2xlUGFydGljbGVzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgcC5nby5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuc3BhcmtsZVBhcnRpY2xlcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC5nby54ICs9IHAudnggKiBkdDtcbiAgICAgIHAuZ28ueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLnZ5ICs9IDgwICogZHQ7XG4gICAgICBjb25zdCB0ID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICAgIHAuZ28uc2V0QWxwaGEodCk7XG4gICAgICBwLmdvLnNldFNjYWxlKDAuNSArIDAuNyAqIHQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRHYW1lQWN0aXZlKGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuaXNHYW1lQWN0aXZlID0gYWN0aXZlO1xuICB9XG5cbiAgcHVibGljIHNldENvc21ldGljcyh0aWxlOiBUaWxlU3R5bGVJZCwgdHJpbTogV2FsbFRyaW1JZCk6IHZvaWQge1xuICAgIHRoaXMuZXF1aXBwZWRUaWxlID0gdGlsZTtcbiAgICB0aGlzLmVxdWlwcGVkVHJpbSA9IHRyaW07XG4gICAgaWYgKHRoaXMud2FsbEdmeCkge1xuICAgICAgdGhpcy5yZWRyYXdCb2FyZFZpc3VhbHMoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgbG9hZExldmVsKGxldmVsOiBSb29tTGV2ZWwsIGVtaXRTdGF0ZSA9IHRydWUpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyTGF5aW5nVGltZXJzKCk7XG4gICAgdGhpcy5sZXZlbCA9IGxldmVsO1xuICAgIGNvbnN0IHBhcnNlZCA9IHBhcnNlTGV2ZWxDZWxscyhsZXZlbCk7XG4gICAgdGhpcy5jZWxscyA9IHBhcnNlZC5jZWxscztcbiAgICB0aGlzLmNlbGxTZXQgPSBwYXJzZWQuY2VsbFNldDtcbiAgICB0aGlzLmdyaWRXID0gcGFyc2VkLmdyaWRXO1xuICAgIHRoaXMuZ3JpZEggPSBwYXJzZWQuZ3JpZEg7XG4gICAgdGhpcy5wZXJpbWV0ZXJSdW5zID0gY29tcHV0ZVBlcmltZXRlclJ1bnModGhpcy5jZWxscywgdGhpcy5jZWxsU2V0LCB0aGlzLmdyaWRXLCB0aGlzLmdyaWRIKTtcbiAgICB0aGlzLmNvbmNhdmVDb3JuZXJzID0gZmluZENvbmNhdmVDb3JuZXJzKHRoaXMuY2VsbFNldCwgdGhpcy5ncmlkVywgdGhpcy5ncmlkSCk7XG5cbiAgICB0aGlzLmN1dHMgPSBbXTtcbiAgICB0aGlzLmhpbnRWaXNpYmxlID0gZmFsc2U7XG4gICAgdGhpcy51c2VkSGludFRoaXNSb29tID0gZmFsc2U7XG4gICAgdGhpcy5waGFzZSA9ICdzbGljaW5nJztcbiAgICB0aGlzLmhvdmVyZWRFZGdlID0gbnVsbDtcblxuICAgIHRoaXMudGlsZUNvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5vdmVybGF5R2Z4LmNsZWFyKCk7XG5cbiAgICB0aGlzLnJlY29tcHV0ZVJlZ2lvbnMoKTtcbiAgICB0aGlzLmhhbmRsZVJlc2l6ZSgpO1xuXG4gICAgaWYgKGVtaXRTdGF0ZSkge1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdW5kb0N1dCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2xheWluZycgfHwgdGhpcy5jdXRzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAnaW5zcGVjdGVkJykge1xuICAgICAgdGhpcy5yZXNldEluc3BlY3Rpb25WaXN1YWxzKCk7XG4gICAgfVxuICAgIHRoaXMuY3V0cy5wb3AoKTtcbiAgICB0aGlzLnJlY29tcHV0ZVJlZ2lvbnMoKTtcbiAgICB0aGlzLnJlZHJhd0R5bmFtaWNMYXllcnMoKTtcbiAgICB0aGlzLmJ1cz8uZW1pdCgnc2Z4JywgJ2VyYXNlJyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBjbGVhckN1dHMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdsYXlpbmcnKSByZXR1cm47XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdpbnNwZWN0ZWQnKSB7XG4gICAgICB0aGlzLnJlc2V0SW5zcGVjdGlvblZpc3VhbHMoKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuY3V0cy5sZW5ndGggPT09IDApIHJldHVybjtcbiAgICB0aGlzLmN1dHMgPSBbXTtcbiAgICB0aGlzLnJlY29tcHV0ZVJlZ2lvbnMoKTtcbiAgICB0aGlzLnJlZHJhd0R5bmFtaWNMYXllcnMoKTtcbiAgICB0aGlzLmJ1cz8uZW1pdCgnc2Z4JywgJ2VyYXNlJyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVIaW50KCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAnbGF5aW5nJykgcmV0dXJuIHRoaXMuaGludFZpc2libGU7XG4gICAgdGhpcy5oaW50VmlzaWJsZSA9ICF0aGlzLmhpbnRWaXNpYmxlO1xuICAgIGlmICh0aGlzLmhpbnRWaXNpYmxlKSB7XG4gICAgICB0aGlzLnVzZWRIaW50VGhpc1Jvb20gPSB0cnVlO1xuICAgIH1cbiAgICB0aGlzLmRyYXdIaW50T3ZlcmxheSgpO1xuICAgIHRoaXMuYnVzPy5lbWl0KCdzZngnLCAnY2xpY2snKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIHJldHVybiB0aGlzLmhpbnRWaXNpYmxlO1xuICB9XG5cbiAgLyoqIEhlbHBlciBmb3IgZGV0ZXJtaW5pc3RpYyBwbGF5dGVzdGluZyAvIHF1aWNrIGhpbnQgYXBwbGljYXRpb24gKi9cbiAgcHVibGljIGFwcGx5SGludEN1dHMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5jdXRzID0gW107XG4gICAgZm9yIChjb25zdCBzZWVkIG9mIHRoaXMubGV2ZWwuaGludFNlZWRzKSB7XG4gICAgICBjb25zdCBleHBhbmRlZCA9IGV4cGFuZEN1dExpbmUoc2VlZCwgdGhpcy5jZWxsU2V0LCB0aGlzLmN1dHMpO1xuICAgICAgaWYgKGV4cGFuZGVkLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdGhpcy5jdXRzLnB1c2goe1xuICAgICAgICAgIGlkOiBgY3V0X2hpbnRfJHt0aGlzLmN1dHMubGVuZ3RofWAsXG4gICAgICAgICAgb3JpZW50YXRpb246IHNlZWQub3JpZW50YXRpb24sXG4gICAgICAgICAgZWRnZXM6IGV4cGFuZGVkLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5yZWNvbXB1dGVSZWdpb25zKCk7XG4gICAgdGhpcy5yZWRyYXdEeW5hbWljTGF5ZXJzKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldEluc3BlY3Rpb25WaXN1YWxzKCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJMYXlpbmdUaW1lcnMoKTtcbiAgICB0aGlzLnRpbGVDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMub3ZlcmxheUdmeC5jbGVhcigpO1xuICAgIHRoaXMucGhhc2UgPSB0aGlzLmFsbFZhbGlkUmVjdGFuZ2xlcyA/ICdjYWxjdWxhdGluZycgOiAnc2xpY2luZyc7XG4gICAgdGhpcy5yZWRyYXdEeW5hbWljTGF5ZXJzKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBnZXRTdGF0ZVNuYXBzaG90KCk6IHtcbiAgICBsZXZlbDogUm9vbUxldmVsO1xuICAgIHBoYXNlOiBSb29tUGhhc2U7XG4gICAgYWN0dWFsQXJlYTogbnVtYmVyO1xuICAgIGFsbFZhbGlkUmVjdGFuZ2xlczogYm9vbGVhbjtcbiAgICByZWdpb25zOiBSZWN0UmVnaW9uW107XG4gIH0ge1xuICAgIHJldHVybiB7XG4gICAgICBsZXZlbDogdGhpcy5sZXZlbCxcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgYWN0dWFsQXJlYTogdGhpcy5jZWxscy5sZW5ndGgsXG4gICAgICBhbGxWYWxpZFJlY3RhbmdsZXM6IHRoaXMuYWxsVmFsaWRSZWN0YW5nbGVzLFxuICAgICAgcmVnaW9uczogdGhpcy5yZWdpb25zLFxuICAgIH07XG4gIH1cblxuICBwdWJsaWMgbGF5VGlsZXNBbmRJbnNwZWN0KFxuICAgIG9yZGVyZWRDb3VudDogbnVtYmVyLFxuICAgIGFscmVhZHlDb21wbGV0ZWQ6IGJvb2xlYW4sXG4gICAgb25Db21wbGV0ZTogKHJlc3VsdDogSW5zcGVjdGlvblJlc3VsdCkgPT4gdm9pZFxuICApOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2xheWluZycpIHJldHVybjtcbiAgICB0aGlzLmNsZWFyTGF5aW5nVGltZXJzKCk7XG4gICAgdGhpcy50aWxlQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLm92ZXJsYXlHZnguY2xlYXIoKTtcbiAgICB0aGlzLmhvdmVyZWRFZGdlID0gbnVsbDtcbiAgICB0aGlzLnByZXZpZXdHZnguY2xlYXIoKTtcblxuICAgIHRoaXMucGhhc2UgPSAnbGF5aW5nJztcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuXG4gICAgLy8gT3JkZXIgY2VsbHMgYnkgcmVnaW9uIChBLCB0aGVuIEIsIHRoZW4gQy4uLikgZm9yIGVkdWNhdGlvbmFsIGNsYXJpdHlcbiAgICBjb25zdCBvcmRlcmVkQ2VsbHM6IENlbGxDb29yZFtdID0gW107XG4gICAgZm9yIChjb25zdCByZWcgb2YgdGhpcy5yZWdpb25zKSB7XG4gICAgICBjb25zdCBzb3J0ZWQgPSBbLi4ucmVnLmNlbGxzXS5zb3J0KChhLCBiKSA9PiAoYS55ICE9PSBiLnkgPyBhLnkgLSBiLnkgOiBhLnggLSBiLngpKTtcbiAgICAgIG9yZGVyZWRDZWxscy5wdXNoKC4uLnNvcnRlZCk7XG4gICAgfVxuXG4gICAgY29uc3QgYWN0dWFsQXJlYSA9IG9yZGVyZWRDZWxscy5sZW5ndGg7XG4gICAgY29uc3QgdGlsZXNUb0xheU9uRmxvb3IgPSBNYXRoLm1pbihvcmRlcmVkQ291bnQsIGFjdHVhbEFyZWEpO1xuICAgIGNvbnN0IHN1cnBsdXNDb3VudCA9IE1hdGgubWF4KDAsIG9yZGVyZWRDb3VudCAtIGFjdHVhbEFyZWEpO1xuICAgIGNvbnN0IHRpbGVUZXhLZXkgPVxuICAgICAgVElMRV9TSE9QX0lURU1TLmZpbmQoKHQpID0+IHQuaWQgPT09IHRoaXMuZXF1aXBwZWRUaWxlKT8udGV4dHVyZUtleSA/PyAndGlsZV90ZXJyYWNvdHRhJztcblxuICAgIGNvbnN0IHN0ZXBNcyA9IE1hdGgubWF4KDE4LCBNYXRoLm1pbig0OCwgTWF0aC5mbG9vcig5NTAgLyBNYXRoLm1heCgxLCB0aWxlc1RvTGF5T25GbG9vciArIHN1cnBsdXNDb3VudCkpKSk7XG5cbiAgICAvLyAxLiBMYXkgdGlsZXMgb250byBmbG9vciBjZWxsc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGlsZXNUb0xheU9uRmxvb3I7IGkrKykge1xuICAgICAgY29uc3QgY2VsbCA9IG9yZGVyZWRDZWxsc1tpXTtcbiAgICAgIGNvbnN0IHRpbWVyID0gdGhpcy50aW1lLmRlbGF5ZWRDYWxsKGkgKiBzdGVwTXMsICgpID0+IHtcbiAgICAgICAgY29uc3QgY3ggPSAoY2VsbC54ICsgMC41KSAqIHRoaXMuY2VsbFNpemU7XG4gICAgICAgIGNvbnN0IGN5ID0gKGNlbGwueSArIDAuNSkgKiB0aGlzLmNlbGxTaXplO1xuICAgICAgICBjb25zdCB0aWxlSW1nID0gdGhpcy5hZGQuaW1hZ2UoY3gsIGN5IC0gMTIsIHRpbGVUZXhLZXkpO1xuICAgICAgICBjb25zdCB0YXJnZXRTY2FsZSA9ICh0aGlzLmNlbGxTaXplIC0gMikgLyAyNTY7XG4gICAgICAgIHRpbGVJbWcuc2V0U2NhbGUodGFyZ2V0U2NhbGUgKiAxLjE4KS5zZXRBbHBoYSgwLjIpO1xuICAgICAgICB0aGlzLnRpbGVDb250YWluZXIuYWRkKHRpbGVJbWcpO1xuXG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogdGlsZUltZyxcbiAgICAgICAgICB5OiBjeSxcbiAgICAgICAgICBzY2FsZTogdGFyZ2V0U2NhbGUsXG4gICAgICAgICAgYWxwaGE6IDEsXG4gICAgICAgICAgZHVyYXRpb246IDE1MCxcbiAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG5cbiAgICAgICAgaWYgKGkgJSAyID09PSAwIHx8IHRpbGVzVG9MYXlPbkZsb29yIDw9IDEyKSB7XG4gICAgICAgICAgdGhpcy5idXM/LmVtaXQoJ3NmeCcsICd0aWxlQ2xhY2snLCAwLjkyICsgKGkgJSA1KSAqIDAuMDQpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIHRoaXMubGF5aW5nVGltZXJzLnB1c2godGltZXIpO1xuICAgIH1cblxuICAgIC8vIDIuIElmIG92ZXItb3JkZXJlZCwgc3RhY2sgd2FzdGVkIHN1cnBsdXMgdGlsZXMgYmVzaWRlIHRoZSBmbG9vcnBsYW5cbiAgICBjb25zdCBzdXJwbHVzU3RhcnREZWxheSA9IHRpbGVzVG9MYXlPbkZsb29yICogc3RlcE1zICsgMTIwO1xuICAgIGNvbnN0IG1heFZpc2libGVTdXJwbHVzID0gTWF0aC5taW4oc3VycGx1c0NvdW50LCAxMik7XG4gICAgZm9yIChsZXQgcyA9IDA7IHMgPCBtYXhWaXNpYmxlU3VycGx1czsgcysrKSB7XG4gICAgICBjb25zdCB0aW1lciA9IHRoaXMudGltZS5kZWxheWVkQ2FsbChzdXJwbHVzU3RhcnREZWxheSArIHMgKiA0NSwgKCkgPT4ge1xuICAgICAgICBjb25zdCBzdGFja1ggPSB0aGlzLmdyaWRXICogdGhpcy5jZWxsU2l6ZSArIHRoaXMuY2VsbFNpemUgKiAwLjY1ICsgKHMgJSAyKSAqIDEwO1xuICAgICAgICBjb25zdCBzdGFja1kgPSB0aGlzLmdyaWRIICogdGhpcy5jZWxsU2l6ZSAqIDAuNSArIDI0IC0gcyAqIDc7XG4gICAgICAgIGNvbnN0IHRpbGVJbWcgPSB0aGlzLmFkZC5pbWFnZShzdGFja1gsIHN0YWNrWSAtIDI0LCB0aWxlVGV4S2V5KTtcbiAgICAgICAgY29uc3QgdGFyZ2V0U2NhbGUgPSAodGhpcy5jZWxsU2l6ZSAqIDAuNzIpIC8gMjU2O1xuICAgICAgICB0aWxlSW1nLnNldFNjYWxlKHRhcmdldFNjYWxlKS5zZXRSb3RhdGlvbigoKHMgJSAzKSAtIDEpICogMC4xNCkuc2V0VGludCgweGZmYjRhMik7XG4gICAgICAgIHRoaXMudGlsZUNvbnRhaW5lci5hZGQodGlsZUltZyk7XG5cbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiB0aWxlSW1nLFxuICAgICAgICAgIHk6IHN0YWNrWSxcbiAgICAgICAgICBkdXJhdGlvbjogMTQwLFxuICAgICAgICAgIGVhc2U6ICdCb3VuY2UuZWFzZU91dCcsXG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLmJ1cz8uZW1pdCgnc2Z4JywgJ3RpbGVDbGFjaycsIDAuNzgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmxheWluZ1RpbWVycy5wdXNoKHRpbWVyKTtcbiAgICB9XG5cbiAgICAvLyAzLiBGaW5hbCBpbnNwZWN0aW9uIHZlcmRpY3RcbiAgICBjb25zdCBmaW5pc2hEZWxheSA9XG4gICAgICBzdXJwbHVzQ291bnQgPiAwXG4gICAgICAgID8gc3VycGx1c1N0YXJ0RGVsYXkgKyBtYXhWaXNpYmxlU3VycGx1cyAqIDQ1ICsgMjQwXG4gICAgICAgIDogdGlsZXNUb0xheU9uRmxvb3IgKiBzdGVwTXMgKyAyNjA7XG5cbiAgICBjb25zdCBlbmRUaW1lciA9IHRoaXMudGltZS5kZWxheWVkQ2FsbChmaW5pc2hEZWxheSwgKCkgPT4ge1xuICAgICAgdGhpcy5waGFzZSA9ICdpbnNwZWN0ZWQnO1xuICAgICAgY29uc3QgZGlmZiA9IG9yZGVyZWRDb3VudCAtIGFjdHVhbEFyZWE7XG4gICAgICBjb25zdCBwYXNzZWQgPSBkaWZmID09PSAwO1xuXG4gICAgICBpZiAocGFzc2VkKSB7XG4gICAgICAgIHRoaXMuc3Bhd25DZWxlYnJhdGlvblNwYXJrbGVzKCk7XG4gICAgICAgIHRoaXMuYnVzPy5lbWl0KCdzZngnLCAncGFzcycpO1xuICAgICAgfSBlbHNlIGlmIChkaWZmIDwgMCkge1xuICAgICAgICAvLyBIaWdobGlnaHQgYmFyZSBjb25jcmV0ZSBjZWxsc1xuICAgICAgICB0aGlzLm92ZXJsYXlHZnguY2xlYXIoKTtcbiAgICAgICAgdGhpcy5vdmVybGF5R2Z4LmxpbmVTdHlsZSgzLjUsIDB4ZDYzNjJiLCAwLjk1KTtcbiAgICAgICAgdGhpcy5vdmVybGF5R2Z4LmZpbGxTdHlsZSgweGQ2MzYyYiwgMC4yMik7XG4gICAgICAgIGZvciAobGV0IGkgPSB0aWxlc1RvTGF5T25GbG9vcjsgaSA8IGFjdHVhbEFyZWE7IGkrKykge1xuICAgICAgICAgIGNvbnN0IGMgPSBvcmRlcmVkQ2VsbHNbaV07XG4gICAgICAgICAgdGhpcy5vdmVybGF5R2Z4LmZpbGxSZWN0KFxuICAgICAgICAgICAgYy54ICogdGhpcy5jZWxsU2l6ZSArIDMsXG4gICAgICAgICAgICBjLnkgKiB0aGlzLmNlbGxTaXplICsgMyxcbiAgICAgICAgICAgIHRoaXMuY2VsbFNpemUgLSA2LFxuICAgICAgICAgICAgdGhpcy5jZWxsU2l6ZSAtIDZcbiAgICAgICAgICApO1xuICAgICAgICAgIHRoaXMub3ZlcmxheUdmeC5zdHJva2VSZWN0KFxuICAgICAgICAgICAgYy54ICogdGhpcy5jZWxsU2l6ZSArIDMsXG4gICAgICAgICAgICBjLnkgKiB0aGlzLmNlbGxTaXplICsgMyxcbiAgICAgICAgICAgIHRoaXMuY2VsbFNpemUgLSA2LFxuICAgICAgICAgICAgdGhpcy5jZWxsU2l6ZSAtIDZcbiAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuYnVzPy5lbWl0KCdzZngnLCAnZmFpbCcpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gSGlnaGxpZ2h0IHdhc3RlZCBzdXJwbHVzIGJveFxuICAgICAgICB0aGlzLm92ZXJsYXlHZnguY2xlYXIoKTtcbiAgICAgICAgdGhpcy5vdmVybGF5R2Z4LmxpbmVTdHlsZSgzLCAweGQ2MzYyYiwgMC45NSk7XG4gICAgICAgIHRoaXMub3ZlcmxheUdmeC5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgICAgICB0aGlzLmdyaWRXICogdGhpcy5jZWxsU2l6ZSArIDYsXG4gICAgICAgICAgdGhpcy5ncmlkSCAqIHRoaXMuY2VsbFNpemUgKiAwLjUgLSA2OCxcbiAgICAgICAgICB0aGlzLmNlbGxTaXplICogMS4yNSxcbiAgICAgICAgICAxMjAsXG4gICAgICAgICAgMTBcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5idXM/LmVtaXQoJ3NmeCcsICdmYWlsJyk7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGJhc2VDb2lucyA9IHRoaXMubGV2ZWwucmV3YXJkQ29pbnM7XG4gICAgICBjb25zdCBib251cyA9ICF0aGlzLnVzZWRIaW50VGhpc1Jvb20gPyAxMCA6IDA7XG4gICAgICBjb25zdCBjb2luc0Vhcm5lZCA9IHBhc3NlZFxuICAgICAgICA/IGFscmVhZHlDb21wbGV0ZWRcbiAgICAgICAgICA/IE1hdGgubWF4KDEwLCBNYXRoLmZsb29yKGJhc2VDb2lucyAqIDAuMzUpKVxuICAgICAgICAgIDogYmFzZUNvaW5zICsgYm9udXNcbiAgICAgICAgOiAwO1xuXG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgb25Db21wbGV0ZSh7XG4gICAgICAgIHBhc3NlZCxcbiAgICAgICAgb3JkZXJlZDogb3JkZXJlZENvdW50LFxuICAgICAgICBhY3R1YWw6IGFjdHVhbEFyZWEsXG4gICAgICAgIGRpZmYsXG4gICAgICAgIGNvaW5zRWFybmVkLFxuICAgICAgICB1c2VkSGludDogdGhpcy51c2VkSGludFRoaXNSb29tLFxuICAgICAgICBmaXJzdENsZWFyOiBwYXNzZWQgJiYgIWFscmVhZHlDb21wbGV0ZWQsXG4gICAgICB9KTtcbiAgICB9KTtcbiAgICB0aGlzLmxheWluZ1RpbWVycy5wdXNoKGVuZFRpbWVyKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJMYXlpbmdUaW1lcnMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCB0IG9mIHRoaXMubGF5aW5nVGltZXJzKSB7XG4gICAgICB0LnJlbW92ZShmYWxzZSk7XG4gICAgfVxuICAgIHRoaXMubGF5aW5nVGltZXJzID0gW107XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc2NhbGUpIHJldHVybjtcbiAgICBjb25zdCB3aWR0aCA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaGVpZ2h0ID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICAvLyBDb3Zlci1zY2FsZSBNZWRpdGVycmFuZWFuIHN0dWRpbyBkcmFmdGluZyBiYWNrZ3JvdW5kXG4gICAgaWYgKHRoaXMuYmdJbWFnZSkge1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMik7XG4gICAgICBjb25zdCBzY2FsZVggPSB3aWR0aCAvIHRoaXMuYmdJbWFnZS53aWR0aDtcbiAgICAgIGNvbnN0IHNjYWxlWSA9IGhlaWdodCAvIHRoaXMuYmdJbWFnZS5oZWlnaHQ7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoTWF0aC5tYXgoc2NhbGVYLCBzY2FsZVkpKTtcbiAgICB9XG5cbiAgICAvLyBSZXNlcnZlIHJpZ2h0IHBhbmVsIHdpZHRoIGZvciBPcmRlciBUcmF5IGFuZCB0b3AvYm90dG9tIHNhZmUgem9uZXNcbiAgICBjb25zdCByaWdodFJlc2VydmUgPSB3aWR0aCA8IDcwMCA/IDI0NSA6IGhlaWdodCA8IDQ2MCA/IDI2OCA6IDMxNjtcbiAgICBjb25zdCB0b3BSZXNlcnZlID0gaGVpZ2h0IDwgNDYwID8gNzggOiAxMDY7XG4gICAgY29uc3QgYm90dG9tUmVzZXJ2ZSA9IGhlaWdodCA8IDQ2MCA/IDU4IDogNzY7XG4gICAgY29uc3QgbGVmdFJlc2VydmUgPSAyODtcbiAgICBjb25zdCBydWxlck1hcmdpbiA9IDQyO1xuXG4gICAgY29uc3QgYXZhaWxXID0gTWF0aC5tYXgoMTgwLCB3aWR0aCAtIHJpZ2h0UmVzZXJ2ZSAtIGxlZnRSZXNlcnZlIC0gcnVsZXJNYXJnaW4gKiAyKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxNjAsIGhlaWdodCAtIHRvcFJlc2VydmUgLSBib3R0b21SZXNlcnZlIC0gcnVsZXJNYXJnaW4gKiAyKTtcblxuICAgIHRoaXMuY2VsbFNpemUgPSBNYXRoLmZsb29yKE1hdGgubWluKGF2YWlsVyAvIHRoaXMuZ3JpZFcsIGF2YWlsSCAvIHRoaXMuZ3JpZEgsIDc2KSk7XG4gICAgdGhpcy5jZWxsU2l6ZSA9IE1hdGgubWF4KDI4LCB0aGlzLmNlbGxTaXplKTtcblxuICAgIGNvbnN0IGJvYXJkUGl4ZWxXID0gdGhpcy5ncmlkVyAqIHRoaXMuY2VsbFNpemU7XG4gICAgY29uc3QgYm9hcmRQaXhlbEggPSB0aGlzLmdyaWRIICogdGhpcy5jZWxsU2l6ZTtcblxuICAgIGNvbnN0IHBsYXlDZW50ZXJYID0gbGVmdFJlc2VydmUgKyAod2lkdGggLSByaWdodFJlc2VydmUgLSBsZWZ0UmVzZXJ2ZSkgLyAyO1xuICAgIGNvbnN0IHBsYXlDZW50ZXJZID0gdG9wUmVzZXJ2ZSArIChoZWlnaHQgLSB0b3BSZXNlcnZlIC0gYm90dG9tUmVzZXJ2ZSkgLyAyO1xuXG4gICAgdGhpcy5ib2FyZE9yaWdpblggPSBNYXRoLnJvdW5kKHBsYXlDZW50ZXJYIC0gYm9hcmRQaXhlbFcgLyAyKTtcbiAgICB0aGlzLmJvYXJkT3JpZ2luWSA9IE1hdGgucm91bmQocGxheUNlbnRlclkgLSBib2FyZFBpeGVsSCAvIDIpO1xuXG4gICAgdGhpcy5ib2FyZENvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLmJvYXJkT3JpZ2luWCwgdGhpcy5ib2FyZE9yaWdpblkpO1xuICAgIHRoaXMucmVkcmF3Qm9hcmRWaXN1YWxzKCk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0JvYXJkVmlzdWFscygpOiB2b2lkIHtcbiAgICAvLyBSZWJ1aWxkIGNvbmNyZXRlIGZsb29yIHNwcml0ZXMgYXQgY3VycmVudCBjZWxsU2l6ZVxuICAgIGZvciAoY29uc3Qgc3ByIG9mIHRoaXMuZmxvb3JTcHJpdGVzKSB7XG4gICAgICBzcHIuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmZsb29yU3ByaXRlcyA9IFtdO1xuXG4gICAgY29uc3QgY3MgPSB0aGlzLmNlbGxTaXplO1xuICAgIGNvbnN0IHRyaW0gPSBUUklNX1NIT1BfSVRFTVMuZmluZCgodCkgPT4gdC5pZCA9PT0gdGhpcy5lcXVpcHBlZFRyaW0pID8/IFRSSU1fU0hPUF9JVEVNU1swXTtcblxuICAgIC8vIDEuIFNvZnQgYXJjaGl0ZWN0dXJhbCBkcm9wIHNoYWRvdyB1bmRlciByb29tIGZvb3RwcmludFxuICAgIHRoaXMuc2hhZG93R2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5zaGFkb3dHZnguZmlsbFN0eWxlKDB4MmIyMTE4LCAwLjI0KTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jZWxscykge1xuICAgICAgdGhpcy5zaGFkb3dHZnguZmlsbFJvdW5kZWRSZWN0KGMueCAqIGNzIC0gNCwgYy55ICogY3MgKyA2LCBjcyArIDE0LCBjcyArIDEwLCA2KTtcbiAgICB9XG5cbiAgICAvLyAyLiBPdXRlciBhcmNoaXRlY3R1cmFsIFdhbGwgVHJpbSBib3JkZXJcbiAgICB0aGlzLndhbGxHZnguY2xlYXIoKTtcbiAgICBjb25zdCB3YWxsUGFkID0gTWF0aC5tYXgoOCwgTWF0aC5yb3VuZChjcyAqIDAuMTYpKTtcbiAgICB0aGlzLndhbGxHZnguZmlsbFN0eWxlKHRyaW0ub3V0ZXJDb2xvciwgMSk7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2VsbHMpIHtcbiAgICAgIHRoaXMud2FsbEdmeC5maWxsUm91bmRlZFJlY3QoXG4gICAgICAgIGMueCAqIGNzIC0gd2FsbFBhZCxcbiAgICAgICAgYy55ICogY3MgLSB3YWxsUGFkLFxuICAgICAgICBjcyArIHdhbGxQYWQgKiAyLFxuICAgICAgICBjcyArIHdhbGxQYWQgKiAyLFxuICAgICAgICA1XG4gICAgICApO1xuICAgIH1cbiAgICBjb25zdCBpbm5lclBhZCA9IE1hdGgubWF4KDQsIE1hdGgucm91bmQod2FsbFBhZCAqIDAuNTgpKTtcbiAgICB0aGlzLndhbGxHZnguZmlsbFN0eWxlKHRyaW0uaW5uZXJDb2xvciwgMSk7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2VsbHMpIHtcbiAgICAgIHRoaXMud2FsbEdmeC5maWxsUmVjdChcbiAgICAgICAgYy54ICogY3MgLSBpbm5lclBhZCxcbiAgICAgICAgYy55ICogY3MgLSBpbm5lclBhZCxcbiAgICAgICAgY3MgKyBpbm5lclBhZCAqIDIsXG4gICAgICAgIGNzICsgaW5uZXJQYWQgKiAyXG4gICAgICApO1xuICAgIH1cbiAgICAvLyBEZWNvcmF0aXZlIHRyaW0gYWNjZW50IGxpbmUgYWxvbmcgb3V0ZXIgcGVyaW1ldGVyXG4gICAgdGhpcy53YWxsR2Z4LmxpbmVTdHlsZSgyLCB0cmltLmFjY2VudENvbG9yLCAwLjkpO1xuICAgIGZvciAoY29uc3QgcnVuIG9mIHRoaXMucGVyaW1ldGVyUnVucykge1xuICAgICAgY29uc3Qgb2Zmc2V0ID0gaW5uZXJQYWQgKiAwLjU1O1xuICAgICAgaWYgKHJ1bi5zaWRlID09PSAndG9wJykge1xuICAgICAgICB0aGlzLndhbGxHZngubGluZUJldHdlZW4oXG4gICAgICAgICAgcnVuLngxICogY3MgLSBvZmZzZXQsXG4gICAgICAgICAgcnVuLnkxICogY3MgLSBvZmZzZXQsXG4gICAgICAgICAgcnVuLngyICogY3MgKyBvZmZzZXQsXG4gICAgICAgICAgcnVuLnkyICogY3MgLSBvZmZzZXRcbiAgICAgICAgKTtcbiAgICAgIH0gZWxzZSBpZiAocnVuLnNpZGUgPT09ICdib3R0b20nKSB7XG4gICAgICAgIHRoaXMud2FsbEdmeC5saW5lQmV0d2VlbihcbiAgICAgICAgICBydW4ueDEgKiBjcyAtIG9mZnNldCxcbiAgICAgICAgICBydW4ueTEgKiBjcyArIG9mZnNldCxcbiAgICAgICAgICBydW4ueDIgKiBjcyArIG9mZnNldCxcbiAgICAgICAgICBydW4ueTIgKiBjcyArIG9mZnNldFxuICAgICAgICApO1xuICAgICAgfSBlbHNlIGlmIChydW4uc2lkZSA9PT0gJ2xlZnQnKSB7XG4gICAgICAgIHRoaXMud2FsbEdmeC5saW5lQmV0d2VlbihcbiAgICAgICAgICBydW4ueDEgKiBjcyAtIG9mZnNldCxcbiAgICAgICAgICBydW4ueTEgKiBjcyAtIG9mZnNldCxcbiAgICAgICAgICBydW4ueDIgKiBjcyAtIG9mZnNldCxcbiAgICAgICAgICBydW4ueTIgKiBjcyArIG9mZnNldFxuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy53YWxsR2Z4LmxpbmVCZXR3ZWVuKFxuICAgICAgICAgIHJ1bi54MSAqIGNzICsgb2Zmc2V0LFxuICAgICAgICAgIHJ1bi55MSAqIGNzIC0gb2Zmc2V0LFxuICAgICAgICAgIHJ1bi54MiAqIGNzICsgb2Zmc2V0LFxuICAgICAgICAgIHJ1bi55MiAqIGNzICsgb2Zmc2V0XG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gQmFyZSBjb25jcmV0ZSBzdWJmbG9vciBzcHJpdGVzIG9uIGVhY2ggY2VsbFxuICAgIGNvbnN0IGZsb29yU2NhbGUgPSBjcyAvIDI1NjtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jZWxscykge1xuICAgICAgY29uc3QgaW1nID0gdGhpcy5hZGQuaW1hZ2UoKGMueCArIDAuNSkgKiBjcywgKGMueSArIDAuNSkgKiBjcywgJ2Zsb29yX2NvbmNyZXRlJyk7XG4gICAgICBpbWcuc2V0U2NhbGUoZmxvb3JTY2FsZSk7XG4gICAgICB0aGlzLmJvYXJkQ29udGFpbmVyLmFkZEF0KGltZywgMik7IC8vIHJpZ2h0IGFib3ZlIHdhbGxHZngsIGJlbG93IGdyaWRHZnhcbiAgICAgIHRoaXMuZmxvb3JTcHJpdGVzLnB1c2goaW1nKTtcbiAgICB9XG5cbiAgICAvLyA0LiBDcmlzcCBhcmNoaXRlY3R1cmFsIDF4MSB1bml0IGdyaWQgbGluZXNcbiAgICB0aGlzLmdyaWRHZnguY2xlYXIoKTtcbiAgICB0aGlzLmdyaWRHZngubGluZVN0eWxlKDEuNSwgMHgzYjU4NzgsIDAuMzUpO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNlbGxzKSB7XG4gICAgICB0aGlzLmdyaWRHZnguc3Ryb2tlUmVjdChjLnggKiBjcywgYy55ICogY3MsIGNzLCBjcyk7XG4gICAgfVxuICAgIC8vIE91dGVyIGlubmVyLXdhbGwgY3Jpc3AgaW5rIGxpbmVcbiAgICB0aGlzLmdyaWRHZngubGluZVN0eWxlKDIuNSwgMHgyYjIxMTgsIDAuNzgpO1xuICAgIGZvciAoY29uc3QgcnVuIG9mIHRoaXMucGVyaW1ldGVyUnVucykge1xuICAgICAgdGhpcy5ncmlkR2Z4LmxpbmVCZXR3ZWVuKHJ1bi54MSAqIGNzLCBydW4ueTEgKiBjcywgcnVuLngyICogY3MsIHJ1bi55MiAqIGNzKTtcbiAgICB9XG5cbiAgICAvLyA1LiBTbmFwIFJ1bGVyIGRpbWVuc2lvbiBiYWRnZXMgYWxvbmcgb3V0ZXIgd2FsbHNcbiAgICB0aGlzLmRyYXdTbmFwUnVsZXJzKCk7XG5cbiAgICAvLyA2LiBEeW5hbWljIGxheWVycyAocmVnaW9ucywgY3V0cywgaGludHMpXG4gICAgdGhpcy5yZWRyYXdEeW5hbWljTGF5ZXJzKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTbmFwUnVsZXJzKCk6IHZvaWQge1xuICAgIHRoaXMucnVsZXJDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IGNzID0gdGhpcy5jZWxsU2l6ZTtcbiAgICBjb25zdCB3YWxsUGFkID0gTWF0aC5tYXgoOCwgTWF0aC5yb3VuZChjcyAqIDAuMTYpKTtcbiAgICBjb25zdCBvZmZzZXQgPSB3YWxsUGFkICsgMTY7XG5cbiAgICBjb25zdCBnZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGdmeC5saW5lU3R5bGUoMiwgMHg4YjY4NDQsIDAuODUpO1xuICAgIHRoaXMucnVsZXJDb250YWluZXIuYWRkKGdmeCk7XG5cbiAgICBmb3IgKGNvbnN0IHJ1biBvZiB0aGlzLnBlcmltZXRlclJ1bnMpIHtcbiAgICAgIGxldCBseCA9IDA7XG4gICAgICBsZXQgbHkgPSAwO1xuICAgICAgaWYgKHJ1bi5zaWRlID09PSAndG9wJykge1xuICAgICAgICBjb25zdCB5ID0gcnVuLnkxICogY3MgLSBvZmZzZXQ7XG4gICAgICAgIGdmeC5saW5lQmV0d2VlbihydW4ueDEgKiBjcyArIDQsIHksIHJ1bi54MiAqIGNzIC0gNCwgeSk7XG4gICAgICAgIGdmeC5saW5lQmV0d2VlbihydW4ueDEgKiBjcyArIDQsIHkgLSA0LCBydW4ueDEgKiBjcyArIDQsIHkgKyA0KTtcbiAgICAgICAgZ2Z4LmxpbmVCZXR3ZWVuKHJ1bi54MiAqIGNzIC0gNCwgeSAtIDQsIHJ1bi54MiAqIGNzIC0gNCwgeSArIDQpO1xuICAgICAgICBseCA9ICgocnVuLngxICsgcnVuLngyKSAvIDIpICogY3M7XG4gICAgICAgIGx5ID0geTtcbiAgICAgIH0gZWxzZSBpZiAocnVuLnNpZGUgPT09ICdib3R0b20nKSB7XG4gICAgICAgIGNvbnN0IHkgPSBydW4ueTEgKiBjcyArIG9mZnNldDtcbiAgICAgICAgZ2Z4LmxpbmVCZXR3ZWVuKHJ1bi54MSAqIGNzICsgNCwgeSwgcnVuLngyICogY3MgLSA0LCB5KTtcbiAgICAgICAgZ2Z4LmxpbmVCZXR3ZWVuKHJ1bi54MSAqIGNzICsgNCwgeSAtIDQsIHJ1bi54MSAqIGNzICsgNCwgeSArIDQpO1xuICAgICAgICBnZngubGluZUJldHdlZW4ocnVuLngyICogY3MgLSA0LCB5IC0gNCwgcnVuLngyICogY3MgLSA0LCB5ICsgNCk7XG4gICAgICAgIGx4ID0gKChydW4ueDEgKyBydW4ueDIpIC8gMikgKiBjcztcbiAgICAgICAgbHkgPSB5O1xuICAgICAgfSBlbHNlIGlmIChydW4uc2lkZSA9PT0gJ2xlZnQnKSB7XG4gICAgICAgIGNvbnN0IHggPSBydW4ueDEgKiBjcyAtIG9mZnNldDtcbiAgICAgICAgZ2Z4LmxpbmVCZXR3ZWVuKHgsIHJ1bi55MSAqIGNzICsgNCwgeCwgcnVuLnkyICogY3MgLSA0KTtcbiAgICAgICAgZ2Z4LmxpbmVCZXR3ZWVuKHggLSA0LCBydW4ueTEgKiBjcyArIDQsIHggKyA0LCBydW4ueTEgKiBjcyArIDQpO1xuICAgICAgICBnZngubGluZUJldHdlZW4oeCAtIDQsIHJ1bi55MiAqIGNzIC0gNCwgeCArIDQsIHJ1bi55MiAqIGNzIC0gNCk7XG4gICAgICAgIGx4ID0geDtcbiAgICAgICAgbHkgPSAoKHJ1bi55MSArIHJ1bi55MikgLyAyKSAqIGNzO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgeCA9IHJ1bi54MSAqIGNzICsgb2Zmc2V0O1xuICAgICAgICBnZngubGluZUJldHdlZW4oeCwgcnVuLnkxICogY3MgKyA0LCB4LCBydW4ueTIgKiBjcyAtIDQpO1xuICAgICAgICBnZngubGluZUJldHdlZW4oeCAtIDQsIHJ1bi55MSAqIGNzICsgNCwgeCArIDQsIHJ1bi55MSAqIGNzICsgNCk7XG4gICAgICAgIGdmeC5saW5lQmV0d2Vlbih4IC0gNCwgcnVuLnkyICogY3MgLSA0LCB4ICsgNCwgcnVuLnkyICogY3MgLSA0KTtcbiAgICAgICAgbHggPSB4O1xuICAgICAgICBseSA9ICgocnVuLnkxICsgcnVuLnkyKSAvIDIpICogY3M7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHBpbGwgPSB0aGlzLmFkZC5jaXJjbGUobHgsIGx5LCAxMiwgMHhmYmYzZTQsIDEpO1xuICAgICAgcGlsbC5zZXRTdHJva2VTdHlsZSgyLCAweDhiNjg0NCwgMSk7XG4gICAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChseCwgbHksIFN0cmluZyhydW4ubGVuZ3RoKSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFVSSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyMyYjIxMTgnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgIHRoaXMucnVsZXJDb250YWluZXIuYWRkKFtwaWxsLCB0eHRdKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0R5bmFtaWNMYXllcnMoKTogdm9pZCB7XG4gICAgY29uc3QgY3MgPSB0aGlzLmNlbGxTaXplO1xuICAgIHRoaXMucmVnaW9uR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5jdXRHZnguY2xlYXIoKTtcbiAgICB0aGlzLmxhYmVsQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcblxuICAgIC8vIDEuIFN1YnRsZSB0aW50ZWQgcmVjdGFuZ2xlIGhpZ2hsaWdodHMgd2hlbiBhbGwgcmVnaW9ucyBhcmUgdmFsaWQgcmVjdGFuZ2xlc1xuICAgIGlmICh0aGlzLmFsbFZhbGlkUmVjdGFuZ2xlcyAmJiB0aGlzLnBoYXNlICE9PSAnaW5zcGVjdGVkJykge1xuICAgICAgZm9yIChjb25zdCByZWcgb2YgdGhpcy5yZWdpb25zKSB7XG4gICAgICAgIHRoaXMucmVnaW9uR2Z4LmZpbGxTdHlsZShyZWcuY29sb3JIZXgsIDAuMjIpO1xuICAgICAgICB0aGlzLnJlZ2lvbkdmeC5maWxsUmVjdChyZWcueCAqIGNzICsgMSwgcmVnLnkgKiBjcyArIDEsIHJlZy53ICogY3MgLSAyLCByZWcuaCAqIGNzIC0gMik7XG4gICAgICAgIHRoaXMucmVnaW9uR2Z4LmxpbmVTdHlsZSgyLjUsIHJlZy5jb2xvckhleCwgMC43Mik7XG4gICAgICAgIHRoaXMucmVnaW9uR2Z4LnN0cm9rZVJlY3QocmVnLnggKiBjcyArIDIsIHJlZy55ICogY3MgKyAyLCByZWcudyAqIGNzIC0gNCwgcmVnLmggKiBjcyAtIDQpO1xuXG4gICAgICAgIC8vIEZsb2F0aW5nIGRpbWVuc2lvbiBiYWRnZSBjZW50ZXJlZCBpbiBlYWNoIHJlY3RhbmdsZVxuICAgICAgICBjb25zdCBjeCA9IChyZWcueCArIHJlZy53IC8gMikgKiBjcztcbiAgICAgICAgY29uc3QgY3kgPSAocmVnLnkgKyByZWcuaCAvIDIpICogY3M7XG4gICAgICAgIGNvbnN0IGJhZGdlVGV4dCA9IGAke3JlZy5sYWJlbH06ICR7cmVnLnd9IFx1MDBENyAke3JlZy5ofWA7XG4gICAgICAgIGNvbnN0IGxhYmVsVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dChjeCwgY3ksIGJhZGdlVGV4dCwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVVJLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiBjcyA8IDQyID8gJzEycHgnIDogJzE1cHgnLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgICBjb2xvcjogJyNmZmZhZjAnLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgICAgY29uc3QgcGFkWCA9IDk7XG4gICAgICAgIGNvbnN0IHBhZFkgPSA1O1xuICAgICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICAgIGJnLmZpbGxTdHlsZShyZWcuY29sb3JIZXgsIDAuOTQpO1xuICAgICAgICBiZy5saW5lU3R5bGUoMiwgMHhmZmZhZjAsIDAuOTIpO1xuICAgICAgICBiZy5maWxsUm91bmRlZFJlY3QoXG4gICAgICAgICAgY3ggLSBsYWJlbFR4dC53aWR0aCAvIDIgLSBwYWRYLFxuICAgICAgICAgIGN5IC0gbGFiZWxUeHQuaGVpZ2h0IC8gMiAtIHBhZFksXG4gICAgICAgICAgbGFiZWxUeHQud2lkdGggKyBwYWRYICogMixcbiAgICAgICAgICBsYWJlbFR4dC5oZWlnaHQgKyBwYWRZICogMixcbiAgICAgICAgICA4XG4gICAgICAgICk7XG4gICAgICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgICAgIGN4IC0gbGFiZWxUeHQud2lkdGggLyAyIC0gcGFkWCxcbiAgICAgICAgICBjeSAtIGxhYmVsVHh0LmhlaWdodCAvIDIgLSBwYWRZLFxuICAgICAgICAgIGxhYmVsVHh0LndpZHRoICsgcGFkWCAqIDIsXG4gICAgICAgICAgbGFiZWxUeHQuaGVpZ2h0ICsgcGFkWSAqIDIsXG4gICAgICAgICAgOFxuICAgICAgICApO1xuICAgICAgICB0aGlzLmxhYmVsQ29udGFpbmVyLmFkZChbYmcsIGxhYmVsVHh0XSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gQ29uY2F2ZSBpbm5lciBjb3JuZXIgY2hhbGstbm90Y2ggZG90cyAoaGVscGZ1bCB2aXN1YWwgY3VlIGR1cmluZyBzbGljaW5nKVxuICAgIGlmICghdGhpcy5hbGxWYWxpZFJlY3RhbmdsZXMgJiYgdGhpcy5waGFzZSA9PT0gJ3NsaWNpbmcnKSB7XG4gICAgICB0aGlzLnJlZ2lvbkdmeC5maWxsU3R5bGUoMHhkOTliMjYsIDAuOSk7XG4gICAgICB0aGlzLnJlZ2lvbkdmeC5saW5lU3R5bGUoMiwgMHgyYjIxMTgsIDAuOCk7XG4gICAgICBmb3IgKGNvbnN0IGNvcm5lciBvZiB0aGlzLmNvbmNhdmVDb3JuZXJzKSB7XG4gICAgICAgIHRoaXMucmVnaW9uR2Z4LmZpbGxDaXJjbGUoY29ybmVyLnggKiBjcywgY29ybmVyLnkgKiBjcywgNS41KTtcbiAgICAgICAgdGhpcy5yZWdpb25HZnguc3Ryb2tlQ2lyY2xlKGNvcm5lci54ICogY3MsIGNvcm5lci55ICogY3MsIDUuNSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMy4gQWN0aXZlIENoYWxrIERpdmlkZXIgY3V0cyAoY3Jpc3AgaGFuZC1kcmF3biBjaGFsayBsaW5lcylcbiAgICBmb3IgKGNvbnN0IGN1dCBvZiB0aGlzLmN1dHMpIHtcbiAgICAgIHRoaXMuZHJhd0NoYWxrU2VnbWVudExpc3QodGhpcy5jdXRHZngsIGN1dC5lZGdlcywgMHhmZmZhZjAsIDB4MWU0ZThjLCA1LjUsIDEuMCk7XG4gICAgfVxuXG4gICAgLy8gNC4gQmx1ZXByaW50IEdob3N0IGhpbnQgb3ZlcmxheVxuICAgIHRoaXMuZHJhd0hpbnRPdmVybGF5KCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdIaW50T3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLmhpbnRHZnguY2xlYXIoKTtcbiAgICBpZiAoIXRoaXMuaGludFZpc2libGUgfHwgdGhpcy5waGFzZSA9PT0gJ2xheWluZycgfHwgdGhpcy5waGFzZSA9PT0gJ2luc3BlY3RlZCcpIHJldHVybjtcblxuICAgIGNvbnN0IGNzID0gdGhpcy5jZWxsU2l6ZTtcbiAgICBjb25zdCBhbHBoYSA9IDAuNTUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5wdWxzZVRpbWUgKiA0LjUpO1xuICAgIHRoaXMuaGludEdmeC5saW5lU3R5bGUoNCwgMHgxZDliZjAsIGFscGhhKTtcblxuICAgIGZvciAoY29uc3Qgc2VlZCBvZiB0aGlzLmxldmVsLmhpbnRTZWVkcykge1xuICAgICAgY29uc3QgZWRnZXMgPSBleHBhbmRDdXRMaW5lKHNlZWQsIHRoaXMuY2VsbFNldCwgW10pO1xuICAgICAgZm9yIChjb25zdCBlIG9mIGVkZ2VzKSB7XG4gICAgICAgIGlmIChlLm9yaWVudGF0aW9uID09PSAndicpIHtcbiAgICAgICAgICBjb25zdCB4ID0gZS54ICogY3M7XG4gICAgICAgICAgY29uc3QgeTEgPSBlLnkgKiBjcyArIDQ7XG4gICAgICAgICAgY29uc3QgeTIgPSAoZS55ICsgMSkgKiBjcyAtIDQ7XG4gICAgICAgICAgdGhpcy5kcmF3RGFzaGVkTGluZSh0aGlzLmhpbnRHZngsIHgsIHkxLCB4LCB5MiwgNywgNSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY29uc3QgeSA9IGUueSAqIGNzO1xuICAgICAgICAgIGNvbnN0IHgxID0gZS54ICogY3MgKyA0O1xuICAgICAgICAgIGNvbnN0IHgyID0gKGUueCArIDEpICogY3MgLSA0O1xuICAgICAgICAgIHRoaXMuZHJhd0Rhc2hlZExpbmUodGhpcy5oaW50R2Z4LCB4MSwgeSwgeDIsIHksIDcsIDUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2hhbGtTZWdtZW50TGlzdChcbiAgICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBlZGdlczogQ3V0RWRnZVtdLFxuICAgIGNvcmVDb2xvcjogbnVtYmVyLFxuICAgIG91dGxpbmVDb2xvcjogbnVtYmVyLFxuICAgIHRoaWNrbmVzczogbnVtYmVyLFxuICAgIGFscGhhOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY3MgPSB0aGlzLmNlbGxTaXplO1xuICAgIC8vIE91dGVyIGluay9jb2JhbHQgaGFsbyBzbyB3aGl0ZSBjaGFsayBwb3BzIG9uIHBhbGUgY29uY3JldGVcbiAgICBnZngubGluZVN0eWxlKHRoaWNrbmVzcyArIDMsIG91dGxpbmVDb2xvciwgYWxwaGEgKiAwLjcyKTtcbiAgICBmb3IgKGNvbnN0IGUgb2YgZWRnZXMpIHtcbiAgICAgIGlmIChlLm9yaWVudGF0aW9uID09PSAndicpIHtcbiAgICAgICAgZ2Z4LmxpbmVCZXR3ZWVuKGUueCAqIGNzLCBlLnkgKiBjcywgZS54ICogY3MsIChlLnkgKyAxKSAqIGNzKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdmeC5saW5lQmV0d2VlbihlLnggKiBjcywgZS55ICogY3MsIChlLnggKyAxKSAqIGNzLCBlLnkgKiBjcyk7XG4gICAgICB9XG4gICAgfVxuICAgIC8vIElubmVyIGNoYWxrIGNvcmVcbiAgICBnZngubGluZVN0eWxlKHRoaWNrbmVzcywgY29yZUNvbG9yLCBhbHBoYSk7XG4gICAgZm9yIChjb25zdCBlIG9mIGVkZ2VzKSB7XG4gICAgICBpZiAoZS5vcmllbnRhdGlvbiA9PT0gJ3YnKSB7XG4gICAgICAgIGdmeC5saW5lQmV0d2VlbihlLnggKiBjcywgZS55ICogY3MsIGUueCAqIGNzLCAoZS55ICsgMSkgKiBjcyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnZngubGluZUJldHdlZW4oZS54ICogY3MsIGUueSAqIGNzLCAoZS54ICsgMSkgKiBjcywgZS55ICogY3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Rhc2hlZExpbmUoXG4gICAgZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIHgyOiBudW1iZXIsXG4gICAgeTI6IG51bWJlcixcbiAgICBkYXNoTGVuOiBudW1iZXIsXG4gICAgZ2FwTGVuOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZHggPSB4MiAtIHgxO1xuICAgIGNvbnN0IGR5ID0geTIgLSB5MTtcbiAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkeCwgZHkpO1xuICAgIGlmIChkaXN0IDw9IDApIHJldHVybjtcbiAgICBjb25zdCB1eCA9IGR4IC8gZGlzdDtcbiAgICBjb25zdCB1eSA9IGR5IC8gZGlzdDtcbiAgICBsZXQgZCA9IDA7XG4gICAgd2hpbGUgKGQgPCBkaXN0KSB7XG4gICAgICBjb25zdCBzZWdFbmQgPSBNYXRoLm1pbihkICsgZGFzaExlbiwgZGlzdCk7XG4gICAgICBnZngubGluZUJldHdlZW4oeDEgKyB1eCAqIGQsIHkxICsgdXkgKiBkLCB4MSArIHV4ICogc2VnRW5kLCB5MSArIHV5ICogc2VnRW5kKTtcbiAgICAgIGQgKz0gZGFzaExlbiArIGdhcExlbjtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBpY2tOZWFyZXN0SW50ZXJpb3JFZGdlKHdvcmxkWDogbnVtYmVyLCB3b3JsZFk6IG51bWJlcik6IEN1dEVkZ2UgfCBudWxsIHtcbiAgICBjb25zdCBseCA9IHdvcmxkWCAtIHRoaXMuYm9hcmRPcmlnaW5YO1xuICAgIGNvbnN0IGx5ID0gd29ybGRZIC0gdGhpcy5ib2FyZE9yaWdpblk7XG4gICAgY29uc3QgY3MgPSB0aGlzLmNlbGxTaXplO1xuXG4gICAgY29uc3QgZ3ggPSBseCAvIGNzO1xuICAgIGNvbnN0IGd5ID0gbHkgLyBjcztcblxuICAgIGlmIChneCA8IC0wLjIgfHwgZ3kgPCAtMC4yIHx8IGd4ID4gdGhpcy5ncmlkVyArIDAuMiB8fCBneSA+IHRoaXMuZ3JpZEggKyAwLjIpIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cblxuICAgIGNvbnN0IG5lYXJlc3RDb2wgPSBNYXRoLnJvdW5kKGd4KTtcbiAgICBjb25zdCBuZWFyZXN0Um93ID0gTWF0aC5yb3VuZChneSk7XG4gICAgY29uc3QgY2VsbFggPSBNYXRoLmZsb29yKGd4KTtcbiAgICBjb25zdCBjZWxsWSA9IE1hdGguZmxvb3IoZ3kpO1xuXG4gICAgY29uc3QgZGlzdFYgPSBNYXRoLmFicyhneCAtIG5lYXJlc3RDb2wpO1xuICAgIGNvbnN0IGRpc3RIID0gTWF0aC5hYnMoZ3kgLSBuZWFyZXN0Um93KTtcbiAgICBjb25zdCBtYXhEaXN0ID0gMC4zNjtcblxuICAgIGNvbnN0IGNhbmRWOiBDdXRFZGdlID0geyBvcmllbnRhdGlvbjogJ3YnLCB4OiBuZWFyZXN0Q29sLCB5OiBjZWxsWSB9O1xuICAgIGNvbnN0IGNhbmRIOiBDdXRFZGdlID0geyBvcmllbnRhdGlvbjogJ2gnLCB4OiBjZWxsWCwgeTogbmVhcmVzdFJvdyB9O1xuXG4gICAgY29uc3QgdlZhbGlkID0gZGlzdFYgPD0gbWF4RGlzdCAmJiBpc1ZhbGlkSW50ZXJpb3JFZGdlKGNhbmRWLCB0aGlzLmNlbGxTZXQpO1xuICAgIGNvbnN0IGhWYWxpZCA9IGRpc3RIIDw9IG1heERpc3QgJiYgaXNWYWxpZEludGVyaW9yRWRnZShjYW5kSCwgdGhpcy5jZWxsU2V0KTtcblxuICAgIGlmICh2VmFsaWQgJiYgaFZhbGlkKSB7XG4gICAgICByZXR1cm4gZGlzdFYgPD0gZGlzdEggPyBjYW5kViA6IGNhbmRIO1xuICAgIH1cbiAgICBpZiAodlZhbGlkKSByZXR1cm4gY2FuZFY7XG4gICAgaWYgKGhWYWxpZCkgcmV0dXJuIGNhbmRIO1xuICAgIHJldHVybiBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJNb3ZlKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmlzR2FtZUFjdGl2ZSB8fCB0aGlzLnBoYXNlID09PSAnbGF5aW5nJyB8fCB0aGlzLnBoYXNlID09PSAnaW5zcGVjdGVkJykge1xuICAgICAgdGhpcy5wcmV2aWV3R2Z4LmNsZWFyKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgZWRnZSA9IHRoaXMucGlja05lYXJlc3RJbnRlcmlvckVkZ2UocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIHRoaXMuaG92ZXJlZEVkZ2UgPSBlZGdlO1xuICAgIHRoaXMucHJldmlld0dmeC5jbGVhcigpO1xuXG4gICAgaWYgKCFlZGdlKSByZXR1cm47XG5cbiAgICBjb25zdCBleGlzdGluZ0N1dCA9IHRoaXMuZmluZEN1dENvbnRhaW5pbmdFZGdlKGVkZ2UpO1xuICAgIGlmIChleGlzdGluZ0N1dCkge1xuICAgICAgLy8gSG92ZXJpbmcgb3ZlciBhbiBleGlzdGluZyBjdXQgaGlnaGxpZ2h0cyBpdCBpbiB3YXJtIGNvcmFsIHRvIHNpZ25hbCBjbGljay10by1yZW1vdmVcbiAgICAgIHRoaXMuZHJhd0NoYWxrU2VnbWVudExpc3QodGhpcy5wcmV2aWV3R2Z4LCBleGlzdGluZ0N1dC5lZGdlcywgMHhmZmQyYzIsIDB4Yzg1YTMyLCA2LCAwLjkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHByZXZpZXdFZGdlcyA9IGV4cGFuZEN1dExpbmUoZWRnZSwgdGhpcy5jZWxsU2V0LCB0aGlzLmN1dHMpO1xuICAgIGlmIChwcmV2aWV3RWRnZXMubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5kcmF3Q2hhbGtTZWdtZW50TGlzdCh0aGlzLnByZXZpZXdHZngsIHByZXZpZXdFZGdlcywgMHhmZmY4ZDYsIDB4ZDk5YjI2LCA0LjUsIDAuNzIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25Qb2ludGVyRG93bihwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5pc0dhbWVBY3RpdmUgfHwgdGhpcy5waGFzZSA9PT0gJ2xheWluZycgfHwgdGhpcy5waGFzZSA9PT0gJ2luc3BlY3RlZCcpIHJldHVybjtcbiAgICB0aGlzLmRyYWdTdGFydFdvcmxkID0geyB4OiBwb2ludGVyLngsIHk6IHBvaW50ZXIueSB9O1xuICB9XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJVcChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5pc0dhbWVBY3RpdmUgfHwgdGhpcy5waGFzZSA9PT0gJ2xheWluZycgfHwgdGhpcy5waGFzZSA9PT0gJ2luc3BlY3RlZCcpIHtcbiAgICAgIHRoaXMuZHJhZ1N0YXJ0V29ybGQgPSBudWxsO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFVzZSBtaWRwb2ludCBvZiBkcmFnIGlmIHBsYXllciBkcmFnZ2VkIGFsb25nIGEgZ3JpZGxpbmUsIGVsc2UgY2xpY2sgcG9pbnRcbiAgICBsZXQgc2FtcGxlWCA9IHBvaW50ZXIueDtcbiAgICBsZXQgc2FtcGxlWSA9IHBvaW50ZXIueTtcbiAgICBpZiAodGhpcy5kcmFnU3RhcnRXb3JsZCkge1xuICAgICAgY29uc3QgZHJhZ0Rpc3QgPSBNYXRoLmh5cG90KFxuICAgICAgICBwb2ludGVyLnggLSB0aGlzLmRyYWdTdGFydFdvcmxkLngsXG4gICAgICAgIHBvaW50ZXIueSAtIHRoaXMuZHJhZ1N0YXJ0V29ybGQueVxuICAgICAgKTtcbiAgICAgIGlmIChkcmFnRGlzdCA+IDEyKSB7XG4gICAgICAgIHNhbXBsZVggPSAocG9pbnRlci54ICsgdGhpcy5kcmFnU3RhcnRXb3JsZC54KSAvIDI7XG4gICAgICAgIHNhbXBsZVkgPSAocG9pbnRlci55ICsgdGhpcy5kcmFnU3RhcnRXb3JsZC55KSAvIDI7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMuZHJhZ1N0YXJ0V29ybGQgPSBudWxsO1xuXG4gICAgY29uc3QgZWRnZSA9IHRoaXMucGlja05lYXJlc3RJbnRlcmlvckVkZ2Uoc2FtcGxlWCwgc2FtcGxlWSkgPz8gdGhpcy5ob3ZlcmVkRWRnZTtcbiAgICBpZiAoIWVkZ2UpIHJldHVybjtcblxuICAgIGNvbnN0IGV4aXN0aW5nSWR4ID0gdGhpcy5jdXRzLmZpbmRJbmRleCgoYykgPT5cbiAgICAgIGMuZWRnZXMuc29tZSgoZSkgPT4gZWRnZUtleShlKSA9PT0gZWRnZUtleShlZGdlKSlcbiAgICApO1xuXG4gICAgaWYgKGV4aXN0aW5nSWR4ID49IDApIHtcbiAgICAgIHRoaXMuY3V0cy5zcGxpY2UoZXhpc3RpbmdJZHgsIDEpO1xuICAgICAgdGhpcy5idXM/LmVtaXQoJ3NmeCcsICdlcmFzZScpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBleHBhbmRlZCA9IGV4cGFuZEN1dExpbmUoZWRnZSwgdGhpcy5jZWxsU2V0LCB0aGlzLmN1dHMpO1xuICAgICAgaWYgKGV4cGFuZGVkLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgICAgdGhpcy5jdXRzLnB1c2goe1xuICAgICAgICBpZDogYGN1dF8ke0RhdGUubm93KCl9XyR7TWF0aC5yYW5kb20oKS50b1N0cmluZygzNikuc2xpY2UoMiwgNil9YCxcbiAgICAgICAgb3JpZW50YXRpb246IGVkZ2Uub3JpZW50YXRpb24sXG4gICAgICAgIGVkZ2VzOiBleHBhbmRlZCxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5zcGF3bkNoYWxrRHVzdChleHBhbmRlZCk7XG4gICAgICB0aGlzLmJ1cz8uZW1pdCgnc2Z4JywgJ2NoYWxrJyk7XG4gICAgfVxuXG4gICAgdGhpcy5wcmV2aWV3R2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5yZWNvbXB1dGVSZWdpb25zKCk7XG4gICAgdGhpcy5yZWRyYXdEeW5hbWljTGF5ZXJzKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZmluZEN1dENvbnRhaW5pbmdFZGdlKGVkZ2U6IEN1dEVkZ2UpOiBDaGFsa0N1dCB8IHVuZGVmaW5lZCB7XG4gICAgY29uc3Qga2V5ID0gZWRnZUtleShlZGdlKTtcbiAgICByZXR1cm4gdGhpcy5jdXRzLmZpbmQoKGMpID0+IGMuZWRnZXMuc29tZSgoZSkgPT4gZWRnZUtleShlKSA9PT0ga2V5KSk7XG4gIH1cblxuICBwcml2YXRlIHJlY29tcHV0ZVJlZ2lvbnMoKTogdm9pZCB7XG4gICAgY29uc3QgcmVzdWx0ID0gZGVjb21wb3NlUmVnaW9ucyh0aGlzLmNlbGxzLCB0aGlzLmNlbGxTZXQsIHRoaXMuY3V0cyk7XG4gICAgdGhpcy5yZWdpb25zID0gcmVzdWx0LnJlZ2lvbnM7XG4gICAgdGhpcy5hbGxWYWxpZFJlY3RhbmdsZXMgPSByZXN1bHQuYWxsVmFsaWRSZWN0YW5nbGVzO1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAnbGF5aW5nJyAmJiB0aGlzLnBoYXNlICE9PSAnaW5zcGVjdGVkJykge1xuICAgICAgdGhpcy5waGFzZSA9IHRoaXMuYWxsVmFsaWRSZWN0YW5nbGVzID8gJ2NhbGN1bGF0aW5nJyA6ICdzbGljaW5nJztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ2hhbGtEdXN0KGVkZ2VzOiBDdXRFZGdlW10pOiB2b2lkIHtcbiAgICBjb25zdCBjcyA9IHRoaXMuY2VsbFNpemU7XG4gICAgZm9yIChjb25zdCBlIG9mIGVkZ2VzKSB7XG4gICAgICBjb25zdCBjeCA9IGUub3JpZW50YXRpb24gPT09ICd2JyA/IGUueCAqIGNzIDogKGUueCArIDAuNSkgKiBjcztcbiAgICAgIGNvbnN0IGN5ID0gZS5vcmllbnRhdGlvbiA9PT0gJ3YnID8gKGUueSArIDAuNSkgKiBjcyA6IGUueSAqIGNzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgICAgY29uc3QgZG90ID0gdGhpcy5hZGQuY2lyY2xlKFxuICAgICAgICAgIGN4ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtNiwgNiksXG4gICAgICAgICAgY3kgKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC02LCA2KSxcbiAgICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDIsIDQpLFxuICAgICAgICAgIDB4ZmZmYWYwLFxuICAgICAgICAgIDAuOVxuICAgICAgICApO1xuICAgICAgICB0aGlzLnBhcnRpY2xlQ29udGFpbmVyLmFkZChkb3QpO1xuICAgICAgICB0aGlzLnNwYXJrbGVQYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgZ286IGRvdCxcbiAgICAgICAgICB2eDogUGhhc2VyLk1hdGguQmV0d2VlbigtMzUsIDM1KSxcbiAgICAgICAgICB2eTogUGhhc2VyLk1hdGguQmV0d2VlbigtNDUsIC0xMCksXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAwLjQ1LFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ2VsZWJyYXRpb25TcGFya2xlcygpOiB2b2lkIHtcbiAgICBjb25zdCBjcyA9IHRoaXMuY2VsbFNpemU7XG4gICAgY29uc3QgY29sb3JzID0gWzB4ZjZjZjY1LCAweGZmZmFmMCwgMHgyZTcyYzQsIDB4ZDk2YjQzXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI4OyBpKyspIHtcbiAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLmNlbGxzW2kgJSB0aGlzLmNlbGxzLmxlbmd0aF07XG4gICAgICBjb25zdCBjeCA9IChjZWxsLnggKyBNYXRoLnJhbmRvbSgpKSAqIGNzO1xuICAgICAgY29uc3QgY3kgPSAoY2VsbC55ICsgTWF0aC5yYW5kb20oKSkgKiBjcztcbiAgICAgIGNvbnN0IHN0YXIgPSB0aGlzLmFkZC5jaXJjbGUoY3gsIGN5LCBQaGFzZXIuTWF0aC5CZXR3ZWVuKDMsIDYpLCBjb2xvcnNbaSAlIGNvbG9ycy5sZW5ndGhdLCAxKTtcbiAgICAgIHRoaXMucGFydGljbGVDb250YWluZXIuYWRkKHN0YXIpO1xuICAgICAgdGhpcy5zcGFya2xlUGFydGljbGVzLnB1c2goe1xuICAgICAgICBnbzogc3RhcixcbiAgICAgICAgdng6IFBoYXNlci5NYXRoLkJldHdlZW4oLTc1LCA3NSksXG4gICAgICAgIHZ5OiBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xMjAsIC0zNSksXG4gICAgICAgIGxpZmU6IDAsXG4gICAgICAgIG1heExpZmU6IDAuOSArIE1hdGgucmFuZG9tKCkgKiAwLjQsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGVtaXRTdGF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBwYXlsb2FkOiBTdHVkaW9TY2VuZVN0YXRlRXZlbnQgPSB7XG4gICAgICBsZXZlbDogdGhpcy5sZXZlbCxcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgcmVnaW9uczogdGhpcy5yZWdpb25zLFxuICAgICAgYWxsVmFsaWRSZWN0YW5nbGVzOiB0aGlzLmFsbFZhbGlkUmVjdGFuZ2xlcyxcbiAgICAgIGN1dENvdW50OiB0aGlzLmN1dHMubGVuZ3RoLFxuICAgICAgYWN0dWFsQXJlYTogdGhpcy5jZWxscy5sZW5ndGgsXG4gICAgICBoaW50VmlzaWJsZTogdGhpcy5oaW50VmlzaWJsZSxcbiAgICB9O1xuICAgIHRoaXMuYnVzPy5lbWl0KCdzdHVkaW8tc3RhdGUnLCBwYXlsb2FkKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFJFR0lPTl9QQUxFVFRFIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7IENlbGxDb29yZCwgQ2hhbGtDdXQsIEN1dEVkZ2UsIFBlcmltZXRlclJ1biwgUmVjdFJlZ2lvbiwgUm9vbUxldmVsIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBmdW5jdGlvbiBjZWxsS2V5KHg6IG51bWJlciwgeTogbnVtYmVyKTogc3RyaW5nIHtcbiAgcmV0dXJuIGAke3h9LCR7eX1gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZWRnZUtleShlZGdlOiBDdXRFZGdlKTogc3RyaW5nIHtcbiAgcmV0dXJuIGAke2VkZ2Uub3JpZW50YXRpb259OiR7ZWRnZS54fSwke2VkZ2UueX1gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGFyc2VMZXZlbENlbGxzKGxldmVsOiBSb29tTGV2ZWwpOiB7XG4gIGNlbGxzOiBDZWxsQ29vcmRbXTtcbiAgY2VsbFNldDogU2V0PHN0cmluZz47XG4gIGdyaWRXOiBudW1iZXI7XG4gIGdyaWRIOiBudW1iZXI7XG59IHtcbiAgY29uc3QgY2VsbHM6IENlbGxDb29yZFtdID0gW107XG4gIGNvbnN0IGNlbGxTZXQgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgZ3JpZEggPSBsZXZlbC5sYXlvdXQubGVuZ3RoO1xuICBsZXQgZ3JpZFcgPSAwO1xuXG4gIGZvciAobGV0IHkgPSAwOyB5IDwgZ3JpZEg7IHkrKykge1xuICAgIGNvbnN0IHJvdyA9IGxldmVsLmxheW91dFt5XTtcbiAgICBncmlkVyA9IE1hdGgubWF4KGdyaWRXLCByb3cubGVuZ3RoKTtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8IHJvdy5sZW5ndGg7IHgrKykge1xuICAgICAgaWYgKHJvd1t4XSA9PT0gJyMnKSB7XG4gICAgICAgIGNlbGxzLnB1c2goeyB4LCB5IH0pO1xuICAgICAgICBjZWxsU2V0LmFkZChjZWxsS2V5KHgsIHkpKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICByZXR1cm4geyBjZWxscywgY2VsbFNldCwgZ3JpZFcsIGdyaWRIIH07XG59XG5cbi8qKlxuICogQ2hlY2tzIHdoZXRoZXIgYSB1bml0IGludGVyaW9yIGVkZ2Ugc2VwYXJhdGVzIHR3byB2YWxpZCByb29tIGNlbGxzLlxuICovXG5leHBvcnQgZnVuY3Rpb24gaXNWYWxpZEludGVyaW9yRWRnZShlZGdlOiBDdXRFZGdlLCBjZWxsU2V0OiBTZXQ8c3RyaW5nPik6IGJvb2xlYW4ge1xuICBpZiAoZWRnZS5vcmllbnRhdGlvbiA9PT0gJ3YnKSB7XG4gICAgcmV0dXJuIGNlbGxTZXQuaGFzKGNlbGxLZXkoZWRnZS54IC0gMSwgZWRnZS55KSkgJiYgY2VsbFNldC5oYXMoY2VsbEtleShlZGdlLngsIGVkZ2UueSkpO1xuICB9XG4gIHJldHVybiBjZWxsU2V0LmhhcyhjZWxsS2V5KGVkZ2UueCwgZWRnZS55IC0gMSkpICYmIGNlbGxTZXQuaGFzKGNlbGxLZXkoZWRnZS54LCBlZGdlLnkpKTtcbn1cblxuLyoqXG4gKiBFeHBhbmRzIGEgc2luZ2xlIGludGVyaW9yIHNlZWQgZWRnZSBhbG9uZyBpdHMgZ3JpZGxpbmUgaW4gYm90aCBkaXJlY3Rpb25zIHVudGlsXG4gKiBpdCBoaXRzIGFuIG91dGVyIHdhbGwgb3IgYW4gZXhpc3RpbmcgcGVycGVuZGljdWxhciBjaGFsayBjdXQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBleHBhbmRDdXRMaW5lKFxuICBzZWVkOiBDdXRFZGdlLFxuICBjZWxsU2V0OiBTZXQ8c3RyaW5nPixcbiAgZXhpc3RpbmdDdXRzOiBDaGFsa0N1dFtdXG4pOiBDdXRFZGdlW10ge1xuICBpZiAoIWlzVmFsaWRJbnRlcmlvckVkZ2Uoc2VlZCwgY2VsbFNldCkpIHJldHVybiBbXTtcblxuICBjb25zdCBleGlzdGluZ0VkZ2VTZXQgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgZm9yIChjb25zdCBjdXQgb2YgZXhpc3RpbmdDdXRzKSB7XG4gICAgZm9yIChjb25zdCBlIG9mIGN1dC5lZGdlcykge1xuICAgICAgZXhpc3RpbmdFZGdlU2V0LmFkZChlZGdlS2V5KGUpKTtcbiAgICB9XG4gIH1cblxuICBjb25zdCBlZGdlczogQ3V0RWRnZVtdID0gW3NlZWRdO1xuXG4gIGlmIChzZWVkLm9yaWVudGF0aW9uID09PSAndicpIHtcbiAgICAvLyBFeHBhbmQgdXB3YXJkIChkZWNyZWFzaW5nIHkpXG4gICAgbGV0IHkgPSBzZWVkLnk7XG4gICAgd2hpbGUgKHRydWUpIHtcbiAgICAgIC8vIFN0b3AgaWYgYSBwZXJwZW5kaWN1bGFyIGhvcml6b250YWwgY3V0IGNyb3NzZXMgYXQgcm93IHkgb24gQk9USCBzaWRlcyBvZiBjb2x1bW4geFxuICAgICAgY29uc3QgaExlZnQgPSBleGlzdGluZ0VkZ2VTZXQuaGFzKGBoOiR7c2VlZC54IC0gMX0sJHt5fWApO1xuICAgICAgY29uc3QgaFJpZ2h0ID0gZXhpc3RpbmdFZGdlU2V0LmhhcyhgaDoke3NlZWQueH0sJHt5fWApO1xuICAgICAgaWYgKGhMZWZ0ICYmIGhSaWdodCkgYnJlYWs7XG4gICAgICBjb25zdCBuZXh0RWRnZTogQ3V0RWRnZSA9IHsgb3JpZW50YXRpb246ICd2JywgeDogc2VlZC54LCB5OiB5IC0gMSB9O1xuICAgICAgaWYgKCFpc1ZhbGlkSW50ZXJpb3JFZGdlKG5leHRFZGdlLCBjZWxsU2V0KSkgYnJlYWs7XG4gICAgICBlZGdlcy51bnNoaWZ0KG5leHRFZGdlKTtcbiAgICAgIHkgLT0gMTtcbiAgICB9XG4gICAgLy8gRXhwYW5kIGRvd253YXJkIChpbmNyZWFzaW5nIHkpXG4gICAgeSA9IHNlZWQueTtcbiAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgY29uc3QgaExlZnQgPSBleGlzdGluZ0VkZ2VTZXQuaGFzKGBoOiR7c2VlZC54IC0gMX0sJHt5ICsgMX1gKTtcbiAgICAgIGNvbnN0IGhSaWdodCA9IGV4aXN0aW5nRWRnZVNldC5oYXMoYGg6JHtzZWVkLnh9LCR7eSArIDF9YCk7XG4gICAgICBpZiAoaExlZnQgJiYgaFJpZ2h0KSBicmVhaztcbiAgICAgIGNvbnN0IG5leHRFZGdlOiBDdXRFZGdlID0geyBvcmllbnRhdGlvbjogJ3YnLCB4OiBzZWVkLngsIHk6IHkgKyAxIH07XG4gICAgICBpZiAoIWlzVmFsaWRJbnRlcmlvckVkZ2UobmV4dEVkZ2UsIGNlbGxTZXQpKSBicmVhaztcbiAgICAgIGVkZ2VzLnB1c2gobmV4dEVkZ2UpO1xuICAgICAgeSArPSAxO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICAvLyBFeHBhbmQgbGVmdHdhcmQgKGRlY3JlYXNpbmcgeClcbiAgICBsZXQgeCA9IHNlZWQueDtcbiAgICB3aGlsZSAodHJ1ZSkge1xuICAgICAgY29uc3QgdlRvcCA9IGV4aXN0aW5nRWRnZVNldC5oYXMoYHY6JHt4fSwke3NlZWQueSAtIDF9YCk7XG4gICAgICBjb25zdCB2Qm90ID0gZXhpc3RpbmdFZGdlU2V0Lmhhcyhgdjoke3h9LCR7c2VlZC55fWApO1xuICAgICAgaWYgKHZUb3AgJiYgdkJvdCkgYnJlYWs7XG4gICAgICBjb25zdCBuZXh0RWRnZTogQ3V0RWRnZSA9IHsgb3JpZW50YXRpb246ICdoJywgeDogeCAtIDEsIHk6IHNlZWQueSB9O1xuICAgICAgaWYgKCFpc1ZhbGlkSW50ZXJpb3JFZGdlKG5leHRFZGdlLCBjZWxsU2V0KSkgYnJlYWs7XG4gICAgICBlZGdlcy51bnNoaWZ0KG5leHRFZGdlKTtcbiAgICAgIHggLT0gMTtcbiAgICB9XG4gICAgLy8gRXhwYW5kIHJpZ2h0d2FyZCAoaW5jcmVhc2luZyB4KVxuICAgIHggPSBzZWVkLng7XG4gICAgd2hpbGUgKHRydWUpIHtcbiAgICAgIGNvbnN0IHZUb3AgPSBleGlzdGluZ0VkZ2VTZXQuaGFzKGB2OiR7eCArIDF9LCR7c2VlZC55IC0gMX1gKTtcbiAgICAgIGNvbnN0IHZCb3QgPSBleGlzdGluZ0VkZ2VTZXQuaGFzKGB2OiR7eCArIDF9LCR7c2VlZC55fWApO1xuICAgICAgaWYgKHZUb3AgJiYgdkJvdCkgYnJlYWs7XG4gICAgICBjb25zdCBuZXh0RWRnZTogQ3V0RWRnZSA9IHsgb3JpZW50YXRpb246ICdoJywgeDogeCArIDEsIHk6IHNlZWQueSB9O1xuICAgICAgaWYgKCFpc1ZhbGlkSW50ZXJpb3JFZGdlKG5leHRFZGdlLCBjZWxsU2V0KSkgYnJlYWs7XG4gICAgICBlZGdlcy5wdXNoKG5leHRFZGdlKTtcbiAgICAgIHggKz0gMTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4gZWRnZXM7XG59XG5cbi8qKlxuICogU3BsaXRzIHJvb20gY2VsbHMgaW50byBjb25uZWN0ZWQgY29tcG9uZW50cyBzZXBhcmF0ZWQgYnkgY2hhbGsgY3V0cyxcbiAqIGFuZCBldmFsdWF0ZXMgd2hldGhlciBlYWNoIGNvbXBvbmVudCBpcyBhIHZhbGlkIG5vbi1vdmVybGFwcGluZyByZWN0YW5nbGUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBkZWNvbXBvc2VSZWdpb25zKFxuICBjZWxsczogQ2VsbENvb3JkW10sXG4gIGNlbGxTZXQ6IFNldDxzdHJpbmc+LFxuICBjdXRzOiBDaGFsa0N1dFtdXG4pOiB7IHJlZ2lvbnM6IFJlY3RSZWdpb25bXTsgYWxsVmFsaWRSZWN0YW5nbGVzOiBib29sZWFuIH0ge1xuICBjb25zdCBibG9ja2VkRWRnZXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgZm9yIChjb25zdCBjdXQgb2YgY3V0cykge1xuICAgIGZvciAoY29uc3QgZSBvZiBjdXQuZWRnZXMpIHtcbiAgICAgIGJsb2NrZWRFZGdlcy5hZGQoZWRnZUtleShlKSk7XG4gICAgfVxuICB9XG5cbiAgY29uc3QgdmlzaXRlZCA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCByYXdDb21wb25lbnRzOiBDZWxsQ29vcmRbXVtdID0gW107XG5cbiAgZm9yIChjb25zdCBzdGFydCBvZiBjZWxscykge1xuICAgIGNvbnN0IHN0YXJ0S2V5ID0gY2VsbEtleShzdGFydC54LCBzdGFydC55KTtcbiAgICBpZiAodmlzaXRlZC5oYXMoc3RhcnRLZXkpKSBjb250aW51ZTtcblxuICAgIGNvbnN0IHF1ZXVlOiBDZWxsQ29vcmRbXSA9IFtzdGFydF07XG4gICAgdmlzaXRlZC5hZGQoc3RhcnRLZXkpO1xuICAgIGNvbnN0IGNvbXA6IENlbGxDb29yZFtdID0gW107XG5cbiAgICB3aGlsZSAocXVldWUubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgY3VyID0gcXVldWUuc2hpZnQoKSE7XG4gICAgICBjb21wLnB1c2goY3VyKTtcblxuICAgICAgLy8gUmlnaHQ6IChjdXIueCArIDEsIGN1ci55KSwgc2VwYXJhdGVkIGJ5IHY6KGN1ci54ICsgMSwgY3VyLnkpXG4gICAgICBpZiAoXG4gICAgICAgIGNlbGxTZXQuaGFzKGNlbGxLZXkoY3VyLnggKyAxLCBjdXIueSkpICYmXG4gICAgICAgICFibG9ja2VkRWRnZXMuaGFzKGB2OiR7Y3VyLnggKyAxfSwke2N1ci55fWApICYmXG4gICAgICAgICF2aXNpdGVkLmhhcyhjZWxsS2V5KGN1ci54ICsgMSwgY3VyLnkpKVxuICAgICAgKSB7XG4gICAgICAgIHZpc2l0ZWQuYWRkKGNlbGxLZXkoY3VyLnggKyAxLCBjdXIueSkpO1xuICAgICAgICBxdWV1ZS5wdXNoKHsgeDogY3VyLnggKyAxLCB5OiBjdXIueSB9KTtcbiAgICAgIH1cbiAgICAgIC8vIExlZnQ6IChjdXIueCAtIDEsIGN1ci55KSwgc2VwYXJhdGVkIGJ5IHY6KGN1ci54LCBjdXIueSlcbiAgICAgIGlmIChcbiAgICAgICAgY2VsbFNldC5oYXMoY2VsbEtleShjdXIueCAtIDEsIGN1ci55KSkgJiZcbiAgICAgICAgIWJsb2NrZWRFZGdlcy5oYXMoYHY6JHtjdXIueH0sJHtjdXIueX1gKSAmJlxuICAgICAgICAhdmlzaXRlZC5oYXMoY2VsbEtleShjdXIueCAtIDEsIGN1ci55KSlcbiAgICAgICkge1xuICAgICAgICB2aXNpdGVkLmFkZChjZWxsS2V5KGN1ci54IC0gMSwgY3VyLnkpKTtcbiAgICAgICAgcXVldWUucHVzaCh7IHg6IGN1ci54IC0gMSwgeTogY3VyLnkgfSk7XG4gICAgICB9XG4gICAgICAvLyBEb3duOiAoY3VyLngsIGN1ci55ICsgMSksIHNlcGFyYXRlZCBieSBoOihjdXIueCwgY3VyLnkgKyAxKVxuICAgICAgaWYgKFxuICAgICAgICBjZWxsU2V0LmhhcyhjZWxsS2V5KGN1ci54LCBjdXIueSArIDEpKSAmJlxuICAgICAgICAhYmxvY2tlZEVkZ2VzLmhhcyhgaDoke2N1ci54fSwke2N1ci55ICsgMX1gKSAmJlxuICAgICAgICAhdmlzaXRlZC5oYXMoY2VsbEtleShjdXIueCwgY3VyLnkgKyAxKSlcbiAgICAgICkge1xuICAgICAgICB2aXNpdGVkLmFkZChjZWxsS2V5KGN1ci54LCBjdXIueSArIDEpKTtcbiAgICAgICAgcXVldWUucHVzaCh7IHg6IGN1ci54LCB5OiBjdXIueSArIDEgfSk7XG4gICAgICB9XG4gICAgICAvLyBVcDogKGN1ci54LCBjdXIueSAtIDEpLCBzZXBhcmF0ZWQgYnkgaDooY3VyLngsIGN1ci55KVxuICAgICAgaWYgKFxuICAgICAgICBjZWxsU2V0LmhhcyhjZWxsS2V5KGN1ci54LCBjdXIueSAtIDEpKSAmJlxuICAgICAgICAhYmxvY2tlZEVkZ2VzLmhhcyhgaDoke2N1ci54fSwke2N1ci55fWApICYmXG4gICAgICAgICF2aXNpdGVkLmhhcyhjZWxsS2V5KGN1ci54LCBjdXIueSAtIDEpKVxuICAgICAgKSB7XG4gICAgICAgIHZpc2l0ZWQuYWRkKGNlbGxLZXkoY3VyLngsIGN1ci55IC0gMSkpO1xuICAgICAgICBxdWV1ZS5wdXNoKHsgeDogY3VyLngsIHk6IGN1ci55IC0gMSB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICByYXdDb21wb25lbnRzLnB1c2goY29tcCk7XG4gIH1cblxuICAvLyBTb3J0IGNvbXBvbmVudHMgdG9wLXRvLWJvdHRvbSwgdGhlbiBsZWZ0LXRvLXJpZ2h0IGZvciBzdGFibGUgQSwgQiwgQyBsYWJlbGluZ1xuICBjb25zdCBhbmFseXplZCA9IHJhd0NvbXBvbmVudHMubWFwKChjb21wKSA9PiB7XG4gICAgbGV0IG1pblggPSBJbmZpbml0eTtcbiAgICBsZXQgbWF4WCA9IC1JbmZpbml0eTtcbiAgICBsZXQgbWluWSA9IEluZmluaXR5O1xuICAgIGxldCBtYXhZID0gLUluZmluaXR5O1xuICAgIGZvciAoY29uc3QgYyBvZiBjb21wKSB7XG4gICAgICBpZiAoYy54IDwgbWluWCkgbWluWCA9IGMueDtcbiAgICAgIGlmIChjLnggPiBtYXhYKSBtYXhYID0gYy54O1xuICAgICAgaWYgKGMueSA8IG1pblkpIG1pblkgPSBjLnk7XG4gICAgICBpZiAoYy55ID4gbWF4WSkgbWF4WSA9IGMueTtcbiAgICB9XG4gICAgY29uc3QgdyA9IG1heFggLSBtaW5YICsgMTtcbiAgICBjb25zdCBoID0gbWF4WSAtIG1pblkgKyAxO1xuICAgIGNvbnN0IGlzUmVjdGFuZ2xlID0gY29tcC5sZW5ndGggPT09IHcgKiBoO1xuICAgIHJldHVybiB7IGNvbXAsIG1pblgsIG1pblksIHcsIGgsIGlzUmVjdGFuZ2xlIH07XG4gIH0pO1xuXG4gIGFuYWx5emVkLnNvcnQoKGEsIGIpID0+IChhLm1pblkgIT09IGIubWluWSA/IGEubWluWSAtIGIubWluWSA6IGEubWluWCAtIGIubWluWCkpO1xuXG4gIGNvbnN0IGxhYmVscyA9ICdBQkNERUZHSElKS0xNTk9QUVJTVFVWV1hZWic7XG4gIGNvbnN0IHJlZ2lvbnM6IFJlY3RSZWdpb25bXSA9IGFuYWx5emVkLm1hcCgoaXRlbSwgaWR4KSA9PiB7XG4gICAgY29uc3QgcGFsZXR0ZSA9IFJFR0lPTl9QQUxFVFRFW2lkeCAlIFJFR0lPTl9QQUxFVFRFLmxlbmd0aF07XG4gICAgcmV0dXJuIHtcbiAgICAgIGlkOiBgcmVnaW9uXyR7aXRlbS5taW5YfV8ke2l0ZW0ubWluWX1fJHtpdGVtLnd9eCR7aXRlbS5ofWAsXG4gICAgICBsYWJlbDogbGFiZWxzW2lkeF0gPz8gU3RyaW5nKGlkeCArIDEpLFxuICAgICAgeDogaXRlbS5taW5YLFxuICAgICAgeTogaXRlbS5taW5ZLFxuICAgICAgdzogaXRlbS53LFxuICAgICAgaDogaXRlbS5oLFxuICAgICAgYXJlYTogaXRlbS5jb21wLmxlbmd0aCxcbiAgICAgIGlzUmVjdGFuZ2xlOiBpdGVtLmlzUmVjdGFuZ2xlLFxuICAgICAgY2VsbHM6IGl0ZW0uY29tcCxcbiAgICAgIGNvbG9ySGV4OiBwYWxldHRlLmhleCxcbiAgICAgIGNzc0NvbG9yOiBwYWxldHRlLmNzcyxcbiAgICB9O1xuICB9KTtcblxuICBjb25zdCBhbGxWYWxpZFJlY3RhbmdsZXMgPSByZWdpb25zLmxlbmd0aCA+IDAgJiYgcmVnaW9ucy5ldmVyeSgocikgPT4gci5pc1JlY3RhbmdsZSk7XG4gIHJldHVybiB7IHJlZ2lvbnMsIGFsbFZhbGlkUmVjdGFuZ2xlcyB9O1xufVxuXG4vKipcbiAqIEV4dHJhY3RzIG1lcmdlZCBzdHJhaWdodCBvdXRlciB3YWxsIHNlZ21lbnRzIGZvciBTbmFwIFJ1bGVyIGRpbWVuc2lvbiBiYWRnZXMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlUGVyaW1ldGVyUnVucyhcbiAgY2VsbHM6IENlbGxDb29yZFtdLFxuICBjZWxsU2V0OiBTZXQ8c3RyaW5nPixcbiAgZ3JpZFc6IG51bWJlcixcbiAgZ3JpZEg6IG51bWJlclxuKTogUGVyaW1ldGVyUnVuW10ge1xuICBjb25zdCBydW5zOiBQZXJpbWV0ZXJSdW5bXSA9IFtdO1xuXG4gIC8vIFRvcCAmIGJvdHRvbSBob3Jpem9udGFsIG91dGVyIHdhbGxzXG4gIGZvciAobGV0IHkgPSAwOyB5IDwgZ3JpZEg7IHkrKykge1xuICAgIC8vIFRvcCBlZGdlcyBhbG9uZyByb3cgeVxuICAgIGxldCB4ID0gMDtcbiAgICB3aGlsZSAoeCA8IGdyaWRXKSB7XG4gICAgICBpZiAoY2VsbFNldC5oYXMoY2VsbEtleSh4LCB5KSkgJiYgIWNlbGxTZXQuaGFzKGNlbGxLZXkoeCwgeSAtIDEpKSkge1xuICAgICAgICBjb25zdCBzdGFydFggPSB4O1xuICAgICAgICB3aGlsZSAoeCA8IGdyaWRXICYmIGNlbGxTZXQuaGFzKGNlbGxLZXkoeCwgeSkpICYmICFjZWxsU2V0LmhhcyhjZWxsS2V5KHgsIHkgLSAxKSkpIHtcbiAgICAgICAgICB4Kys7XG4gICAgICAgIH1cbiAgICAgICAgcnVucy5wdXNoKHsgc2lkZTogJ3RvcCcsIHgxOiBzdGFydFgsIHkxOiB5LCB4MjogeCwgeTI6IHksIGxlbmd0aDogeCAtIHN0YXJ0WCB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHgrKztcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBCb3R0b20gZWRnZXMgYWxvbmcgcm93IHlcbiAgICB4ID0gMDtcbiAgICB3aGlsZSAoeCA8IGdyaWRXKSB7XG4gICAgICBpZiAoY2VsbFNldC5oYXMoY2VsbEtleSh4LCB5KSkgJiYgIWNlbGxTZXQuaGFzKGNlbGxLZXkoeCwgeSArIDEpKSkge1xuICAgICAgICBjb25zdCBzdGFydFggPSB4O1xuICAgICAgICB3aGlsZSAoeCA8IGdyaWRXICYmIGNlbGxTZXQuaGFzKGNlbGxLZXkoeCwgeSkpICYmICFjZWxsU2V0LmhhcyhjZWxsS2V5KHgsIHkgKyAxKSkpIHtcbiAgICAgICAgICB4Kys7XG4gICAgICAgIH1cbiAgICAgICAgcnVucy5wdXNoKHsgc2lkZTogJ2JvdHRvbScsIHgxOiBzdGFydFgsIHkxOiB5ICsgMSwgeDI6IHgsIHkyOiB5ICsgMSwgbGVuZ3RoOiB4IC0gc3RhcnRYIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgeCsrO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIExlZnQgJiByaWdodCB2ZXJ0aWNhbCBvdXRlciB3YWxsc1xuICBmb3IgKGxldCB4ID0gMDsgeCA8IGdyaWRXOyB4KyspIHtcbiAgICBsZXQgeSA9IDA7XG4gICAgd2hpbGUgKHkgPCBncmlkSCkge1xuICAgICAgaWYgKGNlbGxTZXQuaGFzKGNlbGxLZXkoeCwgeSkpICYmICFjZWxsU2V0LmhhcyhjZWxsS2V5KHggLSAxLCB5KSkpIHtcbiAgICAgICAgY29uc3Qgc3RhcnRZID0geTtcbiAgICAgICAgd2hpbGUgKHkgPCBncmlkSCAmJiBjZWxsU2V0LmhhcyhjZWxsS2V5KHgsIHkpKSAmJiAhY2VsbFNldC5oYXMoY2VsbEtleSh4IC0gMSwgeSkpKSB7XG4gICAgICAgICAgeSsrO1xuICAgICAgICB9XG4gICAgICAgIHJ1bnMucHVzaCh7IHNpZGU6ICdsZWZ0JywgeDE6IHgsIHkxOiBzdGFydFksIHgyOiB4LCB5MjogeSwgbGVuZ3RoOiB5IC0gc3RhcnRZIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgeSsrO1xuICAgICAgfVxuICAgIH1cblxuICAgIHkgPSAwO1xuICAgIHdoaWxlICh5IDwgZ3JpZEgpIHtcbiAgICAgIGlmIChjZWxsU2V0LmhhcyhjZWxsS2V5KHgsIHkpKSAmJiAhY2VsbFNldC5oYXMoY2VsbEtleSh4ICsgMSwgeSkpKSB7XG4gICAgICAgIGNvbnN0IHN0YXJ0WSA9IHk7XG4gICAgICAgIHdoaWxlICh5IDwgZ3JpZEggJiYgY2VsbFNldC5oYXMoY2VsbEtleSh4LCB5KSkgJiYgIWNlbGxTZXQuaGFzKGNlbGxLZXkoeCArIDEsIHkpKSkge1xuICAgICAgICAgIHkrKztcbiAgICAgICAgfVxuICAgICAgICBydW5zLnB1c2goeyBzaWRlOiAncmlnaHQnLCB4MTogeCArIDEsIHkxOiBzdGFydFksIHgyOiB4ICsgMSwgeTI6IHksIGxlbmd0aDogeSAtIHN0YXJ0WSB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHkrKztcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyBLZWVwIGNlbGxzIHBhcmFtIHJlZmVyZW5jZWQgZm9yIGNsZWFubGluZXNzXG4gIHZvaWQgY2VsbHM7XG4gIHJldHVybiBydW5zO1xufVxuXG4vKipcbiAqIEZpbmRzIGNvbmNhdmUgKHJlZmxleCkgaW5uZXIgY29ybmVyIHZlcnRpY2VzIHdoZXJlIGV4YWN0bHkgMyBvZiB0aGUgNCBzdXJyb3VuZGluZyBjZWxscyBleGlzdC5cbiAqIFRoZXNlIGFyZSB0aGUgbmF0dXJhbCBwbGFjZXMgc3R1ZGVudHMgc2xpY2UgcmVjdGlsaW5lYXIgcG9seWdvbnMhXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBmaW5kQ29uY2F2ZUNvcm5lcnMoXG4gIGNlbGxTZXQ6IFNldDxzdHJpbmc+LFxuICBncmlkVzogbnVtYmVyLFxuICBncmlkSDogbnVtYmVyXG4pOiBDZWxsQ29vcmRbXSB7XG4gIGNvbnN0IGNvcm5lcnM6IENlbGxDb29yZFtdID0gW107XG4gIGZvciAobGV0IHkgPSAxOyB5IDwgZ3JpZEg7IHkrKykge1xuICAgIGZvciAobGV0IHggPSAxOyB4IDwgZ3JpZFc7IHgrKykge1xuICAgICAgbGV0IGNvdW50ID0gMDtcbiAgICAgIGlmIChjZWxsU2V0LmhhcyhjZWxsS2V5KHggLSAxLCB5IC0gMSkpKSBjb3VudCsrO1xuICAgICAgaWYgKGNlbGxTZXQuaGFzKGNlbGxLZXkoeCwgeSAtIDEpKSkgY291bnQrKztcbiAgICAgIGlmIChjZWxsU2V0LmhhcyhjZWxsS2V5KHggLSAxLCB5KSkpIGNvdW50Kys7XG4gICAgICBpZiAoY2VsbFNldC5oYXMoY2VsbEtleSh4LCB5KSkpIGNvdW50Kys7XG4gICAgICBpZiAoY291bnQgPT09IDMpIHtcbiAgICAgICAgY29ybmVycy5wdXNoKHsgeCwgeSB9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgcmV0dXJuIGNvcm5lcnM7XG59XG4iLCAiaW1wb3J0IHsgUk9PTV9MRVZFTFMsIFRJTEVfU0hPUF9JVEVNUywgVFJJTV9TSE9QX0lURU1TIH0gZnJvbSAnLi9kYXRhJztcbmltcG9ydCB7IFN0dWRpb1NjZW5lU3RhdGVFdmVudCB9IGZyb20gJy4vc2NlbmVzL1N0dWRpb1NjZW5lJztcbmltcG9ydCB7IEluc3BlY3Rpb25SZXN1bHQsIFJlY3RSZWdpb24sIFNhdmVEYXRhLCBUaWxlU3R5bGVJZCwgV2FsbFRyaW1JZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJQWN0aW9ucyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uVW5kbzogKCkgPT4gdm9pZDtcbiAgb25DbGVhcjogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVIaW50OiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IHZvaWQ7XG4gIG9uU2VsZWN0TGV2ZWw6IChpbmRleDogbnVtYmVyKSA9PiB2b2lkO1xuICBvbkluc3BlY3Q6ICh0b3RhbFRpbGVzOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uQWRqdXN0T3JkZXI6ICgpID0+IHZvaWQ7XG4gIG9uTmV4dExldmVsOiAoKSA9PiB2b2lkO1xuICBvbkJ1eU9yRXF1aXBUaWxlOiAoaWQ6IFRpbGVTdHlsZUlkKSA9PiB2b2lkO1xuICBvbkJ1eU9yRXF1aXBUcmltOiAoaWQ6IFdhbGxUcmltSWQpID0+IHZvaWQ7XG4gIG9uVWlDbGljazogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNsYXNzIFN0dWRpb1VJIHtcbiAgcHJpdmF0ZSBhY3Rpb25zOiBVSUFjdGlvbnM7XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRvcEJhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b3AtYmFyJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGxheUFyZWEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncGxheS1hcmVhJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Sb29tcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcm9vbXMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRSb29tTnVtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yb29tLW51bScpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZFJvb21OYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1yb29tLW5hbWUnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRDb2lucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY29pbnMnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TaG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zaG9wJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgc3RlcEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzdGVwLWJhbm5lcicpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0blVuZG8gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXVuZG8nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5DbGVhciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xlYXInKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5IaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1oaW50JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB0cmF5U3RhdHVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RyYXktc3RhdHVzJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdHJheVRpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0cmF5LXRpcCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHJlZ2lvbkxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVnaW9uLWxpc3QnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBpbnB1dFRvdGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2lucHV0LXRvdGFsJykgYXMgSFRNTElucHV0RWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Ub3RhbERlYyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdG90YWwtZGVjJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuVG90YWxJbmMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXRvdGFsLWluYycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blN1bVNlY3Rpb25zID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdW0tc2VjdGlvbnMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5JbnNwZWN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1pbnNwZWN0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBpbnNwZWN0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcGVjdC1tb2RhbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGluc3BlY3RUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwZWN0LXRpdGxlJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaW5zcGVjdFN0YW1wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3Qtc3RhbXAnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBpbnNwZWN0U3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdpbnNwZWN0LXN1bW1hcnknKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBpbnNwZWN0UmV3YXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2luc3BlY3QtcmV3YXJkJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaW5zcGVjdEFjdGlvbnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaW5zcGVjdC1hY3Rpb25zJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzaG9wTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hvcC1tb2RhbCcpIGFzIEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGJ0blNob3BDbG9zZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2hvcC1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHNob3BUaWxlc0dyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hvcC10aWxlcy1ncmlkJykgYXMgSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgc2hvcFRyaW1zR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdzaG9wLXRyaW1zLWdyaWQnKSBhcyBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIHJvb21zTW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncm9vbXMtbW9kYWwnKSBhcyBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Sb29tc0Nsb3NlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yb29tcy1jbG9zZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHJvb21zR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyb29tcy1ncmlkJykgYXMgSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBzZWN0aW9uVmFsdWVzID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcbiAgcHJpdmF0ZSBsYXN0UmVnaW9uc0tleSA9ICcnO1xuICBwcml2YXRlIGN1cnJlbnRSZWdpb25zOiBSZWN0UmVnaW9uW10gPSBbXTtcbiAgcHJpdmF0ZSBjYW5JbnNwZWN0ID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoYWN0aW9uczogVUlBY3Rpb25zKSB7XG4gICAgdGhpcy5hY3Rpb25zID0gYWN0aW9ucztcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uU3RhcnQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVW5kby5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vblVuZG8oKSk7XG4gICAgdGhpcy5idG5DbGVhci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vbkNsZWFyKCkpO1xuICAgIHRoaXMuYnRuSGludC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vblRvZ2dsZUhpbnQoKSk7XG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uVG9nZ2xlTXV0ZSgpKTtcblxuICAgIHRoaXMuYnRuU2hvcC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuc2hvcE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuU2hvcENsb3NlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5zaG9wTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJvb21zLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uVWlDbGljaygpO1xuICAgICAgdGhpcy5yb29tc01vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuICAgIHRoaXMuYnRuUm9vbXNDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMucm9vbXNNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuVG90YWxEZWMuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmFjdGlvbnMub25VaUNsaWNrKCk7XG4gICAgICB0aGlzLnNldFRvdGFsVmFsdWUoTWF0aC5tYXgoMCwgdGhpcy5nZXRUb3RhbFZhbHVlKCkgLSAxKSk7XG4gICAgfSk7XG4gICAgdGhpcy5idG5Ub3RhbEluYy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vblVpQ2xpY2soKTtcbiAgICAgIHRoaXMuc2V0VG90YWxWYWx1ZShNYXRoLm1pbigyMDAsIHRoaXMuZ2V0VG90YWxWYWx1ZSgpICsgMSkpO1xuICAgIH0pO1xuICAgIHRoaXMuaW5wdXRUb3RhbC5hZGRFdmVudExpc3RlbmVyKCdpbnB1dCcsICgpID0+IHtcbiAgICAgIHRoaXMudXBkYXRlSW5zcGVjdEJ1dHRvblN0YXRlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blN1bVNlY3Rpb25zLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uVWlDbGljaygpO1xuICAgICAgbGV0IHN1bSA9IDA7XG4gICAgICBmb3IgKGNvbnN0IHJlZyBvZiB0aGlzLmN1cnJlbnRSZWdpb25zKSB7XG4gICAgICAgIHN1bSArPSB0aGlzLnNlY3Rpb25WYWx1ZXMuZ2V0KHJlZy5pZCkgPz8gMDtcbiAgICAgIH1cbiAgICAgIHRoaXMuc2V0VG90YWxWYWx1ZShzdW0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5JbnNwZWN0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgdG90YWwgPSB0aGlzLmdldFRvdGFsVmFsdWUoKTtcbiAgICAgIGlmICh0b3RhbCA+IDAgJiYgdGhpcy5jYW5JbnNwZWN0KSB7XG4gICAgICAgIHRoaXMuYWN0aW9ucy5vbkluc3BlY3QodG90YWwpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNob3dUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLnRvcEJhci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnBsYXlBcmVhLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuaW5zcGVjdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2hvcE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMucm9vbXNNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93R2FtZXBsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy50b3BCYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5wbGF5QXJlYS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBoaWRlSW5zcGVjdGlvbk1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuaW5zcGVjdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIGdldFRvdGFsVmFsdWUoKTogbnVtYmVyIHtcbiAgICBjb25zdCB2YWwgPSBwYXJzZUludCh0aGlzLmlucHV0VG90YWwudmFsdWUsIDEwKTtcbiAgICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHZhbCkgJiYgdmFsID49IDAgPyB2YWwgOiAwO1xuICB9XG5cbiAgcHVibGljIHNldFRvdGFsVmFsdWUodmFsOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMjAwLCBNYXRoLmZsb29yKHZhbCkpKTtcbiAgICB0aGlzLmlucHV0VG90YWwudmFsdWUgPSBTdHJpbmcoY2xhbXBlZCk7XG4gICAgdGhpcy51cGRhdGVJbnNwZWN0QnV0dG9uU3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldE9yZGVySW5wdXRzKCk6IHZvaWQge1xuICAgIHRoaXMuc2VjdGlvblZhbHVlcy5jbGVhcigpO1xuICAgIHRoaXMubGFzdFJlZ2lvbnNLZXkgPSAnJztcbiAgICB0aGlzLnNldFRvdGFsVmFsdWUoMCk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlU2F2ZUh1ZChzYXZlOiBTYXZlRGF0YSwgY3VycmVudExldmVsSW5kZXg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuaHVkQ29pbnMudGV4dENvbnRlbnQgPSBTdHJpbmcoc2F2ZS5jb2lucyk7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gc2F2ZS5tdXRlZCA/ICdTb3VuZDogT2ZmJyA6ICdTb3VuZDogT24nO1xuICAgIHRoaXMucmVuZGVyU2hvcChzYXZlKTtcbiAgICB0aGlzLnJlbmRlclJvb21TZWxlY3Qoc2F2ZSwgY3VycmVudExldmVsSW5kZXgpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZVN0dWRpb1N0YXRlKHN0YXRlOiBTdHVkaW9TY2VuZVN0YXRlRXZlbnQpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFJvb21OdW0udGV4dENvbnRlbnQgPSBgUm9vbSAke3N0YXRlLmxldmVsLmluZGV4ICsgMX0vJHtST09NX0xFVkVMUy5sZW5ndGh9YDtcbiAgICB0aGlzLmh1ZFJvb21OYW1lLnRleHRDb250ZW50ID0gc3RhdGUubGV2ZWwubmFtZTtcblxuICAgIHRoaXMuYnRuVW5kby5kaXNhYmxlZCA9IHN0YXRlLmN1dENvdW50ID09PSAwIHx8IHN0YXRlLnBoYXNlID09PSAnbGF5aW5nJztcbiAgICB0aGlzLmJ0bkNsZWFyLmRpc2FibGVkID0gc3RhdGUuY3V0Q291bnQgPT09IDAgfHwgc3RhdGUucGhhc2UgPT09ICdsYXlpbmcnO1xuICAgIHRoaXMuYnRuSGludC5jbGFzc0xpc3QudG9nZ2xlKCdidG4tYWN0aXZlJywgc3RhdGUuaGludFZpc2libGUpO1xuICAgIHRoaXMuYnRuSGludC50ZXh0Q29udGVudCA9IHN0YXRlLmhpbnRWaXNpYmxlID8gJ0hpZGUgSGludCcgOiAnQmx1ZXByaW50IEhpbnQnO1xuXG4gICAgdGhpcy5jdXJyZW50UmVnaW9ucyA9IHN0YXRlLnJlZ2lvbnM7XG4gICAgdGhpcy5jYW5JbnNwZWN0ID0gc3RhdGUuYWxsVmFsaWRSZWN0YW5nbGVzICYmIHN0YXRlLnBoYXNlID09PSAnY2FsY3VsYXRpbmcnO1xuXG4gICAgaWYgKHN0YXRlLnBoYXNlID09PSAnbGF5aW5nJykge1xuICAgICAgdGhpcy5zdGVwQmFubmVyLmlubmVySFRNTCA9ICc8c3Ryb25nPkxheWluZyBUaWxlcy4uLjwvc3Ryb25nPiBDb3VudGluZyBldmVyeSBtb3NhaWMgc3F1YXJlISc7XG4gICAgICB0aGlzLnRyYXlTdGF0dXMudGV4dENvbnRlbnQgPSAnTGF5aW5nIG1vc2FpYyB0aWxlcy4uLic7XG4gICAgICB0aGlzLmJ0bkluc3BlY3QuZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICghc3RhdGUuYWxsVmFsaWRSZWN0YW5nbGVzKSB7XG4gICAgICB0aGlzLnN0ZXBCYW5uZXIuaW5uZXJIVE1MID1cbiAgICAgICAgJzxzdHJvbmc+U3RlcCAxOjwvc3Ryb25nPiBUYXAgb3IgZHJhZyBhbG9uZyBhIGdyaWRsaW5lIHRvIHNsaWNlIHRoZSBmbG9vciBpbnRvIHJlY3RhbmdsZXMuJztcbiAgICAgIHRoaXMudHJheVN0YXR1cy50ZXh0Q29udGVudCA9IHN0YXRlLmxldmVsLnNoYXBlTGFiZWw7XG4gICAgICB0aGlzLnRyYXlUaXAuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLnRyYXlUaXAuaW5uZXJIVE1MID0gYDxzdHJvbmc+VGlwOjwvc3Ryb25nPiAke3N0YXRlLmxldmVsLmNsaWVudFF1b3RlfWA7XG4gICAgICB0aGlzLnJlZ2lvbkxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgICB0aGlzLmJ0blN1bVNlY3Rpb25zLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5sYXN0UmVnaW9uc0tleSA9ICcnO1xuICAgICAgdGhpcy51cGRhdGVJbnNwZWN0QnV0dG9uU3RhdGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBWYWxpZCByZWN0YW5nbGVzISBTdGVwIDI6IENhbGN1bGF0ZSBBcmVhXG4gICAgdGhpcy5zdGVwQmFubmVyLmlubmVySFRNTCA9XG4gICAgICAnPHN0cm9uZz5TdGVwIDI6PC9zdHJvbmc+IE11bHRpcGx5IExlbmd0aCBcdTAwRDcgV2lkdGggZm9yIGVhY2ggcmVjdGFuZ2xlLCBzdW0gdGhlbSwgYW5kIG9yZGVyIHRpbGVzISc7XG4gICAgdGhpcy50cmF5U3RhdHVzLnRleHRDb250ZW50ID0gYCR7c3RhdGUucmVnaW9ucy5sZW5ndGh9IHJlY3RhbmdsZXMgcmVhZHkhYDtcbiAgICB0aGlzLnRyYXlUaXAuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5idG5TdW1TZWN0aW9ucy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIGNvbnN0IHJlZ2lvbnNLZXkgPSBzdGF0ZS5yZWdpb25zLm1hcCgocikgPT4gYCR7ci5pZH06JHtyLnd9eCR7ci5ofWApLmpvaW4oJ3wnKTtcbiAgICBpZiAocmVnaW9uc0tleSAhPT0gdGhpcy5sYXN0UmVnaW9uc0tleSkge1xuICAgICAgdGhpcy5sYXN0UmVnaW9uc0tleSA9IHJlZ2lvbnNLZXk7XG4gICAgICB0aGlzLnJlbmRlclJlZ2lvbkNhcmRzKHN0YXRlLnJlZ2lvbnMpO1xuICAgIH1cbiAgICB0aGlzLnVwZGF0ZUluc3BlY3RCdXR0b25TdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJSZWdpb25DYXJkcyhyZWdpb25zOiBSZWN0UmVnaW9uW10pOiB2b2lkIHtcbiAgICB0aGlzLnJlZ2lvbkxpc3QuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCByZWcgb2YgcmVnaW9ucykge1xuICAgICAgY29uc3QgZXhpc3RpbmdWYWwgPSB0aGlzLnNlY3Rpb25WYWx1ZXMuZ2V0KHJlZy5pZCkgPz8gMDtcblxuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgY2FyZC5jbGFzc05hbWUgPSAncmVnaW9uLWNhcmQnO1xuXG4gICAgICBjb25zdCBsYWJlbFdyYXAgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGxhYmVsV3JhcC5jbGFzc05hbWUgPSAncmVnaW9uLWxhYmVsJztcblxuICAgICAgY29uc3Qgc3dhdGNoID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnc3BhbicpO1xuICAgICAgc3dhdGNoLmNsYXNzTmFtZSA9ICdyZWdpb24tc3dhdGNoJztcbiAgICAgIHN3YXRjaC5zdHlsZS5iYWNrZ3JvdW5kID0gcmVnLmNzc0NvbG9yO1xuICAgICAgc3dhdGNoLnRleHRDb250ZW50ID0gcmVnLmxhYmVsO1xuXG4gICAgICBjb25zdCBkaW0gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdzcGFuJyk7XG4gICAgICBkaW0uY2xhc3NOYW1lID0gJ3JlZ2lvbi1kaW0nO1xuICAgICAgZGltLnRleHRDb250ZW50ID0gYCR7cmVnLnd9IFx1MDBENyAke3JlZy5ofSA9YDtcblxuICAgICAgbGFiZWxXcmFwLmFwcGVuZChzd2F0Y2gsIGRpbSk7XG5cbiAgICAgIGNvbnN0IHN0ZXBwZXIgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHN0ZXBwZXIuY2xhc3NOYW1lID0gJ3N0ZXBwZXInO1xuXG4gICAgICBjb25zdCBkZWNCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGRlY0J0bi5jbGFzc05hbWUgPSAnc3RlcC1idG4nO1xuICAgICAgZGVjQnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGRlY0J0bi50ZXh0Q29udGVudCA9ICdcdTIyMTInO1xuXG4gICAgICBjb25zdCBpbnB1dCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2lucHV0Jyk7XG4gICAgICBpbnB1dC5jbGFzc05hbWUgPSAnbnVtLWlucHV0JztcbiAgICAgIGlucHV0LnR5cGUgPSAnbnVtYmVyJztcbiAgICAgIGlucHV0Lm1pbiA9ICcwJztcbiAgICAgIGlucHV0Lm1heCA9ICcxMDAnO1xuICAgICAgaW5wdXQuaW5wdXRNb2RlID0gJ251bWVyaWMnO1xuICAgICAgaW5wdXQudmFsdWUgPSBleGlzdGluZ1ZhbCA+IDAgPyBTdHJpbmcoZXhpc3RpbmdWYWwpIDogJyc7XG4gICAgICBpbnB1dC5wbGFjZWhvbGRlciA9ICc/JztcblxuICAgICAgY29uc3QgaW5jQnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBpbmNCdG4uY2xhc3NOYW1lID0gJ3N0ZXAtYnRuJztcbiAgICAgIGluY0J0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBpbmNCdG4udGV4dENvbnRlbnQgPSAnKyc7XG5cbiAgICAgIGNvbnN0IHN5bmNWYWwgPSAobmV4dDogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxMDAsIE1hdGguZmxvb3IobmV4dCkpKTtcbiAgICAgICAgdGhpcy5zZWN0aW9uVmFsdWVzLnNldChyZWcuaWQsIGNsYW1wZWQpO1xuICAgICAgICBpbnB1dC52YWx1ZSA9IGNsYW1wZWQgPiAwID8gU3RyaW5nKGNsYW1wZWQpIDogJyc7XG4gICAgICB9O1xuXG4gICAgICBkZWNCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYWN0aW9ucy5vblVpQ2xpY2soKTtcbiAgICAgICAgc3luY1ZhbCgodGhpcy5zZWN0aW9uVmFsdWVzLmdldChyZWcuaWQpID8/IDApIC0gMSk7XG4gICAgICB9KTtcbiAgICAgIGluY0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5hY3Rpb25zLm9uVWlDbGljaygpO1xuICAgICAgICBzeW5jVmFsKCh0aGlzLnNlY3Rpb25WYWx1ZXMuZ2V0KHJlZy5pZCkgPz8gMCkgKyAxKTtcbiAgICAgIH0pO1xuICAgICAgaW5wdXQuYWRkRXZlbnRMaXN0ZW5lcignaW5wdXQnLCAoKSA9PiB7XG4gICAgICAgIGNvbnN0IHBhcnNlZCA9IHBhcnNlSW50KGlucHV0LnZhbHVlLCAxMCk7XG4gICAgICAgIHRoaXMuc2VjdGlvblZhbHVlcy5zZXQocmVnLmlkLCBOdW1iZXIuaXNGaW5pdGUocGFyc2VkKSAmJiBwYXJzZWQgPj0gMCA/IHBhcnNlZCA6IDApO1xuICAgICAgfSk7XG5cbiAgICAgIHN0ZXBwZXIuYXBwZW5kKGRlY0J0biwgaW5wdXQsIGluY0J0bik7XG4gICAgICBjYXJkLmFwcGVuZChsYWJlbFdyYXAsIHN0ZXBwZXIpO1xuICAgICAgdGhpcy5yZWdpb25MaXN0LmFwcGVuZChjYXJkKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUluc3BlY3RCdXR0b25TdGF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB0b3RhbCA9IHRoaXMuZ2V0VG90YWxWYWx1ZSgpO1xuICAgIHRoaXMuYnRuSW5zcGVjdC5kaXNhYmxlZCA9ICEodGhpcy5jYW5JbnNwZWN0ICYmIHRvdGFsID4gMCk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0luc3BlY3Rpb25SZXN1bHQoXG4gICAgcmVzdWx0OiBJbnNwZWN0aW9uUmVzdWx0LFxuICAgIGxldmVsSW5kZXg6IG51bWJlcixcbiAgICByZWdpb25zOiBSZWN0UmVnaW9uW11cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgYnJlYWtkb3duID0gcmVnaW9ucy5tYXAoKHIpID0+IGAke3IubGFiZWx9ICgke3Iud31cdTAwRDcke3IuaH09JHtyLmFyZWF9KWApLmpvaW4oJyArICcpO1xuXG4gICAgaWYgKHJlc3VsdC5wYXNzZWQpIHtcbiAgICAgIHRoaXMuaW5zcGVjdFRpdGxlLnRleHRDb250ZW50ID0gJ1BhbGFjZSBJbnNwZWN0aW9uIENvbXBsZXRlISc7XG4gICAgICB0aGlzLmluc3BlY3RTdGFtcC50ZXh0Q29udGVudCA9ICdBUFBST1ZFRCEnO1xuICAgICAgdGhpcy5pbnNwZWN0U3RhbXAuY2xhc3NOYW1lID0gJ3N0YW1wIHN0YW1wLXBhc3MnO1xuICAgICAgdGhpcy5pbnNwZWN0U3VtbWFyeS5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxzdHJvbmc+RXhhY3QgbWF0Y2g6ICR7cmVzdWx0LmFjdHVhbH0gc3F1YXJlIHVuaXRzITwvc3Ryb25nPjxici8+XG4gICAgICAgIFplcm8gYmFyZSBjb25jcmV0ZSBhbmQgemVybyB3YXN0ZWQgdGlsZXMuPGJyLz5cbiAgICAgICAgPHNwYW4gc3R5bGU9XCJmb250LXNpemU6MTNweDtjb2xvcjp2YXIoLS1pbmstc29mdCk7XCI+JHticmVha2Rvd259ID0gJHtyZXN1bHQuYWN0dWFsfTwvc3Bhbj5cbiAgICAgIGA7XG4gICAgICB0aGlzLmluc3BlY3RSZXdhcmQuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICBjb25zdCBib251c05vdGUgPSByZXN1bHQuZmlyc3RDbGVhciAmJiAhcmVzdWx0LnVzZWRIaW50ID8gJyAoaW5jbHVkZXMgKzEwIE5vLUhpbnQgQm9udXMhKScgOiAnJztcbiAgICAgIHRoaXMuaW5zcGVjdFJld2FyZC5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJjb2luLWRvdFwiPkc8L3NwYW4+ICske3Jlc3VsdC5jb2luc0Vhcm5lZH0gR29sZCBDb2luIFRpcHMke2JvbnVzTm90ZX1gO1xuXG4gICAgICB0aGlzLmluc3BlY3RBY3Rpb25zLmlubmVySFRNTCA9ICcnO1xuICAgICAgY29uc3Qgc2hvcEJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgc2hvcEJ0bi5jbGFzc05hbWUgPSAnYnRuIGJ0bi1nb2xkJztcbiAgICAgIHNob3BCdG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgc2hvcEJ0bi50ZXh0Q29udGVudCA9ICdWaXNpdCBTaG9wJztcbiAgICAgIHNob3BCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuYWN0aW9ucy5vblVpQ2xpY2soKTtcbiAgICAgICAgdGhpcy5pbnNwZWN0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICAgIHRoaXMuc2hvcE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgICAgfSk7XG5cbiAgICAgIGNvbnN0IG5leHRCdG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIG5leHRCdG4uY2xhc3NOYW1lID0gJ2J0biBidG4tcHJpbWFyeSc7XG4gICAgICBuZXh0QnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIG5leHRCdG4udGV4dENvbnRlbnQgPVxuICAgICAgICBsZXZlbEluZGV4ICsgMSA8IFJPT01fTEVWRUxTLmxlbmd0aCA/ICdOZXh0IFBhbGFjZSBSb29tJyA6ICdSZXBsYXkgUm9vbSAxJztcbiAgICAgIG5leHRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuaW5zcGVjdE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLmFjdGlvbnMub25OZXh0TGV2ZWwoKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmluc3BlY3RBY3Rpb25zLmFwcGVuZChzaG9wQnRuLCBuZXh0QnRuKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5pbnNwZWN0VGl0bGUudGV4dENvbnRlbnQgPSAnSW5zcGVjdGlvbiBGYWlsZWQnO1xuICAgICAgdGhpcy5pbnNwZWN0U3RhbXAudGV4dENvbnRlbnQgPSByZXN1bHQuZGlmZiA8IDAgPyAnVE9PIEZFVyBUSUxFUycgOiAnVE9PIE1BTlkgVElMRVMnO1xuICAgICAgdGhpcy5pbnNwZWN0U3RhbXAuY2xhc3NOYW1lID0gJ3N0YW1wIHN0YW1wLWZhaWwnO1xuXG4gICAgICBpZiAocmVzdWx0LmRpZmYgPCAwKSB7XG4gICAgICAgIGNvbnN0IG1pc3NpbmcgPSBNYXRoLmFicyhyZXN1bHQuZGlmZik7XG4gICAgICAgIHRoaXMuaW5zcGVjdFN1bW1hcnkuaW5uZXJIVE1MID0gYFxuICAgICAgICAgIFlvdSBvcmRlcmVkIDxzdHJvbmc+JHtyZXN1bHQub3JkZXJlZH08L3N0cm9uZz4gdGlsZXMsIGxlYXZpbmcgPHN0cm9uZz4ke21pc3Npbmd9PC9zdHJvbmc+IGJhcmUgY29uY3JldGUgc3F1YXJlJHttaXNzaW5nID09PSAxID8gJycgOiAncyd9ITxici8+XG4gICAgICAgICAgRG91YmxlLWNoZWNrIGVhY2ggcmVjdGFuZ2xlJ3MgTGVuZ3RoIFx1MDBENyBXaWR0aCBhbmQgYWRkIHRoZW0gYWdhaW4uXG4gICAgICAgIGA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmluc3BlY3RTdW1tYXJ5LmlubmVySFRNTCA9IGBcbiAgICAgICAgICBZb3Ugb3JkZXJlZCA8c3Ryb25nPiR7cmVzdWx0Lm9yZGVyZWR9PC9zdHJvbmc+IHRpbGVzLCBsZWF2aW5nIDxzdHJvbmc+JHtyZXN1bHQuZGlmZn08L3N0cm9uZz4gd2FzdGVkIHN1cnBsdXMgdGlsZSR7cmVzdWx0LmRpZmYgPT09IDEgPyAnJyA6ICdzJ30gb3ZlciBidWRnZXQhPGJyLz5cbiAgICAgICAgICBEb3VibGUtY2hlY2sgeW91ciBtdWx0aXBsaWNhdGlvbiBhbmQgc3VtLCB0aGVuIHRyeSBhZ2Fpbi5cbiAgICAgICAgYDtcbiAgICAgIH1cbiAgICAgIHRoaXMuaW5zcGVjdFJld2FyZC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcblxuICAgICAgdGhpcy5pbnNwZWN0QWN0aW9ucy5pbm5lckhUTUwgPSAnJztcbiAgICAgIGNvbnN0IHJldHJ5QnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICByZXRyeUJ0bi5jbGFzc05hbWUgPSAnYnRuIGJ0bi1wcmltYXJ5JztcbiAgICAgIHJldHJ5QnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIHJldHJ5QnRuLnRleHRDb250ZW50ID0gJ0FkanVzdCBUaWxlIE9yZGVyJztcbiAgICAgIHJldHJ5QnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmluc3BlY3RNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5hY3Rpb25zLm9uQWRqdXN0T3JkZXIoKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5pbnNwZWN0QWN0aW9ucy5hcHBlbmQocmV0cnlCdG4pO1xuICAgIH1cblxuICAgIHRoaXMuaW5zcGVjdE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJTaG9wKHNhdmU6IFNhdmVEYXRhKTogdm9pZCB7XG4gICAgdGhpcy5zaG9wVGlsZXNHcmlkLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgaXRlbSBvZiBUSUxFX1NIT1BfSVRFTVMpIHtcbiAgICAgIGNvbnN0IG93bmVkID0gc2F2ZS51bmxvY2tlZFRpbGVzLmluY2x1ZGVzKGl0ZW0uaWQpO1xuICAgICAgY29uc3QgZXF1aXBwZWQgPSBzYXZlLmVxdWlwcGVkVGlsZSA9PT0gaXRlbS5pZDtcbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gYHNob3AtY2FyZCR7ZXF1aXBwZWQgPyAnIGVxdWlwcGVkJyA6ICcnfWA7XG5cbiAgICAgIGNvbnN0IGltZyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2ltZycpO1xuICAgICAgaW1nLmNsYXNzTmFtZSA9ICdzaG9wLXByZXZpZXctaW1nJztcbiAgICAgIGltZy5zcmMgPSBpdGVtLmltYWdlUGF0aDtcbiAgICAgIGltZy5hbHQgPSBpdGVtLm5hbWU7XG5cbiAgICAgIGNvbnN0IG5hbWUgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIG5hbWUuY2xhc3NOYW1lID0gJ3Nob3AtbmFtZSc7XG4gICAgICBuYW1lLnRleHRDb250ZW50ID0gaXRlbS5uYW1lO1xuXG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi50eXBlID0gJ2J1dHRvbic7XG4gICAgICBpZiAoZXF1aXBwZWQpIHtcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9ICdidG4gYnRuLWNvYmFsdCc7XG4gICAgICAgIGJ0bi50ZXh0Q29udGVudCA9ICdFcXVpcHBlZCc7XG4gICAgICAgIGJ0bi5kaXNhYmxlZCA9IHRydWU7XG4gICAgICB9IGVsc2UgaWYgKG93bmVkKSB7XG4gICAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYnRuJztcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gJ0VxdWlwJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGJ0bi5jbGFzc05hbWUgPSAnYnRuIGJ0bi1nb2xkJztcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gYEJ1eSAoJHtpdGVtLnByaWNlfSBHKWA7XG4gICAgICAgIGJ0bi5kaXNhYmxlZCA9IHNhdmUuY29pbnMgPCBpdGVtLnByaWNlO1xuICAgICAgfVxuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uQnV5T3JFcXVpcFRpbGUoaXRlbS5pZCkpO1xuXG4gICAgICBjYXJkLmFwcGVuZChpbWcsIG5hbWUsIGJ0bik7XG4gICAgICB0aGlzLnNob3BUaWxlc0dyaWQuYXBwZW5kKGNhcmQpO1xuICAgIH1cblxuICAgIHRoaXMuc2hvcFRyaW1zR3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IGl0ZW0gb2YgVFJJTV9TSE9QX0lURU1TKSB7XG4gICAgICBjb25zdCBvd25lZCA9IHNhdmUudW5sb2NrZWRUcmltcy5pbmNsdWRlcyhpdGVtLmlkKTtcbiAgICAgIGNvbnN0IGVxdWlwcGVkID0gc2F2ZS5lcXVpcHBlZFRyaW0gPT09IGl0ZW0uaWQ7XG4gICAgICBjb25zdCBjYXJkID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9IGBzaG9wLWNhcmQke2VxdWlwcGVkID8gJyBlcXVpcHBlZCcgOiAnJ31gO1xuXG4gICAgICBjb25zdCBzd2F0Y2ggPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIHN3YXRjaC5jbGFzc05hbWUgPSAndHJpbS1zd2F0Y2gnO1xuICAgICAgc3dhdGNoLnN0eWxlLmJhY2tncm91bmQgPSBpdGVtLmNzc0lubmVyO1xuICAgICAgc3dhdGNoLnN0eWxlLmJvcmRlckNvbG9yID0gaXRlbS5jc3NPdXRlcjtcbiAgICAgIHN3YXRjaC5zdHlsZS5ib3hTaGFkb3cgPSBgaW5zZXQgMCAwIDAgM3B4ICR7aXRlbS5jc3NBY2NlbnR9YDtcblxuICAgICAgY29uc3QgbmFtZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgbmFtZS5jbGFzc05hbWUgPSAnc2hvcC1uYW1lJztcbiAgICAgIG5hbWUudGV4dENvbnRlbnQgPSBpdGVtLm5hbWU7XG5cbiAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgYnRuLnR5cGUgPSAnYnV0dG9uJztcbiAgICAgIGlmIChlcXVpcHBlZCkge1xuICAgICAgICBidG4uY2xhc3NOYW1lID0gJ2J0biBidG4tY29iYWx0JztcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gJ0VxdWlwcGVkJztcbiAgICAgICAgYnRuLmRpc2FibGVkID0gdHJ1ZTtcbiAgICAgIH0gZWxzZSBpZiAob3duZWQpIHtcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9ICdidG4nO1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSAnRXF1aXAnO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYnRuLmNsYXNzTmFtZSA9ICdidG4gYnRuLWdvbGQnO1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSBgQnV5ICgke2l0ZW0ucHJpY2V9IEcpYDtcbiAgICAgICAgYnRuLmRpc2FibGVkID0gc2F2ZS5jb2lucyA8IGl0ZW0ucHJpY2U7XG4gICAgICB9XG4gICAgICBidG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmFjdGlvbnMub25CdXlPckVxdWlwVHJpbShpdGVtLmlkKSk7XG5cbiAgICAgIGNhcmQuYXBwZW5kKHN3YXRjaCwgbmFtZSwgYnRuKTtcbiAgICAgIHRoaXMuc2hvcFRyaW1zR3JpZC5hcHBlbmQoY2FyZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJSb29tU2VsZWN0KHNhdmU6IFNhdmVEYXRhLCBjdXJyZW50TGV2ZWxJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5yb29tc0dyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBsdmwgb2YgUk9PTV9MRVZFTFMpIHtcbiAgICAgIGNvbnN0IGNvbXBsZXRlZCA9IHNhdmUuY29tcGxldGVkTGV2ZWxzLmluY2x1ZGVzKGx2bC5pZCk7XG4gICAgICBjb25zdCBpc0N1cnJlbnQgPSBsdmwuaW5kZXggPT09IGN1cnJlbnRMZXZlbEluZGV4O1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgY2FyZC50eXBlID0gJ2J1dHRvbic7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9IGBsZXZlbC1jYXJkJHtpc0N1cnJlbnQgPyAnIGN1cnJlbnQnIDogJyd9JHtjb21wbGV0ZWQgPyAnIGNvbXBsZXRlZCcgOiAnJ31gO1xuXG4gICAgICBjb25zdCB0aXRsZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgdGl0bGUuY2xhc3NOYW1lID0gJ2xldmVsLWNhcmQtdGl0bGUnO1xuICAgICAgdGl0bGUudGV4dENvbnRlbnQgPSBgJHtsdmwuaW5kZXggKyAxfS4gJHtsdmwubmFtZX1gO1xuXG4gICAgICBjb25zdCBtZXRhID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBtZXRhLmNsYXNzTmFtZSA9ICdsZXZlbC1jYXJkLW1ldGEnO1xuICAgICAgbWV0YS50ZXh0Q29udGVudCA9IGAke2x2bC5zaGFwZUxhYmVsfSBcdTIwMjIgJHtjb21wbGV0ZWQgPyAnXHUyNzEzIFRpbGVkJyA6IGArJHtsdmwucmV3YXJkQ29pbnN9IEdgfWA7XG5cbiAgICAgIGNhcmQuYXBwZW5kKHRpdGxlLCBtZXRhKTtcbiAgICAgIGNhcmQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIHRoaXMucm9vbXNNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgICAgdGhpcy5hY3Rpb25zLm9uU2VsZWN0TGV2ZWwobHZsLmluZGV4KTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5yb29tc0dyaWQuYXBwZW5kKGNhcmQpO1xuICAgIH1cbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUI7QUFBQTtBQUFBO0FBRUEsVUFBSSxNQUFNLE9BQU8sVUFBVTtBQUEzQixVQUNJLFNBQVM7QUFTYixlQUFTLFNBQVM7QUFBQSxNQUFDO0FBU25CLFVBQUksT0FBTyxRQUFRO0FBQ2pCLGVBQU8sWUFBWSx1QkFBTyxPQUFPLElBQUk7QUFNckMsWUFBSSxDQUFDLElBQUksT0FBTyxFQUFFLFVBQVcsVUFBUztBQUFBLE1BQ3hDO0FBV0EsZUFBUyxHQUFHLElBQUksU0FBUyxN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QU07QUFDbEIsZUFBSyxNQUFNLGNBQWM7QUFBQSxRQUMzQjtBQUFBLFFBQ0EsYUFBYSxDQUFDLFVBQWtCO0FBQzlCLGVBQUssR0FBRyxjQUFjLEtBQUs7QUFDM0IsZUFBSyxjQUFjLEtBQUs7QUFBQSxRQUMxQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxrQkFBd0I7QUFDOUIsVUFBSSxDQUFDLE9BQU8sS0FBTTtBQUNsQixhQUFPLEtBQUssTUFBTSxTQUFTLEtBQUs7QUFDaEMsYUFBTyxLQUFLLE1BQU0sUUFBUSxLQUFLO0FBQy9CLGFBQU8sS0FBSyxNQUFNLFFBQVEsS0FBSyxLQUFLO0FBQ3BDLGFBQU8sS0FBSyxNQUFNLFFBQVEsS0FBSyxLQUFLO0FBQ3BDLGFBQU8sS0FBSyxNQUFNLGFBQWEsS0FBSztBQUNwQyxhQUFPLEtBQUssTUFBTSxZQUFZLFlBQVksS0FBSyxpQkFBaUIsRUFBRTtBQUNsRSxhQUFPLEtBQUssTUFBTSxhQUFhLEtBQUs7QUFDcEMsYUFBTyxLQUFLLE1BQU0scUJBQXFCLEtBQUs7QUFDNUMsYUFBTyxLQUFLLE1BQU0sY0FBYyxLQUFLO0FBQ3JDLGFBQU8sS0FBSyxNQUFNLGVBQWUsS0FBSztBQUFBLElBQ3hDO0FBQUEsRUFDRjtBQUVBLGlCQUFlLE9BQXNCO0FBQ25DLFFBQUksU0FBUyxPQUFPLE9BQU87QUFDekIsWUFBTSxRQUFRLEtBQUs7QUFBQSxRQUNqQixTQUFTLE1BQU07QUFBQSxRQUNmLElBQUksUUFBUSxDQUFDLFlBQVksV0FBVyxTQUFTLEdBQUcsQ0FBQztBQUFBLE1BQ25ELENBQUM7QUFBQSxJQUNIO0FBQ0EsUUFBSSxvQkFBb0I7QUFBQSxFQUMxQjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiRXZlbnRFbWl0dGVyIiwgIkhvd2xlckdsb2JhbCIsICJIb3dsZXIiLCAiZSIsICJpIiwgIkhvd2wiLCAiU291bmQiLCAiaW1wb3J0X3BoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
