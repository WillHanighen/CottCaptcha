import { CottCaptcha } from '../src';

let currentCaptcha: CottCaptcha | null = null;
let selectedMode: string | null = null;

const modes = [
  { id: 'tic-tac-toe', name: '🎮 Tic-Tac-Toe Hell', difficulty: 'impossible', desc: 'Beat an unbeatable AI' },
  { id: 'pattern-memory', name: '🧠 Pattern Memory Hell', difficulty: 'infuriating', desc: '10-step sequence, 200ms per flash' },
  { id: 'find-button', name: '🎯 Find The Button', difficulty: 'annoying', desc: 'Click a tiny, shy, escaping button' },
  { id: 'math-torture', name: '🧮 Math Torture', difficulty: 'infuriating', desc: 'Mental math under pressure' },
  { id: 'typing-chaos', name: '⌨️ Typing Chaos', difficulty: 'annoying', desc: 'Type text that won\'t stop moving' },
  { id: 'slider-puzzle', name: '🧩 Slider Puzzle', difficulty: 'infuriating', desc: 'Classic sliding puzzle with timer' },
];

function render() {
  const app = document.getElementById('app')!;
  
  app.innerHTML = `
    <header class="demo-header">
      <h1>🔒 CottCaptcha</h1>
      <p>The intentionally annoying captcha. Because proving you're human shouldn't be easy.</p>
    </header>

    <div class="demo-controls">
      <button class="mode-btn random ${!selectedMode ? 'active' : ''}" data-mode="">🎲 Random Mode</button>
      ${modes.map(m => `
        <button class="mode-btn ${selectedMode === m.id ? 'active' : ''}" data-mode="${m.id}">
          ${m.name}
        </button>
      `).join('')}
    </div>

    <div class="captcha-container" id="captcha-container"></div>

    <div class="result-display" id="result-display" style="display: none;">
      <strong>Last Result:</strong>
      <pre id="result-json"></pre>
    </div>

    <section class="demo-info">
      <h2>Available Modes</h2>
      <div class="mode-list">
        ${modes.map(m => `
          <div class="mode-item">
            <h3>${m.name}</h3>
            <p>${m.desc}</p>
            <span class="difficulty ${m.difficulty}">${m.difficulty}</span>
          </div>
        `).join('')}
      </div>
    </section>

    <footer class="demo-footer">
      Built with BunJS | <a href="https://github.com" target="_blank">GitHub</a>
    </footer>
  `;

  // Attach event listeners
  document.querySelectorAll('.mode-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const mode = (e.target as HTMLElement).dataset.mode;
      selectedMode = mode || null;
      startCaptcha();
    });
  });

  startCaptcha();
}

async function startCaptcha() {
  // Destroy existing captcha
  if (currentCaptcha) {
    currentCaptcha.destroy();
  }

  // Update active states
  document.querySelectorAll('.mode-btn').forEach(btn => {
    const mode = (btn as HTMLElement).dataset.mode;
    btn.classList.toggle('active', mode === (selectedMode || ''));
  });

  const container = document.getElementById('captcha-container')!;
  
  currentCaptcha = new CottCaptcha({
    modes: selectedMode ? [selectedMode] : undefined,
    maxAttempts: 3,
    theme: 'dark',
    onSuccess: () => console.log('Captcha succeeded!'),
    onFailure: () => console.log('Captcha failed!'),
  });

  currentCaptcha.render(container);
  
  // Wait for result
  const result = await currentCaptcha.verify();
  
  // Display result
  const resultDisplay = document.getElementById('result-display')!;
  const resultJson = document.getElementById('result-json')!;
  resultDisplay.style.display = 'block';
  resultJson.textContent = JSON.stringify(result, null, 2);
  
  // Auto-restart after showing result
  setTimeout(() => {
    if (currentCaptcha) {
      startCaptcha();
    }
  }, 3000);
}

// Initialize
render();
