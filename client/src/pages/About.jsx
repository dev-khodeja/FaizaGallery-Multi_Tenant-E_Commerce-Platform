import React from 'react';
import { Link } from 'react-router-dom';
import { useOrg } from '../context/OrgContext.jsx';
import { getImageUrl } from '../utils/getImageUrl.js';

const valueIcons = [
  'M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z',
  'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z',
  'M9 14l-4-4m0 0l4-4m-4 4h11a4 4 0 010 8h-1',
  'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 10-8 0v4h8z',
];

export default function About() {
  const { organization, routeBase } = useOrg();
  const name = organization?.name || 'this store';
  const base = routeBase;
  const about = organization?.about || {};
  const stats = about.stats || [
    { label: 'Happy Customers', value: '25K+' },
    { label: 'Products Listed', value: '1,200+' },
    { label: 'Cities Delivered', value: '64' },
    { label: 'Years of Service', value: '5+' },
  ];
  const values = about.values || [
    { title: 'Quality First', description: 'Every piece is selected with comfort, quality, and value in mind.' },
    { title: 'Fast Delivery', description: 'We partner with trusted couriers to get your order to you quickly.' },
    { title: 'Easy Exchanges', description: 'Need a different size? Our exchange process is simple and hassle-free.' },
    { title: 'Here to Help', description: 'Our team is ready to help you find the right look and fit.' },
  ];
  const storyBody =
    about.storyBody ||
    `What began as a small venture has grown into a clothing brand for everyday life. We bring together comfortable styles, thoughtful details, and fair prices.\n\nOur team works to find pieces you will love wearing, with helpful service that treats every customer like family.`;
  const storyParagraphs = storyBody.split(/\n{2,}/).filter(Boolean);

  return (
    <div>
      <section className="bg-brand-gradient text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 text-center">
          <p className="uppercase tracking-widest text-white/80 text-xs font-semibold mb-3">
            {about.heroEyebrow || `About ${name}`}
          </p>
          <h1 className="text-3xl sm:text-5xl font-display font-extrabold max-w-2xl mx-auto leading-tight">
            {about.heroTitle || 'Making everyday style simple, honest and reliable.'}
          </h1>
          <p className="text-white/85 max-w-xl mx-auto mt-4">
            {about.heroDescription || organization?.tagline || `${name} is here to make shopping simple and reliable.`}
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-2 sm:grid-cols-4 gap-6 -mt-10 sm:-mt-14 relative z-10">
        {stats.map((s) => (
          <div key={s.label} className="bg-white rounded-2xl shadow-md p-6 text-center border border-gray-100">
            <p className="text-2xl sm:text-3xl font-bold text-gradient">{s.value}</p>
            <p className="text-xs sm:text-sm text-gray-500 mt-1">{s.label}</p>
          </div>
        ))}
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 grid md:grid-cols-2 gap-12 items-center">
        <div>
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-gray-900 mb-4">
            {about.storyHeading || 'Our Story'}
          </h2>
          {storyParagraphs.map((paragraph, index) => (
            <p key={index} className={`text-gray-600 leading-relaxed ${index < storyParagraphs.length - 1 ? 'mb-4' : ''}`}>
              {paragraph}
            </p>
          ))}
        </div>
        {about.storyImage ? (
          <img
            src={getImageUrl(about.storyImage)}
            alt={about.storyHeading || 'Our Story'}
            className="h-72 w-full rounded-2xl object-cover shadow-sm"
          />
        ) : (
          <div className="bg-brand-gradient-soft rounded-2xl h-72 flex items-center justify-center text-brand-300">
            <svg className="w-24 h-24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M3 9.5L12 3l9 6.5V21a1 1 0 01-1 1h-5a1 1 0 01-1-1v-5H10v5a1 1 0 01-1 1H4a1 1 0 01-1-1V9.5z" />
            </svg>
          </div>
        )}
      </section>

      <section className="bg-gray-50 border-y">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-2xl sm:text-3xl font-display font-bold text-gray-900 text-center mb-10">
            {about.valuesHeading || 'Why Shop With Us'}
          </h2>
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {values.map((v, index) => (
              <div key={`${v.title}-${index}`} className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md hover:-translate-y-1 transition-all">
                <div className="h-11 w-11 rounded-xl bg-brand-gradient-soft text-brand-600 flex items-center justify-center mb-4">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.75} d={valueIcons[index % valueIcons.length]} />
                  </svg>
                </div>
                <h3 className="font-semibold text-gray-900 mb-1.5">{v.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{v.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h2 className="text-2xl sm:text-3xl font-display font-bold text-gray-900 mb-3">
          {about.ctaHeading || 'Ready to explore?'}
        </h2>
        <p className="text-gray-500 mb-6 max-w-lg mx-auto">
          {about.ctaDescription || 'Browse our latest styles, or reach out if you have questions.'}
        </p>
        <div className="flex items-center justify-center gap-3">
          <Link to={`${base}/products`} className="bg-brand-gradient hover:shadow-glow text-white font-semibold px-6 py-2.5 rounded-full hover:-translate-y-0.5 transition-all">
            {about.shopButtonText || 'Shop Now'}
          </Link>
          <Link to={`${base}/contact`} className="border border-gray-300 hover:border-brand-500 text-gray-700 font-medium px-6 py-2.5 rounded-full transition-colors">
            {about.contactButtonText || 'Contact Us'}
          </Link>
        </div>
      </section>
    </div>
  );
}
