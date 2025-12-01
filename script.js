const pwdInput = document.getElementById('password');
const meterBar = document.getElementById('meterBar');
const strengthText = document.getElementById('strengthText');
const criteriaEls = document.querySelectorAll('#criteria li');
const suggestionsEl = document.getElementById('suggestions');
const entropyEl = document.getElementById('entropy');
const toggleBtn = document.getElementById('toggle');
const copyBtn = document.getElementById('copy');

const checks = {
  length: p => p.length >= 8,
  lower: p => /[a-z]/.test(p),
  upper: p => /[A-Z]/.test(p),
  digit: p => /\d/.test(p),
  symbol: p => /[^\w\s]/.test(p)
};

function evaluatePassword(pwd) {
  let passed = 0;
  const results = {};
  for (const key in checks) {
    const ok = checks[key](pwd);
    results[key] = ok;
    if (ok) passed++;
  }

  let pool = 0;
  if (/[a-z]/.test(pwd)) pool += 26;
  if (/[A-Z]/.test(pwd)) pool += 26;
  if (/\d/.test(pwd)) pool += 10;
  if (/[^\w\s]/.test(pwd)) pool += 32;
  if (pool === 0 && pwd.length > 0) pool = 94;

  const entropy = pwd.length > 0 ? Math.round(pwd.length * Math.log2(pool)) : 0;

  const entropyScore = Math.min(5, entropy / 12);
  const score = Math.round(passed + entropyScore);

  return { results, passed, entropy, score };
}

function updateUI(pwd) {
  const { results, entropy, score } = evaluatePassword(pwd);

  criteriaEls.forEach(el => {
    const key = el.getAttribute('data-check');
    if (results[key]) el.classList.add('ok');
    else el.classList.remove('ok');
  });

  let label = "Weak";
  let pct = 0;
  let color = "";

  if (score <= 3) {
    label = "Weak";
    pct = 25;
    color = "linear-gradient(90deg,#ff3d3d,#ff8a00)";
  } else if (score <= 6) {
    label = "Fair";
    pct = 55;
    color = "linear-gradient(90deg,#ffaa00,#ffd000)";
  } else if (score <= 8) {
    label = "Good";
    pct = 80;
    color = "linear-gradient(90deg,#00ff9d,#00d67a)";
  } else {
    label = "Strong";
    pct = 100;
    color = "linear-gradient(90deg,#00eaff,#0084ff)";
  }

  meterBar.style.width = pct + "%";
  meterBar.style.background = color;
  strengthText.textContent = `Strength: ${label}`;
  entropyEl.textContent = entropy;

  const suggestions = [];
  if (!results.length) suggestions.push("Use at least 8 characters.");
  if (!results.lower) suggestions.push("Add lowercase letters.");
  if (!results.upper) suggestions.push("Add uppercase letters.");
  if (!results.digit) suggestions.push("Add numbers.");
  if (!results.symbol) suggestions.push("Add special characters.");
  if (entropy < 40 && pwd.length > 0) suggestions.push("Increase length for stronger security.");

  suggestionsEl.innerHTML = suggestions.length ? suggestions.join("<br>") : "Great! Your password looks strong.";
}

// events
pwdInput.addEventListener('input', e => updateUI(e.target.value));

toggleBtn.addEventListener('click', () => {
  pwdInput.type = pwdInput.type === "password" ? "text" : "password";
});

copyBtn.addEventListener('click', async () => {
  navigator.clipboard.writeText(pwdInput.value);
  copyBtn.innerHTML = "Copied!";
  setTimeout(() => (copyBtn.innerHTML = "<i class='icon'>&#128203;</i>"), 1500);
});

updateUI("");
