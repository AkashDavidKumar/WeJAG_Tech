export const BLOCK_CATEGORIES = ['Layout', 'Marketing', 'Portfolio & Proof', 'Content'];

export const BLOCK_REGISTRY = {
  hero: {
    type: 'hero',
    label: 'Hero Section',
    category: 'Marketing',
    description: 'Primary headline, subheadline, badge, and call-to-action buttons.',
    defaultContent: {
      badge: 'WeJAG Technologies',
      headline: 'Building Resilient Digital Products',
      subheadline: 'Modern web and mobile applications engineered for reliability and growth.',
      primaryCtaLabel: 'Start a Project',
      primaryCtaPath: '/contact',
      secondaryCtaLabel: 'Explore Services',
      secondaryCtaPath: '/services',
    },
  },
  about: {
    type: 'about',
    label: 'About Section',
    category: 'Marketing',
    description: 'Company overview with optional eyebrow and body copy.',
    defaultContent: {
      eyebrow: 'About Us',
      title: 'Engineering with Clarity',
      body: '[Editable Placeholder: Describe your company or initiative here.]',
    },
  },
  services_grid: {
    type: 'services_grid',
    label: 'Services Grid',
    category: 'Marketing',
    description: 'Displays active services from your CMS.',
    defaultContent: {
      eyebrow: 'Our Services',
      title: 'Core Capabilities',
      description: 'Explore our enabled web and mobile development services.',
    },
  },
  project_grid: {
    type: 'project_grid',
    label: 'Project Grid',
    category: 'Portfolio & Proof',
    description: 'Displays published portfolio projects or demo showcases.',
    defaultContent: {
      eyebrow: 'Portfolio',
      title: 'Featured Showcases',
      description: 'Selected web and mobile builds.',
    },
  },
  statistics: {
    type: 'statistics',
    label: 'Statistics Section',
    category: 'Portfolio & Proof',
    description: 'Key metrics or milestones (use verified figures only).',
    defaultContent: {
      eyebrow: 'Highlights',
      title: 'By the Numbers',
      items: [
        { label: 'Core Focus', value: 'Web & Mobile' },
        { label: 'Founding Team', value: '3 Co-Founders' },
        { label: 'Editable Metric', value: 'Placeholder' },
      ],
    },
  },
  team: {
    type: 'team',
    label: 'Team Section',
    category: 'Marketing',
    description: 'Displays founding team or team member placeholders.',
    defaultContent: {
      eyebrow: 'Leadership',
      title: 'Founding Team',
      members: [
        { name: '[Co-Founder 1 — Editable]', role: 'Co-Founder', bio: '[Editable bio]' },
        { name: '[Co-Founder 2 — Editable]', role: 'Co-Founder', bio: '[Editable bio]' },
        { name: '[Co-Founder 3 — Editable]', role: 'Co-Founder', bio: '[Editable bio]' },
      ],
    },
  },
  testimonials: {
    type: 'testimonials',
    label: 'Testimonials',
    category: 'Portfolio & Proof',
    description: 'Displays published customer testimonials when available.',
    defaultContent: {
      eyebrow: 'Testimonials',
      title: 'Client Feedback',
    },
  },
  faq: {
    type: 'faq',
    label: 'FAQ',
    category: 'Content',
    description: 'Expandable or structured frequently asked questions.',
    defaultContent: {
      eyebrow: 'FAQ',
      title: 'Frequently Asked Questions',
      items: [
        {
          question: 'What services does WeJAG Technologies offer?',
          answer: 'We launch with Web Development and Mobile Application Development.',
        },
        {
          question: 'How can we start a project?',
          answer: 'Use the Contact page to share your requirements and our team will respond.',
        },
      ],
    },
  },
  cta: {
    type: 'cta',
    label: 'Call to Action',
    category: 'Marketing',
    description: 'Focused conversion banner with heading and button.',
    defaultContent: {
      title: 'Ready to Build Your Next Application?',
      description: 'Share your project goals with WeJAG Technologies.',
      buttonLabel: 'Request a Consultation',
      buttonPath: '/contact',
    },
  },
  contact: {
    type: 'contact',
    label: 'Contact Section',
    category: 'Marketing',
    description: 'Embeds the validated WeJAG inquiry form.',
    defaultContent: {
      eyebrow: 'Get in Touch',
      title: 'Start a Conversation',
      description: 'Send us your project details.',
    },
  },
  rich_text: {
    type: 'rich_text',
    label: 'Rich Text',
    category: 'Content',
    description: 'Sanitized formatted text block (no scripts or unsafe HTML).',
    defaultContent: {
      title: 'Content Block',
      html: '<p>Edit this rich text content in the properties panel.</p>',
    },
  },
  image_gallery: {
    type: 'image_gallery',
    label: 'Image Gallery',
    category: 'Content',
    description: 'Responsive grid of images with alt text.',
    defaultContent: {
      title: 'Gallery',
      images: [
        { url: '/logo.svg', alt: 'WeJAG Technologies emblem', caption: 'Brand Emblem' },
      ],
    },
  },
  spacer: {
    type: 'spacer',
    label: 'Spacer',
    category: 'Layout',
    description: 'Adds vertical breathing room between sections.',
    defaultContent: {
      height: '48px',
    },
  },
  divider: {
    type: 'divider',
    label: 'Divider',
    category: 'Layout',
    description: 'Subtle horizontal rule separating sections.',
    defaultContent: {
      thickness: '1px',
    },
  },
};

export const DEFAULT_BLOCK_STYLES = {
  backgroundColor: 'transparent',
  textAlign: 'left',
  paddingY: 'md', // 'sm' | 'md' | 'lg'
};

export const DEFAULT_BLOCK_RESPONSIVE = {
  hideOnMobile: false,
  hideOnDesktop: false,
};

export function isSupportedBlockType(type) {
  return Boolean(type && Object.prototype.hasOwnProperty.call(BLOCK_REGISTRY, type));
}

export function createBlock(type, order = 0) {
  if (!isSupportedBlockType(type)) {
    throw new Error(`Unsupported block type: ${type}`);
  }
  const def = BLOCK_REGISTRY[type];
  const uid =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);

  return {
    id: `blk_${type}_${uid}`,
    type,
    order,
    visible: true,
    content: structuredClone(def.defaultContent),
    styles: { ...DEFAULT_BLOCK_STYLES },
    responsive: { ...DEFAULT_BLOCK_RESPONSIVE },
  };
}

export function validateAndNormalizeBlock(block, index = 0) {
  if (!block || typeof block !== 'object' || !isSupportedBlockType(block.type)) {
    return null;
  }
  const def = BLOCK_REGISTRY[block.type];
  return {
    id: typeof block.id === 'string' && block.id.trim() ? block.id : `blk_${block.type}_${index}`,
    type: block.type,
    order: typeof block.order === 'number' ? block.order : index,
    visible: typeof block.visible === 'boolean' ? block.visible : true,
    content: {
      ...structuredClone(def.defaultContent),
      ...(block.content && typeof block.content === 'object' ? block.content : {}),
    },
    styles: {
      ...DEFAULT_BLOCK_STYLES,
      ...(block.styles && typeof block.styles === 'object' ? block.styles : {}),
    },
    responsive: {
      ...DEFAULT_BLOCK_RESPONSIVE,
      ...(block.responsive && typeof block.responsive === 'object' ? block.responsive : {}),
    },
  };
}

export function validatePageSections(sections) {
  if (!Array.isArray(sections)) return [];
  return sections
    .map((sec, idx) => validateAndNormalizeBlock(sec, idx))
    .filter(Boolean)
    .sort((a, b) => a.order - b.order)
    .map((sec, idx) => ({ ...sec, order: idx }));
}
