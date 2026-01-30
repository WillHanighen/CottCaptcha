export interface CaptchaMode {
  name: string;
  description: string;
  difficulty: 'annoying' | 'infuriating' | 'impossible';
  render(container: HTMLElement): void;
  onSuccess: () => void;
  onFailure: () => void;
  destroy(): void;
}

export interface CaptchaConfig {
  modes?: string[];
  onSuccess?: () => void;
  onFailure?: () => void;
  maxAttempts?: number;
  theme?: 'dark' | 'light';
}

export interface CaptchaResult {
  success: boolean;
  mode: string;
  attempts: number;
  timeSpent: number;
}
