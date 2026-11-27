<?php
/**
 * MAGIC WRITING - Smart Nursery Learning
 * Static PHP entry point (no database, no backend APIs).
 * All handwriting recognition and speech synthesis run locally in the browser.
 */
?><!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover" />
  <meta name="theme-color" content="#7ec8ff" />
  <title>MAGIC WRITING – Smart Nursery Learning</title>
  <link rel="icon" type="image/svg+xml" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 64 64'%3E%3Ccircle cx='32' cy='32' r='30' fill='%23ffd95a'/%3E%3Cpath d='M32 10l6.5 13.5 14.5 2.1-10.5 10.2 2.5 14.4L32 43.3l-13 6.9 2.5-14.4L11 25.6l14.5-2.1z' fill='%23ff7eb6'/%3E%3C/svg%3E" />
  <link rel="stylesheet" href="assets/css/style.css?v=<?php echo filemtime(__DIR__ . '/assets/css/style.css'); ?>" />
</head>
<body>
  <!-- Decorative Pastel Sky Elements (Calm & Child-Friendly) -->
  <div class="sky-decor" aria-hidden="true">
    <div class="cloud cloud-1"></div>
    <div class="cloud cloud-2"></div>
    <div class="cloud cloud-3"></div>
    <div class="floating-star star-1">★</div>
    <div class="floating-star star-2">✦</div>
    <div class="floating-star star-3">★</div>
    <div class="balloon balloon-1"></div>
    <div class="balloon balloon-2"></div>
  </div>

  <!-- Gentle Confetti / Celebration Layer -->
  <div id="celebration-layer" class="celebration-layer" aria-hidden="true"></div>

  <div class="app-shell">
    <!-- TOP HEADER -->
    <header class="top-header">
      <div class="brand-block">
        <div class="brand-badge" aria-hidden="true">✏️</div>
        <div>
          <h1 class="app-title">MAGIC WRITING</h1>
          <p class="app-subtitle">Let's Write and Learn!</p>
        </div>
      </div>

      <div class="header-controls">
        <button type="button" id="sound-toggle-btn" class="sound-btn" aria-pressed="true" title="Toggle Sound">
          <span class="sound-icon" aria-hidden="true">🔊</span>
          <span class="sound-label">Sound ON</span>
        </button>
      </div>
    </header>

    <!-- LEARNING CATEGORY CARDS -->
    <section class="category-section" aria-label="Learning Categories">
      <button type="button" id="cat-numbers" class="category-card category-numbers active" data-category="digits" aria-pressed="true">
        <span class="cat-icon" aria-hidden="true">🔢</span>
        <span class="cat-text">
          <span class="cat-title">NUMBER WRITING</span>
          <span class="cat-sub">0 1 2 3 ... 9</span>
        </span>
      </button>

      <button type="button" id="cat-alphabets" class="category-card category-alphabets" data-category="alphabets" aria-pressed="false">
        <span class="cat-icon" aria-hidden="true">🔤</span>
        <span class="cat-text">
          <span class="cat-title">ALPHABET WRITING</span>
          <span class="cat-sub">A B C ... Z</span>
        </span>
      </button>
    </section>

    <!-- MODE & CHARACTER CONTROLS -->
    <section class="controls-bar" aria-label="Learning Mode Controls">
      <div class="mode-toggle" role="group" aria-label="Writing Mode">
        <button type="button" id="mode-guided" class="mode-btn active" data-mode="guided">
          <span aria-hidden="true">✨</span> Guided Writing
        </button>
        <button type="button" id="mode-free" class="mode-btn" data-mode="free">
          <span aria-hidden="true">🎨</span> Free Writing
        </button>
      </div>

      <div id="guided-controls" class="guided-controls">
        <button type="button" id="prev-char-btn" class="nav-char-btn" aria-label="Previous character">◀</button>
        <div id="current-target-badge" class="target-badge">1</div>
        <button type="button" id="next-char-btn" class="nav-char-btn" aria-label="Next character">▶</button>

        <button type="button" id="toggle-guide-btn" class="guide-toggle-btn" aria-pressed="true">
          <span aria-hidden="true">👁️</span> Hide Guide
        </button>
      </div>
    </section>

    <!-- Guided Character Quick Picker -->
    <div id="char-picker" class="char-picker" aria-label="Choose a character to trace"></div>

    <!-- MAIN WORKSPACE: DRAWING AREA + RESULT & VOICE AREA -->
    <main class="workspace-grid">
      <!-- DRAWING AREA -->
      <section class="drawing-panel" aria-label="Drawing Area">
        <div class="teacher-prompt" id="teacher-prompt" aria-live="polite">
          <span class="teacher-avatar" aria-hidden="true">👩‍🏫</span>
          <span id="teacher-prompt-text">Loading magic pencils...</span>
        </div>

        <div class="canvas-stage" id="canvas-stage">
          <!-- Dotted Guide Canvas (underneath) -->
          <canvas id="guide-canvas" class="guide-canvas" aria-hidden="true"></canvas>
          <!-- Interactive Drawing Canvas -->
          <canvas id="draw-canvas" class="draw-canvas" aria-label="Write here with your finger or mouse"></canvas>

          <!-- Model Loading Overlay -->
          <div id="model-loading-overlay" class="model-loading-overlay">
            <div class="loader-spinner"></div>
            <p class="loader-text">Getting your magic board ready...</p>
          </div>
        </div>

        <!-- Drawing Tools -->
        <div class="tools-bar">
          <div class="tool-group">
            <button type="button" id="tool-brush" class="tool-btn active" title="Brush">
              <span aria-hidden="true">🖌️</span> Brush
            </button>
            <button type="button" id="tool-eraser" class="tool-btn" title="Eraser">
              <span aria-hidden="true">🧽</span> Eraser
            </button>
            <button type="button" id="tool-undo" class="tool-btn" title="Undo last stroke">
              <span aria-hidden="true">↩️</span> Undo
            </button>
            <button type="button" id="tool-clear" class="tool-btn tool-clear" title="Clear canvas">
              <span aria-hidden="true">🗑️</span> Clear
            </button>
          </div>

          <div class="brush-options">
            <div class="color-swatches" role="group" aria-label="Brush Colors">
              <button type="button" class="color-swatch active" data-color="#2b2d42" style="background:#2b2d42" aria-label="Dark Blue"></button>
              <button type="button" class="color-swatch" data-color="#ef476f" style="background:#ef476f" aria-label="Pink"></button>
              <button type="button" class="color-swatch" data-color="#118ab2" style="background:#118ab2" aria-label="Blue"></button>
              <button type="button" class="color-swatch" data-color="#06d6a0" style="background:#06d6a0" aria-label="Green"></button>
              <button type="button" class="color-swatch" data-color="#9b5de5" style="background:#9b5de5" aria-label="Purple"></button>
            </div>

            <div class="size-swatches" role="group" aria-label="Brush Thickness">
              <button type="button" class="size-btn" data-size="14" title="Thin Brush" aria-label="Thin brush">
                <span class="dot dot-sm"></span>
              </button>
              <button type="button" class="size-btn active" data-size="22" title="Medium Brush" aria-label="Medium brush">
                <span class="dot dot-md"></span>
              </button>
              <button type="button" class="size-btn" data-size="30" title="Thick Brush" aria-label="Thick brush">
                <span class="dot dot-lg"></span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <!-- RESULT & VOICE AREA -->
      <aside class="result-panel" aria-label="Recognition Result">
        <div id="encourage-banner" class="encourage-banner hidden">Wonderful!</div>

        <div class="result-card" id="result-card">
          <div id="result-char" class="result-char">?</div>
          <div id="result-word" class="result-word">Write a number!</div>
          <div id="result-illustration" class="result-illustration" aria-label="Illustration">
            <div class="placeholder-art">✨✏️✨</div>
          </div>
        </div>

        <div class="voice-controls">
          <button type="button" id="repeat-voice-btn" class="repeat-btn" disabled>
            <span aria-hidden="true">🗣️</span> Repeat Sound
          </button>
        </div>
      </aside>
    </main>
  </div>

  <!-- Local TensorFlow.js (No external AI APIs) -->
  <script src="assets/vendor/tensorflowjs/tf.min.js"></script>

  <!-- Application Modules -->
  <script src="assets/js/language.js?v=<?php echo filemtime(__DIR__ . '/assets/js/language.js'); ?>"></script>
  <script src="assets/js/speech.js?v=<?php echo filemtime(__DIR__ . '/assets/js/speech.js'); ?>"></script>
  <script src="assets/js/handwriting.js?v=<?php echo filemtime(__DIR__ . '/assets/js/handwriting.js'); ?>"></script>
  <script src="assets/js/recognition.js?v=<?php echo filemtime(__DIR__ . '/assets/js/recognition.js'); ?>"></script>
  <script src="assets/js/tracing.js?v=<?php echo filemtime(__DIR__ . '/assets/js/tracing.js'); ?>"></script>
  <script src="assets/js/animations.js?v=<?php echo filemtime(__DIR__ . '/assets/js/animations.js'); ?>"></script>
  <script src="assets/js/canvas.js?v=<?php echo filemtime(__DIR__ . '/assets/js/canvas.js'); ?>"></script>
  <script src="assets/js/app.js?v=<?php echo filemtime(__DIR__ . '/assets/js/app.js'); ?>"></script>
</body>
</html>
