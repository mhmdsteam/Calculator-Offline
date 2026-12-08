// موتور محاسبات علمی با تجزیه‌گر عبارت؛ بدون eval و بدون کتابخانه خارجی
window.Calculator = (() => {
  let angleMode = "DEG";

  function setAngleMode(mode) {
    angleMode = mode === "RAD" ? "RAD" : "DEG";
  }

  function factorial(n) {
    if (!Number.isInteger(n) || n < 0 || n > 170) {
      throw new Error("فاکتوریل فقط برای اعداد صحیح ۰ تا ۱۷۰ تعریف شده است.");
    }
    let result = 1;
    for (let i = 2; i <= n; i++) result *= i;
    return result;
  }

  function tokenize(input) {
    const s = input.replace(/×/g, "*").replace(/÷/g, "/").replace(/π/g, "pi").replace(/\s+/g, "");
    const tokens = [];
    let i = 0;
    while (i < s.length) {
      const rest = s.slice(i);
      const number = rest.match(/^(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/i);
      const identifier = rest.match(/^[a-z]+/i);
      if (number) { tokens.push({ type: "number", value: Number(number[0]) }); i += number[0].length; }
      else if (identifier) { tokens.push({ type: "id", value: identifier[0].toLowerCase() }); i += identifier[0].length; }
      else if ("+-*/^()%!".includes(s[i])) { tokens.push({ type: s[i], value: s[i] }); i++; }
      else { throw new Error("عبارت واردشده معتبر نیست."); }
    }
    return tokens;
  }

  function evaluate(input) {
    const tokens = tokenize(input);
    let pos = 0;
    const peek = () => tokens[pos];
    const take = () => tokens[pos++];

    function primary() {
      const t = take();
      if (!t) throw new Error("عبارت ناقص است.");
      let value;
      if (t.type === "number") value = t.value;
      else if (t.type === "id") {
        if (t.value === "pi") value = Math.PI;
        else if (t.value === "e") value = Math.E;
        else {
          if (peek()?.type !== "(") throw new Error("تابع باید با پرانتز نوشته شود.");
          take();
          const arg = expression();
          if (take()?.type !== ")") throw new Error("پرانتز بسته نشده است.");
          value = applyFunction(t.value, arg);
        }
      } else if (t.type === "(") {
        value = expression();
        if (take()?.type !== ")") throw new Error("پرانتز بسته نشده است.");
      } else {
        throw new Error("عبارت واردشده معتبر نیست.");
      }

      while (peek()?.type === "!") { take(); value = factorial(value); }
      return value;
    }

    function unary() {
      if (peek()?.type === "+") { take(); return unary(); }
      if (peek()?.type === "-") { take(); return -unary(); }
      return primary();
    }

    function power() {
      let left = unary();
      if (peek()?.type === "^") { take(); left = Math.pow(left, power()); }
      return left;
    }

    function term() {
      let value = power();
      while (peek() && ["*", "/", "%"].includes(peek().type)) {
        const op = take().type;
        const right = power();
        if ((op === "/" || op === "%") && right === 0) throw new Error("تقسیم بر صفر امکان‌پذیر نیست.");
        if (op === "*") value *= right;
        if (op === "/") value /= right;
        if (op === "%") value %= right;
      }
      return value;
    }

    function expression() {
      let value = term();
      while (peek() && ["+", "-"].includes(peek().type)) {
        const op = take().type;
        const right = term();
        value = op === "+" ? value + right : value - right;
      }
      return value;
    }

    if (!tokens.length) throw new Error("ابتدا یک عبارت وارد کنید.");
    const result = expression();
    if (pos !== tokens.length) throw new Error("ساختار عبارت صحیح نیست.");
    if (!Number.isFinite(result)) throw new Error("نتیجه خارج از محدوده مجاز است.");
    return result;
  }

  function applyFunction(name, x) {
    const radians = angleMode === "DEG" ? x * Math.PI / 180 : x;
    switch (name) {
      case "sin": return Math.sin(radians);
      case "cos": return Math.cos(radians);
      case "tan":
        if (Math.abs(Math.cos(radians)) < 1e-12) throw new Error("تانژانت این زاویه تعریف‌نشده است.");
        return Math.tan(radians);
      case "log":
        if (x <= 0) throw new Error("لگاریتم فقط برای اعداد مثبت تعریف می‌شود.");
        return Math.log10(x);
      case "ln":
        if (x <= 0) throw new Error("لگاریتم طبیعی فقط برای اعداد مثبت تعریف می‌شود.");
        return Math.log(x);
      case "sqrt":
        if (x < 0) throw new Error("ریشه دوم عدد منفی در اعداد حقیقی تعریف نمی‌شود.");
        return Math.sqrt(x);
      case "abs": return Math.abs(x);
      default: throw new Error("تابع ناشناخته است.");
    }
  }

  return {
    evaluate,
    setAngleMode,
    getAngleMode: () => angleMode
  };
})();
