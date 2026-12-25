export const REX_LOGO_DARK_URL = '/assets/case-studies/rex-logo-dark.jpg';

export interface CaseStudyStats {
  posts: string;
  followers: string;
  following: string;
}

export interface CaseStudyRecord {
  id: string;
  title: string;
  handle: string;
  instagramUrl: string;
  category: string;
  beforeLabel?: string;
  afterLabel?: string;
  beforeStats: CaseStudyStats;
  afterStats: CaseStudyStats;
  beforeImageUrl: string;
  afterImageUrl: string;
  /** Optional unblurred raw screenshot used when re-editing the blur/stats window */
  rawSourceImageUrl?: string;
  includeInPdf: boolean;
  isBuiltIn?: boolean;
  layoutVariant?: 'before-after' | 'content-performance';
  showcaseImageUrl?: string;
  showcaseAspectRatio?: string;
  showcaseCaption?: string;
  profileStats?: CaseStudyStats;
  spotlightMetrics?: {
    label: string;
    value: string;
    detail: string;
    highlight?: boolean;
  }[];
  narrativeTitle?: string;
  narrativeParagraphs?: string[];
  contentServicesTitle?: string;
  contentServicesSummary?: string;
  contentServices?: string[];
  digitalServicesTitle?: string;
  digitalServicesSummary?: string;
  services?: string[];
  servicesSummary?: string;
  summaryNote?: string;
}

export const DEFAULT_CASE_STUDIES: CaseStudyRecord[] = [
  {
    id: 'dx-drift',
    title: 'DX Drift',
    handle: '@dx.drift',
    instagramUrl: 'https://www.instagram.com/dx.drift/',
    category: 'Automotive & Drift Academy',
    services: ['Google Ads', 'SEO', 'Web Development'],
    beforeLabel: 'Before',
    afterLabel: 'After',
    beforeStats: {
      posts: '453',
      followers: '9,127',
      following: '400',
    },
    afterStats: {
      posts: '669',
      followers: '15.1K',
      following: '28',
    },
    beforeImageUrl: '/assets/case-studies/dx-drift-before.jpg',
    afterImageUrl: '/assets/case-studies/dx-drift-after.jpg',
    rawSourceImageUrl: '/assets/aistudio/image_8bee0356.png',
    includeInPdf: true,
    isBuiltIn: true,
    summaryNote:
      'Before stats use an edited reference screenshot with an approximate pre-engagement follower count (9,127); After stats use the genuine provided Instagram capture with strong blur applied everywhere outside Posts, Followers, and Following.',
  },
  {
    id: '101-premium-properties',
    title: '101 Premium Properties',
    handle: '@101premiumproperties',
    instagramUrl: 'https://www.instagram.com/101premiumproperties/',
    category: 'Luxury Real Estate',
    services: ['Google Ads', 'SEO', 'Web Development'],
    beforeLabel: 'Before',
    afterLabel: 'After',
    beforeStats: {
      posts: '100',
      followers: '24,183',
      following: '—',
    },
    afterStats: {
      posts: '353',
      followers: '108K',
      following: '28',
    },
    beforeImageUrl: '/assets/case-studies/101-properties-before.jpg',
    afterImageUrl: '/assets/case-studies/101-properties-after.jpg',
    rawSourceImageUrl: '/assets/aistudio/image_dd7b9af9.png',
    includeInPdf: true,
    isBuiltIn: true,
    summaryNote:
      'Before stats show approximate pre-engagement counts (Following count not provided); After stats use the genuine provided Instagram capture with strong blur applied everywhere outside Posts, Followers, and Following.',
  },
  {
    id: 'ihorkamchatnyi',
    title: 'ihorkamchatnyi',
    handle: '@ihorkamchatnyi',
    instagramUrl: 'https://www.instagram.com/ihorkamchatnyi/',
    category: 'PERSONAL BRANDING',
    services: [
      'Personal Branding',
      'Google Ads Management',
      'Search Engine Optimization (SEO)',
      'Website Design & Development',
    ],
    servicesSummary:
      'Developing the client’s personal brand, digital presence, online visibility, and lead-generation infrastructure across social media, paid advertising, SEO, and custom web development.',
    beforeLabel: 'BEFORE',
    afterLabel: 'AFTER',
    beforeStats: {
      posts: '0',
      followers: '0',
      following: '0',
    },
    afterStats: {
      posts: '284',
      followers: '5,881',
      following: '472',
    },
    beforeImageUrl: '/assets/case-studies/ihor-before.jpg',
    afterImageUrl: '/assets/case-studies/ihor-after.jpg',
    rawSourceImageUrl: '/assets/aistudio/image_346d4284.png',
    includeInPdf: true,
    isBuiltIn: true,
    summaryNote:
      'Before represents a blank starting profile (0 posts, 0 followers, 0 following). After preserves the genuine original screenshot with only the mutual followers row blurred.',
  },
  {
    id: 'magicalmost',
    title: 'Magical Most',
    handle: '@magicalmost',
    instagramUrl: 'https://www.instagram.com/magicalmost/',
    category: 'Content Performance & Digital Growth',
    layoutVariant: 'content-performance',
    beforeLabel: 'Profile',
    afterLabel: 'Reels Showcase',
    beforeStats: {
      posts: '154',
      followers: '178K',
      following: '1,901',
    },
    afterStats: {
      posts: '154',
      followers: '178K',
      following: '1,901',
    },
    beforeImageUrl: '/assets/case-studies/magicalmost-profile.jpg',
    afterImageUrl: '/assets/case-studies/magicalmost-profile.jpg',
    showcaseImageUrl: '/assets/case-studies/magicalmost-profile.jpg',
    rawSourceImageUrl: '/assets/aistudio/magical_most_2dff4065.png',
    profileStats: {
      posts: '154',
      followers: '178K',
      following: '1,901',
    },
    spotlightMetrics: [
      {
        label: 'Top Pinned Reel',
        value: '1.9 MILLION VIEWS',
        detail: 'Featured pinned reel · original view count',
        highlight: true,
      },
      {
        label: 'Second Pinned Reel',
        value: '214K VIEWS',
        detail: 'Pinned Reels showcase · sharp thumbnail',
      },
      {
        label: 'Instagram Profile',
        value: '178K followers',
        detail: '154 posts · 1,901 following · @magicalmost',
      },
    ],
    contentServicesTitle: 'Content Creation and Production',
    contentServicesSummary:
      'Rex Media handled the creative thinking, content ideas, planning, production, and execution of the content—producing high-retention Reels anchored by the 1.9M-view pinned feature.',
    contentServices: [
      'Content Strategy and Creative Ideas',
      'Content Ideation and Concept Development',
      'Content Planning',
      'Creative Direction',
      'Pre-Production',
      'Production',
      'Post-Production',
      'Video Editing and Final Execution',
    ],
    digitalServicesTitle: 'Additional Digital Marketing Services',
    digitalServicesSummary:
      'Delivered alongside content creation to establish broader search visibility, paid acquisition, and conversion-focused web infrastructure.',
    services: [
      'Google Ads Management',
      'Search Engine Optimization (SEO)',
      'Website Design & Development',
    ],
    includeInPdf: true,
    isBuiltIn: true,
    summaryNote:
      'Reels profile capture preserves the verified magicalmost username, genuine profile stats (154 posts, 178K followers, 1,901 following), and the two top pinned reels (214K & 1.9M views) while blurring lower-performing posts and the mutual followers row.',
  },
  {
    id: 'rehan-japakboy',
    title: 'REHAN.JAPAKBOY',
    handle: '@rehan.japakboy',
    instagramUrl: 'https://www.instagram.com/rehan.japakboy/',
    category: 'PERSONAL BRANDING & SOCIAL MEDIA CONSULTANCY',
    layoutVariant: 'content-performance',
    beforeLabel: 'Profile',
    afterLabel: 'Consultancy & Branding',
    beforeStats: {
      posts: '1,969',
      followers: '173K',
      following: '525',
    },
    afterStats: {
      posts: '1,969',
      followers: '173K',
      following: '525',
    },
    beforeImageUrl: '/assets/case-studies/rehan-japakboy-profile.jpg',
    afterImageUrl: '/assets/case-studies/rehan-japakboy-profile.jpg',
    showcaseImageUrl: '/assets/case-studies/rehan-japakboy-profile.jpg',
    showcaseAspectRatio: '1395 / 910',
    showcaseCaption: 'Instagram Profile, Brand Highlights & Content Ecosystem',
    rawSourceImageUrl: '/assets/aistudio/image_3fd953e6.png',
    profileStats: {
      posts: '1,969',
      followers: '173K',
      following: '525',
    },
    spotlightMetrics: [
      {
        label: 'Verified Instagram Profile',
        value: '173K followers',
        detail: '1,969 posts · 525 following · @rehan.japakboy',
        highlight: true,
      },
      {
        label: 'Community & Authority',
        value: '750,000+ Social Family',
        detail: 'Automotive Engineer & Public Figure',
      },
      {
        label: 'Featured Brand Highlights',
        value: '7 Sponsor Highlights',
        detail: 'Toyota · Shell · Knorr · Evee · ARY Digital',
      },
    ],
    narrativeTitle: 'Strategic Personal Branding & Execution for REHAN.JAPAKBOY',
    narrativeParagraphs: [
      'Rex Media partnered with REHAN.JAPAKBOY to elevate an authentic automotive engineering voice into a disciplined, instantly recognizable digital personality. Rather than treating social channels as disconnected uploads, our social media consultancy aligned profile positioning, story highlights, visual identity, and content pillars around what audiences value most from REHAN.JAPAKBOY—hands-on mechanical builds, candid community moments, and relatable on-camera storytelling.',
      'Across strategic planning, creative direction, professional photoshoots, and structured video shoots, Rex Media bridged pre-production ideation through post-production editing and consistent content execution. Every episode, campaign integration, and reels format is crafted to feel approachable and trustworthy while maintaining sponsor-ready production polish across partnerships with automotive and consumer brands such as Toyota, Shell, Knorr, Evee, and ARY Digital.',
      'By combining disciplined brand positioning with active audience engagement strategies, creative ideation, and reliable execution, Rex Media helped strengthen REHAN.JAPAKBOY’s bond with a 750,000+ cross-platform social media family—turning casual automotive viewers into a loyal community that follows both the personality and the craft.',
    ],
    servicesSummary:
      'Comprehensive personal branding consultancy, creative direction, end-to-end photo and video production, and growth execution tailored for REHAN.JAPAKBOY.',
    services: [
      'Personal Branding Strategy and Consultancy',
      'Social Media Consultancy',
      'Social Media Strategy and Planning',
      'Content Strategy and Ideation',
      'Creative Direction',
      'Professional Photoshoots',
      'Video Shoots and Content Production',
      'Pre-Production and Post-Production',
      'Video Editing and Content Execution',
      'Personal Brand Positioning',
      'Audience Engagement and Growth Strategy',
    ],
    includeInPdf: true,
    isBuiltIn: true,
    summaryNote:
      'Profile reference from https://www.instagram.com/rehan.japakboy/ preserves genuine account statistics (1,969 posts, 173K followers, 525 following), brand highlights, and featured automotive content while blurring the mutual followers row.',
  },
  {
    id: 'prodrift-academy',
    title: 'ProDrift Academy',
    handle: 'Add Instagram handle',
    instagramUrl: '',
    category: 'Motorsport & Training',
    beforeLabel: 'Before',
    afterLabel: 'After',
    beforeStats: { posts: '', followers: '', following: '' },
    afterStats: { posts: '', followers: '', following: '' },
    beforeImageUrl: '',
    afterImageUrl: '',
    includeInPdf: false,
    isBuiltIn: false,
    summaryNote: 'Template matches the DX Drift Before/After layout. Upload a screenshot and enter verified stats to include this page in PDF export.',
  },
  {
    id: 'luxury-collective',
    title: 'Luxury Collective',
    handle: 'Add Instagram handle',
    instagramUrl: '',
    category: 'Luxury Watches & Retail',
    beforeLabel: 'Before',
    afterLabel: 'After',
    beforeStats: { posts: '', followers: '', following: '' },
    afterStats: { posts: '', followers: '', following: '' },
    beforeImageUrl: '',
    afterImageUrl: '',
    includeInPdf: false,
    isBuiltIn: false,
    summaryNote: 'Template matches the DX Drift Before/After layout. Upload a screenshot and enter verified stats to include this page in PDF export.',
  },
  {
    id: 'first-motors',
    title: 'First Motors',
    handle: 'Add Instagram handle',
    instagramUrl: '',
    category: 'Exotic Automotive',
    beforeLabel: 'Before',
    afterLabel: 'After',
    beforeStats: { posts: '', followers: '', following: '' },
    afterStats: { posts: '', followers: '', following: '' },
    beforeImageUrl: '',
    afterImageUrl: '',
    includeInPdf: false,
    isBuiltIn: false,
    summaryNote: 'Template matches the DX Drift Before/After layout. Upload a screenshot and enter verified stats to include this page in PDF export.',
  },
];
