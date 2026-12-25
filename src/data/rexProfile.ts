export const SOURCE_PDF_URL =
  '/assets/aistudio/Rex_Media_Company_Profile_compressed_c9df246c.pdf';
export const UPDATED_PDF_URL =
  '/assets/Rex_Media_Company_Profile_Updated.pdf';
export const UPDATED_PDF_FILENAME = 'Rex_Media_Company_Profile_Updated.pdf';

export interface PdfRect {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface PdfPageMeta {
  pageNumber: number;
  title: string;
  section: string;
  imageUrl: string;
  width: number;
  height: number;
  linkCount: number;
}

export interface PdfMaskRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface PdfLinkSlot {
  slotIndex: number; // 1-based global index (1..11)
  displayCode: string; // "1".."10" or "Kept"
  pageNumber: number;
  annotIndexOnPage: number; // 0-based inside page /Annots
  cardLabel: string;
  cardDescription: string;
  pageSection: string;
  rect: PdfRect;
  thumbnailUrl: string;
  focalX: number; // 0..1 horizontal focal point for cover crop
  focalY: number; // 0..1 vertical focal point for cover crop
  isKept: boolean;
  originalUrl: string;
  defaultUrl: string;
}

// White cover masks to remove old photo strips without touching logos or headings
export const PAGE_REPLACEMENT_MASKS: Record<number, PdfMaskRect[]> = {
  // Page 3: wipe old 5-card strip (including taller Red Supra top-right corner below y=530)
  // AND wipe old 8 service pills (x=100..742, y=20..182) leaving "Our Services" (y>=195) & "|| 2026" (x>=759) untouched
  3: [
    { x: 24, y: 230, width: 616, height: 274 },
    { x: 640, y: 230, width: 185, height: 302 },
    { x: 100, y: 20, width: 642, height: 162 },
  ],
  // Page 6: wipe old 4-card strip cleanly between "Data Driven Creativity" (y<=100) and logo (y>=518)
  6: [{ x: 0, y: 150, width: 842, height: 350 }],
};

// Exact 8 replacement services on Page 3 ("Our Services"), arranged in a balanced 3-2-3 layout
export const PAGE_3_SERVICE_PILL_ROWS: string[][] = [
  ['Brand Identity', 'Brand Guidelines', 'Web Development'],
  ['Social Media Management', 'Performance Marketing'],
  ['SEO/AIO', 'Content Creation', 'Digital Marketing Strategies'],
];

export const CONTACT_PAGE_CONFIG = {
  handle: '@rexmedia.ae',
  instagramUrl: 'https://www.instagram.com/rexmedia.ae/',
  email: 'contact@rexmedia.ae',
  mailtoUrl: 'mailto:contact@rexmedia.ae',
  phoneDisplay: '+92 316 111 0468',
  phoneTelUrl: 'tel:+923161110468',
  phoneWhatsappUrl: 'https://wa.me/923161110468',
  handleRect: { x1: 326, y1: 466, x2: 515, y2: 509 },
  emailRect: { x1: 312, y1: 182, x2: 536, y2: 206 },
  phoneRect: { x1: 312, y1: 147, x2: 526, y2: 174 },
} as const;

export const CLEAN_COVER_IMAGE_URL = '/assets/deck/page-cover-clean.jpg';
export const CLEAN_CONTACT_IMAGE_URL = '/assets/deck/page-contact-clean.jpg';

export const PDF_PAGES: PdfPageMeta[] = [
  {
    pageNumber: 1,
    title: 'Cover',
    section: 'Rex Media 2026',
    imageUrl: '/assets/deck/page-cover-clean.jpg',
    width: 841.92,
    height: 595.32,
    linkCount: 0,
  },
  {
    pageNumber: 2,
    title: 'Mission Statement',
    section: 'Overview',
    imageUrl: '/assets/pdf-pages/page-02.jpg',
    width: 842,
    height: 595,
    linkCount: 0,
  },
  {
    pageNumber: 3,
    title: 'Our Services',
    section: '5 Linked Reels',
    imageUrl: '/assets/pdf-pages/page-03-updated.jpg',
    width: 841.975,
    height: 594.992,
    linkCount: 5,
  },
  {
    pageNumber: 4,
    title: 'Why Choose Us?',
    section: '360° Innovation',
    imageUrl: '/assets/pdf-pages/page-04.jpg',
    width: 842,
    height: 595,
    linkCount: 0,
  },
  {
    pageNumber: 5,
    title: 'Personalized Strategy',
    section: 'Approach',
    imageUrl: '/assets/pdf-pages/page-05.jpg',
    width: 842,
    height: 595,
    linkCount: 0,
  },
  {
    pageNumber: 6,
    title: 'Data Driven Creativity',
    section: '6 Linked Cards',
    imageUrl: '/assets/pdf-pages/page-06-updated.jpg',
    width: 841.975,
    height: 594.992,
    linkCount: 6,
  },
  {
    pageNumber: 7,
    title: 'Brands We Worked With',
    section: 'Clients',
    imageUrl: '/assets/pdf-pages/page-07.jpg',
    width: 842,
    height: 595,
    linkCount: 0,
  },
  {
    pageNumber: 8,
    title: 'Cars',
    section: 'Automotive',
    imageUrl: '/assets/pdf-pages/page-08.jpg',
    width: 842,
    height: 595,
    linkCount: 0,
  },
  {
    pageNumber: 9,
    title: 'Modeling',
    section: 'Editorial',
    imageUrl: '/assets/pdf-pages/page-09.jpg',
    width: 842,
    height: 595,
    linkCount: 0,
  },
  {
    pageNumber: 10,
    title: 'Luxury Watches',
    section: 'Horology',
    imageUrl: '/assets/pdf-pages/page-10.jpg',
    width: 842,
    height: 595,
    linkCount: 0,
  },
  {
    pageNumber: 11,
    title: 'Luxury Fashion',
    section: 'Fashion',
    imageUrl: '/assets/pdf-pages/page-11.jpg',
    width: 842,
    height: 595,
    linkCount: 0,
  },
  {
    pageNumber: 12,
    title: 'F&B',
    section: 'Food & Beverage',
    imageUrl: '/assets/pdf-pages/page-12.jpg',
    width: 842,
    height: 595,
    linkCount: 0,
  },
  {
    pageNumber: 13,
    title: 'We Can Do It Better',
    section: 'Showcase',
    imageUrl: '/assets/pdf-pages/page-13.jpg',
    width: 842,
    height: 595,
    linkCount: 0,
  },
  {
    pageNumber: 14,
    title: 'Case Studies',
    section: 'Client Portfolio Intro',
    imageUrl: '/assets/pdf-pages/page-14-case-studies.jpg',
    width: 842,
    height: 595,
    linkCount: 0,
  },
  {
    pageNumber: 15,
    title: 'Case Study DX Drift',
    section: 'Before and After',
    imageUrl: '/assets/pdf-pages/page-15-dx-drift.jpg',
    width: 842,
    height: 595,
    linkCount: 1,
  },
  {
    pageNumber: 16,
    title: 'Case Study 101 Premium Properties',
    section: 'Before and After',
    imageUrl: '/assets/pdf-pages/page-16-101-properties.jpg',
    width: 842,
    height: 595,
    linkCount: 1,
  },
  {
    pageNumber: 17,
    title: 'Case Study ihorkamchatnyi',
    section: 'Personal Branding',
    imageUrl: '/assets/pdf-pages/page-17-ihorkamchatnyi.jpg',
    width: 842,
    height: 595,
    linkCount: 1,
  },
  {
    pageNumber: 18,
    title: 'Case Study Magical Most',
    section: 'Content Performance',
    imageUrl: '/assets/pdf-pages/page-18-magicalmost.jpg',
    width: 842,
    height: 595,
    linkCount: 1,
  },
  {
    pageNumber: 19,
    title: 'Case Study REHAN.JAPAKBOY',
    section: 'Personal Branding and Consultancy',
    imageUrl: '/assets/pdf-pages/page-19-rehan-japakboy.jpg',
    width: 842,
    height: 595,
    linkCount: 1,
  },
  {
    pageNumber: 20,
    title: 'Collective Views Generated 2024 to 2025',
    section: '70,344,400+ Views',
    imageUrl: '/assets/pdf-pages/page-20-collective-views.jpg',
    width: 842,
    height: 595,
    linkCount: 0,
  },
  {
    pageNumber: 21,
    title: 'Contact',
    section: 'contact@rexmedia.ae',
    imageUrl: '/assets/pdf-pages/page-21-contact.jpg',
    width: 841.92,
    height: 595.32,
    linkCount: 3,
  },
];

// Page 3: 5 equal 9:16 portrait cards (width 142.8, height 254, gap 12, x from 39.99 to 801.99)
// Page 6: 6 equal portrait cards (width 122.66, height 222, gap 10, x from 28 to 813.96, y from 198 to 420)
export const UPDATED_PDF_LINK_SLOTS: PdfLinkSlot[] = [
  {
    slotIndex: 1,
    displayCode: '1',
    pageNumber: 3,
    annotIndexOnPage: 0,
    cardLabel: 'Reel 1 Denim Look',
    cardDescription: 'Page 3 Card 1 of 5',
    pageSection: 'Our Services',
    rect: { x1: 39.99, y1: 238, x2: 182.79, y2: 492 },
    thumbnailUrl: '/assets/aistudio/Reel_1_542f59b2.jpg',
    focalX: 0.5,
    focalY: 0.2,
    isKept: false,
    originalUrl:
      'https://www.instagram.com/reel/DKujfvQh070/?utm_source=ig_web_copy_link&psln=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
    defaultUrl:
      'https://www.instagram.com/reel/DGoBD7MtjLk/?lqvp=MXNoam1hNmFkYmc5MA==',
  },
  {
    slotIndex: 2,
    displayCode: '2',
    pageNumber: 3,
    annotIndexOnPage: 1,
    cardLabel: 'Reel 2 Shan Karahi',
    cardDescription: 'Page 3 Card 2 of 5',
    pageSection: 'Our Services',
    rect: { x1: 194.79, y1: 238, x2: 337.59, y2: 492 },
    thumbnailUrl: '/assets/aistudio/Reel_2_f320b6fc.jpg',
    focalX: 0.5,
    focalY: 0.5,
    isKept: false,
    originalUrl:
      'https://www.instagram.com/reel/DHBzY6vNCpe/?utm_source=ig_web_copy_link&rpxt=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
    defaultUrl:
      'https://www.instagram.com/reel/DJFfrZEhcvQ/?evlk=MTRqdmp4OHN3eHYxeA==',
  },
  {
    slotIndex: 3,
    displayCode: '3',
    pageNumber: 3,
    annotIndexOnPage: 2,
    cardLabel: 'Reel 3 ProDrift EDC',
    cardDescription: 'Page 3 Card 3 of 5',
    pageSection: 'Our Services',
    rect: { x1: 349.59, y1: 238, x2: 492.39, y2: 492 },
    thumbnailUrl: '/assets/aistudio/Reel_3_ed4bf386.jpg',
    focalX: 0.5,
    focalY: 0.55,
    isKept: false,
    originalUrl:
      'https://www.instagram.com/reel/DHLVqshtJeW/?utm_source=ig_web_copy_link&cplk=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
    defaultUrl:
      'https://www.instagram.com/reel/DGLCF4HNB4d/?dmpr=cXE4YTFtM2kwZjZq',
  },
  {
    slotIndex: 4,
    displayCode: '4',
    pageNumber: 3,
    annotIndexOnPage: 3,
    cardLabel: 'Reel 4 Cafe Dining',
    cardDescription: 'Page 3 Card 4 of 5',
    pageSection: 'Our Services',
    rect: { x1: 504.39, y1: 238, x2: 647.19, y2: 492 },
    thumbnailUrl: '/assets/aistudio/Reel_4_9004613b.jpg',
    focalX: 0.5,
    focalY: 0.4,
    isKept: false,
    originalUrl:
      'https://www.instagram.com/reel/DHOUsI1tgcQ/?utm_source=ig_web_copy_link&vrfl=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
    defaultUrl:
      'https://www.instagram.com/reel/DJ6OGhlhrJQ/?lqvp=c2E2aTJzOXVqZGU3',
  },
  {
    slotIndex: 5,
    displayCode: '5',
    pageNumber: 3,
    annotIndexOnPage: 4,
    cardLabel: 'Reel 5 Sparco Driver',
    cardDescription: 'Page 3 Card 5 of 5',
    pageSection: 'Our Services',
    rect: { x1: 659.19, y1: 238, x2: 801.99, y2: 492 },
    thumbnailUrl: '/assets/aistudio/Reel_5_7d90383e.jpg',
    focalX: 0.5,
    focalY: 0.45,
    isKept: false,
    originalUrl:
      'https://www.instagram.com/reel/Cy8MPRZPhtY/?utm_source=ig_web_copy_link&dlrf=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
    defaultUrl:
      'https://www.instagram.com/reel/DHOUsI1tgcQ/?knvt=YzYweXFldDBocTRx',
  },
  {
    slotIndex: 6,
    displayCode: '6',
    pageNumber: 6,
    annotIndexOnPage: 0,
    cardLabel: 'Reel 6 ONE Properties',
    cardDescription: 'Page 6 Card 1 of 6',
    pageSection: 'Data Driven Creativity',
    rect: { x1: 28, y1: 198, x2: 150.66, y2: 420 },
    thumbnailUrl: '/assets/aistudio/Reel_6_d02d77bf.jpg',
    focalX: 0.25,
    focalY: 0.25,
    isKept: false,
    originalUrl:
      'https://www.instagram.com/p/DGOFpyptm7B/?utm_source=ig_web_copy_link&rpxt=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
    defaultUrl:
      'https://www.instagram.com/p/DFsZcboBswB/?evlk=MW9sMXZrN2g4a2kzMQ==',
  },
  {
    slotIndex: 7,
    displayCode: '7',
    pageNumber: 6,
    annotIndexOnPage: 1,
    cardLabel: 'Reel 7 Grand Seiko',
    cardDescription: 'Page 6 Card 2 of 6',
    pageSection: 'Data Driven Creativity',
    rect: { x1: 160.66, y1: 198, x2: 283.32, y2: 420 },
    thumbnailUrl: '/assets/aistudio/Reel_7_f37a9c90.jpg',
    focalX: 0.5,
    focalY: 0.45,
    isKept: false,
    originalUrl:
      'https://www.instagram.com/reel/DGN679QNhId/?utm_source=ig_web_copy_link&dlrf=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
    defaultUrl:
      'https://www.instagram.com/reel/DGN679QNhId/?fqnt=MWwyeDdtNjRnNjB2YQ==',
  },
  {
    slotIndex: 8,
    displayCode: '8',
    pageNumber: 6,
    annotIndexOnPage: 2,
    cardLabel: 'Reel 8 LV Backpack',
    cardDescription: 'Page 6 Card 3 of 6',
    pageSection: 'Data Driven Creativity',
    rect: { x1: 293.32, y1: 198, x2: 415.98, y2: 420 },
    thumbnailUrl: '/assets/aistudio/Reel_8_51593513.jpg',
    focalX: 0.5,
    focalY: 0.5,
    isKept: false,
    originalUrl:
      'https://www.instagram.com/reel/DGoBD7MtjLk/?utm_source=ig_web_copy_link&srtk=MzRlODBiNWFlZA==',
    defaultUrl:
      'https://www.instagram.com/reel/DGqZJNbtTk_/?jplx=ejI3d2k3YTd5MTk2',
  },
  {
    slotIndex: 9,
    displayCode: '9',
    pageNumber: 6,
    annotIndexOnPage: 3,
    cardLabel: 'Reel 9 First Motors',
    cardDescription: 'Page 6 Card 4 of 6',
    pageSection: 'Data Driven Creativity',
    rect: { x1: 425.98, y1: 198, x2: 548.64, y2: 420 },
    thumbnailUrl: '/assets/aistudio/Reel_9_c21e9ece.jpg',
    focalX: 0.5,
    focalY: 0.5,
    isKept: false,
    originalUrl: '',
    defaultUrl:
      'https://www.instagram.com/reel/DGyMfywsEsK/?avpt=MXEzbWVqODUzdnRsdg==',
  },
  {
    slotIndex: 10,
    displayCode: '10',
    pageNumber: 6,
    annotIndexOnPage: 4,
    cardLabel: 'Reel 10 BMW M4 Studio',
    cardDescription: 'Page 6 Card 5 of 6',
    pageSection: 'Data Driven Creativity',
    rect: { x1: 558.64, y1: 198, x2: 681.3, y2: 420 },
    thumbnailUrl: '/assets/aistudio/Reel_10_75d10d86.jpg',
    focalX: 0.5,
    focalY: 0.65,
    isKept: false,
    originalUrl: '',
    defaultUrl:
      'https://www.instagram.com/reel/DFu4X3wtPuH/?jplx=a3dwZzJzM2VrNWxk',
  },
  {
    slotIndex: 11,
    displayCode: 'K',
    pageNumber: 6,
    annotIndexOnPage: 5,
    cardLabel: 'Kept Museum Audi RS3',
    cardDescription: 'Page 6 Card 6 of 6 kept',
    pageSection: 'Data Driven Creativity',
    rect: { x1: 691.3, y1: 198, x2: 813.96, y2: 420 },
    thumbnailUrl: '/assets/kept-audi-museum.jpg',
    focalX: 0.5,
    focalY: 0.5,
    isKept: true,
    originalUrl:
      'https://www.instagram.com/reel/DGGiZ5nNxcN/?utm_source=ig_web_copy_link&vrfl=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
    defaultUrl:
      'https://www.instagram.com/reel/DGGiZ5nNxcN/?utm_source=ig_web_copy_link&vrfl=MzRlODBiNWFlZA==&srtk=MzRlODBiNWFlZA==',
  },
];

export const DEFAULT_SLOT_URLS: string[] = UPDATED_PDF_LINK_SLOTS.map(
  (s) => s.defaultUrl
);

export interface Page7BrandLogoSlot {
  id: string;
  label: string;
  imageUrl: string;
  x: number;
  y: number;
  width: number;
  height: number;
}

export const PAGE_7_EXTRA_BRAND_LOGOS: Page7BrandLogoSlot[] = [
  {
    id: 'artokyo-coffee',
    label: 'ArTokyo Speciality Coffee',
    imageUrl: '/assets/brands/artokyo-coffee.png',
    x: 88,
    y: 38,
    width: 58,
    height: 53.3,
  },
  {
    id: 'deep-cafe',
    label: 'Deep Cafe Ras Al Khaimah',
    imageUrl: '/assets/brands/deep-cafe.png',
    x: 162,
    y: 45,
    width: 66,
    height: 41.0,
  },
  {
    id: 'anira-restaurant',
    label: 'Anira Restaurant',
    imageUrl: '/assets/brands/anira-restaurant.png',
    x: 617,
    y: 54,
    width: 68,
    height: 24.6,
  },
  {
    id: 'power-horse',
    label: 'Power Horse',
    imageUrl: '/assets/brands/power-horse.png',
    x: 699,
    y: 35,
    width: 43,
    height: 59.7,
  },
];

