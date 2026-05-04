import type { CategoryValue } from './types'

// SRS §16 Profile has no `category` column. SRS §18 requires a category-based
// search endpoint though, so we derive category from the profile's skills at
// query time. First skill that matches any category's keyword set wins;
// everything else lands in `business` as a neutral default.
const CATEGORY_KEYWORDS: Record<CategoryValue, string[]> = {
  design: [
    'figma', 'sketch', 'ui design', 'ux design', 'ui ', 'ux ', 'prototyping',
    'design system', 'illustration', 'brand', 'logo design', 'visual design',
  ],
  development: [
    'react', 'typescript', 'javascript', 'node', 'python', 'go ', 'rust',
    'postgres', 'sql', 'frontend', 'backend', 'full-stack', 'fullstack',
    'next.js', 'engineer', 'developer', 'coding',
  ],
  writing: [
    'copywriting', 'editing', 'writing', 'long-form', 'seo', 'content',
    'technical writing', 'editor', 'proofreading',
  ],
  marketing: [
    'paid ads', 'growth', 'marketing', 'analytics', 'email marketing',
    'seo marketing', 'performance', 'lifecycle',
  ],
  business: [
    'strategy', 'operations', 'finance', 'pitch deck', 'consulting',
    'product management', 'ops', 'go-to-market',
  ],
  photography: [
    'photography', 'photo editing', 'portrait', 'product photo',
  ],
  music: [
    'mixing', 'mastering', 'sound design', 'audio', 'podcast production',
    'composition', 'music',
  ],
}

const CATEGORY_PRIORITY: CategoryValue[] = [
  'design',
  'development',
  'writing',
  'marketing',
  'photography',
  'music',
  'business',
]

export const inferCategory = (skills: string[]): CategoryValue => {
  const haystack = skills.map((s) => s.toLowerCase()).join(' | ')
  for (const category of CATEGORY_PRIORITY) {
    const keywords = CATEGORY_KEYWORDS[category]
    if (keywords.some((kw) => haystack.includes(kw))) {
      return category
    }
  }
  return 'business'
}
