export const languages = {
  tr: 'Türkçe',
  en: 'English',
} as const;

export type Lang = keyof typeof languages;

export const sectionKeys = ['about', 'projects', 'experience', 'education', 'skills', 'writing', 'contact'] as const;
export type SectionKey = (typeof sectionKeys)[number];

interface UI {
  meta: { title: string; description: string };
  sections: Record<SectionKey, { id: string; label: string }>;
  skipToContent: string;
  navLabel: string;
  /** Telefon ve tablette bölüm menüsünü açan düğme */
  menu: string;
  /** Aradığı pozisyon (girişte ve Hakkımda'da) ve çalışma şekli (yalnızca Hakkımda'da) */
  openToWork: { role: string; mode: string };
  /** Giriş sahnesinin ekran okuyucuya söylediği */
  scene: string;
  /** Sahnedeki ürün listesinin başlığı */
  liveWork: string;
  /** Görüntüsü olmayan (açık kaynak) projelerin başlığı */
  openSource: string;
  present: string;
  facts: { focus: string; location: string; languages: string; military: string; education: string; status: string };
  /** 2 sayfalık CV; dosyalar public/cv içinde */
  cvPdf: { label: string; href: string };
  education: string;
  certifications: string;
  languages: string;
  levels: { native: string; advanced: string; basic: string };
  contactTitle: string;
  contactAccent: string;
  contactLinks: { email: string; github: string; linkedin: string };
  projectRole: string;
  technologies: string;
  projectLinks: { web: string; 'google-play': string; 'app-store': string; source: string };
  builtWith: string;
  lastUpdated: string;
  /** Blog listesinin adresi, sonda "/" ile */
  blogPath: string;
  blog: {
    title: string;
    description: string;
    intro: string;
    allPosts: string;
    back: string;
    readingTime: (minutes: number) => string;
    updated: string;
    otherLanguage: string;
    rss: string;
    aboutAuthor: string;
  };
}

export const ui: Record<Lang, UI> = {
  tr: {
    meta: {
      title: 'Abdurrahman Yeşilyurt — Backend & Full-Stack Yazılım Geliştirici',
      description:
        "Abdurrahman Yeşilyurt'un özgeçmişi: ASP.NET Core, PostgreSQL, Next.js ve React Native ile backend ağırlıklı full-stack yazılım geliştirme.",
    },
    sections: {
      about: { id: 'hakkimda', label: 'Hakkımda' },
      experience: { id: 'deneyim', label: 'Deneyim' },
      projects: { id: 'projeler', label: 'Projeler' },
      skills: { id: 'yetenekler', label: 'Yetenekler' },
      education: { id: 'egitim', label: 'Eğitim' },
      writing: { id: 'yazilar', label: 'Yazılar' },
      contact: { id: 'iletisim', label: 'İletişim' },
    },
    skipToContent: 'İçeriğe geç',
    navLabel: 'Bölümler',
    menu: 'Menü',
    openToWork: { role: 'Tam zamanlı backend ya da full-stack pozisyon arıyorum.', mode: 'Uzaktan, hibrit ya da ofiste.' },
    scene: 'Karanlık bir salonda ışık veren dev ekranlar; her birinde yayındaki bir ürünün ana sayfası var.',
    liveWork: 'Yayındaki işlerim',
    openSource: 'Açık kaynak projelerim',
    present: 'Günümüz',
    facts: { focus: 'Odak', location: 'Konum', languages: 'Diller', military: 'Askerlik', education: 'Eğitim', status: 'Durum' },
    cvPdf: { label: 'CV’yi indir (PDF)', href: '/cv/Ozgecmis-Abdurrahman-Yesilyurt-TR.pdf' },
    education: 'Eğitim',
    certifications: 'Sertifikalar',
    languages: 'Diller',
    levels: { native: 'Anadil', advanced: 'İleri seviye', basic: 'Temel seviye' },
    contactTitle: 'Bir projen ya da açık bir pozisyon mu var?',
    contactAccent: 'Konuşalım.',
    contactLinks: { email: 'E-posta', github: 'GitHub', linkedin: 'LinkedIn' },
    projectRole: 'Rolüm',
    technologies: 'Teknolojiler',
    projectLinks: { web: 'Web sitesi', 'google-play': 'Google Play', 'app-store': 'App Store', source: 'Kaynak kod (GitHub)' },
    builtWith: 'Astro ile yazıldı · Vercel’de yayında',
    lastUpdated: 'Son güncelleme',
    blogPath: '/yazilar/',
    blog: {
      title: 'Yazılar — Abdurrahman Yeşilyurt',
      description: 'Backend, güvenlik ve full-stack geliştirme üzerine teknik notlar.',
      intro: 'Backend, güvenlik ve full-stack geliştirme üzerine notlar.',
      allPosts: 'Tüm yazılar',
      back: 'Yazılar',
      readingTime: (minutes) => `${minutes} dk okuma`,
      updated: 'Güncellendi',
      otherLanguage: 'Read in English',
      rss: 'RSS beslemesi',
      aboutAuthor: 'Backend ağırlıklı full-stack yazılım geliştiricisi. Özgeçmişim ve projelerim ana sayfada.',
    },
  },
  en: {
    meta: {
      title: 'Abdurrahman Yeşilyurt — Backend & Full-Stack Software Developer',
      description:
        'Résumé of Abdurrahman Yeşilyurt: backend-leaning full-stack development with ASP.NET Core, PostgreSQL, Next.js and React Native.',
    },
    sections: {
      about: { id: 'about', label: 'About' },
      experience: { id: 'experience', label: 'Experience' },
      projects: { id: 'projects', label: 'Projects' },
      skills: { id: 'skills', label: 'Skills' },
      education: { id: 'education', label: 'Education' },
      writing: { id: 'writing', label: 'Writing' },
      contact: { id: 'contact', label: 'Contact' },
    },
    skipToContent: 'Skip to content',
    navLabel: 'Sections',
    menu: 'Menu',
    openToWork: { role: 'Looking for a full-time backend or full-stack role.', mode: 'Remote, hybrid or on-site.' },
    scene: 'Giant glowing screens in a dark hall, each showing the home page of a live product.',
    liveWork: 'My live work',
    openSource: 'My open-source projects',
    present: 'Present',
    facts: { focus: 'Focus', location: 'Location', languages: 'Languages', military: 'Military service', education: 'Education', status: 'Status' },
    cvPdf: { label: 'Download CV (PDF)', href: '/cv/CV-Abdurrahman-Yesilyurt-EN.pdf' },
    education: 'Education',
    certifications: 'Certifications',
    languages: 'Languages',
    levels: { native: 'Native', advanced: 'Advanced', basic: 'Basic' },
    contactTitle: 'Have a project or an open role?',
    contactAccent: 'Let’s talk.',
    contactLinks: { email: 'Email', github: 'GitHub', linkedin: 'LinkedIn' },
    projectRole: 'My role',
    technologies: 'Technologies',
    projectLinks: { web: 'Website', 'google-play': 'Google Play', 'app-store': 'App Store', source: 'Source code (GitHub)' },
    builtWith: 'Built with Astro · Hosted on Vercel',
    lastUpdated: 'Last updated',
    blogPath: '/en/writing/',
    blog: {
      title: 'Writing — Abdurrahman Yeşilyurt',
      description: 'Technical notes on backend, security and full-stack development.',
      intro: 'Notes on backend, security and full-stack development.',
      allPosts: 'All posts',
      back: 'Writing',
      readingTime: (minutes) => `${minutes} min read`,
      updated: 'Updated',
      otherLanguage: 'Türkçesini oku',
      rss: 'RSS feed',
      aboutAuthor: 'Backend-leaning full-stack software developer. My résumé and projects are on the home page.',
    },
  },
};
