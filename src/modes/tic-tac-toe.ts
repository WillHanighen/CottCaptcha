import type { CaptchaMode } from '../types';

type Player = 'X' | 'O' | null;
type Board = Player[];

export class TicTacToeMode implements CaptchaMode {
  name = 'Tic-Tac-Toe Hell';
  description = 'Beat the unbeatable AI to prove you\'re human (good luck)';
  difficulty = 'impossible' as const;
  
  private container: HTMLElement | null = null;
  private board: Board = Array(9).fill(null);
  private gameOver = false;
  private playerTurn = true;
  
  onSuccess: () => void = () => {};
  onFailure: () => void = () => {};

  render(container: HTMLElement): void {
    this.container = container;
    this.board = Array(9).fill(null);
    this.gameOver = false;
    this.playerTurn = true;
    
    container.innerHTML = `
      <div class="captcha-mode ttt-mode">
        <h3>🎮 Beat the AI at Tic-Tac-Toe</h3>
        <p class="captcha-subtitle">You're X. Win to prove you're human.</p>
        <p class="captcha-hint">(Spoiler: The AI plays perfectly. Draws don't count.)</p>
        <div class="ttt-board">
          ${Array(9).fill(0).map((_, i) => `
            <button class="ttt-cell" data-index="${i}"></button>
          `).join('')}
        </div>
        <div class="ttt-status">Your turn!</div>
      </div>
    `;

    container.querySelectorAll('.ttt-cell').forEach(cell => {
      cell.addEventListener('click', (e) => this.handleClick(e));
    });
  }

  private handleClick(e: Event): void {
    if (this.gameOver || !this.playerTurn) return;
    
    const cell = e.target as HTMLButtonElement;
    const index = parseInt(cell.dataset.index || '0');
    
    if (this.board[index]) return;
    
    this.makeMove(index, 'X');
    
    if (!this.checkGameEnd()) {
      this.playerTurn = false;
      this.updateStatus('AI is thinking...');
      
      setTimeout(() => {
        const aiMove = this.getBestMove();
        if (aiMove !== -1) {
          this.makeMove(aiMove, 'O');
          this.checkGameEnd();
        }
        this.playerTurn = true;
        if (!this.gameOver) {
          this.updateStatus('Your turn!');
        }
      }, 500);
    }
  }

  private makeMove(index: number, player: Player): void {
    this.board[index] = player;
    const cell = this.container?.querySelector(`[data-index="${index}"]`);
    if (cell) {
      cell.textContent = player || '';
      cell.classList.add(`ttt-${player?.toLowerCase()}`);
    }
  }

  private checkGameEnd(): boolean {
    const winner = this.getWinner(this.board);
    
    if (winner === 'X') {
      this.gameOver = true;
      this.updateStatus('🎉 You won?! Impossible! You must be cheating... but fine, you pass.');
      setTimeout(() => this.onSuccess(), 1500);
      return true;
    }
    
    if (winner === 'O') {
      this.gameOver = true;
      this.updateStatus('💀 AI wins! You failed. Try again, human.');
      setTimeout(() => this.onFailure(), 1500);
      return true;
    }
    
    if (this.board.every(cell => cell !== null)) {
      this.gameOver = true;
      this.updateStatus('😤 A draw? Not good enough! Only winners pass.');
      setTimeout(() => this.onFailure(), 1500);
      return true;
    }
    
    return false;
  }

  private updateStatus(text: string): void {
    const status = this.container?.querySelector('.ttt-status');
    if (status) status.textContent = text;
  }

  private getWinner(board: Board): Player {
    const lines = [
      [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
      [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
      [0, 4, 8], [2, 4, 6] // diagonals
    ];
    
    for (const [a, b, c] of lines) {
      if (board[a] && board[a] === board[b] && board[a] === board[c]) {
        return board[a];
      }
    }
    return null;
  }

  private minimax(board: Board, isMaximizing: boolean): number {
    const winner = this.getWinner(board);
    if (winner === 'O') return 10;
    if (winner === 'X') return -10;
    if (board.every(cell => cell !== null)) return 0;

    if (isMaximizing) {
      let best = -Infinity;
      for (let i = 0; i < 9; i++) {
        if (!board[i]) {
          board[i] = 'O';
          best = Math.max(best, this.minimax(board, false));
          board[i] = null;
        }
      }
      return best;
    } else {
      let best = Infinity;
      for (let i = 0; i < 9; i++) {
        if (!board[i]) {
          board[i] = 'X';
          best = Math.min(best, this.minimax(board, true));
          board[i] = null;
        }
      }
      return best;
    }
  }

  private getBestMove(): number {
    let bestScore = -Infinity;
    let bestMove = -1;
    
    for (let i = 0; i < 9; i++) {
      if (!this.board[i]) {
        this.board[i] = 'O';
        const score = this.minimax(this.board, false);
        this.board[i] = null;
        
        if (score > bestScore) {
          bestScore = score;
          bestMove = i;
        }
      }
    }
    
    return bestMove;
  }

  destroy(): void {
    if (this.container) {
      this.container.innerHTML = '';
    }
  }
}
