import type { CaptchaConfig, CaptchaMode, CaptchaResult } from './types';
import { 
  TicTacToeMode, 
  PatternMemoryMode, 
  FindButtonMode, 
  MathTortureMode,
  TypingChaosMode,
  SliderPuzzleMode
} from './modes';

export class CottCaptcha {
  private container: HTMLElement | null = null;
  private config: Required<CaptchaConfig>;
  private currentMode: CaptchaMode | null = null;
  private attempts = 0;
  private startTime = 0;
  private resolvePromise: ((result: CaptchaResult) => void) | null = null;

  private availableModes: Record<string, new () => CaptchaMode> = {
    'tic-tac-toe': TicTacToeMode,
    'pattern-memory': PatternMemoryMode,
    'find-button': FindButtonMode,
    'math-torture': MathTortureMode,
    'typing-chaos': TypingChaosMode,
    'slider-puzzle': SliderPuzzleMode,
  };

  constructor(config: CaptchaConfig = {}) {
    this.config = {
      modes: config.modes || Object.keys(this.availableModes),
      onSuccess: config.onSuccess || (() => {}),
      onFailure: config.onFailure || (() => {}),
      maxAttempts: config.maxAttempts || 3,
      theme: config.theme || 'dark',
    };
  }

  static getModeList(): string[] {
    return ['tic-tac-toe', 'pattern-memory', 'find-button', 'math-torture', 'typing-chaos', 'slider-puzzle'];
  }

  render(container: HTMLElement | string): void {
    if (typeof container === 'string') {
      this.container = document.querySelector(container);
    } else {
      this.container = container;
    }

    if (!this.container) {
      throw new Error('CottCaptcha: Container not found');
    }

    this.container.classList.add('cott-captcha', `theme-${this.config.theme}`);
    this.startChallenge();
  }

  async verify(): Promise<CaptchaResult> {
    return new Promise((resolve) => {
      this.resolvePromise = resolve;
    });
  }

  private startChallenge(): void {
    if (!this.container) return;
    
    this.attempts++;
    this.startTime = Date.now();
    
    // Pick a random mode
    const modeNames = this.config.modes.filter(m => this.availableModes[m]);
    const randomModeName = modeNames[Math.floor(Math.random() * modeNames.length)];
    const ModeClass = this.availableModes[randomModeName];
    
    this.currentMode = new ModeClass();
    this.currentMode.onSuccess = () => this.handleSuccess();
    this.currentMode.onFailure = () => this.handleFailure();

    // Render wrapper
    this.container.innerHTML = `
      <div class="cott-captcha-inner">
        <div class="cott-captcha-header">
          <span class="cott-captcha-logo">🔒 CottCaptcha</span>
          <span class="cott-captcha-attempt">Attempt ${this.attempts}/${this.config.maxAttempts}</span>
        </div>
        <div class="cott-captcha-content"></div>
        <div class="cott-captcha-footer">
          <small>Prove you're human (or extremely patient)</small>
        </div>
      </div>
    `;

    const content = this.container.querySelector('.cott-captcha-content') as HTMLElement;
    this.currentMode.render(content);
  }

  private handleSuccess(): void {
    const result: CaptchaResult = {
      success: true,
      mode: this.currentMode?.name || 'unknown',
      attempts: this.attempts,
      timeSpent: Date.now() - this.startTime,
    };

    this.showResult(true);
    this.config.onSuccess();
    
    if (this.resolvePromise) {
      setTimeout(() => this.resolvePromise!(result), 2000);
    }
  }

  private handleFailure(): void {
    if (this.attempts >= this.config.maxAttempts) {
      const result: CaptchaResult = {
        success: false,
        mode: this.currentMode?.name || 'unknown',
        attempts: this.attempts,
        timeSpent: Date.now() - this.startTime,
      };

      this.showResult(false);
      this.config.onFailure();
      
      if (this.resolvePromise) {
        setTimeout(() => this.resolvePromise!(result), 2000);
      }
    } else {
      // Try again with a new challenge
      setTimeout(() => this.startChallenge(), 2000);
    }
  }

  private showResult(success: boolean): void {
    if (!this.container) return;

    const inner = this.container.querySelector('.cott-captcha-inner');
    if (inner) {
      inner.innerHTML = `
        <div class="cott-captcha-result ${success ? 'success' : 'failure'}">
          <div class="result-icon">${success ? '✅' : '❌'}</div>
          <div class="result-text">${success ? 'Verification Complete!' : 'Verification Failed'}</div>
          <div class="result-subtext">${success ? 'You have proven your humanity (barely).' : 'Maximum attempts reached. Are you sure you\'re human?'}</div>
        </div>
      `;
    }
  }

  destroy(): void {
    if (this.currentMode) {
      this.currentMode.destroy();
    }
    if (this.container) {
      this.container.innerHTML = '';
      this.container.classList.remove('cott-captcha', `theme-${this.config.theme}`);
    }
  }
}
