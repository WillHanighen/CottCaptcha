import type { CaptchaMode } from '../types';

export class SliderPuzzleMode implements CaptchaMode {
  name = 'Slider Puzzle Nightmare';
  description = 'Solve a sliding puzzle with tiny pieces in 60 seconds';
  difficulty = 'infuriating' as const;
  
  private container: HTMLElement | null = null;
  private tiles: number[] = [];
  private emptyIndex = 8;
  private gridSize = 3;
  private timeLeft = 60;
  private timerInterval: ReturnType<typeof setInterval> | null = null;
  private moves = 0;
  
  onSuccess: () => void = () => {};
  onFailure: () => void = () => {};

  render(container: HTMLElement): void {
    this.container = container;
    this.moves = 0;
    this.timeLeft = 60;
    
    // Initialize solved state
    this.tiles = [1, 2, 3, 4, 5, 6, 7, 8, 0];
    this.emptyIndex = 8;
    
    // Shuffle by making random valid moves (ensures solvability)
    this.shufflePuzzle(100);

    container.innerHTML = `
      <div class="captcha-mode slider-mode">
        <h3>🧩 Slider Puzzle Nightmare</h3>
        <p class="captcha-subtitle">Arrange numbers 1-8 in order.</p>
        <p class="captcha-hint">(The pieces are tiny. The timer is fast. You're doomed.)</p>
        <div class="slider-stats">
          <span class="slider-timer">Time: <span class="timer-value">60s</span></span>
          <span class="slider-moves">Moves: 0</span>
        </div>
        <div class="slider-grid">
          ${this.renderTiles()}
        </div>
        <div class="slider-status"></div>
      </div>
    `;

    this.attachTileListeners();
    this.startTimer();
  }

  private renderTiles(): string {
    return this.tiles.map((tile, index) => {
      if (tile === 0) {
        return `<div class="slider-tile slider-empty" data-index="${index}"></div>`;
      }
      return `<button class="slider-tile" data-index="${index}" data-value="${tile}">${tile}</button>`;
    }).join('');
  }

  private attachTileListeners(): void {
    this.container?.querySelectorAll('.slider-tile:not(.slider-empty)').forEach(tile => {
      tile.addEventListener('click', (e) => this.handleTileClick(e));
    });
  }

  private shufflePuzzle(moves: number): void {
    for (let i = 0; i < moves; i++) {
      const validMoves = this.getValidMoves();
      const randomMove = validMoves[Math.floor(Math.random() * validMoves.length)];
      this.swapTiles(randomMove, this.emptyIndex);
    }
  }

  private getValidMoves(): number[] {
    const moves: number[] = [];
    const row = Math.floor(this.emptyIndex / this.gridSize);
    const col = this.emptyIndex % this.gridSize;
    
    if (row > 0) moves.push(this.emptyIndex - this.gridSize); // up
    if (row < this.gridSize - 1) moves.push(this.emptyIndex + this.gridSize); // down
    if (col > 0) moves.push(this.emptyIndex - 1); // left
    if (col < this.gridSize - 1) moves.push(this.emptyIndex + 1); // right
    
    return moves;
  }

  private handleTileClick(e: Event): void {
    const tile = e.target as HTMLElement;
    const tileIndex = parseInt(tile.dataset.index || '0');
    
    const validMoves = this.getValidMoves();
    if (!validMoves.includes(tileIndex)) {
      // Invalid move - shake the tile
      tile.classList.add('slider-invalid');
      setTimeout(() => tile.classList.remove('slider-invalid'), 300);
      return;
    }
    
    this.swapTiles(tileIndex, this.emptyIndex);
    this.moves++;
    this.updateMoves();
    this.updateDisplay();
    
    if (this.isSolved()) {
      this.clearTimer();
      this.updateStatus(`🎉 Solved in ${this.moves} moves! Your patience is admirable.`);
      setTimeout(() => this.onSuccess(), 1500);
    }
  }

  private swapTiles(a: number, b: number): void {
    [this.tiles[a], this.tiles[b]] = [this.tiles[b], this.tiles[a]];
    this.emptyIndex = a;
  }

  private updateDisplay(): void {
    const grid = this.container?.querySelector('.slider-grid');
    if (grid) {
      grid.innerHTML = this.renderTiles();
      this.attachTileListeners();
    }
  }

  private isSolved(): boolean {
    for (let i = 0; i < 8; i++) {
      if (this.tiles[i] !== i + 1) return false;
    }
    return this.tiles[8] === 0;
  }

  private startTimer(): void {
    this.updateTimer();
    
    this.timerInterval = setInterval(() => {
      this.timeLeft--;
      this.updateTimer();
      
      if (this.timeLeft <= 0) {
        this.clearTimer();
        this.updateStatus('⏰ TIME\'S UP! The puzzle remains unsolved.');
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
      if (this.timeLeft <= 15) {
        timerEl.classList.add('timer-danger');
      }
    }
  }

  private updateMoves(): void {
    const movesEl = this.container?.querySelector('.slider-moves');
    if (movesEl) movesEl.textContent = `Moves: ${this.moves}`;
  }

  private updateStatus(text: string): void {
    const status = this.container?.querySelector('.slider-status');
    if (status) status.textContent = text;
  }

  destroy(): void {
    this.clearTimer();
    if (this.container) {
      this.container.innerHTML = '';
    }
  }
}
