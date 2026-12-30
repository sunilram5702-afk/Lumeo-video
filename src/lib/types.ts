export type AspectRatio = '9:16' | '16:9';
export type Mode = 't2v' | 'i2v';
export type Duration = 3 | 5;

export interface User {
  id: string;
  email: string;
}

export interface VideoMeta {
  id: string;
  prompt: string;
  mode: Mode;
  aspect: AspectRatio;
  width: number;
  height: number;
  duration: Duration;
  frames: number;
  steps: number;
  seed: number | null;
  negativePrompt: string;
  createdAt: number;
  mime: string;
  sizeBytes: number;
  imageUrl?: string;
}

export interface Settings {
  apiUrl: string;
  razorpayKeyId: string;
  supabaseUrl: string;
  supabaseAnonKey: string;
  pinEnabled: boolean;
  pinHash: string | null;
}

export const CREDIT_COST: Record<Duration, number> = { 3: 2, 5: 4 };
export const FRAMES: Record<Duration, number> = { 3: 73, 5: 121 };

export const ASPECT_DIMS: Record<AspectRatio, { width: number; height: number }> = {
  '9:16': { width: 704, height: 1280 },
  '16:9': { width: 1280, height: 704 },
};

export const BOOST_CHIPS = [
  'Golden Hour',
  'Moody Night',
  'Slow Push-In',
  'Drone Aerial',
  'Shallow DOF',
  '24fps Film Grain',
  'Gentle Rain',
] as const;

export const DEFAULT_NEGATIVE_PROMPT =
  'morphing, warping, distortion, blurry, low quality, face deformation, flickering, jittering, sudden changes, extra fingers';

export interface PricingPlan {
  id: string;
  name: string;
  priceInr: number;
  credits: number;
  videos: string;
  blurb: string;
  features: string[];
  popular?: boolean;
}

export const PRICING_PLANS: PricingPlan[] = [
  {
    id: 'starter',
    name: 'Starter',
    priceInr: 199,
    credits: 40,
    videos: '~10 HD videos',
    blurb: 'Perfect for trying cinematic AI',
    features: ['40 credits', '~10 HD videos (3s)', '720p-class HD output', 'No watermark', 'MP4 download'],
  },
  {
    id: 'creator',
    name: 'Creator',
    priceInr: 499,
    credits: 120,
    videos: '~30 HD videos',
    blurb: 'For daily Reels & Shorts creators',
    features: [
      '120 credits',
      '~30 HD videos',
      'Character consistency (i2v)',
      'Priority queue access',
      'No watermark',
    ],
    popular: true,
  },
  {
    id: 'pro',
    name: 'Pro Studio',
    priceInr: 999,
    credits: 300,
    videos: '~75 HD videos',
    blurb: 'For agencies & heavy production',
    features: ['300 credits', '~75 HD videos', 'All aspect ratios', 'Advanced controls', 'No watermark'],
  },
];
