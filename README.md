# 🔒 CottCaptcha

The intentionally annoying captcha. Because proving you're human shouldn't be easy.

## Features

CottCaptcha includes multiple hellish verification modes:

| Mode | Difficulty | Description |
|------|------------|-------------|
| 🎮 **Tic-Tac-Toe Hell** | Impossible | Beat an unbeatable minimax AI (spoiler: you can't) |
| 🧠 **Pattern Memory Hell** | Infuriating | Memorize a 10-step color sequence shown at 200ms per flash |
| 🎯 **Find The Button** | Annoying | Click a tiny button that runs away and shrinks |
| 🧮 **Math Torture** | Infuriating | Solve increasingly difficult math problems under time pressure |
| ⌨️ **Typing Chaos** | Annoying | Type text that shakes, rotates, and changes colors |
| 🧩 **Slider Puzzle** | Infuriating | Solve a sliding puzzle with tiny pieces in 60 seconds |

## Installation

```bash
bun install cott-captcha
```

## Usage

```typescript
import { CottCaptcha } from 'cott-captcha';
import 'cott-captcha/src/styles.css';

// Create and render
const captcha = new CottCaptcha({
  modes: ['tic-tac-toe', 'pattern-memory', 'math-torture'], // or omit for all modes
  maxAttempts: 3,
  theme: 'dark', // or 'light'
  onSuccess: () => console.log('Human verified!'),
  onFailure: () => console.log('Verification failed'),
});

captcha.render('#captcha-container');

// Async verification
const result = await captcha.verify();
console.log(result);
// { success: true, mode: 'Math Torture', attempts: 2, timeSpent: 15234 }
```

## Development

```bash
# Install dependencies
bun install

# Run demo server with HMR
bun run dev

# Build for production
bun run build
```

## API

### `CottCaptcha`

#### Constructor Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `modes` | `string[]` | All modes | Which modes to use |
| `maxAttempts` | `number` | `3` | Maximum attempts before failure |
| `theme` | `'dark' \| 'light'` | `'dark'` | Visual theme |
| `onSuccess` | `() => void` | - | Callback on success |
| `onFailure` | `() => void` | - | Callback on failure |

#### Methods

- `render(container: HTMLElement | string)` - Render the captcha
- `verify(): Promise<CaptchaResult>` - Returns a promise that resolves when complete
- `destroy()` - Clean up and remove the captcha

#### Available Modes

- `'tic-tac-toe'`
- `'pattern-memory'`
- `'find-button'`
- `'math-torture'`
- `'typing-chaos'`
- `'slider-puzzle'`

## Why?

Sometimes you just want to make users suffer. For legal purposes, this is a joke. Or is it? 

## License

MIT - Use at your own risk. We are not responsible for user rage-quits.
