import type { CaptchaMode } from '../types';

export class MathTortureMode implements CaptchaMode {
  name = 'Math Torture';
  description = 'Solve increasingly difficult math problems before time runs out';
  difficulty = 'infuriating' as const;
  
  private container: HTMLElement | null = null;
  private currentProblem = 0;
  private totalProblems = 3;
  private answer = 0;
  private timeLeft = 0;
  private timerInterval: ReturnType<typeof setInterval> | null = null;
  
  onSuccess: () => void = () => {};
  onFailure: () => void = () => {};

  render(container: HTMLElement): void {
    this.container = container;
    this.currentProblem = 0;

    container.innerHTML = `
      <div class="captcha-mode math-mode">
        <h3>🧮 Math Torture</h3>
        <p class="captcha-subtitle">Solve 3 problems to pass.</p>
        <p class="captcha-hint">(Calculator? Where we're going, we don't need calculators.)</p>
        <div class="math-problem"></div>
        <div class="math-timer">Time: <span class="timer-value">--</span></div>
        <input type="number" class="math-input" placeholder="Your answer..." />
        <button class="math-submit">Submit</button>
        <div class="math-progress">Problem: 1/3</div>
        <div class="math-status"></div>
      </div>
    `;

    container.querySelector('.math-submit')?.addEventListener('click', () => this.checkAnswer());
    container.querySelector('.math-input')?.addEventListener('keypress', (e) => {
      if ((e as KeyboardEvent).key === 'Enter') this.checkAnswer();
    });

    this.showNextProblem();
  }

  private showNextProblem(): void {
    this.currentProblem++;
    this.updateProgress();
    
    const { problem, answer, time } = this.generateProblem(this.currentProblem);
    this.answer = answer;
    this.timeLeft = time;
    
    const problemEl = this.container?.querySelector('.math-problem');
    if (problemEl) problemEl.innerHTML = problem;
    
    const input = this.container?.querySelector('.math-input') as HTMLInputElement;
    if (input) {
      input.value = '';
      input.focus();
    }
    
    this.startTimer();
  }

  private generateProblem(level: number): { problem: string; answer: number; time: number } {
    switch (level) {
      case 1: {
        // Level 1: Multiplication with awkward numbers
        const a = Math.floor(Math.random() * 50) + 13;
        const b = Math.floor(Math.random() * 20) + 7;
        return { problem: `${a} × ${b} = ?`, answer: a * b, time: 15 };
      }
      case 2: {
        // Level 2: Multi-step operation
        const a = Math.floor(Math.random() * 30) + 10;
        const b = Math.floor(Math.random() * 20) + 5;
        const c = Math.floor(Math.random() * 10) + 2;
        const answer = (a * b) - (c * c);
        return { problem: `(${a} × ${b}) − ${c}² = ?`, answer, time: 20 };
      }
      case 3: {
        // Level 3: Percentage hell
        const base = Math.floor(Math.random() * 400) + 100;
        const percent = [15, 17, 23, 27, 33, 37][Math.floor(Math.random() * 6)];
        const answer = Math.round(base * percent / 100);
        return { problem: `${percent}% of ${base} = ?<br><small>(Round to nearest whole number)</small>`, answer, time: 25 };
      }
      default:
        return { problem: '1 + 1 = ?', answer: 2, time: 5 };
    }
  }

  private startTimer(): void {
    if (this.timerInterval) clearInterval(this.timerInterval);
    
    this.updateTimer();
    
    this.timerInterval = setInterval(() => {
      this.timeLeft--;
      this.updateTimer();
      
      if (this.timeLeft <= 0) {
        this.clearTimer();
        this.updateStatus('⏰ TIME\'S UP! Too slow, human brain.');
        setTimeout(() => this.onFailure(), 1500);
      }
    }, 1000);
  }

  private clearTimer(): void {
    if (this.timerInterval) {
      clearInterval(this.timerInterval);
      this.timerInterval = null;
    }
  }

  private updateTimer(): void {
    const timerEl = this.container?.querySelector('.timer-value');
    if (timerEl) {
      timerEl.textContent = `${this.timeLeft}s`;
      if (this.timeLeft <= 5) {
        timerEl.classList.add('timer-danger');
      } else {
        timerEl.classList.remove('timer-danger');
      }
    }
  }

  private checkAnswer(): void {
    const input = this.container?.querySelector('.math-input') as HTMLInputElement;
    if (!input) return;
    
    const userAnswer = parseInt(input.value);
    
    if (isNaN(userAnswer)) {
      this.updateStatus('❓ Please enter a number.');
      return;
    }
    
    if (userAnswer !== this.answer) {
      this.clearTimer();
      this.updateStatus(`❌ WRONG! The answer was ${this.answer}. Failed!`);
      setTimeout(() => this.onFailure(), 1500);
      return;
    }
    
    if (this.currentProblem >= this.totalProblems) {
      this.clearTimer();
      this.updateStatus('🎉 Incredible! You passed the math torture!');
      setTimeout(() => this.onSuccess(), 1500);
    } else {
      this.updateStatus('✓ Correct! Next problem...');
      setTimeout(() => this.showNextProblem(), 1000);
    }
  }

  private updateProgress(): void {
    const progress = this.container?.querySelector('.math-progress');
    if (progress) progress.textContent = `Problem: ${this.currentProblem}/${this.totalProblems}`;
  }

  private updateStatus(text: string): void {
    const status = this.container?.querySelector('.math-status');
    if (status) status.textContent = text;
  }

  destroy(): void {
    this.clearTimer();
    if (this.container) {
      this.container.innerHTML = '';
    }
  }
}
