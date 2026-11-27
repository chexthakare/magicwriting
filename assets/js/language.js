/**
 * language.js
 * English content dictionary for numbers 0-9 and uppercase English alphabets A-Z,
 * plus UI teacher prompts.
 */
(function (global) {
  'use strict';

  const ENCOURAGEMENTS = [
    'Wonderful!',
    'Very Good!',
    'Amazing!',
    'Well Done!',
    'Super!'
  ];

  const DIGITS = {
    '0': { word: 'ZERO', count: 0, item: 'moon', label: 'Zero', speech: 'Zero!' },
    '1': { word: 'ONE', count: 1, item: 'apple', label: 'One apple', speech: 'One!' },
    '2': { word: 'TWO', count: 2, item: 'apple', label: 'Two apples', speech: 'Two!' },
    '3': { word: 'THREE', count: 3, item: 'balloon', label: 'Three balloons', speech: 'Three!' },
    '4': { word: 'FOUR', count: 4, item: 'star', label: 'Four stars', speech: 'Four!' },
    '5': { word: 'FIVE', count: 5, item: 'butterfly', label: 'Five butterflies', speech: 'Five!' },
    '6': { word: 'SIX', count: 6, item: 'flower', label: 'Six flowers', speech: 'Six!' },
    '7': { word: 'SEVEN', count: 7, item: 'fish', label: 'Seven fish', speech: 'Seven!' },
    '8': { word: 'EIGHT', count: 8, item: 'duck', label: 'Eight ducks', speech: 'Eight!' },
    '9': { word: 'NINE', count: 9, item: 'strawberry', label: 'Nine strawberries', speech: 'Nine!' }
  };

  const ALPHABETS = {
    A: { word: 'APPLE', emoji: '🍎', speech: 'A. A for Apple!' },
    B: { word: 'BALL', emoji: '⚽', speech: 'B. B for Ball!' },
    C: { word: 'CAT', emoji: '🐱', speech: 'C. C for Cat!' },
    D: { word: 'DOG', emoji: '🐶', speech: 'D. D for Dog!' },
    E: { word: 'ELEPHANT', emoji: '🐘', speech: 'E. E for Elephant!' },
    F: { word: 'FISH', emoji: '🐟', speech: 'F. F for Fish!' },
    G: { word: 'GRAPES', emoji: '🍇', speech: 'G. G for Grapes!' },
    H: { word: 'HAT', emoji: '👒', speech: 'H. H for Hat!' },
    I: { word: 'ICE CREAM', emoji: '🍦', speech: 'I. I for Ice Cream!' },
    J: { word: 'JUG', emoji: '🫗', speech: 'J. J for Jug!' },
    K: { word: 'KITE', emoji: '🪁', speech: 'K. K for Kite!' },
    L: { word: 'LION', emoji: '🦁', speech: 'L. L for Lion!' },
    M: { word: 'MANGO', emoji: '🥭', speech: 'M. M for Mango!' },
    N: { word: 'NEST', emoji: '🪺', speech: 'N. N for Nest!' },
    O: { word: 'ORANGE', emoji: '🍊', speech: 'O. O for Orange!' },
    P: { word: 'PARROT', emoji: '🦜', speech: 'P. P for Parrot!' },
    Q: { word: 'QUEEN', emoji: '👑', speech: 'Q. Q for Queen!' },
    R: { word: 'RABBIT', emoji: '🐰', speech: 'R. R for Rabbit!' },
    S: { word: 'SUN', emoji: '☀️', speech: 'S. S for Sun!' },
    T: { word: 'TIGER', emoji: '🐯', speech: 'T. T for Tiger!' },
    U: { word: 'UMBRELLA', emoji: '☂️', speech: 'U. U for Umbrella!' },
    V: { word: 'VAN', emoji: '🚐', speech: 'V. V for Van!' },
    W: { word: 'WATCH', emoji: '⌚', speech: 'W. W for Watch!' },
    X: { word: 'XYLOPHONE', emoji: '🎼', speech: 'X. X for Xylophone!' },
    Y: { word: 'YAK', emoji: '🐂', speech: 'Y. Y for Yak!' },
    Z: { word: 'ZEBRA', emoji: '🦓', speech: 'Z. Z for Zebra!' }
  };

  function getDigitInfo(digit) {
    return DIGITS[String(digit)] || null;
  }

  function getAlphabetInfo(letter) {
    return ALPHABETS[String(letter).toUpperCase()] || null;
  }

  function getCharacterInfo(category, char) {
    return category === 'digits' ? getDigitInfo(char) : getAlphabetInfo(char);
  }

  function getDisplayPhrase(category, char) {
    const info = getCharacterInfo(category, char);
    if (!info) return '';
    if (category === 'digits') {
      return `${info.word}!`;
    }
    return `${char} FOR ${info.word}!`;
  }

  function getSpokenText(category, char) {
    const info = getCharacterInfo(category, char);
    return info ? info.speech : '';
  }

  function getTraceInstruction(category, char) {
    if (category === 'digits') {
      const info = getDigitInfo(char);
      return info ? `Trace the number ${info.word}!` : `Trace ${char}!`;
    }
    return `Trace the letter ${char}!`;
  }

  function getRandomEncouragement() {
    return ENCOURAGEMENTS[Math.floor(Math.random() * ENCOURAGEMENTS.length)];
  }

  global.MagicLanguage = {
    DIGITS,
    ALPHABETS,
    ENCOURAGEMENTS,
    getDigitInfo,
    getAlphabetInfo,
    getCharacterInfo,
    getDisplayPhrase,
    getSpokenText,
    getTraceInstruction,
    getRandomEncouragement
  };
})(window);
