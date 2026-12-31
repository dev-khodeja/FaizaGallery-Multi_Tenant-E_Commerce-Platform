import React from 'react';
import { asArray } from '../api/axios.js';
import { useOrg } from '../context/OrgContext.jsx';
import useStoreData from '../hooks/useStoreData.js';
import SectionRenderer from '../components/sections/SectionRenderer.jsx';
import { HomeSkeleton } from '../components/Skeletons.jsx';

export default function Home() {
  const { apiBase } = useOrg();
  const { data, loading } = useStoreData(`${apiBase}/sections?page=home`, asArray);
  const sections = data || [];

  if (sections.length === 0) {
    if (data === null || loading) {
      return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <HomeSkeleton />
        </div>
      );
    }
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center text-gray-500">
        <p>This store hasn't set up its homepage yet.</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-14">
      {sections.map((section) => (
        <SectionRenderer key={section._id} section={section} />
      ))}
    </div>
  );
}
