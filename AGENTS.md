# AGENTS.md — MAGIC WRITING: Smart Nursery Learning

## 1. Mission & Product Vision
Build a complete, polished, interactive handwriting recognition and learning web application named **MAGIC WRITING – Smart Nursery Learning** for nursery children aged **2–4 years**.

- **Core Experience**: Children write numbers (`0–9`) and uppercase English alphabets (`A–Z`) using a finger on a touchscreen or a mouse on a desktop. The app recognizes the handwriting locally in the browser, displays the character in large colorful typography with an example illustration, speaks it aloud, and celebrates with gentle, child-friendly animations.
- **Persona**: Behave like a friendly digital nursery teacher that watches a child write, understands the character, says it aloud, and encourages the child to learn more.
- **Top Priority**: **Real handwriting recognition over visual effects.** Never pretend a character was recognized when the model has not actually identified it. Never leave the recognition engine as a placeholder.

---

## 2. Technology Stack & Strict Constraints

### Allowed Technologies
- **HTML5** (including **HTML5 Canvas** with **Pointer Events**)
- **CSS3**
- **Vanilla JavaScript** (application logic, preprocessing, animations)
- **PHP** (only for serving the application if required, e.g. `index.php` on ordinary PHP hosting)
- **TensorFlow.js** (local in-browser handwriting recognition)
- **Web Speech API** (local in-browser speech synthesis)
- Lightweight, browser-compatible libraries only.

### Strict Prohibitions
- **NO heavy frontend frameworks**: Do NOT use React, Angular, Vue, or similar frameworks.
- **NO external/paid AI services**: All recognition and speech processing must happen locally inside the browser. Do NOT send drawings or handwriting data to external services.
- **STRICT NO-DATABASE REQUIREMENT**:
  - Do NOT use MySQL, MariaDB, PostgreSQL, MongoDB, Firebase, Supabase, or any external database.
  - Do NOT create database connection files, SQL files, or backend APIs for handwriting recognition.
  - Do NOT build user registration, login systems, admin panels, or backend AI services.
  - Use `localStorage` **only** for simple client-side preferences (such as language preference and sound ON/OFF preference).
  - The application must run directly in the browser and on ordinary PHP hosting without a database.

---

## 3. Project Structure

Follow this structure (you may refine it if required, but do not add database or server API directories):

```text
magic-writing/
├── index.php
├── README.md
└── assets/
    ├── css/
    │   └── style.css
    ├── js/
    │   ├── app.js
    │   ├── canvas.js
    │   ├── handwriting.js
    │   ├── recognition.js
    │   ├── speech.js
    │   ├── language.js
    │   ├── tracing.js
    │   └── animations.js
    ├── models/
    │   ├── digits/
    │   └── alphabets/
    ├── images/
    ├── sounds/
    └── vendor/
        └── tensorflowjs/
```

- Include all required model configuration files and model assets (or a clear, automated/documented setup process for obtaining compatible trained TensorFlow.js models if external weights are fetched during setup).
- Include `README.md` with clear installation, model setup (if applicable), and ordinary PHP hosting deployment instructions.

---

## 4. Functional Requirements

### 4.1 Learning Categories
Provide two primary learning categories presented as large colorful cards:
1. **NUMBER WRITING** (`0–9`)
2. **ALPHABET WRITING** (`A–Z` uppercase English letters initially; design architecture to support lowercase letters as a future-compatible feature)

### 4.2 Recognition & Feedback Flow
When a child writes a character:
1. Capture the handwriting on the HTML5 Canvas.
2. Preprocess the handwriting image.
3. Recognize the character locally using TensorFlow.js.
4. Identify the most likely number or alphabet (within the active category/mode).
5. Display the recognized character in very large, colorful typography.
6. Speak its pronunciation in the selected language.
7. Play a gentle success sound and show a colorful success animation + encouraging message.
8. Display a corresponding colorful visual example/illustration.

**Examples:**
- Child writes `1` → Display `1` and `ONE!`, show `1 apple` illustration, voice says `"One!"`
- Child writes `A` → Display `A` and `A FOR APPLE!`, show `Apple` illustration, voice says `"A. A for Apple!"`

### 4.3 Number Recognition (`0–9`)
- Support handwritten digits `0, 1, 2, 3, 4, 5, 6, 7, 8, 9`, tolerant of imperfect child handwriting.
- Map each digit to its word and visual example:
  - `0` → `ZERO` (with visual example)
  - `1` → `ONE` (e.g., One apple)
  - `2` → `TWO` (e.g., Two apples)
  - `3` → `THREE` (e.g., Three balloons)
  - `4` → `FOUR` (e.g., Four stars)
  - `5` → `FIVE` (e.g., Five butterflies)
  - `6–9` → `SIX` through `NINE` (each with a distinct, countable colorful visual example).

### 4.4 Alphabet Recognition (`A–Z`)
- Prioritize uppercase English letters `A–Z` for nursery children.
- Support all 26 letters with word associations and colorful illustrations, e.g.:
  - `A` → `A FOR APPLE`
  - `B` → `B FOR BALL`
  - `C` → `C FOR CAT`
  - `D` → `D FOR DOG`
  - `E` → `E FOR ELEPHANT`
  - Continue through `Z` for all 26 letters.

---

## 5. Three-Language Voice System (Web Speech API)

Support **English**, **Hindi**, and **Marathi** via a language selector in the top header (`English / हिंदी / मराठी`):

- **Spoken Output Examples**:
  - Number `1`: English `"ONE!"` | Hindi `"एक!"` | Marathi `"एक!"`
  - Alphabet `A`: English `"A for Apple!"` | Hindi `"ए फॉर एप्पल!"` | Marathi `"ए फॉर अॅपल!"`
- **Voice Selection & Locale Rules**:
  - English: `en-IN` or `en-US`
  - Hindi: `hi-IN`
  - Marathi: `mr-IN`
  - Dynamically inspect `speechSynthesis.getVoices()` and select the best matching available voice for the chosen language.
  - Use a **slower speech rate** and clear pronunciation suitable for 2–4 year olds.
- **Graceful Fallbacks & Controls**:
  - Do NOT assume every device has a Marathi (or Hindi) voice installed. Detect missing voices and display a helpful, friendly fallback notice when a voice is unavailable.
  - Provide a **Repeat pronunciation** button.
  - Provide a **Sound ON/OFF** toggle (persisted in `localStorage`).

---

## 6. Drawing Canvas Requirements

Create a large, centered white drawing canvas:
- **Input**: Use **Pointer Events** (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`) with `touch-action: none` to support both finger drawing (mobile/tablet) and mouse drawing (desktop) smoothly, even during fast finger movements.
- **Brush**: Smooth lines, rounded caps/joins (`lineCap = 'round'`, `lineJoin = 'round'`), bright colorful brush options, and adjustable brush thickness.
- **Tools**:
  - Brush
  - Eraser tool
  - Undo last stroke button (maintain stroke history stack)
  - Clear canvas button
- **Responsiveness**: Adapt cleanly to desktop, laptop, tablet, and mobile screen sizes without distorting pointer-to-canvas coordinates (handle devicePixelRatio and bounding rect scaling accurately).

---

## 7. Handwriting Recognition Engine (TensorFlow.js)

### Model Strategy
- **IMPORTANT**: Do **NOT** use a digit-only MNIST model as the complete solution because it cannot recognize `A–Z`.
- Use either:
  - A trained TensorFlow.js model supporting both digits and uppercase English letters (e.g., EMNIST-trained), **OR**
  - Separate local TensorFlow.js models under `assets/models/digits/` (`0–9`) and `assets/models/alphabets/` (`A–Z`).
- **Never fake recognition** using predefined coordinates, random numbers, or hardcoded answers.

### Image Preprocessing Pipeline
Before feeding canvas input to the model:
1. Convert the drawing to grayscale (extract ink vs. white background).
2. Remove unnecessary background / noise.
3. Compute the tight bounding box and crop around the handwritten character.
4. Pad and center while **maintaining aspect ratio**.
5. Resize to the model's exact expected input dimensions (e.g., `28x28`).
6. Normalize pixel values (matching the model's training normalization, e.g., `[0, 1]` and proper foreground/background polarity).
7. Run inference locally with TensorFlow.js (`tf.tidy()` to prevent memory leaks).

### Confidence Handling
- Track the top prediction and confidence score internally.
- **Do NOT display technical confidence percentages/scores to children.**
- Apply confidence thresholds: if confidence is below threshold or ambiguous, do **not** guess or announce a wrong answer—instead gently prompt:
  - `"Try again! Write slowly."`

---

## 8. Learning Modes

### 8.1 Guided Writing Mode
- Display a large dotted character guide on/behind the canvas for any selected number (`0–9`) or alphabet (`A–Z`).
- Show a friendly prompt, e.g., `"Trace the number ONE!"` or `"Trace the letter A!"`.
- Allow the child to trace over the dotted character.
- Evaluate the traced result using the recognition engine.
- On success, celebrate and show `"Wonderful! You did it!"`.
- Provide an option to **hide the dotted guide** so the child can practice writing independently.

### 8.2 Free Writing Mode
- Display an empty canvas where the child can write any number or alphabet (according to active category).
- **Automatic Recognition**: Trigger recognition automatically after a short inactivity pause (**~800–1200 ms** after pointer lift) without requiring a Submit button.
- Track canvas state/hash so an **unchanged drawing is not repeatedly re-processed**.
- Display and speak the result, then let the child clear or write another character.

---

## 9. Child-Friendly UI, Layout & Reward Animations

### Visual Direction (Ages 2–4)
- Pastel palette: light blue, yellow, pink, green, and purple with soft gradients.
- Rounded cards, large touch-friendly buttons, large playful typography, friendly SVG/vector illustrations, floating stars and clouds, cute balloons, and smooth, calm animations (avoid overstimulation or cluttered technical UI).

### Main Screen Layout
1. **Top Header**:
   - Logo/title: **MAGIC WRITING**
   - Subtitle: `"Let's Write and Learn!"`
   - Language selector: `English / हिंदी / मराठी`
   - Sound ON/OFF button
2. **Learning Category Cards**:
   - `NUMBER WRITING`
   - `ALPHABET WRITING`
3. **Mode & Character Controls**:
   - Toggle between **Guided Writing** and **Free Writing** (plus show/hide dotted guide in Guided mode, and easy prev/next or character picker).
4. **Drawing Area**:
   - Large white canvas + Brush, Brush Size/Color, Eraser, Undo, Clear.
5. **Result & Voice Area**:
   - Very large recognized character, word/phrase (`ONE!`, `A FOR APPLE!`), related illustration, and **Repeat Pronunciation** button.

### Reward Animations
On successful recognition:
- Bounce the recognized character.
- Display colorful stars and a small, gentle confetti animation.
- Play a gentle success chime (respecting Sound ON/OFF).
- Speak the character/word.
- Show an encouraging message randomly chosen from:
  - `"Wonderful!"`
  - `"Very Good!"`
  - `"Amazing!"`
  - `"Well Done!"`
  - `"Super!"`

---

## 10. Performance, Compatibility & Offline Readiness
- Run all recognition locally; avoid unnecessary server requests.
- Load TensorFlow.js and models efficiently (show a friendly loading indicator until ready) and cache model assets where practical (e.g., browser cache / IndexedDB / Service Worker if appropriate for offline use after initial load).
- Support modern **Chrome** and **Edge** across desktop, laptop, tablet, and touchscreen devices.

---

## 11. Verification & Testing Checklist
Before considering the application complete, verify all of the following:
- [ ] Number recognition for `0–9` across varied handwriting styles.
- [ ] Uppercase alphabet recognition for `A–Z` across varied handwriting styles.
- [ ] Low-confidence handling prompts `"Try again! Write slowly."` instead of announcing wrong predictions.
- [ ] Mouse drawing and touchscreen (Pointer Events) drawing without coordinate distortion.
- [ ] Clear, Undo, Brush thickness/color, and Eraser tools.
- [ ] English (`en-IN`/`en-US`), Hindi (`hi-IN`), and Marathi (`mr-IN`) speech output, repeat button, sound toggle, and missing-voice fallback message.
- [ ] Guided Writing Mode (dotted guides `0–9` and `A–Z`, hide guide option, evaluation).
- [ ] Free Writing Mode (800–1200 ms inactivity auto-recognition, no duplicate processing on unchanged canvas).
- [ ] Responsive layout across desktop, tablet, and mobile viewports.
- [ ] Browser refresh and model loading/caching behavior.
- [ ] Zero database files, zero external AI API calls, and clean execution on ordinary PHP hosting.
