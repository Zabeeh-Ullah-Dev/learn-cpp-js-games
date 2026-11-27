export interface CreatorLinkItem {
  id: 'portfolio' | 'resume' | 'github' | 'linkedin';
  label: string;
  shortLabel: string;
  description: string;
  url: string;
}

export const CREATOR_PROFILE = {
  name: 'Zabeeh Ullah',
  role: 'Software Engineer & Builder of Axiom Code',
  links: {
    github: 'https://github.com/Zabeeh-Ullah-Dev',
    linkedin: 'https://www.linkedin.com/in/zabeeh-ullah-1b6094382/',
    portfolio: 'https://zabeeh-ullah.netlify.app/#',
    resume: 'https://zabeeh-ullah-dev.github.io/zabeeh-ullah-cv/',
  },
} as const;

export const PERMANENT_CREATOR_LINKS: readonly CreatorLinkItem[] = [
  {
    id: 'portfolio',
    label: 'Portfolio',
    shortLabel: 'Portfolio',
    description: 'Featured engineering projects & live builds',
    url: CREATOR_PROFILE.links.portfolio,
  },
  {
    id: 'resume',
    label: 'Resume / CV',
    shortLabel: 'Resume',
    description: 'Experience, technical stack & credentials',
    url: CREATOR_PROFILE.links.resume,
  },
  {
    id: 'github',
    label: 'GitHub',
    shortLabel: 'GitHub',
    description: 'Open-source repositories & codebases',
    url: CREATOR_PROFILE.links.github,
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    shortLabel: 'LinkedIn',
    description: 'Professional network & direct connect',
    url: CREATOR_PROFILE.links.linkedin,
  },
] as const;
