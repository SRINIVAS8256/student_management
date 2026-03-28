import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import './Landing.css';

const Landing = () => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleSignIn = () => {
    navigate('/signin');
  };

  const handleAdminPortal = () => {
    navigate('/admin');
  };

  const handleStudentPortal = () => {
    navigate('/login');
  };

  return (
    <div className="landing-container">
      {/* Navigation */}
      <nav className="navbar">
        <div className="nav-container">
          <div className="nav-logo">
            <span className="logo-text">🤖 CollegeAI</span>
          </div>
          
          <div className="nav-menu">
            <button className="nav-link">Features</button>
            <button className="nav-link">Benefits</button>
            <button className="nav-link">FAQ</button>
            <button 
              className="nav-link admin-btn"
              onClick={handleAdminPortal}
            >
              Admin Portal
            </button>
            <button 
              className="nav-link student-btn"
              onClick={handleStudentPortal}
            >
              Student Portal
            </button>
          </div>

          <div className="nav-mobile">
            <button 
              className="mobile-menu-btn"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
            >
              ☰
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {isMenuOpen && (
          <div className="mobile-menu">
            <button className="mobile-nav-link">Features</button>
            <button className="mobile-nav-link">Benefits</button>
            <button className="mobile-nav-link">FAQ</button>
            <button 
              className="mobile-nav-link"
              onClick={handleAdminPortal}
            >
              Admin Portal
            </button>
            <button 
              className="mobile-nav-link"
              onClick={handleSignIn}
            >
              Sign In
            </button>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <section className="hero">
        <div className="hero-background">
          <div className="gradient-orb orb-1"></div>
          <div className="gradient-orb orb-2"></div>
          <div className="gradient-orb orb-3"></div>
        </div>
        
        <div className="hero-content">
          <div className="hero-text">
            <h1 className="hero-title">
              Discover and create
              <span className="gradient-text"> amazing AI apps</span>
            </h1>
            <p className="hero-subtitle">
              Transform your college experience with intelligent analytics, 
              student performance tracking, and AI-powered insights.
            </p>
            
            <div className="hero-buttons">
              <button className="cta-primary" onClick={handleSignIn}>
                Get Started
                <span className="btn-glow"></span>
              </button>
              <button className="cta-secondary" onClick={handleAdminPortal}>
                Admin Portal
                <span className="btn-glow"></span>
              </button>
            </div>
          </div>
          
          <div className="hero-illustration">
            <div className="ai-robot">
              <div className="robot-head">
                <div className="robot-eyes">
                  <div className="eye left-eye"></div>
                  <div className="eye right-eye"></div>
                </div>
                <div className="robot-mouth"></div>
              </div>
              <div className="robot-body">
                <div className="robot-chest"></div>
                <div className="robot-arms">
                  <div className="arm left-arm"></div>
                  <div className="arm right-arm"></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="features">
        <div className="container">
          <h2 className="section-title">Powerful Features</h2>
          <p className="section-subtitle">
            Everything you need to manage and analyze student performance
          </p>
          
          <div className="features-grid">
            <div className="feature-card">
              <div className="feature-icon">📊</div>
              <h3>Smart Analytics</h3>
              <p>
                Real-time insights into student performance with 
                AI-powered predictions and recommendations.
              </p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">🎯</div>
              <h3>Risk Detection</h3>
              <p>
                Automatically identify at-risk students based on 
                attendance patterns and academic performance.
              </p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">📈</div>
              <h3>Performance Tracking</h3>
              <p>
                Comprehensive tracking of internal assessments, 
                attendance, and academic progress.
              </p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">🔔</div>
              <h3>Smart Alerts</h3>
              <p>
                Real-time notifications for students who need 
                immediate attention and intervention.
              </p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">📱</div>
              <h3>Mobile Ready</h3>
              <p>
                Access your dashboard from any device with 
                our responsive and intuitive interface.
              </p>
            </div>
            
            <div className="feature-card">
              <div className="feature-icon">🔒</div>
              <h3>Secure Platform</h3>
              <p>
                Enterprise-grade security to protect 
                sensitive student data and privacy.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="benefits">
        <div className="container">
          <div className="benefits-content">
            <div className="benefits-text">
              <h2 className="section-title">Why Choose CollegeAI?</h2>
              <div className="benefits-list">
                <div className="benefit-item">
                  <div className="benefit-icon">✨</div>
                  <div>
                    <h4>Intelligent Insights</h4>
                    <p>AI-driven analysis that goes beyond traditional metrics</p>
                  </div>
                </div>
                
                <div className="benefit-item">
                  <div className="benefit-icon">⚡</div>
                  <div>
                    <h4>Real-time Updates</h4>
                    <p>Live data synchronization across all departments</p>
                  </div>
                </div>
                
                <div className="benefit-item">
                  <div className="benefit-icon">🎨</div>
                  <div>
                    <h4>Beautiful Interface</h4>
                    <p>Modern, intuitive design that makes data exploration enjoyable</p>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="benefits-visual">
              <div className="chart-preview">
                <div className="chart-bar" style={{height: '60%'}}></div>
                <div className="chart-bar" style={{height: '80%'}}></div>
                <div className="chart-bar" style={{height: '45%'}}></div>
                <div className="chart-bar" style={{height: '90%'}}></div>
                <div className="chart-bar" style={{height: '70%'}}></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section className="faq">
        <div className="container">
          <h2 className="section-title">Frequently Asked Questions</h2>
          
          <div className="faq-list">
            <div className="faq-item">
              <h4>How does CollegeAI identify at-risk students?</h4>
              <p>
                Our AI analyzes attendance patterns, internal assessment scores, 
                and performance trends to flag students who may need additional support.
              </p>
            </div>
            
            <div className="faq-item">
              <h4>Is my data secure?</h4>
              <p>
                Yes! We use enterprise-grade encryption and follow strict 
                data protection protocols to ensure all student information remains confidential.
              </p>
            </div>
            
            <div className="faq-item">
              <h4>Can I customize the dashboard?</h4>
              <p>
                Absolutely! Admin users can customize views, create custom reports, 
                and set up personalized alerts based on their specific needs.
              </p>
            </div>
            
            <div className="faq-item">
              <h4>How quickly can I get started?</h4>
              <p>
                Setup takes just minutes. Simply create an account, add your students, 
                and start exploring the powerful analytics immediately.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="cta-section">
        <div className="container">
          <div className="cta-content">
            <h2 className="cta-title">Ready to transform your college?</h2>
            <p className="cta-subtitle">
              Join thousands of educators already using CollegeAI to 
              improve student outcomes and streamline administration.
            </p>
            <button className="cta-large" onClick={handleSignIn}>
              Get Started Now
              <span className="btn-glow"></span>
            </button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="container">
          <div className="footer-content">
            <div className="footer-section">
              <h4>CollegeAI</h4>
              <p>Transforming education with intelligent analytics</p>
            </div>
            
            <div className="footer-section">
              <h4>Product</h4>
              <button className="footer-link">Features</button>
              <button className="footer-link">Pricing</button>
              <button className="footer-link">Documentation</button>
            </div>
            
            <div className="footer-section">
              <h4>Company</h4>
              <button className="footer-link">About</button>
              <button className="footer-link">Blog</button>
              <button className="footer-link">Contact</button>
            </div>
            
            <div className="footer-section">
              <h4>Legal</h4>
              <button className="footer-link">Privacy</button>
              <button className="footer-link">Terms</button>
              <button className="footer-link">Security</button>
            </div>
          </div>
          
          <div className="footer-bottom">
            <p>&copy; 2024 CollegeAI. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;
