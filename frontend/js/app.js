// مدیریت صفحه ماشین‌حساب علمی
const displayValue = document.getElementById("displayValue");
const expressionDisplay = document.getElementById("expression");
const modeLabel = document.getElementById("modeLabel");
const keypad = document.querySelector(".keypad");

let expression = "";
let justEvaluated = false;

function render(value = expression || "0") {
  displayValue.textContent = value;
  expressionDisplay.textContent = justEvaluated ? expression : "";
  modeLabel.textContent = Calculator.getAngleMode();
}

function append(value) {
  if (justEvaluated && /[0-9πe.(]/.test(value)) expression = "";
  justEvaluated = false;
  expression += value;
  render(expression);
}

function clearAll() {
  expression = "";
  justEvaluated = false;
  expressionDisplay.textContent = "";
  render("0");
}

function backspace() {
  if (justEvaluated) { clearAll(); return; }
  expression = expression.slice(0, -1);
  render(expression || "0");
}

function addFunction(name) {
  if (justEvaluated) expression = "";
  justEvaluated = false;
  expression += `${name}(`;
  render(expression);
}

function calculate() {
  if (!expression.trim()) return;
  try {
    const result = Calculator.evaluate(expression);
    const formatted = Number(result.toPrecision(12)).toString();
    expressionDisplay.textContent = `${expression} =`;
    displayValue.textContent = formatted;
    expression = formatted;
    justEvaluated = true;
  } catch (error) {
    expressionDisplay.textContent = expression;
    displayValue.textContent = error.message;
    justEvaluated = true;
  }
}

function toggleAngle() {
  const next = Calculator.getAngleMode() === "DEG" ? "RAD" : "DEG";
  Calculator.setAngleMode(next);
  modeLabel.textContent = next;
  const button = document.querySelector('[data-action="toggle-angle"]');
  button.textContent = next;
}

keypad.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  if (button.dataset.digit !== undefined) return append(button.dataset.digit);
  if (button.dataset.insert) return append(button.dataset.insert);
  if (button.dataset.function) return addFunction(button.dataset.function);

  switch (button.dataset.action) {
    case "clear": clearAll(); break;
    case "backspace": backspace(); break;
    case "decimal": append("."); break;
    case "equals": calculate(); break;
    case "toggle-angle": toggleAngle(); break;
    case "sign": append("-"); break;
  }
});

document.addEventListener("keydown", (event) => {
  if (/^[0-9.]$/.test(event.key)) append(event.key);
  else if (["+", "-", "*", "/", "^", "%", "(", ")", "!"].includes(event.key)) append(event.key);
  else if (event.key === "Enter" || event.key === "=") calculate();
  else if (event.key === "Backspace") backspace();
  else if (event.key === "Escape") clearAll();
});

render("0");
