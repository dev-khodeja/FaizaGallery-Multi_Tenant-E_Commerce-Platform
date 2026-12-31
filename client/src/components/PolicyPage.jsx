import React from 'react';

export default function PolicyPage({ title, updated, sections }) {
  return (
    <div>
      <section className="bg-gray-900 text-white relative overflow-hidden">
        <div className="absolute inset-0 bg-brand-gradient opacity-20" aria-hidden="true" />
        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center">
          <h1 className="text-2xl sm:text-4xl font-display font-bold">{title}</h1>
          <p className="text-gray-400 text-sm mt-3">Last updated: {updated}</p>
        </div>
      </section>

      <section className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
        {sections.map((s) => (
          <div key={s.heading}>
            <h2 className="text-lg font-semibold text-gray-900 mb-2">{s.heading}</h2>
            {s.paragraphs.map((p, i) => (
              <p key={i} className="text-sm sm:text-base text-gray-600 leading-relaxed mb-2">
                {p}
              </p>
            ))}
            {s.list && (
              <ul className="list-disc list-inside text-sm sm:text-base text-gray-600 space-y-1.5 mt-2">
                {s.list.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            )}
          </div>
        ))}
      </section>
    </div>
  );
}
