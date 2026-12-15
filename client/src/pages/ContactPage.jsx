import { useState } from 'react';
import { toast } from 'react-toastify';
import { FiMail, FiMapPin, FiPhone, FiSend } from 'react-icons/fi';
import { contactService } from '../services/adminService';
import { getApiErrorMessage } from '../services/api';

const ContactPage = () => {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const data = await contactService.submitContact(form);
      toast.success(data.message || 'Message sent successfully!');
      setSubmitted(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to submit contact form.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row g-4">
        <div className="col-lg-5">
          <span className="text-uppercase small fw-bold" style={{ color: '#F4A261' }}>
            Get In Touch
          </span>
          <h1 className="fw-bold mt-1 mb-3" style={{ color: '#1D3557' }}>
            Contact Rent My Stuff
          </h1>
          <p className="text-muted mb-4">
            Have questions about listing items, rental requests, account access, or platform
            safety? Send us a message and our team will respond promptly.
          </p>

          <div className="rms-card p-4 d-flex flex-column gap-3">
            <div className="d-flex align-items-start gap-3">
              <div className="rms-category-icon flex-shrink-0"><FiMapPin /></div>
              <div>
                <h6 className="fw-bold mb-0" style={{ color: '#1D3557' }}>Office Address</h6>
                <p className="small text-muted mb-0">MG Road Tech Park, Bengaluru, Karnataka 560001</p>
              </div>
            </div>
            <div className="d-flex align-items-start gap-3">
              <div className="rms-category-icon flex-shrink-0"><FiMail /></div>
              <div>
                <h6 className="fw-bold mb-0" style={{ color: '#1D3557' }}>Email Support</h6>
                <p className="small text-muted mb-0">support@rentmystuff.local</p>
              </div>
            </div>
            <div className="d-flex align-items-start gap-3">
              <div className="rms-category-icon flex-shrink-0"><FiPhone /></div>
              <div>
                <h6 className="fw-bold mb-0" style={{ color: '#1D3557' }}>Phone</h6>
                <p className="small text-muted mb-0">+91 80000 12345 (Mon–Sat, 9 AM – 6 PM)</p>
              </div>
            </div>
          </div>
        </div>

        <div className="col-lg-7">
          <div className="rms-card p-4 p-md-5">
            <h4 className="fw-bold mb-3" style={{ color: '#1D3557' }}>
              Send Us a Message
            </h4>

            {submitted && (
              <div className="alert alert-success">
                Your message has been saved! Thank you for reaching out to Rent My Stuff.
              </div>
            )}

            <form onSubmit={handleSubmit}>
              <div className="row g-3">
                <div className="col-md-6">
                  <label className="form-label fw-semibold small">Full Name</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Your name"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    required
                    minLength={2}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label fw-semibold small">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="you@example.com"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>
                <div className="col-12">
                  <label className="form-label fw-semibold small">Subject</label>
                  <input
                    type="text"
                    className="form-control"
                    placeholder="How can we help?"
                    value={form.subject}
                    onChange={(e) => setForm({ ...form, subject: e.target.value })}
                    required
                    minLength={3}
                  />
                </div>
                <div className="col-12">
                  <label className="form-label fw-semibold small">Message</label>
                  <textarea
                    className="form-control"
                    rows={5}
                    placeholder="Write your question or feedback..."
                    value={form.message}
                    onChange={(e) => setForm({ ...form, message: e.target.value })}
                    required
                    minLength={10}
                  />
                </div>
                <div className="col-12">
                  <button
                    type="submit"
                    className="btn btn-rms-primary px-4 py-2 d-inline-flex align-items-center gap-2"
                    disabled={submitting}
                  >
                    <FiSend /> {submitting ? 'Sending...' : 'Send Message'}
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ContactPage;
