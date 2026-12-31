import React from 'react';
import HeroSection from './HeroSection.jsx';
import CategoryGridSection from './CategoryGridSection.jsx';
import ProductGridSection from './ProductGridSection.jsx';
import BannerSection from './BannerSection.jsx';
import RichTextSection from './RichTextSection.jsx';
import TestimonialsSection from './TestimonialsSection.jsx';
import NewsletterSection from './NewsletterSection.jsx';

const COMPONENTS = {
  hero: HeroSection,
  categoryGrid: CategoryGridSection,
  productGrid: ProductGridSection,
  banner: BannerSection,
  richText: RichTextSection,
  testimonials: TestimonialsSection,
  newsletter: NewsletterSection,
};

export default function SectionRenderer({ section }) {
  const Component = COMPONENTS[section.type];
  if (!Component) return null;
  return <Component content={section.content} />;
}
