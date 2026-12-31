import React from 'react';
import PolicyPage from '../components/PolicyPage.jsx';

const sections = [
  {
    heading: '1. Eligibility for Exchange or Refund',
    paragraphs: [
      'You may request an exchange or refund within 7 days of delivery if the item is unused, in its original packaging, and accompanied by proof of purchase.',
    ],
    list: [
      'Item is damaged, defective, or incorrect',
      'Item does not match the product description',
      'Wrong size, colour, or variant delivered',
    ],
  },
  {
    heading: '2. How to Request an Exchange or Refund',
    paragraphs: [
      'Go to My Orders, select the relevant order item, and submit an Exchange / Refund request with a reason. Our support team will review and respond within 2–3 business days.',
    ],
  },
  {
    heading: '3. Refund Method',
    paragraphs: [
      'Approved refunds are issued to the original payment method used at checkout. Refunds may take 5–10 business days to reflect, depending on your bank or payment provider.',
    ],
  },
  {
    heading: '4. Non-Refundable Items',
    paragraphs: [
      'Personal care items, and made-to-order or customized products cannot be exchanged or refunded unless received damaged or defective.',
    ],
  },
  {
    heading: '5. Return Shipping',
    paragraphs: [
      'If the return is due to our error (wrong or defective item), we cover the return shipping cost. Otherwise, return shipping is the responsibility of the customer.',
    ],
  },
  {
    heading: '6. Need Help?',
    paragraphs: [
      'Contact our support team through the Contact page for any questions about your exchange or refund.',
    ],
  },
];

export default function RefundPolicy() {
  return <PolicyPage title="Refund Policy" updated="July 2026" sections={sections} />;
}
