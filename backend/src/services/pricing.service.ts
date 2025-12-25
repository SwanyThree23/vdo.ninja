export const PricingTiers = {
  creator: {
    name: 'Creator',
    price: 29,
    features: ['AI Scene Director', '3 Platforms', 'Basic Analytics'],
    aiQueryLimit: 1000
  },
  legalstream: {
    name: 'LegalStream Pro',
    price: 79,
    features: ['HIPAA Compliance', 'Legal AI Assistant', 'Case Law Search', 'Unlimited Platforms'],
    aiQueryLimit: 10000,
    vertical: 'legal'
  },
  fitnesscast: {
    name: 'FitnessCast',
    price: 49,
    features: ['Form Correction AI', 'Rep Counter', 'Client Management'],
    aiQueryLimit: 5000,
    vertical: 'fitness'
  },
  edustream: {
    name: 'EduStream Pro',
    price: 19,
    features: ['Whiteboard Tools', 'LMS Integration', 'Quiz Overlay'],
    aiQueryLimit: 2000,
    vertical: 'education'
  },
  churchstream: {
    name: 'ChurchStream',
    price: 49,
    features: ['Hymnal Overlays', 'Donation Integration', 'Prayer Request Widget'],
    aiQueryLimit: 5000,
    vertical: 'religious'
  },
  pro: {
    name: 'Pro',
    price: 99,
    features: ['Everything', 'White Label', 'Priority Support', 'Custom AI Models'],
    aiQueryLimit: 50000
  }
}

export function calculateAIMargin(tier: string, queries: number) {
  const costPerQuery = 0.02
  const revenue = PricingTiers[tier].price
  const cost = queries * costPerQuery
  return ((revenue - cost) / revenue * 100).toFixed(1)
}
