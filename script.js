const display = document.querySelector('#display');
const expression = document.querySelector('#expression');

// Keep the current input separate from the pending operation.
let current = '0';
let previous = null;
let operator = null;
let startNew = false;

const symbols = {
  '+': '+',
  '-': '−',
  '*': '×',
  '/': '÷',
};

function render() {
  display.textContent = current;
  expression.textContent = previous !== null && operator
    ? `${previous} ${symbols[operator]}`
    : '\u00a0';
}

function reset() {
  current = '0';
  previous = null;
  operator = null;
  startNew = false;
}

function inputNumber(value) {
  // Start a fresh number after an operation or an error.
  if (current === 'Error' || startNew) {
    current = '0';
    startNew = false;
  }

  if (value === '.') {
    if (!current.includes('.')) current += '.';
  } else if (current.replace('-', '').replace('.', '').length < 15) {
    current = current === '0' ? value : current + value;
  }
}

function calculate(a, b, op) {
  if (op === '/' && b === 0) return 'Error';

  const operations = {
    '+': () => a + b,
    '-': () => a - b,
    '*': () => a * b,
    '/': () => a / b,
  };
  const result = operations[op]();

  // Limit floating-point noise and handle values outside the numeric range.
  return Number.isFinite(result) ? String(Number(result.toPrecision(12))) : 'Error';
}

function chooseOperator(next) {
  if (current === 'Error') return;

  // Resolve a pending operation before chaining the next one.
  if (operator && !startNew) {
    current = calculate(Number(previous), Number(current), operator);
    if (current === 'Error') {
      previous = null;
      operator = null;
      return;
    }
  }

  previous = current;
  operator = next;
  startNew = true;
}

function equals() {
  if (operator === null || startNew || current === 'Error') return;

  current = calculate(Number(previous), Number(current), operator);
  previous = null;
  operator = null;
  startNew = true;
}

function action(name) {
  if (name === 'clear') reset();
  if (name === 'equals') equals();
  if (name === 'delete' && current !== 'Error' && !startNew) {
    current = current.length > 1 ? current.slice(0, -1) : '0';
  }
  if (name === 'percent' && current !== 'Error') {
    current = String(Number(current) / 100);
    startNew = false;
  }
}

// Route button clicks through the same input and action functions as the keyboard.
document.querySelector('.keys').addEventListener('click', event => {
  const button = event.target.closest('button');
  if (!button) return;

  if (button.dataset.number !== undefined) inputNumber(button.dataset.number);
  else if (button.dataset.operator) chooseOperator(button.dataset.operator);
  else action(button.dataset.action);

  render();
});

document.addEventListener('keydown', event => {
  if (/^[0-9.]$/.test(event.key)) inputNumber(event.key);
  else if (['+', '-', '*', '/'].includes(event.key)) chooseOperator(event.key);
  else if (event.key === 'Enter' || event.key === '=') action('equals');
  else if (event.key === 'Backspace') action('delete');
  else if (event.key === 'Escape') action('clear');
  else if (event.key === '%') action('percent');
  else return;

  event.preventDefault();
  render();
});

render();
