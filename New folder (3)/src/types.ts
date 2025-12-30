export interface FileData {
  data: string;
  mimeType: string;
}

export interface Inputs {
  productImage: FileData | null;
  modelImage: FileData | null;
  backgroundImage: FileData | null;
  outfitImages: (FileData | null)[];
  locationImages: (FileData | null)[];
  topic: string;
  mood: string;
  language: string;
  scriptStyle: string;
  [key: string]: any;
}

export interface Shot {
  shot_number: number;
  visual_prompt: string;
  platformPrompts?: {
    dreamina?: string;
    grok?: string;
    meta?: string;
  };
  voiceover_script: string;
  imageUrl: string | null;
  isLoading: boolean;
  error?: string | null;
  outfitImage?: FileData | null;
  locationImage?: FileData | null;
  modelImage?: FileData | null;
}

export interface Metadata {
  title: string;
  hashtags: string;
  script_outline: string;
}

export interface CreativePlan {
  tiktokScript?: string;
  shotScripts?: string[];
  shotPrompts?: string[];
  platformPrompts?: Array<{
    dreamina?: string;
    grok?: string;
    meta?: string;
  }>;
  tiktokMetadata?: {
    keywords?: string[];
    description?: string;
  };
  consistency_profile?: string;
}

declare global {
  interface Window {
    JSZip: any;
  }
}