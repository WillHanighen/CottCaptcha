import type { CaptchaMode } from '../types';

export class PatternMemoryMode implements CaptchaMode {
  name = 'Pattern Memory Hell';
  description = 'Remember a 10-step sequence shown in 2 seconds';
  difficulty = 'infuriating' as const;
  
  private container: HTMLElement | null = null;
  private sequence: number[] = [];
  private playerSequence: number[] = [];
  private isShowingSequence = false;
  private colors = ['#ff4444', '#44ff44', '#4444ff', '#ffff44', '#ff44ff', '#44ffff'];
  
  onSuccess: () => void = () => {};
  onFailure: () => void = () => {};

  render(container: HTMLElement): void {
    this.container = container;
    this.sequence = [];
    this.playerSequence = [];
    
    // Generate random 10-step sequence
    for (let i = 0; i < 10; i++) {
      this.sequence.push(Math.floor(Math.random() * 6));
    }

    container.innerHTML = `
      <div class="captcha-mode pattern-mode">
        <h3>🧠 Pattern Memory Hell</h3>
        <p class="captcha-subtitle">Watch the 10-step sequence, then repeat it.</p>
        <p class="captcha-hint">(No warmup. No mercy. 200ms per flash.)</p>
        <div class="pattern-grid">
          ${this.colors.map((color, i) => `
            <button class="pattern-btn" data-index="${i}" style="background: ${color}"></button>
          `).join('')}
        </div>
        <div class="pattern-progress">
          <span class="progress-label">Progress:</span>
          <span class="progress-dots">${'○'.repeat(10)}</span>
        </div>
        <button class="pattern-start">Start Challenge</button>
        <div class="pattern-status"></div>
      </div>
    `;

    container.querySelector('.pattern-start')?.addEventListener('click', () => this.startSequence());
    
    container.querySelectorAll('.pattern-btn').forEach(btn => {
      btn.addEventListener('click', (e) => this.handleClick(e));
    });
  }

  private async startSequence(): Promise<void> {
    this.isShowingSequence = true;
    this.playerSequence = [];
    this.updateProgress();
    
    const startBtn = this.container?.querySelector('.pattern-start') as HTMLButtonElement;
    if (startBtn) startBtn.style.display = 'none';
    
    this.updateStatus('WATCH CAREFULLY...');
    
    await this.sleep(500);
    
    // Show sequence FAST (200ms per flash, 100ms gap)
    for (const index of this.sequence) {
      const btn = this.container?.querySelector(`[data-index="${index}"]`) as HTMLElement;
      if (btn) {
        btn.classList.add('pattern-active');
        await this.sleep(200);
        btn.classList.remove('pattern-active');
        await this.sleep(100);
      }
    }
    
    this.isShowingSequence = false;
    this.updateStatus('NOW REPEAT IT! (No pressure...)');
  }

  private handleClick(e: Event): void {
    if (this.isShowingSequence) return;
    
    const btn = e.target as HTMLButtonElement;
    const index = parseInt(btn.dataset.index || '0');
    
    // Visual feedback
    btn.classList.add('pattern-clicked');
    setTimeout(() => btn.classList.remove('pattern-clicked'), 150);
    
    this.playerSequence.push(index);
    this.updateProgress();
    
    const currentIndex = this.playerSequence.length - 1;
    
    if (this.sequence[currentIndex] !== index) {
      this.updateStatus(`💀 WRONG! You clicked ${index + 1}, needed ${this.sequence[currentIndex] + 1}. FAILED!`);
      this.highlightError();
      setTimeout(() => this.onFailure(), 1500);
      return;
    }
    
    if (this.playerSequence.length === this.sequence.length) {
      this.updateStatus('🎉 Impossible! You actually got it! Fine, you pass...');
      setTimeout(() => this.onSuccess(), 1500);
    }
  }

  private updateProgress(): void {
    const dots = this.container?.querySelector('.progress-dots');
    if (dots) {
      const filled = this.playerSequence.length;
      dots.textContent = '●'.repeat(filled) + '○'.repeat(10 - filled);
    }
  }

  private updateStatus(text: string): void {
    const status = this.container?.querySelector('.pattern-status');
    if (status) status.textContent = text;
  }

  private highlightError(): void {
    const grid = this.container?.querySelector('.pattern-grid');
    if (grid) {
      grid.classList.add('pattern-error');
      setTimeout(() => grid.classList.remove('pattern-error'), 500);
    }
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  destroy(): void {
    if (this.container) {
      this.container.innerHTML = '';
    }
  }
}
