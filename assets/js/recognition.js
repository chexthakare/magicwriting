/**
 * recognition.js
 * Local TensorFlow.js handwriting recognition engine.
 * Loads separate trained CNN models for:
 *  - digits (0-9)
 *  - alphabets (A-Z)
 * Uses tf.tidy() for memory safety and enforces confidence thresholds.
 */
(function (global) {
  'use strict';

  const CONFIDENCE_THRESHOLDS = {
    digits: 0.78,
    alphabets: 0.72
  };

  class RecognitionEngine {
    constructor() {
      this.models = { digits: null, alphabets: null };
      this.labels = { digits: null, alphabets: null };
      this.loadingPromise = null;
      this.ready = false;
    }

    async init() {
      if (this.ready) return;
      if (this.loadingPromise) return this.loadingPromise;

      this.loadingPromise = (async () => {
        if (typeof global.tf === 'undefined') {
          throw new Error('TensorFlow.js library failed to load.');
        }

        const [digitsModel, digitsLabels, alphaModel, alphaLabels] = await Promise.all([
          global.tf.loadLayersModel('assets/models/digits/model.json'),
          fetch('assets/models/digits/labels.json').then((r) => r.json()),
          global.tf.loadLayersModel('assets/models/alphabets/model.json'),
          fetch('assets/models/alphabets/labels.json').then((r) => r.json())
        ]);

        this.models.digits = digitsModel;
        this.labels.digits = digitsLabels;
        this.models.alphabets = alphaModel;
        this.labels.alphabets = alphaLabels;

        // Warm up both models with a zero tensor inside tf.tidy
        global.tf.tidy(() => {
          const dummy = global.tf.zeros([1, 28, 28, 1]);
          digitsModel.predict(dummy);
          alphaModel.predict(dummy);
        });

        this.ready = true;
      })();

      return this.loadingPromise;
    }

    /**
     * Recognizes the preprocessed 28x28 Float32Array for the given category.
     * Returns { confident: boolean, character: string|null, confidence: number, topCandidates: Array }
     */
    predict(pixels, category) {
      if (!this.ready || !this.models[category] || !this.labels[category]) {
        return { confident: false, character: null, confidence: 0, notReady: true };
      }

      const model = this.models[category];
      const labels = this.labels[category];

      const probs = global.tf.tidy(() => {
        const input = global.tf.tensor4d(pixels, [1, 28, 28, 1]);
        const output = model.predict(input);
        return output.dataSync();
      });

      // Find top 2 predictions
      let bestIdx = 0;
      let bestProb = -1;
      let secondProb = -1;

      for (let i = 0; i < probs.length; i++) {
        const p = probs[i];
        if (p > bestProb) {
          secondProb = bestProb;
          bestProb = p;
          bestIdx = i;
        } else if (p > secondProb) {
          secondProb = p;
        }
      }

      const threshold = CONFIDENCE_THRESHOLDS[category] || 0.75;
      const margin = bestProb - Math.max(0, secondProb);
      const isConfident = bestProb >= threshold && margin >= 0.2;

      return {
        confident: isConfident,
        character: labels[bestIdx],
        confidence: bestProb,
        secondConfidence: secondProb
      };
    }
  }

  global.MagicRecognition = new RecognitionEngine();
})(window);
