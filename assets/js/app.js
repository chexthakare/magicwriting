/**
 * app.js
 * Main controller for MAGIC WRITING - Smart Nursery Learning.
 * Coordinates category selection, Guided vs Free Writing modes,
 * local TensorFlow.js recognition, 3-language speech, and rewards.
 */
(function (global) {
  'use strict';

  const DIGIT_LIST = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const ALPHA_LIST = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

  const state = {
    category: 'digits', // 'digits' | 'alphabets'
    mode: 'guided',     // 'guided' | 'free'
    targetChar: '1',
    showGuide: true,
    lastRecognizedHash: null,
    lastSpokenText: '',
    autoAdvanceTimer: null,
    autoClearTimer: null
  };

  function clearTimers() {
    if (state.autoAdvanceTimer) {
      clearTimeout(state.autoAdvanceTimer);
      state.autoAdvanceTimer = null;
    }
    if (state.autoClearTimer) {
      clearTimeout(state.autoClearTimer);
      state.autoClearTimer = null;
    }
  }

  // DOM Elements
  const els = {
    soundToggleBtn: document.getElementById('sound-toggle-btn'),

    catNumbersBtn: document.getElementById('cat-numbers'),
    catAlphabetsBtn: document.getElementById('cat-alphabets'),
    modeGuidedBtn: document.getElementById('mode-guided'),
    modeFreeBtn: document.getElementById('mode-free'),

    guidedControls: document.getElementById('guided-controls'),
    prevCharBtn: document.getElementById('prev-char-btn'),
    nextCharBtn: document.getElementById('next-char-btn'),
    currentTargetBadge: document.getElementById('current-target-badge'),
    toggleGuideBtn: document.getElementById('toggle-guide-btn'),
    charPicker: document.getElementById('char-picker'),

    teacherPromptText: document.getElementById('teacher-prompt-text'),
    guideCanvas: document.getElementById('guide-canvas'),
    drawCanvas: document.getElementById('draw-canvas'),
    modelLoadingOverlay: document.getElementById('model-loading-overlay'),

    toolBrushBtn: document.getElementById('tool-brush'),
    toolEraserBtn: document.getElementById('tool-eraser'),
    toolUndoBtn: document.getElementById('tool-undo'),
    toolClearBtn: document.getElementById('tool-clear'),
    colorSwatches: document.querySelectorAll('.color-swatch'),
    sizeBtns: document.querySelectorAll('.size-btn'),

    encourageBanner: document.getElementById('encourage-banner'),
    resultChar: document.getElementById('result-char'),
    resultWord: document.getElementById('result-word'),
    resultIllustration: document.getElementById('result-illustration'),
    repeatVoiceBtn: document.getElementById('repeat-voice-btn'),
    celebrationLayer: document.getElementById('celebration-layer')
  };

  let tracingGuide = null;
  let drawingCanvas = null;

  function getActiveList() {
    return state.category === 'digits' ? DIGIT_LIST : ALPHA_LIST;
  }

  function updateSoundUI() {
    const on = global.MagicSpeech.soundEnabled;
    els.soundToggleBtn.setAttribute('aria-pressed', String(on));
    els.soundToggleBtn.classList.toggle('muted', !on);
    els.soundToggleBtn.querySelector('.sound-icon').textContent = on ? '🔊' : '🔇';
    els.soundToggleBtn.querySelector('.sound-label').textContent = on ? 'Sound ON' : 'Sound OFF';
  }

  function renderCharPicker() {
    const list = getActiveList();
    els.charPicker.innerHTML = '';
    els.charPicker.classList.toggle('hidden', state.mode !== 'guided');

    list.forEach((ch) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      const isActive = ch === state.targetChar;
      btn.className = 'picker-chip' + (isActive ? ' active' : '');
      btn.textContent = ch;
      btn.addEventListener('click', () => selectTargetChar(ch));
      els.charPicker.appendChild(btn);
      if (isActive) {
        requestAnimationFrame(() => {
          btn.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        });
      }
    });
  }

  function updateTeacherPrompt(customMsg) {
    if (customMsg) {
      els.teacherPromptText.textContent = customMsg;
      return;
    }
    if (state.mode === 'guided') {
      els.teacherPromptText.textContent = global.MagicLanguage.getTraceInstruction(state.category, state.targetChar);
    } else {
      els.teacherPromptText.textContent =
        state.category === 'digits'
          ? 'Write any number from 0 to 9!'
          : 'Write any letter from A to Z!';
    }
  }

  function resetResultCard() {
    els.encourageBanner.classList.add('hidden');
    els.resultChar.classList.remove('bounce-pop');
    if (state.mode === 'guided') {
      els.resultChar.textContent = state.targetChar;
      els.resultWord.textContent = global.MagicLanguage.getDisplayPhrase(state.category, state.targetChar);
      els.resultIllustration.innerHTML = global.MagicAnimations.renderIllustration(state.category, state.targetChar);
      state.lastSpokenText = global.MagicLanguage.getSpokenText(state.category, state.targetChar);
      els.repeatVoiceBtn.disabled = false;
    } else {
      els.resultChar.textContent = '?';
      els.resultWord.textContent = state.category === 'digits' ? 'Write a number!' : 'Write a letter!';
      els.resultIllustration.innerHTML = '<div class="placeholder-art">✨✏️✨</div>';
      state.lastSpokenText = '';
      els.repeatVoiceBtn.disabled = true;
    }
  }

  function selectTargetChar(ch) {
    clearTimers();
    state.targetChar = ch;
    state.lastRecognizedHash = null;
    els.currentTargetBadge.textContent = ch;
    drawingCanvas.clear();
    tracingGuide.setCharacter(ch);
    renderCharPicker();
    updateTeacherPrompt();
    resetResultCard();
  }

  function setCategory(category) {
    if (state.category === category) return;
    clearTimers();
    state.category = category;
    state.targetChar = category === 'digits' ? '1' : 'A';
    state.lastRecognizedHash = null;

    els.catNumbersBtn.classList.toggle('active', category === 'digits');
    els.catNumbersBtn.setAttribute('aria-pressed', String(category === 'digits'));
    els.catAlphabetsBtn.classList.toggle('active', category === 'alphabets');
    els.catAlphabetsBtn.setAttribute('aria-pressed', String(category === 'alphabets'));

    drawingCanvas.clear();
    tracingGuide.setCharacter(state.targetChar);
    tracingGuide.setVisible(state.mode === 'guided' && state.showGuide);
    els.currentTargetBadge.textContent = state.targetChar;
    renderCharPicker();
    updateTeacherPrompt();
    resetResultCard();
  }

  function setMode(mode) {
    if (state.mode === mode) return;
    clearTimers();
    state.mode = mode;
    state.lastRecognizedHash = null;

    els.modeGuidedBtn.classList.toggle('active', mode === 'guided');
    els.modeFreeBtn.classList.toggle('active', mode === 'free');
    els.guidedControls.classList.toggle('hidden', mode !== 'guided');

    drawingCanvas.clear();
    tracingGuide.setVisible(mode === 'guided' && state.showGuide);
    renderCharPicker();
    updateTeacherPrompt();
    resetResultCard();
  }

  function handleRecognitionCheck() {
    if (!global.MagicRecognition.ready || !drawingCanvas.hasStrokes()) return;

    const prep = global.MagicHandwriting.preprocessCanvas(els.drawCanvas);
    if (!prep.hasInk) return;

    // Avoid repeatedly processing an unchanged drawing
    if (prep.hash === state.lastRecognizedHash) return;
    state.lastRecognizedHash = prep.hash;

    const result = global.MagicRecognition.predict(prep.pixels, state.category);

    function promptTryAgain(message) {
      global.MagicSpeech.playGentleTryAgainTone();
      updateTeacherPrompt(message);
      global.MagicSpeech.speak('Try again! Write slowly.');
      clearTimers();
      state.autoClearTimer = setTimeout(() => {
        state.lastRecognizedHash = null;
        drawingCanvas.clear();
      }, 650);
    }

    // Low confidence or uncertain -> ask gently to try again & auto-erase
    if (!result.confident || !result.character) {
      promptTryAgain('Try again! Write slowly.');
      return;
    }

    const recognized = result.character;

    // In Guided mode, verify if the traced drawing matches the target character
    if (state.mode === 'guided' && recognized !== state.targetChar) {
      promptTryAgain(`Try again! Trace ${state.targetChar} slowly.`);
      return;
    }

    // Successful recognition!
    const phrase = global.MagicLanguage.getDisplayPhrase(state.category, recognized);
    const spoken = global.MagicLanguage.getSpokenText(state.category, recognized);

    els.resultChar.textContent = recognized;
    els.resultWord.textContent = phrase;
    els.resultIllustration.innerHTML = global.MagicAnimations.renderIllustration(state.category, recognized);

    const encouragement =
      state.mode === 'guided'
        ? 'Wonderful! You did it!'
        : global.MagicLanguage.getRandomEncouragement();

    els.encourageBanner.textContent = encouragement;
    els.encourageBanner.classList.remove('hidden');
    updateTeacherPrompt(encouragement);

    state.lastSpokenText = spoken;
    els.repeatVoiceBtn.disabled = false;

    global.MagicAnimations.triggerCelebration(els.resultChar, els.celebrationLayer);
    global.MagicSpeech.playSuccessChime();
    setTimeout(() => {
      global.MagicSpeech.speak(spoken);
    }, 220);

    // In Guided Writing Mode, automatically advance to the next digit/letter after celebrating
    if (state.mode === 'guided') {
      clearTimers();
      state.autoAdvanceTimer = setTimeout(() => {
        const list = getActiveList();
        const idx = list.indexOf(state.targetChar);
        const nextIdx = (idx + 1) % list.length;
        selectTargetChar(list[nextIdx]);
      }, 2200);
    }
  }

  function bindUIEvents() {
    // Sound toggle
    els.soundToggleBtn.addEventListener('click', () => {
      global.MagicSpeech.setSoundEnabled(!global.MagicSpeech.soundEnabled);
      updateSoundUI();
    });

    // Category cards
    els.catNumbersBtn.addEventListener('click', () => setCategory('digits'));
    els.catAlphabetsBtn.addEventListener('click', () => setCategory('alphabets'));

    // Mode toggle
    els.modeGuidedBtn.addEventListener('click', () => setMode('guided'));
    els.modeFreeBtn.addEventListener('click', () => setMode('free'));

    // Guided character navigation
    els.prevCharBtn.addEventListener('click', () => {
      const list = getActiveList();
      const idx = list.indexOf(state.targetChar);
      const nextIdx = (idx - 1 + list.length) % list.length;
      selectTargetChar(list[nextIdx]);
    });

    els.nextCharBtn.addEventListener('click', () => {
      const list = getActiveList();
      const idx = list.indexOf(state.targetChar);
      const nextIdx = (idx + 1) % list.length;
      selectTargetChar(list[nextIdx]);
    });

    els.toggleGuideBtn.addEventListener('click', () => {
      state.showGuide = !state.showGuide;
      tracingGuide.setVisible(state.showGuide);
      els.toggleGuideBtn.setAttribute('aria-pressed', String(state.showGuide));
      els.toggleGuideBtn.innerHTML = state.showGuide
        ? '<span aria-hidden="true">👁️</span> Hide Guide'
        : '<span aria-hidden="true">👁️</span> Show Guide';
    });

    // Drawing tools
    els.toolBrushBtn.addEventListener('click', () => {
      drawingCanvas.setTool('brush');
      els.toolBrushBtn.classList.add('active');
      els.toolEraserBtn.classList.remove('active');
    });

    els.toolEraserBtn.addEventListener('click', () => {
      drawingCanvas.setTool('eraser');
      els.toolEraserBtn.classList.add('active');
      els.toolBrushBtn.classList.remove('active');
    });

    els.toolUndoBtn.addEventListener('click', () => {
      state.lastRecognizedHash = null;
      drawingCanvas.undo();
      if (!drawingCanvas.hasStrokes()) {
        updateTeacherPrompt();
        resetResultCard();
      }
    });

    els.toolClearBtn.addEventListener('click', () => {
      clearTimers();
      state.lastRecognizedHash = null;
      drawingCanvas.clear();
      updateTeacherPrompt();
      resetResultCard();
    });

    els.colorSwatches.forEach((swatch) => {
      swatch.addEventListener('click', () => {
        els.colorSwatches.forEach((s) => s.classList.remove('active'));
        swatch.classList.add('active');
        drawingCanvas.setBrushColor(swatch.dataset.color);
        els.toolBrushBtn.classList.add('active');
        els.toolEraserBtn.classList.remove('active');
      });
    });

    els.sizeBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        els.sizeBtns.forEach((b) => b.classList.remove('active'));
        btn.classList.add('active');
        drawingCanvas.setBrushSize(btn.dataset.size);
      });
    });

    els.repeatVoiceBtn.addEventListener('click', () => {
      if (state.lastSpokenText) {
        global.MagicSpeech.speak(state.lastSpokenText);
      }
    });
  }

  async function init() {
    tracingGuide = new global.MagicTracing(els.guideCanvas);
    tracingGuide.setCharacter(state.targetChar);
    tracingGuide.setVisible(true);

    drawingCanvas = new global.MagicCanvas(els.drawCanvas, tracingGuide, {
      inactivityDelayMs: 950,
      onStrokeStart: () => {
        clearTimers();
        els.encourageBanner.classList.add('hidden');
      },
      onInactivityEnd: () => {
        handleRecognitionCheck();
      }
    });

    updateSoundUI();
    renderCharPicker();
    resetResultCard();
    bindUIEvents();

    // Register Service Worker for offline caching after initial load
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('sw.js').catch(() => {});
    }

    try {
      await global.MagicRecognition.init();
      els.modelLoadingOverlay.classList.add('hidden');
      updateTeacherPrompt();
    } catch (err) {
      els.modelLoadingOverlay.querySelector('.loader-text').textContent =
        'Could not load recognition models. Please refresh the page.';
      console.error('Model init error:', err);
    }
  }

  document.addEventListener('DOMContentLoaded', init);
})(window);
