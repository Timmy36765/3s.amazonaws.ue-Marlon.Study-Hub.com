export interface IframeConfig {
  src: string;
  title: string;
  allow?: string;
  aspectRatio?: '16:9' | '16:10' | '4:3' | '1:1';
  srcDoc?: string;
}

export interface GameEntry {
  id: string;
  title: string;
  category: string;
  controls: string;
  description: string;
  thumbnail?: string;
  artworkType?: 'memory' | 'tictactoe' | 'custom';
  featured?: boolean;
  isCustom?: boolean;
  iframe: IframeConfig;
}
