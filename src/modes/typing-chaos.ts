import type { CaptchaMode } from '../types';

export class TypingChaosMode implements CaptchaMode {
  name = 'Typing Chaos';
  description = 'Type the text that won\'t stop moving';
  difficulty = 'annoying' as const;
  
  private container: HTMLElement | null = null;
  private targetText = '';
  private chaosInterval: ReturnType<typeof setInterval> | null = null;
  private timeLeft = 30;
  private timerInterval: ReturnType<typeof setInterval> | null = null;
  
  onSuccess: () => void = () => {};
  onFailure: () => void = () => {};

  private phrases = [
    'correct horse battery staple',
    'the quick brown fox jumps',
    'lorem ipsum dolor sit amet',
    'pack my box with five dozen',
    'how vexingly quick daft zebras',
    'sphinx of black quartz judge',
    'two driven jocks help fax my',
    'the five boxing wizards jump'
  ];

  render(container: HTMLElement): void {
    this.container = container;
    this.targetText = this.phrases[Math.floor(Math.random() * this.phrases.length)];
    this.timeLeft = 30;

    container.innerHTML = `
      <div class="captcha-mode typing-mode">
        <h3>⌨️ Typing Chaos</h3>
        <p class="captcha-subtitle">Type the text below exactly as shown.</p>
        <p class="captcha-hint">(Hope you don't get motion sick...)</p>
        <div class="typing-display-container">
          <div class="typing-display">${this.targetText}</div>
        </div>
        <div class="typing-timer">Time: <span class="timer-value">30s</span></div>
        <input type="text" class="typing-input" placeholder="Type here..." autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" />
        <button class="typing-submit">Submit</button>
        <div class="typing-status"></div>
      </div>
    `;

    const input = this.container.querySelector('.typing-input') as HTMLInputElement;
    input?.addEventListener('input', () => this.checkProgress());
    
    container.querySelector('.typing-submit')?.addEventListener('click', () => this.checkAnswer());
    input?.addEventListener('keypress', (e) => {
      if ((e as KeyboardEvent).key === 'Enter') this.checkAnswer();
    });

    this.startChaos();
    this.startTimer();
    input?.focus();
  }

  private startChaos(): void {
    const display = this.container?.querySelector('.typing-display') as HTMLElement;
    if (!display) return;

    let frame = 0;
    this.chaosInterval = setInterval(() => {
      frame++;
      
      // Random rotation
      const rotation = Math.sin(frame * 0.1) * 5;
      
      // Random scale
      const scale = 1 + Math.sin(frame * 0.15) * 0.1;
      
      // Random position offset
      const offsetX = Math.sin(frame * 0.08) * 10;
      const offsetY = Math.cos(frame * 0.12) * 8;
      
      // Random letter spacing
      const letterSpacing = Math.sin(frame * 0.2) * 3;
      
      // Random skew
      const skewX = Math.sin(frame * 0.05) * 3;
      
      // Color shift
      const hue = (frame * 2) % 360;
      
      display.style.transform = `translate(${offsetX}px, ${offsetY}px) rotate(${rotation}deg) scale(${scale}) skewX(${skewX}deg)`;
      display.style.letterSpacing = `${letterSpacing}px`;
      display.style.color = `hsl(${hue}, 70%, 50%)`;
      
      // Occasionally scramble a random letter visually (but keep actual text)
      if (frame % 20 === 0) {
        display.innerHTML = this.targetText.split('').map((char, i) => {
          if (Math.random() < 0.15 && char !== ' ') {
            const blur = Math.random() < 0.5;
            return `<span style="${blur ? 'filter: blur(2px);' : `transform: translateY(${(Math.random() - 0.5) * 10}px); display: inline-block;`}">${char}</span>`;
          }
          return char;
        }).join('');
      }
    }, 50);
  }

  private startTimer(): void {
    this.updateTimer();
    
    this.timerInterval = setInterval(() => {
      this.timeLeft--;
      this.updateTimer();
      
      if (this.timeLeft <= 0) {
        this.clearIntervals();
        this.updateStatus('⏰ TIME\'S UP! The chaos consumed you.');
        setTimeout(() => this.onFailure(), 1500);
      }
    }, 1000);
  }

  private updateTimer(): void {
    const timerEl = this.container?.querySelector('.timer-value');
    if (timerEl) {
      timerEl.textContent = `${this.timeLeft}s`;
      if (this.timeLeft <= 10) {
        timerEl.classList.add('timer-danger');
      }
    }
  }

  private checkProgress(): void {
    const input = this.container?.querySelector('.typing-input') as HTMLInputElement;
    if (!input) return;
    
    const typed = input.value;
    const expected = this.targetText.substring(0, typed.length);
    
    if (typed !== expected) {
      input.classList.add('typing-error');
    } else {
      input.classList.remove('typing-error');
    }
  }

  private checkAnswer(): void {
    const input = this.container?.querySelector('.typing-input') as HTMLInputElement;
    if (!input) return;
    
    if (input.value === this.targetText) {
      this.clearIntervals();
      this.updateStatus('🎉 You typed through the chaos! Impressive focus.');
      setTimeout(() => this.onSuccess(), 1500);
    } else {
      this.updateStatus('❌ That\'s not quite right. Keep trying!');
      input.focus();
    }
  }

  private clearIntervals(): void {
    if (this.chaosInterval) clearInterval(this.chaosInterval);
    if (this.timerInterval) clearInterval(this.timerInterval);
  }

  private updateStatus(text: string): void {
    const status = this.container?.querySelector('.typing-status');
    if (status) status.textContent = text;
  }

  destroy(): void {
    this.clearIntervals();
    if (this.container) {
      this.container.innerHTML = '';
    }
  }
}
