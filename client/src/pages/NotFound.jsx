import React from 'react';
import { Link } from 'react-router-dom';
import { useOrg } from '../context/OrgContext.jsx';

export default function NotFound() {
  const org = useOrg();
  const homeLink = org?.routeBase || '/';

  return (
    <div className="max-w-md mx-auto px-4 py-24 text-center">
      <h1 className="text-4xl font-display font-bold text-gray-900 mb-2">404</h1>
      <p className="text-gray-500 mb-6">Page not found.</p>
      <Link to={homeLink} className="text-brand-600 hover:underline font-medium">
        Back to home
      </Link>
    </div>
  );
}
