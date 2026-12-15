export const DEFAULT_SITE_SETTINGS = {
  company: {
    name: 'WeJAG Technologies',
    tagline: 'Engineering Scalable Web & Mobile Experiences',
    description:
      'WeJAG Technologies is a technology services company founded by three co-founders, focused on building modern, reliable web and mobile applications.',
    email: 'contact@wejag.com',
    phone: '[Editable Placeholder: Company Phone]',
    address: '[Editable Placeholder: Company Location / Address]',
  },
  navigation: {
    headerLinks: [
      { id: 'nav-home', label: 'Home', path: '/', visible: true },
      { id: 'nav-about', label: 'About', path: '/about', visible: true },
      { id: 'nav-services', label: 'Services', path: '/services', visible: true },
      { id: 'nav-portfolio', label: 'Portfolio', path: '/portfolio', visible: true },
      { id: 'nav-contact', label: 'Contact', path: '/contact', visible: true },
    ],
    footerLinks: [
      { id: 'f-about', label: 'About Us', path: '/about', visible: true },
      { id: 'f-services', label: 'Services', path: '/services', visible: true },
      { id: 'f-portfolio', label: 'Portfolio', path: '/portfolio', visible: true },
      { id: 'f-contact', label: 'Contact', path: '/contact', visible: true },
      { id: 'f-privacy', label: 'Privacy Policy', path: '/privacy-policy', visible: true },
      { id: 'f-terms', label: 'Terms & Conditions', path: '/terms-and-conditions', visible: true },
    ],
  },
  socialLinks: {
    github: '',
    linkedin: '',
    x: '',
    instagram: '',
  },
};

export const DEFAULT_HOME_SECTIONS = {
  hero: {
    badge: 'Web & Mobile Application Development',
    headline: 'Building Resilient Digital Products for Modern Teams',
    subheadline:
      'WeJAG Technologies partners with businesses to design, engineer, and launch fast, secure web platforms and mobile applications.',
    primaryCta: { label: 'Start a Project', path: '/contact' },
    secondaryCta: { label: 'Explore Services', path: '/services' },
  },
  intro: {
    eyebrow: 'Who We Are',
    title: 'Focused Engineering Backed by Three Co-Founders',
    description:
      '[Editable Placeholder: Add your concise company story and core engineering philosophy here via the CMS.]',
    highlights: [
      {
        title: 'Clean Architecture',
        description: 'Maintainable codebases engineered for long-term scalability and clarity.',
      },
      {
        title: 'Security First',
        description: 'Role-based access, validated inputs, and modern cloud security practices.',
      },
      {
        title: 'Responsive Delivery',
        description: 'Seamless experiences across desktop, tablet, and mobile viewports.',
      },
    ],
  },
  whyChooseUs: {
    eyebrow: 'Why WeJAG',
    title: 'Built for Reliability, Clarity, and Growth',
    items: [
      {
        title: 'Direct Founder Involvement',
        description:
          'Work directly with our founding engineering team from discovery through launch.',
      },
      {
        title: 'Modern Technology Stack',
        description:
          'Built with proven frameworks like React, Tailwind CSS, Node.js, and Firebase.',
      },
      {
        title: 'Transparent Process',
        description:
          'Structured milestones, clear communication, and thorough QA before every release.',
      },
      {
        title: 'Scalable Foundations',
        description:
          'Systems designed to evolve cleanly as your business and user base expand.',
      },
    ],
  },
  technologies: {
    eyebrow: 'Technologies & Expertise',
    title: 'Tools We Use to Ship Production Software',
    categories: [
      {
        name: 'Frontend & UI',
        items: ['React', 'Vite', 'Tailwind CSS', 'Framer Motion', 'Responsive Web Design'],
      },
      {
        name: 'Mobile Development',
        items: ['Android Applications', 'Cross-Platform Mobile', 'Offline-First Sync', 'REST & GraphQL APIs'],
      },
      {
        name: 'Cloud & Backend',
        items: ['Firebase Auth', 'Cloud Firestore', 'Cloud Functions', 'Firebase Hosting', 'Security Rules'],
      },
    ],
  },
  process: {
    eyebrow: 'Development Process',
    title: 'From Concept to Production',
    steps: [
      {
        step: '01',
        title: 'Discovery & Architecture',
        description: 'Clarify business goals, user flows, security boundaries, and technical scope.',
      },
      {
        step: '02',
        title: 'UI/UX & Prototyping',
        description: 'Design responsive, accessible interfaces aligned with your brand identity.',
      },
      {
        step: '03',
        title: 'Iterative Engineering',
        description: 'Build frontend, backend, and integrations in testable, reviewable increments.',
      },
      {
        step: '04',
        title: 'Testing & Launch',
        description: 'Verify performance, responsiveness, and security before deploying to production.',
      },
    ],
  },
  cta: {
    title: 'Ready to Build Your Next Web or Mobile Application?',
    description:
      'Share your project requirements with WeJAG Technologies and our team will respond promptly.',
    buttonLabel: 'Request a Consultation',
    buttonPath: '/contact',
  },
};

export const DEFAULT_ABOUT_CONTENT = {
  intro: {
    title: 'About WeJAG Technologies',
    subtitle: 'Technology services built on clean engineering and practical problem-solving.',
    body: '[Editable Placeholder: Replace this section in the CMS with WeJAG Technologies’ full background, founding motivation, and focus areas.]',
  },
  mission: {
    title: 'Our Mission',
    body: '[Editable Placeholder: Define WeJAG Technologies’ mission statement for delivering web, mobile, and future technology services.]',
  },
  vision: {
    title: 'Our Vision',
    body: '[Editable Placeholder: Define WeJAG Technologies’ long-term vision across software development, networking, and technical education.]',
  },
  values: [
    {
      title: 'Engineering Integrity',
      description: 'We prioritize maintainable, secure, and well-tested software over shortcuts.',
    },
    {
      title: 'Client Clarity',
      description: 'Honest timelines, clear deliverables, and transparent technical decisions.',
    },
    {
      title: 'Continuous Learning',
      description: 'Evolving with modern web, mobile, and cloud standards.',
    },
  ],
  founders: [
    {
      id: 'founder-1',
      name: '[Co-Founder 1 — Editable in CMS]',
      role: 'Co-Founder',
      bio: '[Editable Placeholder: Add biography and focus area via CMS.]',
    },
    {
      id: 'founder-2',
      name: '[Co-Founder 2 — Editable in CMS]',
      role: 'Co-Founder',
      bio: '[Editable Placeholder: Add biography and focus area via CMS.]',
    },
    {
      id: 'founder-3',
      name: '[Co-Founder 3 — Editable in CMS]',
      role: 'Co-Founder',
      bio: '[Editable Placeholder: Add biography and focus area via CMS.]',
    },
  ],
  journey: [
    {
      phase: 'Launch Phase',
      title: 'Web & Mobile Application Development',
      description:
        'Establishing WeJAG Technologies with dedicated web and mobile application engineering services.',
    },
    {
      phase: 'Expansion Roadmap',
      title: 'Network Services & Technical Training',
      description:
        'Planned expansion into network infrastructure services, computer lab maintenance, and technical training.',
    },
  ],
};

export const DEFAULT_SERVICES = [
  {
    id: 'svc-website-dev',
    title: 'Website Development',
    slug: 'website-development',
    category: 'web',
    shortDescription:
      'Fast, responsive, SEO-ready company websites and landing pages tailored to your brand.',
    description:
      'We design and build modern, responsive websites optimized for speed, accessibility, and search visibility. Every site is structured for easy content management and clean scalability.',
    deliverables: [
      'Responsive desktop, tablet, and mobile layouts',
      'SEO-friendly structure and metadata foundations',
      'CMS-ready modular page architecture',
      'Performance optimization and cloud hosting setup',
    ],
    icon: 'Globe',
    enabled: true,
    featured: true,
    displayOrder: 1,
  },
  {
    id: 'svc-web-app-dev',
    title: 'Web Application Development',
    slug: 'web-application-development',
    category: 'web',
    shortDescription:
      'Full-stack custom web applications, dashboards, portals, and cloud-backed workflows.',
    description:
      'From SaaS dashboards to internal operational portals, we engineer secure React and cloud-backed web applications with role-based access control and real-time data synchronization.',
    deliverables: [
      'Interactive React & Tailwind CSS user interfaces',
      'Authentication and role-based access control',
      'Cloud database & serverless API integration',
      'Automated testing and production deployment',
    ],
    icon: 'Code2',
    enabled: true,
    featured: true,
    displayOrder: 2,
  },
  {
    id: 'svc-android-dev',
    title: 'Android Application Development',
    slug: 'android-application-development',
    category: 'mobile',
    shortDescription:
      'Dedicated Android applications engineered for smooth performance and modern UI standards.',
    description:
      'We build reliable Android applications focused on clean architecture, responsive layouts across device sizes, and secure backend connectivity.',
    deliverables: [
      'Modern Android UI/UX implementation',
      'API & cloud backend integration',
      'Push notification & offline-ready capabilities',
      'Play Store release preparation',
    ],
    icon: 'Smartphone',
    enabled: true,
    featured: true,
    displayOrder: 3,
  },
  {
    id: 'svc-mobile-app-dev',
    title: 'Mobile Application Development',
    slug: 'mobile-application-development',
    category: 'mobile',
    shortDescription:
      'End-to-end mobile solutions connecting customers and teams on the go.',
    description:
      'Comprehensive mobile application development from product architecture and UI prototyping to backend integration, testing, and deployment.',
    deliverables: [
      'User-centered mobile interface design',
      'Secure authentication and real-time sync',
      'Push notifications and analytics readiness',
      'Post-launch maintenance & iteration support',
    ],
    icon: 'TabletSmartphone',
    enabled: true,
    featured: true,
    displayOrder: 4,
  },
  // Future categories (disabled until launch; manageable via CMS in Phase 4)
  {
    id: 'svc-network',
    title: 'Network Services',
    slug: 'network-services',
    category: 'network',
    shortDescription: 'Structured networking setup, diagnostics, and infrastructure support.',
    description: 'Future service category managed through the WeJAG CMS.',
    deliverables: [],
    icon: 'Network',
    enabled: false,
    featured: false,
    displayOrder: 5,
  },
  {
    id: 'svc-lab-maintenance',
    title: 'Computer Lab Maintenance',
    slug: 'computer-lab-maintenance',
    category: 'network',
    shortDescription: 'Preventive maintenance, imaging, and workstation support for labs.',
    description: 'Future service category managed through the WeJAG CMS.',
    deliverables: [],
    icon: 'Server',
    enabled: false,
    featured: false,
    displayOrder: 6,
  },
  {
    id: 'svc-training',
    title: 'Teaching and Technical Training',
    slug: 'teaching-and-technical-training',
    category: 'training',
    shortDescription: 'Hands-on workshops and technical training programs.',
    description: 'Future service category managed through the WeJAG CMS.',
    deliverables: [],
    icon: 'GraduationCap',
    enabled: false,
    featured: false,
    displayOrder: 7,
  },
];

export const DEFAULT_PROJECTS = [
  {
    id: 'demo-cms-platform',
    title: 'Demo: Modular Business Website & CMS',
    slug: 'demo-modular-business-website-cms',
    category: 'Web Application',
    shortDescription:
      'Clearly labeled demo showcase illustrating a dynamic dark-themed web platform with visual page management.',
    description:
      'This is a demo portfolio entry placeholder. Replace it in the WeJAG CMS with genuine completed client or internal projects as they are delivered.',
    technologies: ['React', 'Tailwind CSS', 'Firebase', 'Cloud Functions'],
    thumbnailUrl: '',
    gallery: [],
    liveUrl: '',
    githubUrl: '',
    featured: true,
    status: 'published',
    isDemo: true,
  },
  {
    id: 'demo-mobile-companion',
    title: 'Demo: Mobile Service Companion App',
    slug: 'demo-mobile-service-companion-app',
    category: 'Mobile Application',
    shortDescription:
      'Clearly labeled demo showcase illustrating a mobile client portal with real-time updates and notifications.',
    description:
      'This is a demo portfolio entry placeholder. Replace it in the WeJAG CMS with genuine completed mobile projects when available.',
    technologies: ['Android', 'Firebase Auth', 'Cloud Firestore', 'FCM'],
    thumbnailUrl: '',
    gallery: [],
    liveUrl: '',
    githubUrl: '',
    featured: true,
    status: 'published',
    isDemo: true,
  },
];

// Empty until genuine customer testimonials are added via CMS
export const DEFAULT_TESTIMONIALS = [];
