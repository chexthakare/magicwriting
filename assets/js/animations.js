/**
 * animations.js
 * Child-friendly illustrations (countable SVGs for numbers 0-9, colorful cards for A-Z)
 * and gentle, calm celebration animations (bounce, stars, soft confetti).
 */
(function (global) {
  'use strict';

  const ITEM_SVGS = {
    apple: '<svg viewBox="0 0 48 48" class="mini-svg"><path d="M24 12c-5-4-14-1-14 10 0 11 7 20 14 20s14-9 14-20c0-11-9-14-14-10z" fill="#ff5d73"/><path d="M24 12c0-5 4-8 8-8-1 4-4 7-8 8z" fill="#4cc964"/><ellipse cx="18" cy="20" rx="2.5" ry="4.5" fill="rgba(255,255,255,0.45)"/></svg>',
    balloon: '<svg viewBox="0 0 48 48" class="mini-svg"><ellipse cx="24" cy="20" rx="12" ry="15" fill="#6ec6ff"/><path d="M24 35l-3 4h6l-3-4z" fill="#6ec6ff"/><path d="M24 39c0 4-3 5-1 8" stroke="#8d99ae" stroke-width="2" fill="none"/><ellipse cx="19" cy="14" rx="2.5" ry="4.5" fill="rgba(255,255,255,0.5)"/></svg>',
    star: '<svg viewBox="0 0 48 48" class="mini-svg"><path d="M24 5l5.5 11.5L42 18.3l-9 8.8 2.1 12.4L24 33.6 12.9 39.5 15 27.1l-9-8.8 12.5-1.8z" fill="#ffd166" stroke="#f4a261" stroke-width="2" stroke-linejoin="round"/></svg>',
    butterfly: '<svg viewBox="0 0 48 48" class="mini-svg"><ellipse cx="15" cy="18" rx="9" ry="10" fill="#c77dff"/><ellipse cx="33" cy="18" rx="9" ry="10" fill="#c77dff"/><ellipse cx="17" cy="31" rx="7" ry="8" fill="#ff8fab"/><ellipse cx="31" cy="31" rx="7" ry="8" fill="#ff8fab"/><rect x="22" y="13" width="4" height="23" rx="2" fill="#4a4e69"/></svg>',
    flower: '<svg viewBox="0 0 48 48" class="mini-svg"><circle cx="24" cy="12" r="7" fill="#ff8fab"/><circle cx="35" cy="20" r="7" fill="#ff8fab"/><circle cx="31" cy="33" r="7" fill="#ff8fab"/><circle cx="17" cy="33" r="7" fill="#ff8fab"/><circle cx="13" cy="20" r="7" fill="#ff8fab"/><circle cx="24" cy="23" r="7" fill="#ffd166"/></svg>',
    fish: '<svg viewBox="0 0 48 48" class="mini-svg"><ellipse cx="22" cy="24" rx="14" ry="10" fill="#4cc9f0"/><path d="M35 24l9-8v16z" fill="#4895ef"/><circle cx="15" cy="22" r="2.2" fill="#1d3557"/></svg>',
    duck: '<svg viewBox="0 0 48 48" class="mini-svg"><ellipse cx="25" cy="29" rx="13" ry="9" fill="#ffd166"/><circle cx="19" cy="17" r="7.5" fill="#ffd166"/><path d="M12 17l-6 2 6 2z" fill="#f77f00"/><circle cx="17" cy="15.5" r="1.6" fill="#1d3557"/></svg>',
    strawberry: '<svg viewBox="0 0 48 48" class="mini-svg"><path d="M24 41c-9-4-13-14-12-21 1-5 6-7 12-7s11 2 12 7c1 7-3 17-12 21z" fill="#ff4d6d"/><path d="M17 13l7-5 7 5-7 2z" fill="#38b000"/><circle cx="20" cy="22" r="1.2" fill="#fff0f3"/><circle cx="28" cy="23" r="1.2" fill="#fff0f3"/><circle cx="24" cy="30" r="1.2" fill="#fff0f3"/></svg>',
    moon: '<svg viewBox="0 0 48 48" class="mini-svg"><path d="M31 10a15 15 0 1 0 9 27 12 12 0 1 1-9-27z" fill="#ffd166"/></svg>'
  };

  function renderIllustration(category, char) {
    const info = global.MagicLanguage.getCharacterInfo(category, char);
    if (!info) return '<div class="placeholder-art">✨✏️✨</div>';

    if (category === 'digits') {
      if (info.count === 0) {
        return `<div class="countable-wrap"><div class="zero-badge">No apples here — ZERO!</div>${ITEM_SVGS.moon}</div>`;
      }
      const svg = ITEM_SVGS[info.item] || ITEM_SVGS.star;
      const itemsHtml = Array.from({ length: info.count }, () => `<span class="count-item">${svg}</span>`).join('');
      return `<div class="countable-grid">${itemsHtml}</div><div class="illustration-caption">${info.label}</div>`;
    }

    return `<div class="alpha-illustration-badge"><span class="alpha-emoji">${info.emoji}</span></div><div class="illustration-caption">${char} for ${info.word}</div>`;
  }

  function triggerCelebration(resultCharEl, celebrationLayerEl) {
    if (resultCharEl) {
      resultCharEl.classList.remove('bounce-pop');
      void resultCharEl.offsetWidth; // restart CSS animation
      resultCharEl.classList.add('bounce-pop');
    }

    if (!celebrationLayerEl) return;
    celebrationLayerEl.innerHTML = '';

    const colors = ['#ff6b9d', '#ffd166', '#06d6a0', '#4cc9f0', '#9b5de5'];
    const shapes = ['★', '✦', '●', '✿'];
    const pieceCount = 24;

    for (let i = 0; i < pieceCount; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.textContent = shapes[i % shapes.length];
      piece.style.left = `${8 + Math.random() * 84}%`;
      piece.style.color = colors[i % colors.length];
      piece.style.fontSize = `${16 + Math.random() * 14}px`;
      piece.style.animationDelay = `${Math.random() * 0.35}s`;
      piece.style.animationDuration = `${1.4 + Math.random() * 0.9}s`;
      celebrationLayerEl.appendChild(piece);
    }

    setTimeout(() => {
      if (celebrationLayerEl) celebrationLayerEl.innerHTML = '';
    }, 2600);
  }

  global.MagicAnimations = {
    renderIllustration,
    triggerCelebration
  };
})(window);
