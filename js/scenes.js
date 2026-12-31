/* ============================================================
   8-Scene Animated Story Controller
   Matches all 36 screenshots beat-for-beat with smooth play/pause,
   story progress segments, interactive promise cards, polaroid zoom,
   and tap-anywhere fireworks!
   ============================================================ */

import {
  heroLanternSVG,
  miniLanternSVG,
  rocketSVG,
  bowSVG,
  confettiPopperSVG,
  champagneFluteSVG,
  manifestLanternSVG,
  charmHeartSVG,
} from './assets.js';
import { VIBE_PRESETS, PHOTO_CAPTIONS } from './data.js';

const TOTAL_SCENES = 8;

export class StoryPlayer {
  constructor({ stage, fx, audio, onReplay, onShare, onSaveCard, onMakeOwn }) {
    this.stage = stage;
    this.fx = fx;
    this.audio = audio;
    this.onReplay = onReplay;
    this.onShare = onShare;
    this.onSaveCard = onSaveCard;
    this.onMakeOwn = onMakeOwn;

    this.sceneIndex = 0;
    this.isPlaying = false;
    this.timers = [];
    this.data = null;
    this.promiseIndex = 0;

    this.scenes = Array.from(stage.querySelectorAll('.scene'));
    this.playBtn = document.getElementById('btn-play-pause');
    this.bgLanternsEl = document.getElementById('bg-lanterns');
    this.progressEl = document.getElementById('story-progress');
    this.fireworkHint = document.getElementById('firework-hint');
    this.lightbox = document.getElementById('polaroid-lightbox');

    this.initStaticArt();
    this.initProgressSegments();
    this.bindControls();
  }

  initStaticArt() {
    document.getElementById('s2-lantern-svg').innerHTML = heroLanternSVG();
    document.getElementById('rocket-0').innerHTML = rocketSVG(0);
    document.getElementById('rocket-1').innerHTML = rocketSVG(1);
    document.getElementById('rocket-2').innerHTML = rocketSVG(2);
    document.getElementById('rockets-bow').innerHTML = bowSVG();
    document.getElementById('s5-popper-wrap').innerHTML = confettiPopperSVG();
    document.getElementById('s6-flute-left').innerHTML = champagneFluteSVG('left');
    document.getElementById('s6-flute-right').innerHTML = champagneFluteSVG('right');
    document.getElementById('s7-lantern-svg').innerHTML = manifestLanternSVG();
    document.getElementById('s7-charm-heart').innerHTML = charmHeartSVG();

    // Seed ambient floating sky lanterns in background
    const lanternCount = 9;
    this.bgLanternsEl.innerHTML = '';
    for (let i = 0; i < lanternCount; i++) {
      const wrap = document.createElement('div');
      wrap.className = 'bg-lantern';
      const size = 18 + (i % 4) * 9;
      wrap.style.width = `${size}px`;
      wrap.style.height = `${Math.round(size * 1.25)}px`;
      wrap.style.left = `${(i * 11 + 4) % 90}%`;
      wrap.style.animationDuration = `${11 + (i % 5) * 3.2}s`;
      wrap.style.animationDelay = `${-i * 1.9}s`;
      wrap.style.setProperty('--drift', `${(i % 2 === 0 ? 1 : -1) * (10 + (i % 3) * 8)}px`);
      wrap.style.setProperty('--tilt', `${(i % 2 === 0 ? -1 : 1) * (3 + (i % 3))}deg`);
      wrap.style.setProperty('--op', `${0.32 + (i % 3) * 0.16}`);
      wrap.innerHTML = miniLanternSVG();
      this.bgLanternsEl.appendChild(wrap);
    }
  }

  initProgressSegments() {
    this.progressEl.innerHTML = '';
    this.segBtns = [];
    for (let i = 0; i < TOTAL_SCENES; i++) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'story-seg';
      btn.setAttribute('aria-label', `Go to scene ${i + 1}`);
      const fill = document.createElement('div');
      fill.className = 'story-seg-fill';
      btn.appendChild(fill);
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.audio.ensureContext();
        this.goTo(i, true);
      });
      this.progressEl.appendChild(btn);
      this.segBtns.push(btn);
    }
  }

  bindControls() {
    this.playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      this.audio.ensureContext();
      if (!this.isPlaying) {
        if (this.sceneIndex === 0 && !document.getElementById('s1-cta-wrap').classList.contains('is-visible')) {
          this.play();
        } else {
          this.play();
        }
      } else {
        this.pause();
      }
    });

    this.stage.querySelectorAll('[data-action="next"]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.audio.ensureContext();
        this.next();
      });
    });

    // Interactive click-anywhere fireworks on the sky stage!
    this.stage.addEventListener('pointerdown', (e) => {
      if (e.target.closest('button, .promise-card, .mini-polaroid, .polaroid-lightbox')) return;
      const rect = this.stage.getBoundingClientRect();
      const nx = (e.clientX - rect.left) / rect.width;
      const ny = (e.clientY - rect.top) / rect.height;
      if (this.sceneIndex >= 1) {
        this.audio.ensureContext();
        this.fx.launchFirework(nx, ny);
        this.audio.playFirework();
      }
    });

    // Promise card click / dot navigation
    document.getElementById('s5-card').addEventListener('click', (e) => {
      e.stopPropagation();
      this.showPromiseCard((this.promiseIndex + 1) % 3, true);
    });

    document.querySelectorAll('#s5-dots .promise-dot').forEach((dot) => {
      dot.addEventListener('click', (e) => {
        e.stopPropagation();
        this.showPromiseCard(Number(dot.dataset.idx), true);
      });
    });

    // Lightbox close
    this.lightbox.addEventListener('click', (e) => {
      e.stopPropagation();
      this.lightbox.hidden = true;
    });

    // Finale action buttons
    document.getElementById('btn-finale-replay').addEventListener('click', (e) => {
      e.stopPropagation();
      this.audio.ensureContext();
      this.replay();
      if (this.onReplay) this.onReplay();
    });
    document.getElementById('btn-finale-share').addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.onShare) this.onShare();
    });
    document.getElementById('btn-finale-card').addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.onSaveCard) this.onSaveCard();
    });
    document.getElementById('btn-finale-create').addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.onMakeOwn) this.onMakeOwn();
    });
  }

  loadData(data, { autoPlay = false } = {}) {
    this.data = data;
    this.clearTimers();
    this.fx.clearDynamic();
    this.lightbox.hidden = true;
    this.preloadPhotos(data.photos || []);
    this.populateCopy();
    this.buildPolaroidDeck();
    this.showSceneImmediate(0);
    if (autoPlay) {
      this.play();
    } else {
      this.isPlaying = false;
      this.playBtn.classList.remove('is-playing');
      this.playBtn.setAttribute('aria-label', 'Play story');
    }
  }

  /** Preload & decode manifestation photos ahead of Scene 7 so Polaroids never flash blank */
  preloadPhotos(photos) {
    this.preloadedPhotos = [];
    (photos || []).slice(0, 3).forEach((src) => {
      if (!src) return;
      const im = new Image();
      im.decoding = 'async';
      im.src = src;
      if (typeof im.decode === 'function') im.decode().catch(() => {});
      this.preloadedPhotos.push(im);
    });
  }

  populateCopy() {
    const d = this.data;
    const preset = VIBE_PRESETS[d.vibe] || VIBE_PRESETS.romantic;
    const to = d.recipient || 'You';
    const from = d.sender || 'Me';

    document.getElementById('s1-from').textContent = `FROM ${from.toUpperCase()}`;
    document.getElementById('s1-name').textContent = to;
    document.getElementById('s1-body').textContent = preset.openingLine;

    document.getElementById('s3-signature').textContent = `— ${from}`;
    document.getElementById('s3-ps').textContent = preset.psLine;

    d.wishes.forEach((w, idx) => {
      document.getElementById(`s4-wish-${idx}`).textContent = w;
    });

    document.getElementById('s6-name').textContent = `is to you, ${to}.`;
    document.getElementById('s6-sub').textContent = '';
    preset.toastSub.split('\n').forEach((line, i, arr) => {
      document.getElementById('s6-sub').appendChild(document.createTextNode(line));
      if (i < arr.length - 1) document.getElementById('s6-sub').appendChild(document.createElement('br'));
    });

    document.getElementById('s8-gold-line').textContent = preset.finaleGold;
    const closing = document.getElementById('s8-closing');
    closing.textContent = '';
    preset.finaleClosing.split('\n').forEach((line, i, arr) => {
      closing.appendChild(document.createTextNode(line));
      if (i < arr.length - 1) closing.appendChild(document.createElement('br'));
    });
    document.getElementById('s8-signature').textContent = `— ${from}`;
  }

  buildPolaroidDeck() {
    const deck = document.getElementById('s7-polaroid-deck');
    deck.innerHTML = '';
    const photos = this.data.photos || [];
    const layouts = {
      1: ['translate(0px, -4px) rotate(-2deg)'],
      2: ['translate(-52px, 8px) rotate(-7deg)', 'translate(52px, 4px) rotate(7deg)'],
      3: ['translate(-72px, 12px) rotate(-9deg)', 'translate(0px, -6px) rotate(3deg)', 'translate(72px, 16px) rotate(9deg)'],
    };
    const transforms = layouts[Math.min(photos.length, 3)] || layouts[3];

    photos.slice(0, 3).forEach((src, i) => {
      const card = document.createElement('div');
      card.className = 'mini-polaroid';
      card.dataset.index = String(i);
      card.dataset.finalTransform = transforms[i] || transforms[0];
      card.style.zIndex = String(10 + i);
      const img = document.createElement('img');
      img.src = src;
      img.alt = PHOTO_CAPTIONS[i] || `Moment ${i + 1}`;
      card.appendChild(img);
      card.addEventListener('click', (e) => {
        e.stopPropagation();
        document.getElementById('lightbox-img').src = src;
        document.getElementById('lightbox-label').textContent = PHOTO_CAPTIONS[i] || `Memory ${i + 1}`;
        this.lightbox.hidden = false;
      });
      deck.appendChild(card);
    });
  }

  clearTimers() {
    for (const id of this.timers) clearTimeout(id);
    this.timers = [];
  }

  after(ms, fn) {
    const id = setTimeout(() => {
      if (this.isPlaying) fn();
    }, ms);
    this.timers.push(id);
    return id;
  }

  updateProgress() {
    this.segBtns.forEach((btn, i) => {
      btn.classList.toggle('is-done', i < this.sceneIndex);
      btn.classList.toggle('is-active', i === this.sceneIndex);
    });
  }

  showSceneImmediate(index) {
    this.sceneIndex = Math.max(0, Math.min(TOTAL_SCENES - 1, index));
    this.scenes.forEach((el, i) => {
      el.classList.toggle('is-active', i === this.sceneIndex);
    });
    this.updateProgress();
    this.bgLanternsEl.style.opacity = this.sceneIndex <= 1 ? '1' : '0.32';
    this.fireworkHint.hidden = this.sceneIndex !== 7;

    // Reset dynamic elements for the target scene
    this.resetSceneState(this.sceneIndex);
  }

  resetSceneState(index) {
    document.querySelectorAll('.scene-cta-wrap').forEach((c) => c.classList.remove('is-visible'));

    if (index === 1) {
      const s2 = document.querySelector('.scene-lantern');
      s2.classList.remove('is-igniting', 'is-launching');
    } else if (index === 2) {
      document.getElementById('s3-typed').textContent = '';
      document.getElementById('s3-signature').classList.remove('is-visible');
      document.getElementById('s3-ps').classList.remove('is-visible');
    } else if (index === 3) {
      for (let i = 0; i < 3; i++) {
        const w = document.getElementById(`s4-wish-${i}`);
        w.classList.remove('is-visible', 'is-fading');
        const r = document.getElementById(`rocket-${i}`);
        r.classList.remove('is-shaking', 'is-launched');
      }
      document.getElementById('rockets-bow').classList.remove('is-hidden');
    } else if (index === 4) {
      const pop = document.getElementById('s5-popper-wrap');
      pop.classList.remove('is-popped', 'is-faded');
      document.getElementById('s5-card-wrap').classList.remove('is-visible');
      this.promiseIndex = 0;
    } else if (index === 5) {
      const g = document.getElementById('s6-glasses');
      g.classList.remove('is-clinking', 'is-settled');
      document.getElementById('s6-flash').classList.remove('is-burst');
      document.getElementById('s6-copy').classList.remove('is-visible');
    } else if (index === 6) {
      document.getElementById('s7-lantern-wrap').classList.remove('is-open');
      document.getElementById('s7-featured').hidden = true;
      document.querySelectorAll('.mini-polaroid').forEach((p) => {
        p.classList.remove('is-settled');
        p.style.transform = 'translateY(-90px) scale(0.35)';
      });
    } else if (index === 7) {
      document.getElementById('s8-prelude').classList.remove('is-gone');
      for (let i = 0; i < 4; i++) {
        document.getElementById(`s8-line-${i}`).classList.remove('is-visible');
      }
      document.getElementById('s8-leadback').classList.remove('is-visible');
      document.getElementById('s8-main').classList.remove('is-visible');
      document.getElementById('s8-gold-line').classList.remove('is-visible');
      document.getElementById('s8-closing').classList.remove('is-visible');
      document.getElementById('s8-signature').classList.remove('is-visible');
      document.getElementById('s8-actions').classList.remove('is-visible');
      const credit = document.getElementById('s8-credit');
      if (credit) credit.classList.remove('is-visible');
      this.fx.setConfettiRain(false);
    }
  }

  play() {
    this.isPlaying = true;
    this.playBtn.classList.add('is-playing');
    this.playBtn.setAttribute('aria-label', 'Pause story');
    this.audio.startMusic();
    this.clearTimers();
    this.runScene(this.sceneIndex);
  }

  pause() {
    this.isPlaying = false;
    this.playBtn.classList.remove('is-playing');
    this.playBtn.setAttribute('aria-label', 'Play story');
    this.clearTimers();
    this.audio.stopMusic();
  }

  goTo(index, forcePlay = this.isPlaying) {
    this.clearTimers();
    this.fx.setConfettiRain(false);
    this.lightbox.hidden = true;
    this.showSceneImmediate(index);
    if (forcePlay) {
      this.isPlaying = true;
      this.playBtn.classList.add('is-playing');
      this.playBtn.setAttribute('aria-label', 'Pause story');
      this.audio.startMusic();
      this.runScene(index);
    }
  }

  next() {
    if (this.sceneIndex < TOTAL_SCENES - 1) {
      this.goTo(this.sceneIndex + 1, true);
    }
  }

  prev() {
    if (this.sceneIndex > 0) {
      this.goTo(this.sceneIndex - 1, true);
    }
  }

  replay() {
    this.fx.clearDynamic();
    this.goTo(0, true);
  }

  runScene(index) {
    if (!this.isPlaying) return;

    switch (index) {
      case 0: this.runOpening(); break;
      case 1: this.runLantern(); break;
      case 2: this.runNote(); break;
      case 3: this.runRockets(); break;
      case 4: this.runPromises(); break;
      case 5: this.runToast(); break;
      case 6: this.runManifestPhotos(); break;
      case 7: this.runFinale(); break;
    }
  }

  /* ---- SCENE 1: Opening Night Sky ---- */
  runOpening() {
    this.after(950, () => {
      document.getElementById('s1-cta-wrap').classList.add('is-visible');
    });
    // Gentle auto-advance after comfortable reading time if user just watches
    this.after(5200, () => this.next());
  }

  /* ---- SCENE 2: Heart Lantern Launch + Heart Firework ---- */
  runLantern() {
    const s2 = document.querySelector('.scene-lantern');
    this.after(1450, () => {
      s2.classList.add('is-igniting');
      this.audio.playWhoosh();
    });
    this.after(2050, () => {
      s2.classList.add('is-launching');
      this.fx.spawnTrail(0.5, 0.56, 0.14, '#ffda88');
    });
    this.after(3050, () => {
      this.fx.launchHeartFirework(0.5, 0.34);
      this.audio.playFirework();
    });
    this.after(3650, () => {
      this.fx.launchFirework(0.24, 0.42, ['#ffe5a3', '#ffb0cf', '#fff6dc']);
      this.fx.launchFirework(0.76, 0.36, ['#d6b0ff', '#ffe5a3', '#ffb8d6']);
    });
    this.after(5200, () => this.next());
  }

  /* ---- SCENE 3: Typewriter Note ---- */
  runNote() {
    const d = this.data;
    const preset = VIBE_PRESETS[d.vibe] || VIBE_PRESETS.romantic;
    const fullText = (d.customNote && d.customNote.trim())
      ? d.customNote.trim()
      : preset.noteTemplate(d.recipient || 'You');

    const el = document.getElementById('s3-typed');
    el.textContent = '';

    const textNode = document.createTextNode('');
    const cursor = document.createElement('span');
    cursor.className = 'typing-cursor';
    el.appendChild(textNode);
    el.appendChild(cursor);

    let i = 0;
    const step = () => {
      if (!this.isPlaying) return;
      if (i <= fullText.length) {
        textNode.nodeValue = fullText.slice(0, i);
        if (i % 4 === 0 && i > 0) this.audio.playTick();
        i++;
        const ch = fullText[i - 1];
        const delay = ch === '\n' ? 280 : ch === '.' || ch === ',' ? 120 : 28;
        this.after(delay, step);
      } else {
        cursor.remove();
        this.after(350, () => {
          document.getElementById('s3-signature').classList.add('is-visible');
          this.audio.playChime(784, 0.05);
        });
        this.after(1100, () => {
          document.getElementById('s3-ps').classList.add('is-visible');
        });
        this.after(1900, () => {
          document.getElementById('s3-cta-wrap').classList.add('is-visible');
        });
        this.after(7000, () => this.next());
      }
    };
    this.after(350, step);
  }

  /* ---- SCENE 4: Three Wish Rockets ---- */
  runRockets() {
    const palettes = [
      ['#ff9ec7', '#ffe6a3', '#fff6dc'],
      ['#ffe6a3', '#ffbd69', '#ffffff'],
      ['#d2a6ff', '#ffe6a3', '#ffb0d4'],
    ];

    const launchOne = (idx, onDone) => {
      const rocket = document.getElementById(`rocket-${idx}`);
      const wishEl = document.getElementById(`s4-wish-${idx}`);

      // Fade previous wish
      if (idx > 0) {
        const prev = document.getElementById(`s4-wish-${idx - 1}`);
        prev.classList.remove('is-visible');
        prev.classList.add('is-fading');
      }

      rocket.classList.add('is-shaking');
      this.audio.playWhoosh();

      this.after(380, () => {
        rocket.classList.remove('is-shaking');
        rocket.classList.add('is-launched');
        if (idx === 2) {
          document.getElementById('rockets-bow').classList.add('is-hidden');
        }
        const nx = idx === 0 ? 0.34 : idx === 1 ? 0.5 : 0.66;
        this.fx.spawnTrail(nx, 0.72, 0.24, palettes[idx][0]);
      });

      this.after(920, () => {
        const nx = idx === 0 ? 0.36 : idx === 1 ? 0.5 : 0.64;
        this.fx.launchFirework(nx, 0.24, palettes[idx]);
        this.audio.playFirework();
        wishEl.classList.add('is-visible');
      });

      this.after(2650, onDone);
    };

    // Launch order matches screenshots: center (1) -> left (0) -> right (2)
    this.after(450, () => {
      launchOne(1, () => {
        launchOne(0, () => {
          launchOne(2, () => {
            document.getElementById('s4-cta-wrap').classList.add('is-visible');
            this.after(4500, () => this.next());
          });
        });
      });
    });
  }

  /* ---- SCENE 5: Confetti Popper & Promise Cards ---- */
  runPromises() {
    const popper = document.getElementById('s5-popper-wrap');
    const cardWrap = document.getElementById('s5-card-wrap');

    this.after(480, () => {
      popper.classList.add('is-popped');
      this.fx.launchConfettiPopper(0.5, 0.6);
      this.audio.playPop();
    });

    this.after(1450, () => {
      popper.classList.add('is-faded');
      cardWrap.classList.add('is-visible');
      this.showPromiseCard(0, false);
    });

    this.after(3850, () => {
      this.showPromiseCard(1, false);
    });

    this.after(6250, () => {
      this.showPromiseCard(2, false);
      document.getElementById('s5-cta-wrap').classList.add('is-visible');
    });

    this.after(9800, () => this.next());
  }

  showPromiseCard(idx, withSound) {
    this.promiseIndex = idx;
    const card = document.getElementById('s5-card');
    const textEl = document.getElementById('s5-card-text');
    const dots = document.querySelectorAll('#s5-dots .promise-dot');

    card.classList.add('is-switching');
    if (withSound) this.audio.playChime(659.25 + idx * 120, 0.05);

    setTimeout(() => {
      textEl.textContent = (this.data.promises && this.data.promises[idx]) || '';
      dots.forEach((d, i) => d.classList.toggle('is-active', i === idx));
      card.classList.remove('is-switching');
    }, 180);
  }

  /* ---- SCENE 6: Champagne Toast ---- */
  runToast() {
    const glasses = document.getElementById('s6-glasses');
    const flash = document.getElementById('s6-flash');
    const copy = document.getElementById('s6-copy');

    this.after(550, () => {
      glasses.classList.add('is-clinking');
    });

    this.after(1220, () => {
      flash.classList.add('is-burst');
      this.fx.launchClinkSparks(0.5, 0.27);
      this.audio.playClink();
    });

    this.after(1650, () => {
      glasses.classList.add('is-settled');
      copy.classList.add('is-visible');
    });

    this.after(2700, () => {
      document.getElementById('s6-cta-wrap').classList.add('is-visible');
    });

    this.after(6400, () => this.next());
  }

  /* ---- SCENE 7: Manifestation Photo Lantern & Polaroids ---- */
  runManifestPhotos() {
    const photos = (this.data.photos || []).slice(0, 3);
    const lanternWrap = document.getElementById('s7-lantern-wrap');
    const featured = document.getElementById('s7-featured');
    const featImg = document.getElementById('s7-featured-img');
    const featCap = document.getElementById('s7-featured-caption');
    const minis = Array.from(document.querySelectorAll('.mini-polaroid'));

    if (photos.length === 0) {
      this.after(600, () => {
        document.getElementById('s7-cta-wrap').classList.add('is-visible');
      });
      this.after(3200, () => this.next());
      return;
    }

    const revealPhoto = (idx, delay) => {
      this.after(delay, () => {
        lanternWrap.classList.add('is-open');
        this.fx.launchLanternSpark(0.5, 0.36);
        this.audio.playChime(587.33 + idx * 130, 0.065);

        featImg.alt = PHOTO_CAPTIONS[idx] || `Moment ${idx + 1}`;
        featImg.style.visibility = 'visible';
        featImg.onerror = () => {
          featImg.style.visibility = 'hidden';
        };
        featImg.src = photos[idx];
        featCap.textContent = PHOTO_CAPTIONS[idx] || `Moment ${idx + 1}`;
        featured.hidden = false;
      });

      this.after(delay + 2050, () => {
        featured.hidden = true;
        if (minis[idx]) {
          minis[idx].classList.add('is-settled');
          minis[idx].style.transform = minis[idx].dataset.finalTransform;
        }
      });
    };

    revealPhoto(0, 800);
    if (photos[1]) revealPhoto(1, 3200);
    if (photos[2]) revealPhoto(2, 5600);

    const endDelay = 800 + photos.length * 2400 + 350;
    this.after(endDelay, () => {
      document.getElementById('s7-cta-wrap').classList.add('is-visible');
    });
    this.after(endDelay + 4500, () => this.next());
  }

  /* ---- SCENE 8: Grand Finale ---- */
  runFinale() {
    this.after(350, () => {
      document.getElementById('s8-line-0').classList.add('is-visible');
      this.audio.playChime(523.25, 0.05);
    });
    this.after(1050, () => {
      document.getElementById('s8-line-1').classList.add('is-visible');
    });
    this.after(1750, () => {
      document.getElementById('s8-line-2').classList.add('is-visible');
    });
    this.after(2450, () => {
      document.getElementById('s8-line-3').classList.add('is-visible');
    });
    this.after(3400, () => {
      document.getElementById('s8-prelude').classList.add('is-gone');
      document.getElementById('s8-leadback').classList.add('is-visible');
      this.fx.spawnTrail(0.5, 0.85, 0.25, '#ffe8a8');
    });
    this.after(4150, () => {
      document.getElementById('s8-main').classList.add('is-visible');
      this.fx.launchFirework(0.5, 0.24, ['#ffe8a8', '#ffb3d1', '#c79dff', '#fff']);
      this.audio.playFirework();
    });
    this.after(4950, () => {
      document.getElementById('s8-gold-line').classList.add('is-visible');
      this.audio.playFinaleChord();
    });
    this.after(5650, () => {
      this.fx.setConfettiRain(true);
      document.getElementById('s8-closing').classList.add('is-visible');
      document.getElementById('s8-signature').classList.add('is-visible');
      this.fx.launchFirework(0.22, 0.34, ['#ffd699', '#ff9ec7']);
      this.fx.launchFirework(0.78, 0.3, ['#c8a2ff', '#ffeaa8']);
    });
    this.after(6450, () => {
      document.getElementById('s8-actions').classList.add('is-visible');
      const credit = document.getElementById('s8-credit');
      if (credit) credit.classList.add('is-visible');
      this.fireworkHint.hidden = false;
    });
  }

  destroy() {
    this.pause();
  }
}
