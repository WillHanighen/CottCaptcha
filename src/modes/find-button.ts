import type { CaptchaMode } from '../types';

export class FindButtonMode implements CaptchaMode {
  name = 'Find The Button';
  description = 'Click the tiny button that keeps running away';
  difficulty = 'annoying' as const;
  
  private container: HTMLElement | null = null;
  private button: HTMLButtonElement | null = null;
  private clicksNeeded = 5;
  private clicks = 0;
  private moveTimeout: ReturnType<typeof setTimeout> | null = null;
  
  onSuccess: () => void = () => {};
  onFailure: () => void = () => {};

  render(container: HTMLElement): void {
    this.container = container;
    this.clicks = 0;

    container.innerHTML = `
      <div class="captcha-mode find-mode">
        <h3>🎯 Find The Button</h3>
        <p class="captcha-subtitle">Click the button 5 times to pass.</p>
        <p class="captcha-hint">(It's shy. And fast. And small.)</p>
        <div class="find-arena">
          <button class="find-target">Click me!</button>
        </div>
        <div class="find-progress">Clicks: 0/5</div>
        <div class="find-status"></div>
      </div>
    `;

    this.button = container.querySelector('.find-target');
    const arena = container.querySelector('.find-arena');
    
    if (this.button && arena) {
      this.button.addEventListener('click', () => this.handleClick());
      
      arena.addEventListener('mousemove', (e) => this.handleMouseMove(e as MouseEvent));
      arena.addEventListener('touchmove', (e) => {
        const touch = (e as TouchEvent).touches[0];
        this.handleMouseMove({ clientX: touch.clientX, clientY: touch.clientY } as MouseEvent);
      });
    }

    // Initial random position
    this.moveButton(false);
    
    // Button shrinks over time
    this.startShrinking();
  }

  private handleClick(): void {
    this.clicks++;
    this.updateProgress();
    
    if (this.clicks >= this.clicksNeeded) {
      this.updateStatus('🎉 You caught it! Impressive reflexes, human.');
      setTimeout(() => this.onSuccess(), 1000);
    } else {
      // Move after successful click
      setTimeout(() => this.moveButton(true), 50);
    }
  }

  private handleMouseMove(e: MouseEvent): void {
    if (!this.button || this.clicks >= this.clicksNeeded) return;
    
    const rect = this.button.getBoundingClientRect();
    const buttonCenterX = rect.left + rect.width / 2;
    const buttonCenterY = rect.top + rect.height / 2;
    
    const distance = Math.sqrt(
      Math.pow(e.clientX - buttonCenterX, 2) + 
      Math.pow(e.clientY - buttonCenterY, 2)
    );
    
    // Run away when mouse gets close (threshold decreases with clicks)
    const threshold = 150 - (this.clicks * 20);
    if (distance < threshold) {
      this.moveButton(true);
    }
  }

  private moveButton(animate: boolean): void {
    if (!this.button || !this.container) return;
    
    const arena = this.container.querySelector('.find-arena') as HTMLElement;
    if (!arena) return;
    
    const arenaRect = arena.getBoundingClientRect();
    const btnSize = this.button.offsetWidth;
    
    const maxX = arenaRect.width - btnSize - 10;
    const maxY = arenaRect.height - btnSize - 10;
    
    const newX = Math.random() * maxX + 5;
    const newY = Math.random() * maxY + 5;
    
    if (animate) {
      this.button.style.transition = 'all 0.1s ease-out';
    } else {
      this.button.style.transition = 'none';
    }
    
    this.button.style.left = `${newX}px`;
    this.button.style.top = `${newY}px`;
  }

  private startShrinking(): void {
    // Button gets smaller every 3 seconds
    const shrink = () => {
      if (!this.button || this.clicks >= this.clicksNeeded) return;
      
      const currentSize = this.button.offsetWidth;
      const newSize = Math.max(20, currentSize - 5);
      this.button.style.width = `${newSize}px`;
      this.button.style.height = `${newSize}px`;
      this.button.style.fontSize = `${Math.max(8, newSize / 4)}px`;
      
      if (newSize <= 20) {
        this.updateStatus('💀 Button too small! You took too long.');
        setTimeout(() => this.onFailure(), 1500);
      } else {
        this.moveTimeout = setTimeout(shrink, 3000);
      }
    };
    
    this.moveTimeout = setTimeout(shrink, 3000);
  }

  private updateProgress(): void {
    const progress = this.container?.querySelector('.find-progress');
    if (progress) progress.textContent = `Clicks: ${this.clicks}/5`;
  }

  private updateStatus(text: string): void {
    const status = this.container?.querySelector('.find-status');
    if (status) status.textContent = text;
  }

  destroy(): void {
    if (this.moveTimeout) {
      clearTimeout(this.moveTimeout);
    }
    if (this.container) {
      this.container.innerHTML = '';
    }
  }
}
