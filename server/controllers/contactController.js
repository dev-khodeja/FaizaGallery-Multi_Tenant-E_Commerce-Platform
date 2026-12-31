import sendEmail from '../utils/sendEmail.js';
import ContactMessage from '../models/ContactMessage.js';

const escapeHtml = (value) =>
  String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');

export const submitContactForm = async (req, res, next) => {
  try {
    const { name, email, message } = req.body;

    if (
      typeof name !== 'string' ||
      typeof email !== 'string' ||
      typeof message !== 'string' ||
      !name.trim() ||
      !email.trim() ||
      !message.trim() ||
      name.trim().length > 100 ||
      email.trim().length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) ||
      message.trim().length > 5000
    ) {
      return res.status(400).json({ message: 'Please fill in all fields.' });
    }

    const cleanName = name.trim();
    const cleanEmail = email.trim().toLowerCase();
    const cleanMessage = message.trim();

    await ContactMessage.create({
      organization: req.organization._id,
      name: cleanName,
      email: cleanEmail,
      message: cleanMessage,
    });

    const recipient = req.organization?.contact?.email || process.env.CONTACT_TO || process.env.EMAIL_USER;
    const subjectPrefix = req.organization ? `[${req.organization.name}] ` : '';

    if (recipient) {
      try {
        await sendEmail({
          to: recipient,
          subject: `${subjectPrefix}New contact form message from ${cleanName}`,
          html: `
            <p><strong>Name:</strong> ${escapeHtml(cleanName)}</p>
            <p><strong>Email:</strong> ${escapeHtml(cleanEmail)}</p>
            <p><strong>Message:</strong></p>
            <p>${escapeHtml(cleanMessage).replace(/\n/g, '<br/>')}</p>
          `,
        });
      } catch (error) {
        console.error('Contact message email notification failed:', error);
        return res.status(201).json({
          message: 'Message received and saved. The store admin can review it in the admin panel.',
          emailNotificationSent: false,
        });
      }
    } else {
      console.warn('Contact message saved, but no email notification recipient is configured.');
    }

    res.status(201).json({
      message: 'Message received. The store admin can review it in the admin panel.',
      emailNotificationSent: Boolean(recipient),
    });
  } catch (error) {
    next(error);
  }
};

export const getContactMessages = async (req, res, next) => {
  try {
    const messages = await ContactMessage.find({ organization: req.scopedOrgId }).sort('-createdAt').lean();
    res.json(messages);
  } catch (error) {
    next(error);
  }
};

export const updateContactMessageReadStatus = async (req, res, next) => {
  try {
    if (typeof req.body.isRead !== 'boolean') {
      return res.status(400).json({ message: 'Read status must be true or false.' });
    }
    const message = await ContactMessage.findOne({
      _id: req.params.id,
      organization: req.scopedOrgId,
    });
    if (!message) return res.status(404).json({ message: 'Contact message not found.' });

    message.readAt = req.body.isRead ? new Date() : null;
    await message.save();
    res.json(message);
  } catch (error) {
    next(error);
  }
};

export default submitContactForm;
