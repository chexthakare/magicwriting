/**
 * tracing.js
 * Draws a large, clear dotted character guide on the background guide canvas
 * for Guided Writing Mode (0-9 and A-Z).
 */
(function (global) {
  'use strict';

  class TracingGuide {
    constructor(guideCanvas) {
      this.canvas = guideCanvas;
      this.ctx = guideCanvas.getContext('2d');
      this.visible = true;
      this.character = '1';
    }

    setVisible(visible) {
      this.visible = Boolean(visible);
      this.render();
    }

    setCharacter(char) {
      this.character = String(char);
      this.render();
    }

    resize(cssWidth, cssHeight, dpr) {
      this.cssWidth = cssWidth;
      this.cssHeight = cssHeight;
      this.dpr = dpr;
      this.canvas.width = Math.round(cssWidth * dpr);
      this.canvas.height = Math.round(cssHeight * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      this.render();
    }

    render() {
      if (!this.cssWidth || !this.cssHeight) return;
      const ctx = this.ctx;
      const w = this.cssWidth;
      const h = this.cssHeight;

      ctx.clearRect(0, 0, w, h);

      // Draw subtle nursery writing guidelines (top, middle dashed, bottom)
      ctx.save();
      ctx.strokeStyle = 'rgba(130, 175, 225, 0.25)';
      ctx.lineWidth = 2;
      ctx.setLineDash([8, 8]);
      [0.2, 0.5, 0.8].forEach((ratio) => {
        const y = Math.round(h * ratio);
        ctx.beginPath();
        ctx.moveTo(20, y);
        ctx.lineTo(w - 20, y);
        ctx.stroke();
      });
      ctx.restore();

      if (!this.visible || !this.character) return;

      const fontSize = Math.min(w, h) * 0.72;
      ctx.save();
      ctx.font = `700 ${fontSize}px "Nunito", "Comic Sans MS", "Trebuchet MS", sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';

      // Soft pastel fill hint
      ctx.fillStyle = 'rgba(126, 200, 255, 0.14)';
      ctx.fillText(this.character, w / 2, h / 2 + fontSize * 0.04);

      // Clear dotted outline for tracing
      ctx.strokeStyle = 'rgba(72, 132, 200, 0.65)';
      ctx.lineWidth = Math.max(3, fontSize * 0.018);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.setLineDash([10, 10]);
      ctx.strokeText(this.character, w / 2, h / 2 + fontSize * 0.04);
      ctx.restore();
    }
  }

  global.MagicTracing = TracingGuide;
})(window);
