import React, { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../api/axios.js';
import Loader from '../components/Loader.jsx';
import { useOrg } from '../context/OrgContext.jsx';
import { getImageUrl } from '../utils/getImageUrl.js';

export default function CampaignPage() {
  const { slug } = useParams();
  const { apiBase, routeBase, organization } = useOrg();
  const [campaign, setCampaign] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!organization) return;
    let cancelled = false;
    setLoading(true);
    setNotFound(false);
    setLoadError(false);
    api
      .get(`${apiBase}/campaigns/${encodeURIComponent(slug)}`)
      .then(({ data }) => {
        if (!cancelled) setCampaign(data);
      })
      .catch((error) => {
        if (!cancelled) {
          setNotFound(error.response?.status === 404);
          setLoadError(error.response?.status !== 404);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [apiBase, organization, slug]);

  useEffect(() => {
    if (!campaign) return;
    const previousTitle = document.title;
    document.title = campaign.seoTitle || campaign.title;
    const previousDescription = document.querySelector('meta[name="description"]');
    const previousDescriptionContent = previousDescription?.content;
    let createdDescription = false;
    if (campaign.seoDescription) {
      let description = document.querySelector('meta[name="description"]');
      if (!description) {
        description = document.createElement('meta');
        description.name = 'description';
        document.head.appendChild(description);
        createdDescription = true;
      }
      description.content = campaign.seoDescription;
    }
    return () => {
      document.title = previousTitle;
      const description = document.querySelector('meta[name="description"]');
      if (createdDescription) description?.remove();
      else if (description && previousDescriptionContent !== undefined) description.content = previousDescriptionContent;
    };
  }, [campaign]);

  if (loading) return <Loader />;
  if (loadError || notFound || !campaign) {
    return (
      <div className="px-4 py-24 text-center">
        <h1 className="text-2xl font-display font-bold text-gray-900">
          {notFound ? 'Campaign not found' : 'Unable to load campaign'}
        </h1>
        <Link to={routeBase || '/'} className="mt-4 inline-block text-brand-600 hover:underline">
          Back to store
        </Link>
      </div>
    );
  }

  const internalUrl = campaign.ctaUrl.startsWith('/') && !campaign.ctaUrl.startsWith('//');
  const paragraphs = campaign.body.split(/\n{2,}/).filter(Boolean);

  return (
    <article>
      <section className="relative isolate overflow-hidden bg-gray-950 text-white">
        {campaign.heroImage && (
          <>
            <img
              src={getImageUrl(campaign.heroImage)}
              alt=""
              className="absolute inset-0 -z-20 h-full w-full object-cover"
            />
            <div className="absolute inset-0 -z-10 bg-gray-950/60" />
          </>
        )}
        <div className="mx-auto max-w-5xl px-4 py-20 text-center sm:px-6 sm:py-32">
          {campaign.eyebrow && <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-white/80">{campaign.eyebrow}</p>}
          <h1 className="mx-auto max-w-4xl text-4xl font-display font-extrabold leading-tight sm:text-6xl">
            {campaign.headline}
          </h1>
          {campaign.description && <p className="mx-auto mt-5 max-w-2xl text-lg text-white/85">{campaign.description}</p>}
          {campaign.ctaText && campaign.ctaUrl && (
            internalUrl ? (
              <Link
                to={`${routeBase}${campaign.ctaUrl}`}
                className="mt-8 inline-flex rounded-full bg-white px-7 py-3 font-semibold text-gray-900 transition hover:-translate-y-0.5"
              >
                {campaign.ctaText}
              </Link>
            ) : (
              <a
                href={campaign.ctaUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-8 inline-flex rounded-full bg-white px-7 py-3 font-semibold text-gray-900 transition hover:-translate-y-0.5"
              >
                {campaign.ctaText}
              </a>
            )
          )}
        </div>
      </section>

      {paragraphs.length > 0 && (
        <section className="mx-auto max-w-3xl space-y-5 px-4 py-14 sm:px-6">
          {paragraphs.map((paragraph, index) => (
            <p key={index} className="whitespace-pre-line text-base leading-8 text-gray-600">
              {paragraph}
            </p>
          ))}
        </section>
      )}
    </article>
  );
}
