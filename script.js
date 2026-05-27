/* ============================================================
   CALCULUS — Modern Calculator Logic
   Clean, beginner-friendly JavaScript with comments.
   ============================================================ */

// ── DOM References ──────────────────────────────────────────
const display    = document.getElementById('display');
const expression = document.getElementById('expression');
const buttons    = document.querySelectorAll('.btn');

// ── State ────────────────────────────────────────────────────
// currentValue  : what the user is currently typing
// previousValue : the value before an operator was pressed
// operator      : the pending operator (+, -, *, /)
// waitingForNext: true right after an operator is pressed
// justCalculated: true right after = is pressed (start fresh on next number)

let currentValue   = '0';
let previousValue  = '';
let operator       = null;
let waitingForNext = false;
let justCalculated = false;

// ── Helpers ──────────────────────────────────────────────────

/**
 * Update the main display text.
 * Shrinks font size for very long numbers.
 */
function updateDisplay(value) {
  display.textContent = value;

  // Dynamically shrink font for long numbers
  const len = String(value).replace('-', '').length;
  if (len > 12)      display.style.fontSize = '22px';
  else if (len > 9)  display.style.fontSize = '30px';
  else if (len > 6)  display.style.fontSize = '38px';
  else               display.style.fontSize = '';

  display.classList.remove('error');
}

/**
 * Show a small expression line above the main display,
 * e.g. "12 + 5 ="
 */
function updateExpression(text) {
  expression.textContent = text;
}

/**
 * Highlight the active operator button.
 */
function highlightOperator(op) {
  // Remove previous highlights
  document.querySelectorAll('.btn-operator').forEach(btn => {
    btn.classList.remove('active');
  });
  // Highlight the matching button
  if (op) {
    document.querySelectorAll('.btn-operator').forEach(btn => {
      if (btn.dataset.value === op) btn.classList.add('active');
    });
  }
}

/**
 * Flash the display briefly (called on equals).
 */
function flashDisplay() {
  display.classList.remove('flash');
  // Force reflow so the animation restarts
  void display.offsetWidth;
  display.classList.add('flash');
}

/**
 * Limit decimal precision and remove trailing zeros.
 * e.g. 0.10000000001 → "0.1"
 */
function formatResult(num) {
  // Handle floating-point imprecision
  let result = parseFloat(num.toPrecision(12));
  return String(result);
}

// ── Core Actions ─────────────────────────────────────────────

/**
 * Handle a digit (0–9) being pressed.
 */
function handleNumber(value) {
  if (justCalculated) {
    // After an equals, start fresh
    currentValue   = value;
    justCalculated = false;
  } else if (waitingForNext) {
    // An operator was just pressed — start typing new number
    currentValue   = value;
    waitingForNext = false;
  } else {
    // Append digit (but don't allow more than 15 chars)
    if (currentValue.length >= 15) return;
    currentValue = (currentValue === '0') ? value : currentValue + value;
  }
  updateDisplay(currentValue);
}

/**
 * Handle the decimal point.
 */
function handleDecimal() {
  if (waitingForNext || justCalculated) {
    // Start a new decimal number
    currentValue   = '0.';
    waitingForNext = false;
    justCalculated = false;
    updateDisplay(currentValue);
    return;
  }
  // Only add a decimal if there isn't one already
  if (!currentValue.includes('.')) {
    currentValue += '.';
    updateDisplay(currentValue);
  }
}

/**
 * Handle an operator button (+, -, *, /).
 */
function handleOperator(op) {
  // If we already have a pending calculation, evaluate first
  if (operator && !waitingForNext) {
    handleEquals(true); // silent equals (don't flash)
  }

  previousValue  = currentValue;
  operator       = op;
  waitingForNext = true;
  justCalculated = false;

  // Show operator symbols nicely in the expression line
  const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  updateExpression(`${previousValue} ${symbols[op]}`);
  highlightOperator(op);
}

/**
 * Perform the calculation and show the result.
 * @param {boolean} silent - if true, skip the flash (used for chained ops)
 */
function handleEquals(silent = false) {
  // Nothing to calculate if no operator is set
  if (!operator || waitingForNext) return;

  const prev = parseFloat(previousValue);
  const curr = parseFloat(currentValue);

  // Guard: prevent division by zero
  if (operator === '/' && curr === 0) {
    display.textContent = 'Cannot ÷ 0';
    display.classList.add('error');
    updateExpression('');
    resetState();
    return;
  }

  // Perform the arithmetic
  let result;
  switch (operator) {
    case '+': result = prev + curr; break;
    case '-': result = prev - curr; break;
    case '*': result = prev * curr; break;
    case '/': result = prev / curr; break;
  }

  // Show the full expression in the small line
  const symbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
  if (!silent) {
    updateExpression(`${previousValue} ${symbols[operator]} ${currentValue} =`);
    flashDisplay();
  }

  // Format and display result
  const formatted = formatResult(result);
  currentValue   = formatted;
  operator       = null;
  waitingForNext = false;
  justCalculated = !silent; // If silent (chained), don't mark as "just calculated"

  highlightOperator(null); // Remove operator highlight
  updateDisplay(formatted);
}

/**
 * Clear everything and reset to zero.
 */
function handleClear() {
  currentValue   = '0';
  previousValue  = '';
  operator       = null;
  waitingForNext = false;
  justCalculated = false;

  updateDisplay('0');
  updateExpression('');
  highlightOperator(null);
  display.classList.remove('error');
}

/**
 * Reset internal state (used after errors).
 */
function resetState() {
  operator       = null;
  waitingForNext = false;
  justCalculated = false;
  previousValue  = '';
  currentValue   = '0';
}

// ── Button Click Listeners ────────────────────────────────────

buttons.forEach(btn => {
  btn.addEventListener('click', () => {
    const action = btn.dataset.action;
    const value  = btn.dataset.value;

    switch (action) {
      case 'number':   handleNumber(value);   break;
      case 'decimal':  handleDecimal();       break;
      case 'operator': handleOperator(value); break;
      case 'equals':   handleEquals();        break;
      case 'clear':    handleClear();         break;
    }
  });
});

// ── Keyboard Support ─────────────────────────────────────────

/**
 * Map keyboard keys to calculator actions.
 */
const keyMap = {
  '0': () => handleNumber('0'),
  '1': () => handleNumber('1'),
  '2': () => handleNumber('2'),
  '3': () => handleNumber('3'),
  '4': () => handleNumber('4'),
  '5': () => handleNumber('5'),
  '6': () => handleNumber('6'),
  '7': () => handleNumber('7'),
  '8': () => handleNumber('8'),
  '9': () => handleNumber('9'),
  '.': () => handleDecimal(),
  ',': () => handleDecimal(),   // Some keyboard layouts use comma
  '+': () => handleOperator('+'),
  '-': () => handleOperator('-'),
  '*': () => handleOperator('*'),
  'x': () => handleOperator('*'),
  'X': () => handleOperator('*'),
  '/': () => handleOperator('/'),
  'Enter':     () => handleEquals(),
  '=':         () => handleEquals(),
  'Backspace': () => handleClear(),  // Backspace clears all for simplicity
  'Escape':    () => handleClear(),
  'c':         () => handleClear(),
  'C':         () => handleClear(),
};

document.addEventListener('keydown', (e) => {
  const handler = keyMap[e.key];
  if (!handler) return;

  e.preventDefault(); // Prevent browser shortcuts (e.g. "/" opening search)
  handler();

  // Visually flash the matching button for keyboard feedback
  flashKeyButton(e.key);
});

/**
 * Briefly highlight the on-screen button that matches a key press.
 */
function flashKeyButton(key) {
  let targetBtn = null;

  buttons.forEach(btn => {
    const action = btn.dataset.action;
    const value  = btn.dataset.value;

    if (action === 'number'   && value === key)            targetBtn = btn;
    if (action === 'operator' && value === key)            targetBtn = btn;
    if (action === 'decimal'  && (key === '.' || key === ',')) targetBtn = btn;
    if (action === 'equals'   && (key === '=' || key === 'Enter')) targetBtn = btn;
    if (action === 'clear'    && (key === 'c' || key === 'C' || key === 'Escape' || key === 'Backspace')) targetBtn = btn;
  });

  if (targetBtn) {
    targetBtn.classList.add('key-active');
    setTimeout(() => targetBtn.classList.remove('key-active'), 120);
  }
}
