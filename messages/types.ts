/** UI strings shared by the layout and page shells. Every locale must provide all of them. */
export type UiStrings = {
  skip: string;
  allCalculators: string;
  closeMenu: string;
  language: string;
  home: string;
  privacyLine: string;
  footerAbout: string;
  footerTools: string;
  footerMore: string;
  footerSite: string;
  about: string;
  contact: string;
  blog: string;
  sponsors: string;
  privacy: string;
  cookies: string;
  terms: string;
  disclaimer: string;
  builtBy: string;
  howTo: string;
  stepsTitle: string;
  faqTitle: string;
  relatedTitle: string;
  guidesTitle: string;
  sponsorsHeading: string;
  sponsorCta: string;
  sponsorPlaceholder: string;
  sponsorPlaceholderSub: string;
  today: string;
  hijriConverter: string;
  hijriNote: string;
  viewIn: string;
  dismiss: string;
  lastChecked: string;
  notFoundTitle: string;
  notFoundText: string;
  searchTools: string;
};

export type ToolText = { name: string; title?: string; h1?: string; intro?: string; description: string };

export type PageCopy = {
  steps: { title: string; text: string }[];
  faqs: { q: string; a: string }[];
  /** Explainer paragraphs; the first item is the heading. */
  about: string[];
};

export type Messages = {
  ui: UiStrings;
  groups: Record<string, { label: string; description: string }>;
  tools: Record<string, ToolText>;
  copy: Record<string, PageCopy>;
};
