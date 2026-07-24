import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import './CustomerSupport.css';

interface FormData {
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
}

const CustomerSupport: React.FC = () => {
  const [formData, setFormData] = useState<FormData>({
    name: '',
    email: '',
    phone: '',
    subject: '',
    message: ''
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [ticketId, setTicketId] = useState<string | null>(null);
  const [expandedFAQ, setExpandedFAQ] = useState<number | null>(null);

  const faqs = [
    {
      id: 1,
      question: "How do I place an order?",
      answer: "Simply browse our products, add items to your cart, and proceed to checkout. Follow the simple steps to complete your order."
    },
    {
      id: 2,
      question: "What are the delivery hours?",
      answer: "We deliver from 8 AM to 10 PM, 7 days a week. Same-day delivery is available for orders placed before 6 PM."
    },
    {
      id: 3,
      question: "How can I track my order?",
      answer: "Once your order is confirmed, you'll receive a tracking link via email. You can also track your order in the 'My Orders' section."
    },
    {
      id: 4,
      question: "What is your return policy?",
      answer: "We offer a 100% satisfaction guarantee. If you're not satisfied with any product, please contact us within 24 hours of delivery."
    },
    {
      id: 5,
      question: "Do you offer bulk discounts?",
      answer: "Yes! We offer special discounts for bulk orders. Please contact our support team for more information."
    }
  ];

  const handleInputChange = (e: any) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    setTimeout(() => {
      const newTicketId = 'TKT' + String(Date.now());
      setTicketId(newTicketId);
      setIsSubmitting(false);
      
      setFormData({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: ''
      });
    }, 2000);
  };

  const toggleFAQ = (id: number) => {
    setExpandedFAQ(expandedFAQ === id ? null : id);
  };

  const resetForm = () => {
    setTicketId(null);
  };

  if (ticketId) {
    return (
      <div className="customer-support-container">
        <div className="success-card">
          <div className="success-icon">
            <i className="fas fa-check-circle"></i>
          </div>
          <h2 className="success-title">Support Ticket Created!</h2>
          <p className="success-message">
            Your support request has been successfully submitted. Our team will get back to you within 24 hours.
          </p>
          <div className="ticket-id">
            <strong>Ticket ID:</strong> {ticketId}
          </div>
          <div className="ticket-info">
            <p><i className="fas fa-envelope"></i> You'll receive an email confirmation shortly</p>
            <p><i className="fas fa-clock"></i> Average response time: 2-4 hours</p>
          </div>
          <button onClick={resetForm} className="submit-new-ticket-btn">
            Submit Another Ticket
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="customer-support-container">
      <div className="support-header">
        <Link to="/" className="back-button">
          <i className="fas fa-arrow-left"></i>
          Back to Home
        </Link>
        <h1 className="support-title">Customer Support & Help Center</h1>
        <p className="support-subtitle">We are here to help you 24/7</p>
      </div>

      <div className="support-content">
        <div className="contact-section">
          <div className="contact-card">
            <div className="contact-illustration">
              <i className="fas fa-headset"></i>
            </div>
            <h3 className="contact-title">Get in Touch</h3>
            <p className="contact-description">
              Our customer support team is available round the clock to assist you with any queries or concerns.
            </p>
            
            <div className="contact-info">
              <div className="contact-item">
                <i className="fas fa-phone contact-icon"></i>
                <div>
                  <div className="contact-label">Phone</div>
                  <div className="contact-value">+1-800-FRESH-24</div>
                </div>
              </div>
              
              <div className="contact-item">
                <i className="fas fa-envelope contact-icon"></i>
                <div>
                  <div className="contact-label">Email</div>
                  <div className="contact-value">support@freshmart.com</div>
                </div>
              </div>
              
              <div className="contact-item">
                <i className="fas fa-clock contact-icon"></i>
                <div>
                  <div className="contact-label">Support Hours</div>
                  <div className="contact-value">24/7 Available</div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="form-section">
          <div className="form-card">
            <h3 className="form-title">Submit a Complaint / Request</h3>
            <form onSubmit={handleSubmit} className="support-form">
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <div className="input-wrapper">
                    <i className="fas fa-user input-icon"></i>
                    <input
                      type="text"
                      name="name"
                      value={formData.name}
                      onChange={handleInputChange}
                      className="form-input"
                      placeholder="Enter your full name"
                      required
                    />
                  </div>
                </div>
                
                <div className="form-group">
                  <label className="form-label">Email Address</label>
                  <div className="input-wrapper">
                    <i className="fas fa-envelope input-icon"></i>
                    <input
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleInputChange}
                      className="form-input"
                      placeholder="your@email.com"
                      required
                    />
                  </div>
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <div className="input-wrapper">
                  <i className="fas fa-phone input-icon"></i>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="+1 (555) 123-4567"
                  />
                </div>
                <small className="helper-text">Optional - helps us reach you faster</small>
              </div>

              <div className="form-group">
                <label className="form-label">Subject</label>
                <div className="input-wrapper">
                  <i className="fas fa-tag input-icon"></i>
                  <input
                    type="text"
                    name="subject"
                    value={formData.subject}
                    onChange={handleInputChange}
                    className="form-input"
                    placeholder="Brief description of your issue"
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Message</label>
                <div className="input-wrapper textarea-wrapper">
                  <i className="fas fa-comment input-icon"></i>
                  <textarea
                    name="message"
                    value={formData.message}
                    onChange={handleInputChange}
                    className="form-textarea"
                    placeholder="Please describe your issue in detail..."
                    rows={5}
                    required
                  />
                </div>
                <small className="helper-text">Include as much detail as possible for faster resolution</small>
              </div>

              <button
                type="submit"
                className="submit-btn"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <i className="fas fa-spinner fa-spin"></i>
                    Submitting...
                  </>
                ) : (
                  <>
                    <i className="fas fa-paper-plane"></i>
                    Submit Complaint
                  </>
                )}
              </button>
            </form>
          </div>
        </div>
      </div>

      <div className="faq-section">
        <div className="faq-header">
          <h2 className="faq-title">Frequently Asked Questions</h2>
          <p className="faq-subtitle">Quick answers to common questions</p>
        </div>
        
        <div className="faq-list">
          {faqs.map((faq) => (
            <div key={faq.id} className="faq-item">
              <button
                className="faq-question"
                onClick={() => toggleFAQ(faq.id)}
              >
                <span>{faq.question}</span>
                <i className={`fas fa-chevron-${expandedFAQ === faq.id ? 'up' : 'down'} faq-icon`}></i>
              </button>
              <div className={`faq-answer ${expandedFAQ === faq.id ? 'expanded' : ''}`}>
                <p>{faq.answer}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CustomerSupport;
