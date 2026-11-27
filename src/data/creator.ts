export interface CreatorSocialLink {
  id: 'github' | 'linkedin' | 'portfolio' | 'email';
  label: string;
  shortLabel: string;
  url: string;
  description: string;
  displayValue: string;
}

export const CREATOR_INFO = {
  name: 'Zabeeh Ullah',
  designation: 'Software Engineer | Web Developer | BS Computer Science Student',
  footerTagline: 'Built for developers who believe in continuous learning and problem-solving.',
  bio: 'Focused on full-stack web engineering, interactive 3D developer interfaces, clean software architecture, and practical computer science education.',
  email: 'zabeehullah2005@gmail.com',
} as const;

export const CREATOR_SOCIAL_LINKS: readonly CreatorSocialLink[] = [
  {
    id: 'github',
    label: 'GitHub',
    shortLabel: 'GitHub',
    url: 'https://github.com/Zabeeh-Ullah-Dev',
    description: 'Open-source repositories, full-stack web apps, and algorithm codebases.',
    displayValue: 'github.com/Zabeeh-Ullah-Dev',
  },
  {
    id: 'linkedin',
    label: 'LinkedIn',
    shortLabel: 'LinkedIn',
    url: 'https://www.linkedin.com/in/zabeeh-ullah-1b6094382/',
    description: 'Professional engineering network, milestones, and software projects.',
    displayValue: 'linkedin.com/in/zabeeh-ullah',
  },
  {
    id: 'portfolio',
    label: 'Portfolio',
    shortLabel: 'Portfolio',
    url: 'https://zabeeh-ullah-dev.github.io/zabeeh-ullah-cv/',
    description: 'Interactive engineering portfolio, curriculum vitae, and featured builds.',
    displayValue: 'zabeeh-ullah-dev.github.io/zabeeh-ullah-cv',
  },
  {
    id: 'email',
    label: 'Email',
    shortLabel: 'Email',
    url: 'mailto:zabeehullah2005@gmail.com',
    description: 'Direct contact for software engineering roles, collaborations, and inquiries.',
    displayValue: 'zabeehullah2005@gmail.com',
  },
] as const;
