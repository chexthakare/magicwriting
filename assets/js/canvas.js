/**
 * canvas.js
 * Smooth HTML5 Drawing Canvas with Pointer Events (mouse + touchscreen),
 * devicePixelRatio scaling, stroke history (Undo), Eraser, Brush colors & sizes,
 * and inactivity callback for Free Writing auto-recognition.
 */
(function (global) {
  'use strict';

  class DrawingCanvas {
    constructor(canvasEl, guideInstance, options = {}) {
      this.canvas = canvasEl;
      this.ctx = canvasEl.getContext('2d', { willReadFrequently: true });
      this.guide = guideInstance;

      this.onInactivityEnd = options.onInactivityEnd || null;
      this.onStrokeStart = options.onStrokeStart || null;
      this.inactivityDelayMs = options.inactivityDelayMs || 950;

      this.tool = 'brush'; // 'brush' | 'eraser'
      this.brushColor = '#2b2d42';
      this.brushSize = 22;

      this.strokes = []; // Array of { tool, color, size, points: [{x, y}] }
      this.currentStroke = null;
      this.activePointerId = null;
      this.inactivityTimer = null;

      this.cssWidth = 0;
      this.cssHeight = 0;
      this.dpr = 1;

      this._bindEvents();
      this.resize();
    }

    _bindEvents() {
      this.canvas.addEventListener('pointerdown', (e) => this._handlePointerDown(e));
      this.canvas.addEventListener('pointermove', (e) => this._handlePointerMove(e));
      this.canvas.addEventListener('pointerup', (e) => this._handlePointerUp(e));
      this.canvas.addEventListener('pointercancel', (e) => this._handlePointerUp(e));

      // Prevent accidental context menu / scrolling on touchscreens
      this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());

      if (typeof ResizeObserver !== 'undefined') {
        const ro = new ResizeObserver(() => this.resize());
        ro.observe(this.canvas.parentElement);
      } else {
        global.addEventListener('resize', () => this.resize());
      }
    }

    resize() {
      const stage = this.canvas.parentElement;
      if (!stage) return;
      const rect = stage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;

      const dpr = Math.min(global.devicePixelRatio || 1, 2);
      this.cssWidth = rect.width;
      this.cssHeight = rect.height;
      this.dpr = dpr;

      this.canvas.width = Math.round(rect.width * dpr);
      this.canvas.height = Math.round(rect.height * dpr);
      this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (this.guide) {
        this.guide.resize(rect.width, rect.height, dpr);
      }
      this._redrawAll();
    }

    _getPoint(e) {
      const rect = this.canvas.getBoundingClientRect();
      return {
        x: e.clientX - rect.left,
        y: e.clientY - rect.top
      };
    }

    _clearInactivityTimer() {
      if (this.inactivityTimer) {
        clearTimeout(this.inactivityTimer);
        this.inactivityTimer = null;
      }
    }

    _scheduleInactivity() {
      this._clearInactivityTimer();
      if (typeof this.onInactivityEnd === 'function' && this.strokes.length > 0) {
        this.inactivityTimer = setTimeout(() => {
          this.onInactivityEnd();
        }, this.inactivityDelayMs);
      }
    }

    _handlePointerDown(e) {
      if (e.button !== undefined && e.button !== 0 && e.pointerType === 'mouse') return;
      if (this.activePointerId !== null) return;

      e.preventDefault();
      this._clearInactivityTimer();
      this.activePointerId = e.pointerId;
      try {
        this.canvas.setPointerCapture(e.pointerId);
      } catch (_) {}

      const pt = this._getPoint(e);
      this.currentStroke = {
        tool: this.tool,
        color: this.brushColor,
        size: this.tool === 'eraser' ? this.brushSize * 1.4 : this.brushSize,
        points: [pt]
      };
      this.strokes.push(this.currentStroke);

      if (typeof this.onStrokeStart === 'function') {
        this.onStrokeStart();
      }

      this._drawDot(this.currentStroke, pt);
    }

    _handlePointerMove(e) {
      if (this.activePointerId !== e.pointerId || !this.currentStroke) return;
      e.preventDefault();

      // Use coalesced events when available for ultra-smooth fast finger strokes
      const events = typeof e.getCoalescedEvents === 'function' ? e.getCoalescedEvents() : [e];
      for (const ev of events) {
        const pt = this._getPoint(ev);
        const pts = this.currentStroke.points;
        const last = pts[pts.length - 1];
        const dist = Math.hypot(pt.x - last.x, pt.y - last.y);
        if (dist < 1.5) continue;
        pts.push(pt);
        this._drawSmoothSegment(this.currentStroke, pts.length - 1);
      }
    }

    _handlePointerUp(e) {
      if (this.activePointerId !== e.pointerId) return;
      e.preventDefault();
      try {
        this.canvas.releasePointerCapture(e.pointerId);
      } catch (_) {}

      this.activePointerId = null;
      this.currentStroke = null;
      this._scheduleInactivity();
    }

    _applyStrokeStyle(stroke) {
      const ctx = this.ctx;
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';
      ctx.lineWidth = stroke.size;
      if (stroke.tool === 'eraser') {
        ctx.globalCompositeOperation = 'destination-out';
        ctx.strokeStyle = 'rgba(0,0,0,1)';
        ctx.fillStyle = 'rgba(0,0,0,1)';
      } else {
        ctx.globalCompositeOperation = 'source-over';
        ctx.strokeStyle = stroke.color;
        ctx.fillStyle = stroke.color;
      }
    }

    _drawDot(stroke, pt) {
      const ctx = this.ctx;
      ctx.save();
      this._applyStrokeStyle(stroke);
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, stroke.size / 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    _drawSmoothSegment(stroke, idx) {
      const pts = stroke.points;
      if (idx < 1) return;
      const ctx = this.ctx;
      ctx.save();
      this._applyStrokeStyle(stroke);

      ctx.beginPath();
      if (idx === 1) {
        ctx.moveTo(pts[0].x, pts[0].y);
        ctx.lineTo(pts[1].x, pts[1].y);
      } else {
        const p0 = pts[idx - 2];
        const p1 = pts[idx - 1];
        const p2 = pts[idx];
        const mid1x = (p0.x + p1.x) / 2;
        const mid1y = (p0.y + p1.y) / 2;
        const mid2x = (p1.x + p2.x) / 2;
        const mid2y = (p1.y + p2.y) / 2;
        ctx.moveTo(mid1x, mid1y);
        ctx.quadraticCurveTo(p1.x, p1.y, mid2x, mid2y);
      }
      ctx.stroke();
      ctx.restore();
    }

    _redrawAll() {
      this.ctx.clearRect(0, 0, this.cssWidth, this.cssHeight);
      for (const stroke of this.strokes) {
        if (stroke.points.length === 1) {
          this._drawDot(stroke, stroke.points[0]);
        } else {
          for (let i = 1; i < stroke.points.length; i++) {
            this._drawSmoothSegment(stroke, i);
          }
        }
      }
    }

    setTool(tool) {
      this.tool = tool === 'eraser' ? 'eraser' : 'brush';
    }

    setBrushColor(color) {
      this.brushColor = color;
      this.tool = 'brush';
    }

    setBrushSize(size) {
      this.brushSize = Number(size) || 22;
    }

    undo() {
      this._clearInactivityTimer();
      if (this.strokes.length === 0) return false;
      this.strokes.pop();
      this._redrawAll();
      if (this.strokes.length > 0) {
        this._scheduleInactivity();
      }
      return true;
    }

    clear() {
      this._clearInactivityTimer();
      this.strokes = [];
      this.currentStroke = null;
      this.activePointerId = null;
      this.ctx.clearRect(0, 0, this.cssWidth, this.cssHeight);
    }

    hasStrokes() {
      return this.strokes.length > 0;
    }
  }

  global.MagicCanvas = DrawingCanvas;
})(window);
