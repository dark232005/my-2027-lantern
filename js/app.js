/* ============================================================
   MY 2027 LANTERN — Main App Controller
   Orchestrates the 4-step builder, accordion customization,
   photo uploads, experience playback, fullscreen toggle,
   serverless share modal, keepsake export & recipient mode.
   ============================================================ */

import { VIBE_PRESETS, generateSamplePhotos } from './data.js';
import { SkyFXCanvas } from './canvas.js';
import { AudioEngine } from './audio.js';
import { StoryPlayer } from './scenes.js';
import {
  saveDraft,
  loadDraft,
  compressImageFile,
  buildShareUrl,
  readSharedFromHash,
} from './share.js';
import { downloadKeepsakeCard } from './keepsake.js';

const state = {
  step: 1,
  vibe: 'romantic',
  recipient: '',
  sender: '',
  wishes: [],
  promises: [],
  customNote: '',
  photos: [], // array of up to 3 data URLs
  shareMode: 'short',
  currentShareUrl: '',
  isGeneratingLink: false,
  shareReqId: 0,
  isRecipientMode: false,
  targetPhotoSlot: null,
};

let audio;
let fx;
let player;
let toastTimer = null;

function applyVibeDefaults(vibe, overwrite = true) {
  state.vibe = vibe;
  const preset = VIBE_PRESETS[vibe] || VIBE_PRESETS.romantic;
  if (overwrite || state.wishes.length !== 3) {
    state.wishes = preset.wishCategories.map((c) => c.options[0]);
  }
  if (overwrite || state.promises.length !== 3) {
    state.promises = preset.promiseCategories.map((c) => c.options[0]);
  }
}

function showToast(msg, ms = 2600) {
  const el = document.getElementById('toast-msg');
  el.textContent = msg;
  el.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { el.hidden = true; }, ms);
}

function syncSoundButtons() {
  const muted = !audio.enabled;
  document.querySelectorAll('.sound-toggle').forEach((btn) => {
    btn.classList.toggle('is-muted', muted);
    btn.setAttribute('aria-pressed', String(!muted));
  });
}

/* ==================== ACCORDIONS (STEPS 2 & 3) ==================== */
function renderAccordion(containerId, categories, selectedArray, onChange) {
  const container = document.getElementById(containerId);
  container.innerHTML = '';

  categories.forEach((cat, idx) => {
    const card = document.createElement('div');
    card.className = 'accordion-card';

    const trigger = document.createElement('button');
    trigger.type = 'button';
    trigger.className = 'accordion-trigger';
    trigger.innerHTML = `
      <div class="accordion-meta">
        <div class="accordion-cat"></div>
        <div class="accordion-value"></div>
      </div>
      <svg class="accordion-chevron" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M6 9l6 6 6-6"></path>
      </svg>
    `;
    trigger.querySelector('.accordion-cat').textContent = cat.label;
    const valEl = trigger.querySelector('.accordion-value');
    valEl.textContent = selectedArray[idx];

    const body = document.createElement('div');
    body.className = 'accordion-body';

    const renderOptions = () => {
      body.innerHTML = '';
      cat.options.forEach((opt) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-btn' + (selectedArray[idx] === opt ? ' is-selected' : '');
        btn.textContent = opt;
        btn.addEventListener('click', () => {
          selectedArray[idx] = opt;
          valEl.textContent = opt;
          renderOptions();
          card.classList.remove('is-open');
          onChange();
        });
        body.appendChild(btn);
      });

      // "Write your own" dashed option matching screenshots
      const customBtn = document.createElement('button');
      customBtn.type = 'button';
      const isCustom = !cat.options.includes(selectedArray[idx]);
      customBtn.className = 'option-btn option-btn--custom' + (isCustom ? ' is-selected' : '');
      customBtn.textContent = '✍️ Write your own';
      customBtn.addEventListener('click', () => {
        if (body.querySelector('.custom-line-wrap')) return;
        const wrap = document.createElement('div');
        wrap.className = 'custom-line-wrap';
        const input = document.createElement('input');
        input.type = 'text';
        input.maxLength = 64;
        input.className = 'custom-line-input';
        input.placeholder = 'Write your line...';
        input.value = isCustom ? selectedArray[idx] : '';
        const saveBtn = document.createElement('button');
        saveBtn.type = 'button';
        saveBtn.className = 'custom-line-save';
        saveBtn.textContent = 'Save';

        const commit = () => {
          const v = input.value.trim();
          if (!v) return;
          selectedArray[idx] = v;
          valEl.textContent = v;
          renderOptions();
          card.classList.remove('is-open');
          onChange();
        };

        saveBtn.addEventListener('click', commit);
        input.addEventListener('keydown', (e) => {
          if (e.key === 'Enter') commit();
        });

        wrap.appendChild(input);
        wrap.appendChild(saveBtn);
        body.appendChild(wrap);
        input.focus();
      });
      body.appendChild(customBtn);
    };

    renderOptions();

    trigger.addEventListener('click', () => {
      const wasOpen = card.classList.contains('is-open');
      container.querySelectorAll('.accordion-card').forEach((c) => c.classList.remove('is-open'));
      if (!wasOpen) card.classList.add('is-open');
    });

    card.appendChild(trigger);
    card.appendChild(body);
    container.appendChild(card);
  });
}

/* ==================== PHOTO GRID (STEP 4) ==================== */
function renderPhotoGrid() {
  const grid = document.getElementById('photo-grid');
  grid.innerHTML = '';

  for (let i = 0; i < 3; i++) {
    const src = state.photos[i];
    const slot = document.createElement('div');
    slot.className = 'photo-slot' + (src ? ' has-photo' : '');

    if (src) {
      const img = document.createElement('img');
      img.src = src;
      img.alt = `Photo ${i + 1}`;
      slot.appendChild(img);

      const badge = document.createElement('div');
      badge.className = 'photo-badge-num';
      badge.textContent = String(i + 1);
      slot.appendChild(badge);

      const removeBtn = document.createElement('button');
      removeBtn.type = 'button';
      removeBtn.className = 'photo-remove-btn';
      removeBtn.setAttribute('aria-label', `Remove photo ${i + 1}`);
      removeBtn.textContent = '×';
      removeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        state.photos.splice(i, 1);
        renderPhotoGrid();
        saveDraft(state);
      });
      slot.appendChild(removeBtn);

      const pill = document.createElement('div');
      pill.className = 'photo-included-pill';
      pill.textContent = '📸 Included';
      slot.appendChild(pill);
    } else {
      const plus = document.createElement('div');
      plus.className = 'photo-slot-plus';
      plus.textContent = '+';
      const label = document.createElement('div');
      label.className = 'photo-slot-label';
      label.textContent = `Photo ${i + 1}`;
      slot.appendChild(plus);
      slot.appendChild(label);
    }

    slot.addEventListener('click', () => {
      state.targetPhotoSlot = i;
      const fileInput = document.getElementById('photo-file-input');
      fileInput.value = '';
      fileInput.click();
    });

    grid.appendChild(slot);
  }

  document.getElementById('photo-counter').textContent = `${state.photos.length}/3 added`;
}

/* ==================== NAVIGATION ==================== */
function setStep(step) {
  state.step = Math.max(1, Math.min(4, step));
  document.getElementById('step-indicator').textContent = `STEP ${state.step} OF 4`;
  document.getElementById('builder-progress-fill').style.width = `${state.step * 25}%`;

  document.querySelectorAll('.step-panel').forEach((p) => {
    p.classList.toggle('is-active', Number(p.dataset.step) === state.step);
  });

  const displayName = state.recipient.trim() || 'them';
  document.getElementById('wish-name-target').textContent = displayName;
  document.getElementById('promise-name-target').textContent = displayName;

  if (state.step === 2) {
    renderAccordion('wishes-accordion', VIBE_PRESETS[state.vibe].wishCategories, state.wishes, () => saveDraft(state));
  } else if (state.step === 3) {
    renderAccordion('promises-accordion', VIBE_PRESETS[state.vibe].promiseCategories, state.promises, () => saveDraft(state));
    const noteArea = document.getElementById('input-custom-note');
    noteArea.value = state.customNote;
    document.getElementById('note-char-count').textContent = `${state.customNote.length}/320`;
  } else if (state.step === 4) {
    renderPhotoGrid();
  }

  saveDraft(state);
}

function showBuilder(step = 4) {
  player.pause();
  state.isRecipientMode = false;
  document.body.classList.remove('mode-experience', 'mode-recipient');
  document.body.classList.add('mode-builder');
  document.getElementById('experience-view').hidden = true;
  document.getElementById('builder-view').hidden = false;
  document.getElementById('experience-view').classList.remove('is-fullscreen');
  setStep(step);
}

function showExperience({ recipientMode = false, autoPlay = false } = {}) {
  state.isRecipientMode = recipientMode;
  document.body.classList.remove('mode-builder');
  document.body.classList.add('mode-experience');
  document.body.classList.toggle('mode-recipient', recipientMode);

  document.getElementById('builder-view').hidden = true;
  document.getElementById('experience-view').hidden = false;

  const readyName = (state.recipient || 'Your').toUpperCase();
  document.getElementById('preview-ready-text').textContent = `${readyName}'S NEW YEAR SURPRISE IS READY`;

  // Ensure FX canvas measures visible stage correctly
  requestAnimationFrame(() => {
    fx.resize();
    player.loadData(
      {
        recipient: state.recipient.trim() || 'You',
        sender: state.sender.trim() || 'Me',
        vibe: state.vibe,
        wishes: [...state.wishes],
        promises: [...state.promises],
        customNote: state.customNote,
        photos: [...state.photos],
      },
      { autoPlay }
    );
  });
}

/* ==================== SHARE MODAL ==================== */
async function updateShareLink(mode = state.shareMode) {
  state.shareMode = mode;
  const reqId = ++state.shareReqId;
  state.isGeneratingLink = true;
  state.currentShareUrl = '';

  document.querySelectorAll('.share-tab').forEach((t) => {
    t.classList.toggle('is-active', t.dataset.mode === mode);
  });

  const input = document.getElementById('share-link-input');
  const status = document.getElementById('share-link-status');
  const copyBtn = document.getElementById('btn-copy-link');
  copyBtn.disabled = true;
  input.value = mode === 'short' ? 'Encrypting & creating short link…' : 'Building offline hash link…';
  status.textContent = mode === 'short' && state.photos.length > 0
    ? `Packing ${state.photos.length} photo(s) with AES-GCM encryption…`
    : '';

  const res = await buildShareUrl(state, mode);
  if (reqId !== state.shareReqId) return; // stale request

  state.isGeneratingLink = false;
  state.currentShareUrl = res.url;
  input.value = res.url;
  copyBtn.disabled = false;

  const kb = (res.byteLen / 1024).toFixed(1);
  if (res.isShort) {
    status.textContent = res.hasPhotos
      ? `✅ Short link ready (${res.url.length} chars) with all ${res.photoCount} photo(s) encrypted inside (${kb} KB)!`
      : `✅ Short encrypted link ready (${res.url.length} chars) — ideal for WhatsApp & Instagram!`;
  } else if (res.fallback) {
    status.textContent = `⚠ Short link service unreachable — using offline link (${kb} KB, ${res.photoCount} photo(s)).`;
  } else {
    status.textContent = res.hasPhotos
      ? `Offline self-contained link (${kb} KB, ${res.photoCount} photo(s)). Best sent as direct copy/paste.`
      : `Short offline link (${kb} KB) — text only.`;
  }
}

function openShareModal() {
  document.getElementById('share-modal').hidden = false;
  updateShareLink('short');
}

async function openIncomingHash() {
  const hash = window.location.hash || '';
  if (!hash.startsWith('#s=') && !hash.startsWith('#w=')) return false;

  const overlay = document.getElementById('loading-overlay');
  if (hash.startsWith('#s=')) {
    overlay.hidden = false;
    document.getElementById('loading-text').textContent = 'Opening your 2027 lantern…';
  }
  const incoming = await readSharedFromHash();
  overlay.hidden = true;

  if (!incoming) return false;
  if (incoming.error) {
    showToast(incoming.error, 4200);
    return false;
  }

  document.getElementById('share-modal').hidden = true;
  state.recipient = incoming.recipient;
  state.sender = incoming.sender;
  applyVibeDefaults(incoming.vibe, true);
  if (incoming.wishes) state.wishes = incoming.wishes;
  if (incoming.promises) state.promises = incoming.promises;
  state.customNote = incoming.customNote || '';
  state.photos = incoming.photos || [];
  showExperience({ recipientMode: true, autoPlay: false });
  return true;
}

/* ==================== INIT ==================== */
function validateStep1() {
  const ok = state.recipient.trim().length > 0 && state.sender.trim().length > 0;
  const btn = document.getElementById('btn-step-1-next');
  btn.disabled = !ok;
  btn.classList.toggle('is-disabled', !ok);
}

async function init() {
  audio = new AudioEngine();
  fx = new SkyFXCanvas(document.getElementById('fx-canvas'));
  player = new StoryPlayer({
    stage: document.getElementById('stage'),
    fx,
    audio,
    onShare: openShareModal,
    onSaveCard: async () => {
      showToast('Creating your 2027 Story Card…');
      await downloadKeepsakeCard(state);
      showToast('Saved! Check your downloads ✨');
    },
    onMakeOwn: () => {
      // Clear hash so they can build a fresh one
      history.replaceState(null, '', window.location.pathname);
      showBuilder(1);
    },
  });

  // React to in-page hash changes too (e.g. pasting a #s= or #w= link into the same tab)
  window.addEventListener('hashchange', () => {
    openIncomingHash();
  });

  // Restore sound buttons
  document.querySelectorAll('.sound-toggle').forEach((btn) => {
    btn.addEventListener('click', () => {
      audio.ensureContext();
      audio.toggle();
      syncSoundButtons();
    });
  });

  // Check if opened via a shared #s=... or #w=... link!
  const openedShared = await openIncomingHash();
  if (openedShared) return;

  // Otherwise load saved draft if any
  const draft = loadDraft();
  if (draft) {
    state.recipient = draft.recipient || '';
    state.sender = draft.sender || '';
    applyVibeDefaults(draft.vibe || 'romantic', true);
    if (Array.isArray(draft.wishes) && draft.wishes.length === 3) state.wishes = draft.wishes;
    if (Array.isArray(draft.promises) && draft.promises.length === 3) state.promises = draft.promises;
    state.customNote = draft.customNote || '';
    state.photos = Array.isArray(draft.photos) ? draft.photos.slice(0, 3) : [];
  } else {
    applyVibeDefaults('romantic', true);
  }

  // Populate Step 1 inputs
  const rInput = document.getElementById('input-recipient');
  const sInput = document.getElementById('input-sender');
  rInput.value = state.recipient;
  sInput.value = state.sender;
  validateStep1();

  rInput.addEventListener('input', () => {
    state.recipient = rInput.value;
    validateStep1();
    saveDraft(state);
  });
  sInput.addEventListener('input', () => {
    state.sender = sInput.value;
    validateStep1();
    saveDraft(state);
  });
  sInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && !document.getElementById('btn-step-1-next').disabled) setStep(2);
  });

  // Vibe selector chips
  document.querySelectorAll('.vibe-chip').forEach((chip) => {
    chip.classList.toggle('is-selected', chip.dataset.vibe === state.vibe);
    chip.addEventListener('click', () => {
      document.querySelectorAll('.vibe-chip').forEach((c) => c.classList.remove('is-selected'));
      chip.classList.add('is-selected');
      applyVibeDefaults(chip.dataset.vibe, true);
      saveDraft(state);
    });
  });

  // Quick Demo preview button
  document.getElementById('btn-quick-demo').addEventListener('click', () => {
    if (!state.recipient.trim()) state.recipient = 'Aria';
    if (!state.sender.trim()) state.sender = 'Rohan';
    rInput.value = state.recipient;
    sInput.value = state.sender;
    validateStep1();
    if (state.photos.length === 0) state.photos = generateSamplePhotos();
    saveDraft(state);
    showExperience({ recipientMode: false, autoPlay: true });
  });

  // Builder navigation
  document.getElementById('btn-builder-back').addEventListener('click', () => {
    if (state.step > 1) setStep(state.step - 1);
  });
  document.getElementById('btn-step-1-next').addEventListener('click', () => setStep(2));
  document.getElementById('btn-step-2-next').addEventListener('click', () => setStep(3));
  document.getElementById('btn-step-3-next').addEventListener('click', () => setStep(4));
  document.getElementById('btn-step-4-next').addEventListener('click', () => {
    showExperience({ recipientMode: false, autoPlay: false });
  });

  // Custom note toggle
  document.getElementById('btn-toggle-note').addEventListener('click', (e) => {
    const btn = e.currentTarget;
    const expanded = btn.getAttribute('aria-expanded') === 'true';
    btn.setAttribute('aria-expanded', String(!expanded));
    document.getElementById('note-customize-body').hidden = expanded;
  });

  const noteArea = document.getElementById('input-custom-note');
  noteArea.addEventListener('input', () => {
    state.customNote = noteArea.value;
    document.getElementById('note-char-count').textContent = `${state.customNote.length}/320`;
    saveDraft(state);
  });
  document.getElementById('btn-reset-note').addEventListener('click', () => {
    state.customNote = '';
    noteArea.value = '';
    document.getElementById('note-char-count').textContent = '0/320';
    saveDraft(state);
  });

  // Photo uploads
  document.getElementById('photo-file-input').addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;
    showToast('Adding photo(s)…');
    for (let i = 0; i < files.length; i++) {
      try {
        const dataUrl = await compressImageFile(files[i], 480, 0.78);
        if (files.length === 1 && state.targetPhotoSlot !== null && state.targetPhotoSlot < state.photos.length) {
          state.photos[state.targetPhotoSlot] = dataUrl;
        } else if (state.photos.length < 3) {
          state.photos.push(dataUrl);
        }
      } catch {
        showToast('Could not load one of those images (try JPG/PNG).');
      }
    }
    state.photos = state.photos.slice(0, 3);
    renderPhotoGrid();
    saveDraft(state);
  });

  document.getElementById('btn-fill-samples').addEventListener('click', () => {
    state.photos = generateSamplePhotos();
    renderPhotoGrid();
    saveDraft(state);
    showToast('3 dreamy sample photos added! ✨');
  });

  // Experience controls
  document.getElementById('btn-exp-back').addEventListener('click', () => showBuilder(4));
  document.getElementById('btn-bar-edit').addEventListener('click', () => showBuilder(2));

  document.getElementById('btn-exp-fullscreen').addEventListener('click', () => {
    const exp = document.getElementById('experience-view');
    const isFull = exp.classList.toggle('is-fullscreen');
    document.querySelector('#btn-exp-fullscreen .icon-expand').style.display = isFull ? 'none' : 'block';
    document.querySelector('#btn-exp-fullscreen .icon-compress').style.display = isFull ? 'block' : 'none';
    setTimeout(() => fx.resize(), 60);
  });
  document.querySelector('#btn-exp-fullscreen .icon-compress').style.display = 'none';

  document.getElementById('btn-open-share').addEventListener('click', openShareModal);
  document.getElementById('btn-save-keepsake').addEventListener('click', async () => {
    showToast('Creating your 2027 Story Card…');
    await downloadKeepsakeCard(state);
    showToast('Saved! Check your downloads ✨');
  });

  // Share modal handlers
  document.getElementById('btn-close-share').addEventListener('click', () => {
    document.getElementById('share-modal').hidden = true;
  });
  document.getElementById('share-modal').addEventListener('click', (e) => {
    if (e.target.id === 'share-modal') e.currentTarget.hidden = true;
  });

  document.querySelectorAll('.share-tab').forEach((tab) => {
    tab.addEventListener('click', () => updateShareLink(tab.dataset.mode));
  });

  document.getElementById('btn-copy-link').addEventListener('click', async () => {
    if (state.isGeneratingLink || !state.currentShareUrl) {
      showToast('Please wait a moment, still creating your link…');
      return;
    }
    const url = state.currentShareUrl;
    try {
      await navigator.clipboard.writeText(url);
      showToast('Short shareable link copied! 🏮');
    } catch {
      const inp = document.getElementById('share-link-input');
      inp.select();
      document.execCommand('copy');
      showToast('Short shareable link copied! 🏮');
    }
  });

  document.getElementById('btn-share-whatsapp').addEventListener('click', () => {
    if (state.isGeneratingLink || !state.currentShareUrl) {
      showToast('Still preparing your link…');
      return;
    }
    const text = `Hey ${state.recipient || ''}! I made you a little New Year 2027 sky lantern surprise ✨ Open it here:\n${state.currentShareUrl}`;
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
  });

  document.getElementById('btn-share-native').addEventListener('click', async () => {
    if (state.isGeneratingLink || !state.currentShareUrl) {
      showToast('Still preparing your link…');
      return;
    }
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Happy New Year 2027, ${state.recipient || ''}! ✨`,
          text: 'Open your personalized New Year lantern surprise!',
          url: state.currentShareUrl,
        });
      } catch { /* cancelled */ }
    } else {
      document.getElementById('btn-copy-link').click();
    }
  });

  document.getElementById('btn-share-preview').addEventListener('click', () => {
    if (state.isGeneratingLink || !state.currentShareUrl) {
      showToast('Still preparing your link…');
      return;
    }
    document.getElementById('share-modal').hidden = true;
    window.open(state.currentShareUrl, '_blank', 'noopener');
  });

  document.getElementById('btn-modal-keepsake').addEventListener('click', async () => {
    showToast('Creating your 2027 Story Card…');
    await downloadKeepsakeCard(state);
    showToast('Saved! Check your downloads ✨');
  });

  // Keyboard shortcuts
  window.addEventListener('keydown', (e) => {
    if (e.target.matches('input, textarea')) return;
    if (!document.getElementById('experience-view').hidden) {
      if (e.code === 'Space') {
        e.preventDefault();
        if (player.isPlaying) player.pause();
        else player.play();
      } else if (e.code === 'ArrowRight') {
        player.next();
      } else if (e.code === 'ArrowLeft') {
        player.prev();
      } else if (e.code === 'Escape') {
        document.getElementById('share-modal').hidden = true;
        document.getElementById('polaroid-lightbox').hidden = true;
      }
    }
  });

  // Also add a simple README for GitHub
  syncSoundButtons();
  setStep(1);
}

init();
