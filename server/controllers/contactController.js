const Contact = require('../models/Contact');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Submit a contact us message
// @route   POST /api/contact
// @access  Public
const submitContact = asyncHandler(async (req, res) => {
  const { name, email, subject, message } = req.body;

  const contact = await Contact.create({
    name: name.trim(),
    email: email.trim().toLowerCase(),
    subject: subject.trim(),
    message: message.trim(),
  });

  res.status(201).json({
    success: true,
    message: 'Thank you for contacting Rent My Stuff! We have received your message.',
    contact,
  });
});

module.exports = {
  submitContact,
};
