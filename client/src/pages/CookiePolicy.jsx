import React from 'react';
import PolicyPage from '../components/PolicyPage.jsx';

const sections = [
  {
    heading: '1. What Are Cookies',
    paragraphs: [
      'Cookies are small text files stored on your device when you visit our website. They help us remember your preferences and improve your browsing experience.',
    ],
  },
  {
    heading: '2. Types of Cookies We Use',
    paragraphs: [],
    list: [
      'Essential cookies — required for login, cart, and checkout to work',
      'Preference cookies — remember your settings, such as recently viewed items',
      'Analytics cookies — help us understand how visitors use our site',
    ],
  },
  {
    heading: '3. Managing Cookies',
    paragraphs: [
      'You can control or disable cookies through your browser settings. Please note that disabling essential cookies may affect core features like your shopping cart or login session.',
    ],
  },
  {
    heading: '4. Third-Party Cookies',
    paragraphs: [
      'Some cookies may be set by trusted third-party services we use for analytics and payment processing. These providers have their own privacy and cookie policies.',
    ],
  },
  {
    heading: '5. Changes to This Policy',
    paragraphs: [
      'We may update this Cookie Policy from time to time. Any changes will be posted on this page with an updated revision date.',
    ],
  },
  {
    heading: '6. Contact Us',
    paragraphs: [
      'For questions about our use of cookies, contact us through the Contact page.',
    ],
  },
];

export default function CookiePolicy() {
  return <PolicyPage title="Cookie Policy" updated="July 2026" sections={sections} />;
}
