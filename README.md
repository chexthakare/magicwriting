# MAGIC WRITING – Smart Nursery Learning

An open-source, interactive, child-friendly handwriting recognition and learning web application for nursery children aged **2–4 years**, running **100% locally in the browser** with zero databases and zero external AI APIs.

---

## Features

- **Two Learning Categories**:
  - **NUMBER WRITING (`0–9`)** with countable colorful SVG illustrations (e.g., 1 apple, 2 apples, 3 balloons, 4 stars, 5 butterflies, etc.).
  - **ALPHABET WRITING (`A–Z`)** uppercase English letters with colorful word associations (`A FOR APPLE` through `Z FOR ZEBRA`).
- **Real Local Handwriting Recognition (TensorFlow.js)**:
  - Separate trained neural network models under `assets/models/digits/` and `assets/models/alphabets/`.
  - Complete browser-side preprocessing pipeline (grayscale ink extraction, noise removal, tight bounding-box crop, aspect-ratio-preserving centering, `28×28` resize, `[0, 1]` normalization, and `tf.tidy()` inference).
  - Confidence thresholds that gently prompt `"Try again! Write slowly."` and automatically clear the board so the child can try again right away.
- **Two Learning Modes**:
  - **Guided Writing Mode**: Large dotted character guides (`0–9` and `A–Z`) with a **Show/Hide Guide** toggle and automatic progression to the next character when written correctly.
  - **Free Writing Mode**: Empty canvas with automatic recognition after a ~950 ms inactivity pause (no Submit button needed, no duplicate re-processing of unchanged drawings).
- **English Voice System (Web Speech API)**:
  - Clear, slower child-friendly English pronunciation (`en-IN` / `en-US` / `en-GB`), Repeat Sound button, gentle Web Audio success chime, and Sound ON/OFF toggle (`localStorage`).
- **Mobile-Responsive Drawing Canvas**:
  - Pointer Events (`pointerdown`, `pointermove`, `pointerup`, `pointercancel`) with `touch-action: none` on the drawing canvas for smooth finger and mouse drawing.
  - Brush color swatches, adjustable thickness, Eraser, Undo, and Clear tools.
  - Responsive layout for phones, tablets, and desktops with automatic `filemtime()` cache-busting and Network-First Service Worker (`sw.js`) for CSS/JS.

---

## Project Structure

```text
magicwriting/
├── index.php
├── sw.js
├── LICENSE
├── .gitignore
├── README.md
└── assets/
    ├── css/
    │   └── style.css
    ├── js/
    │   ├── app.js
    │   ├── animations.js
    │   ├── canvas.js
    │   ├── handwriting.js
    │   ├── language.js
    │   ├── recognition.js
    │   ├── speech.js
    │   └── tracing.js
    ├── models/
    │   ├── digits/       (model.json, weights.bin, labels.json)
    │   └── alphabets/    (model.json, weights.bin, labels.json)
    ├── images/
    ├── sounds/
    └── vendor/
        └── tensorflowjs/ (tf.min.js)
```

---

## Quick Start & Deployment

1. **Zero Database Setup**: No MySQL, MariaDB, SQLite, or environment configuration is required.
2. **Local Development**:
   ```bash
   php -S localhost:8080
   ```
   Or place the folder in XAMPP `htdocs/magicwriting/` and open `http://localhost/magicwriting/` in **Chrome** or **Edge**.
3. **Ordinary PHP Hosting**:
   - Upload the project directory to your hosting `public_html/` (or subdomain folder).
   - Ensure `.json` and `.bin` files in `assets/models/` are served normally by your web server.

---

## Contributing

Contributions are welcome! Feel free to open an issue or submit a pull request for:
- Improving handwriting recognition accuracy or adding lowercase letter models
- Adding new countable SVG illustrations or nursery-friendly themes
- Accessibility and mobile UX enhancements

---

## License

This project is open source and available under the [MIT License](LICENSE).
