import React from 'react';
import PolicyPage from '../components/PolicyPage.jsx';

const sections = [
  {
    heading: '1. Information We Collect',
    paragraphs: [
      'When you create an account, place an order, or contact us, we collect information such as your name, email address, phone number, delivery address, and payment details.',
    ],
    list: [
      'Account information (name, email, password)',
      'Order and delivery details',
      'Device and browsing information',
      'Communications with our support team',
    ],
  },
  {
    heading: '2. How We Use Your Information',
    paragraphs: [
      'We use the information we collect to process orders, provide customer support, improve our services, and communicate important updates about your account or purchases.',
    ],
  },
  {
    heading: '3. Sharing of Information',
    paragraphs: [
      'We do not sell your personal information. We may share limited information with trusted delivery partners and payment processors solely to fulfil your orders.',
    ],
  },
  {
    heading: '4. Data Security',
    paragraphs: [
      'We use industry-standard measures, including encrypted connections and access controls, to protect your data from unauthorized access, alteration, or disclosure.',
    ],
  },
  {
    heading: '5. Your Rights',
    paragraphs: [
      'You may access, update, or request deletion of your personal information at any time by visiting your profile settings or contacting our support team.',
    ],
  },
  {
    heading: '6. Contact Us',
    paragraphs: [
      'If you have any questions about this Privacy Policy, please reach out to us through the Contact page.',
    ],
  },
];

export default function PrivacyPolicy() {
  return <PolicyPage title="Privacy Policy" updated="July 2026" sections={sections} />;
}
