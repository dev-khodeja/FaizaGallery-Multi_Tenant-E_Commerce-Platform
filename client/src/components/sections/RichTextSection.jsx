import React from 'react';

export default function RichTextSection({ content = {} }) {
  const { heading, body } = content;
  if (!heading && !body) return null;

  const paragraphs = (body || '').split(/\n{2,}/).filter(Boolean);

  return (
    <section className="max-w-3xl mx-auto text-center">
      {heading && <h2 className="text-2xl font-display font-bold text-gray-900 mb-4">{heading}</h2>}
      <div className="space-y-3">
        {paragraphs.map((p, i) => (
          <p key={i} className="text-gray-600 leading-relaxed">
            {p}
          </p>
        ))}
      </div>
    </section>
  );
}
