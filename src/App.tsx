import { useState, useEffect } from 'react';
import {
  X,
  Mail,
  Phone,
  Code2,
  Server,
  Brain,
  Database,
  Settings,
  Shield
} from 'lucide-react';
import kavyaPortrait from './assets/kavya-koudi.png';
// import Chatbot from './components/Chatbot';


function GitHubIcon({ size = 16, className = '', style = {} }: { size?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
    >
      <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5.08-1.25-.27-2.48-1-3.5.28-1.15.28-2.35 0-3.5 0 0-1 0-3 1.5-2.64-.5-5.36-.5-8 0C6 2 5 2 5 2c-.3 1.15-.3 2.35 0 3.5A5.403 5.403 0 0 0 4 9c0 3.5 3 5.5 6 5.5-.39.49-.68 1.05-.85 1.65-.17.6-.22 1.23-.15 1.85v4" />
      <path d="M9 18c-4.51 2-5-2-7-2" />
    </svg>
  );
}

function LinkedInIcon({ size = 16, className = '', style = {} }: { size?: number; className?: string; style?: React.CSSProperties }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      style={style}
    >
      <path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z" />
      <rect width="4" height="12" x="2" y="9" />
      <circle cx="4" cy="4" r="2" />
    </svg>
  );
}



function App() {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  // Lock body scroll only when mobile menu is open
  useEffect(() => {
    if (isMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMenuOpen]);

  // Scroll reveal Intersection Observer
  useEffect(() => {
    const elements = document.querySelectorAll('.reveal-element');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
      }
    );

    elements.forEach((el) => observer.observe(el));
    return () => {
      elements.forEach((el) => observer.unobserve(el));
    };
  }, []);

  const toggleMenu = () => setIsMenuOpen(!isMenuOpen);
  const closeMenu = () => setIsMenuOpen(false);

  const scrollToSection = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleMobileLinkClick = (id: string) => {
    closeMenu();
    setTimeout(() => {
      scrollToSection(id);
    }, 450);
  };

  return (
    <div>
      {/* 1. HERO VIEWPORT SECTION */}
      <section id="hero" className="hero-viewport">
        {/* Background image (full-bleed, behind everything) */}
        <img
          src="https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260729_022513_486985a2-ac8c-4278-91a8-071dcd9fcaff.png&w=1280&q=85"
          alt=""
          className="bg-image anim-fade-in"
        />

        {/* Marquee loop background name */}
        <div className="marquee-container anim-fade-up" style={{ animationDelay: '500ms' }}>
          <div className="marquee-track">
            <span className="marquee-text">Kavya Koudi -</span>
            <span className="marquee-text">Kavya Koudi - </span>
          </div>
        </div>

        {/* Cream rule */}
        <div className="cream-rule anim-line" />

        {/* Hero footer (Landing signatures) */}
        <footer className="footer-container">
          <div className="footer-left anim-fade-up" style={{ animationDelay: '1400ms' }}>
            <div>Frontend Developer</div>
            <div>Digital Crafter</div>
            <div>AI & Full Stack Builder</div>
          </div>
          <div className="footer-right anim-fade-up" style={{ animationDelay: '1550ms' }}>
            <div>Based in India</div>
            <div>Kavya Koudi</div>
          </div>
        </footer>

        {/* Front portrait cutout overlay (pointer-events none) */}
        <img
          src={kavyaPortrait}
          alt="Portrait"
          className="portrait-image anim-rise-in"
        />

        {/* Navigation Header */}
        <header className="header-container">
          <a
            href="#hero"
            className="brand anim-fade-up"
            style={{ animationDelay: '800ms' }}
            onClick={(e) => {
              e.preventDefault();
              scrollToSection('hero');
            }}
          >
            Kavya<span>.</span>
          </a>

          {/* Right menu cluster */}
          <div className="header-right">
            <span className="year-text anim-fade-up" style={{ animationDelay: '900ms' }}>
              2026
            </span>

            <nav className="vertical-stack">
              <a
                href="#about"
                className="hover-link anim-fade-up"
                style={{ animationDelay: '1000ms' }}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('about');
                }}
              >
                About
              </a>
              <a
                href="#skills"
                className="hover-link anim-fade-up"
                style={{ animationDelay: '1080ms' }}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('skills');
                }}
              >
                Skills
              </a>
              <a
                href="#projects"
                className="hover-link anim-fade-up"
                style={{ animationDelay: '1160ms' }}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('projects');
                }}
              >
                Projects
              </a>
              <a
                href="#experience"
                className="hover-link anim-fade-up"
                style={{ animationDelay: '1240ms' }}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToSection('experience');
                }}
              >
                Experience
              </a>
            </nav>

            <div className="vertical-stack">
              <a
                href="https://linkedin.com/in/kavya-koudib03289227"
                target="_blank"
                rel="noreferrer"
                className="hover-link anim-fade-up"
                style={{ animationDelay: '1150ms' }}
              >
                LinkedIn
              </a>
              <a
                href="https://github.com/kav2002"
                target="_blank"
                rel="noreferrer"
                className="hover-link anim-fade-up"
                style={{ animationDelay: '1230ms' }}
              >
                GitHub
              </a>
              <a
                href="mailto:kavyakoudi30@gmail.com"
                className="hover-link anim-fade-up"
                style={{ animationDelay: '1310ms' }}
              >
                Email
              </a>
            </div>
          </div>

          {/* Hamburger (Mobile only) */}
          <button
            className={`hamburger-btn anim-fade-up ${isMenuOpen ? 'open' : ''}`}
            style={{ animationDelay: '900ms' }}
            onClick={toggleMenu}
            aria-label="Toggle Menu"
          >
            <div className="hamburger-bars">
              <div className="bar bar-top" />
              <div className="bar bar-middle" />
              <div className="bar bar-bottom" />
            </div>
          </button>
        </header>
      </section>

      {/* 2. ABOUT ME SECTION */}
      <section id="about" className="section-container">
        <div className="section-grid">
          <div className="section-label reveal-element">01 // About Me</div>
          <div className="section-content">
            <div className="reveal-element">
              <p className="profile-desc" style={{ marginBottom: '1.5rem' }}>
                Full Stack Software Developer with proven experience architecting, deploying, and maintaining live MERN stack web applications and production. Currently, engineering internal automation and AI systems for a multi-brand automobile dealership, integrating Google Sheets, WhatsApp Cloud API, and voice infrastructure.
              </p>
              <p className="profile-desc" style={{ opacity: 0.8, fontSize: '1.15rem' }}>
                Java Full Stack (MERN) certified, with a track record of independently taking client and production projects from concept to deployment.
              </p>
            </div>

            {/* Quick Facts Strip */}
            {/* <div className="about-strip reveal-element">
              <div className="strip-card">
                <div className="strip-icon"><GraduationCap size={28} color="#00ffd5" /></div>
                <div className="strip-text">
                  <strong>BCA, 8.5 CGPA</strong><br />Karnatak University
                </div>
              </div>
              <div className="strip-card">
                <div className="strip-icon"><Briefcase size={24} color="#00ffd5" /></div>
                <div className="strip-text">
                  <strong>3+ Years Experience</strong><br />Building production software
                </div>
              </div>
              <div className="strip-card">
                <div className="strip-icon"><Cpu size={24} color="#00ffd5" /></div>
                <div className="strip-text">
                  <strong>LLM Integration</strong><br />Gemini & Groq APIs
                </div>
              </div>
              <div className="strip-card">
                <div className="strip-icon"><MapPin size={24} color="#00ffd5" /></div>
                <div className="strip-text">
                  <strong>Hubballi, India</strong><br />Karnataka state
                </div>
              </div>
            </div> */}
          </div>
        </div>
      </section>

      {/* 3. SKILLS SECTION */}
      <section id="skills" className="section-container">
        <div className="section-grid">
          <div className="section-label reveal-element">02 // Skills</div>
          <div className="section-content">
            <div className="skills-grid reveal-element">
              {/* Frontend Card */}
              <div className="skills-category-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <Code2 size={22} color="#00ffd5" />
                  <h3>Frontend</h3>
                </div>
                <div className="skill-tags">
                  <span className="skill-tag">React.js</span>
                  <span className="skill-tag">JavaScript (ES6+)</span>
                  <span className="skill-tag">HTML5</span>
                  <span className="skill-tag">CSS3</span>
                  <span className="skill-tag">Responsive Web Design</span>
                </div>
              </div>

              {/* Backend & APIs Card */}
              <div className="skills-category-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <Server size={22} color="#00ffd5" />
                  <h3>Backend & APIs</h3>
                </div>
                <div className="skill-tags">
                  <span className="skill-tag">Node.js</span>
                  <span className="skill-tag">Express.js</span>
                  <span className="skill-tag">REST API design</span>
                  <span className="skill-tag">MongoDB</span>
                  <span className="skill-tag">Google Apps Script</span>
                </div>
              </div>

              {/* Tools & Platforms Card */}
              <div className="skills-category-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <Settings size={22} color="#00ffd5" />
                  <h3>Tools & Platforms</h3>
                </div>
                <div className="skill-tags">
                  <span className="skill-tag">GitHub</span>
                  <span className="skill-tag">GIT</span>
                  <span className="skill-tag">VS Code</span>
                  <span className="skill-tag">WordPress</span>
                  <span className="skill-tag">Canva</span>
                  <span className="skill-tag">Antigravity IDE</span>
                  <span className="skill-tag">Automa</span>
                </div>
              </div>

              {/* AI / LLM Integration Card */}
              <div className="skills-category-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <Brain size={22} color="#00ffd5" />
                  <h3>AI / LLM Integration</h3>
                </div>
                <div className="skill-tags">
                  <span className="skill-tag">RAG pipelines (LLM)</span>
                  <span className="skill-tag">Gemini/Groq APIs</span>
                  <span className="skill-tag">Sarvam</span>
                </div>
              </div>

              {/* Hosting & Server Card */}
              <div className="skills-category-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <Database size={22} color="#00ffd5" />
                  <h3>Hosting & Server</h3>
                </div>
                <div className="skill-tags">
                  <span className="skill-tag">cPanel</span>
                  <span className="skill-tag">Web Hosting</span>
                  <span className="skill-tag">Domain & Server Administration</span>
                </div>
              </div>

              {/* Security & Protocols Card */}
              <div className="skills-category-card">
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.5rem' }}>
                  <Shield size={22} color="#00ffd5" />
                  <h3>Security & Protocols</h3>
                </div>
                <div className="skill-tags">
                  <span className="skill-tag">Cross Origin Resource Sharing (CORS)</span>
                  <span className="skill-tag">JWT Authentication</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. PROJECTS SECTION */}
      <section id="projects" className="section-container">
        <div className="section-grid">
          <div className="section-label reveal-element">03 // Projects</div>
          <div className="section-content">
            <div className="project-grid reveal-element">
              {/* Project 1 (Featured - AI Voice Calling Agent) */}
              <div className="project-item featured">
                <div>
                  <div className="project-info-header">
                    <div>
                      <h4 className="project-title">AI Voice Calling Agent</h4>
                      <p className="project-tagline">Outbound Voice Platform</p>
                    </div>
                    <span className="project-badge" style={{ backgroundColor: 'rgba(0,255,213,0.1)', color: '#00ffd5' }}>Featured Project</span>
                  </div>
                  <p className="project-desc">
                    FastAPI + LiveKit Agents outbound voice platform with real-time STT→LLM→TTS pipeline, Next.js dashboard, multi-tenant campaign scheduling, and Google Sheets as backend datastore.
                  </p>
                </div>
                <div className="project-meta">
                  <div className="project-recruiter-note">
                    <strong>Why this impresses recruiters:</strong> Demonstrates experience building real-time, low-latency conversational audio pipelines and full-stack campaign management.
                  </div>
                  <div className="project-badges">
                    <span className="project-badge">FastAPI</span>
                    <span className="project-badge">LiveKit Agents</span>
                    <span className="project-badge">Python</span>
                    <span className="project-badge">Next.js</span>
                    <span className="project-badge">Google Sheets</span>
                    <span className="project-badge">Real-time Audio</span>
                    <span className="project-badge">STT→LLM→TTS</span>
                  </div>
                </div>
              </div>

              {/* Project 2 (RAG-Based Company Assistant) */}
              <div className="project-item">
                <div>
                  <h4 className="project-title">RAG-Based Company Assistant</h4>
                  <p className="project-tagline">MERN Stack Chatbot</p>
                  <p className="project-desc">
                    MERN stack chatbot trained on internal company documents; used LLM APIs with document retrieval to answer natural-language questions about the company, similar to a scoped ChatGPT.
                  </p>
                </div>
                <div className="project-meta">
                  <div className="project-badges">
                    <span className="project-badge">MongoDB</span>
                    <span className="project-badge">Express.js</span>
                    <span className="project-badge">React.js</span>
                    <span className="project-badge">Node.js</span>
                    <span className="project-badge">RAG</span>
                    <span className="project-badge">LLM APIs</span>
                    <span className="project-badge">Document Retrieval</span>
                  </div>
                </div>
              </div>

              {/* Project 3 (ATS Resume Analyzer) */}
              <div className="project-item">
                <div>
                  <h4 className="project-title">ATS Resume Analyzer</h4>
                  <p className="project-tagline">Resume Matching Engine</p>
                  <p className="project-desc">
                    Python FastAPI + SQLite backend, weighted scoring engine, multi-JD comparison, PDF report generation.
                  </p>
                </div>
                <div className="project-meta">
                  <div className="project-badges">
                    <span className="project-badge">Python</span>
                    <span className="project-badge">FastAPI</span>
                    <span className="project-badge">SQLite</span>
                    <span className="project-badge">Scoring Engine</span>
                    <span className="project-badge">PDF Gen</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. EXPERIENCE SECTION */}
      <section id="experience" className="section-container">
        <div className="section-grid">
          <div className="section-label reveal-element">04 // Experience</div>
          <div className="section-content">
            <div className="timeline-container reveal-element">
              {/* Job 1 */}
              <div className="timeline-item">
                <div className="timeline-dot" />
                <div className="timeline-header">
                  <div className="timeline-role-company">
                    <span className="timeline-title">Full Stack Developer</span>
                    <span className="timeline-company">/ Bellad & Company</span>
                  </div>
                  <span className="timeline-date">July 2026 - Present</span>
                </div>
                <div className="timeline-desc">
                  <ul style={{ marginTop: '0.75rem' }}>
                    <li>Designed and developed internal automation tools for a large multi-brand automobile dealership using Google Apps Script and Google Sheets, streamlining manual workflows across departments.</li>
                    <li>Built an automated email reply bot to handle routine customer/vendor queries, reducing manual response time and ensuring consistent turnaround.</li>
                    <li>Developed a web application to collect and manage Google Reviews, helping track customer feedback and improve online reputation.</li>
                    <li>Building an AI-powered outbound voice calling platform (FastAPI + LiveKit Agents) with real-time STT→LLM→TTS pipelines and a Next.js admin dashboard.</li>
                  </ul>
                </div>
              </div>

              {/* Job 2 */}
              <div className="timeline-item">
                <div className="timeline-dot" />
                <div className="timeline-header">
                  <div className="timeline-role-company">
                    <span className="timeline-title">Web Designer</span>
                    <span className="timeline-company">/ TecoBytes (Apeiron Global)</span>
                  </div>
                  <span className="timeline-date">2024 - 2026</span>
                </div>
                <div className="timeline-desc">
                  <ul style={{ marginTop: '0.75rem' }}>
                    <li>Handle end-to-end frontend development for client websites across multiple industries using React.js, HTML, CSS and JS.</li>
                    <li>Developed and customised E-commerce websites for clients, integrating payment methods and managing design through deployment independently.</li>
                    <li>Experience deploying and managing websites across multiple hosting environments, with working knowledge of WHMCS, hosting services, domain management, and promotional coupon configuration.</li>
                  </ul>
                </div>
              </div>

              {/* Job 3 */}
              <div className="timeline-item">
                <div className="timeline-dot" />
                <div className="timeline-header">
                  <div className="timeline-role-company">
                    <span className="timeline-title">Executive Web Developer</span>
                    <span className="timeline-company">/ VS Bots</span>
                  </div>
                  <span className="timeline-date">2023 - 2024</span>
                </div>
                <div className="timeline-desc">
                  <ul style={{ marginTop: '0.75rem' }}>
                    <li>Developed responsive and user-friendly website using HTML, CSS, JS, Wordpress.</li>
                    <li>Worked on website content and onpage SEO improvements and GMB.</li>
                  </ul>
                </div>
              </div>
            </div>

            {/* Certifications Box */}
            <div className="reveal-element" style={{ marginTop: '2rem' }}>
              <h3 className="project-section-title" style={{ marginBottom: '1.25rem' }}>Certifications</h3>
              <div className="cert-card">
                <div>
                  <div className="cert-name">Java Full Stack (MERN Stack)</div>
                  <div className="cert-org">Apponix Technologies, Bangalore</div>
                </div>
                <span className="cert-date">Jan 2023 – Jun 2023</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. EDUCATION SECTION */}
      <section id="education" className="section-container">
        <div className="section-grid">
          <div className="section-label reveal-element">05 // Education</div>
          <div className="section-content">
            <div className="reveal-element">
              <div className="timeline-container">
                <div className="timeline-item">
                  <div className="timeline-dot" style={{ backgroundColor: 'rgba(239,238,233,0.5)', boxShadow: 'none' }} />
                  <div className="timeline-header">
                    <div className="timeline-role-company">
                      <span className="timeline-title" style={{ fontSize: '1.2rem' }}>BCA</span>
                      <span className="timeline-company">/ Oxford College, Hubballi</span>
                    </div>
                    <span className="timeline-date">2026</span>
                  </div>
                  <div className="timeline-desc">
                    Karnatak University, Dharwad. Finished with a cumulative grade of <strong>8.5 CGPA</strong>.
                  </div>
                </div>

                <div className="timeline-item">
                  <div className="timeline-dot" style={{ backgroundColor: 'rgba(239,238,233,0.5)', boxShadow: 'none' }} />
                  <div className="timeline-header">
                    <div className="timeline-role-company">
                      <span className="timeline-title" style={{ fontSize: '1.2rem' }}>Diploma, Computer Science</span>
                      <span className="timeline-company">/ Govt. Polytechnic, Hubballi</span>
                    </div>
                    <span className="timeline-date">2018 - 2021</span>
                  </div>
                  <div className="timeline-desc">
                    Graduated with a score of <strong>86%</strong>.
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. CONTACT & FOOTER */}
      <section id="contact" className="persistent-footer">
        <div className="reveal-element" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem', alignItems: 'center' }}>
          <h2 className="contact-headline">Let's build something together</h2>
          <p className="contact-subline">
            I'm currently open to Full Stack / React Developer roles. If you're hiring or just want to talk tech, reach out.
          </p>
        </div>

        <div className="footer-socials reveal-element">
          <a href="mailto:kavyakoudi30@gmail.com">
            <Mail size={16} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'text-top' }} /> kavyakoudi30@gmail.com
          </a>
          <a href="tel:+918197348730">
            <Phone size={16} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'text-top' }} /> +91 819 734 8730
          </a>
          <a href="https://linkedin.com/in/kavya-koudib03289227" target="_blank" rel="noreferrer">
            <LinkedInIcon size={16} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'text-top' }} /> LinkedIn
          </a>
          <a href="https://github.com/kav2002" target="_blank" rel="noreferrer">
            <GitHubIcon size={16} style={{ display: 'inline', marginRight: '6px', verticalAlign: 'text-top' }} /> GitHub
          </a>
        </div>

        <div className="footer-nav reveal-element">
          <a href="#hero" onClick={(e) => { e.preventDefault(); scrollToSection('hero'); }}>Home</a>
          <a href="#about" onClick={(e) => { e.preventDefault(); scrollToSection('about'); }}>About</a>
          <a href="#skills" onClick={(e) => { e.preventDefault(); scrollToSection('skills'); }}>Skills</a>
          <a href="#projects" onClick={(e) => { e.preventDefault(); scrollToSection('projects'); }}>Projects</a>
          <a href="#experience" onClick={(e) => { e.preventDefault(); scrollToSection('experience'); }}>Experience</a>
        </div>

        <div className="footer-copy reveal-element">
          &copy; {new Date().getFullYear()} Kavya Koudi. Hubballi, Karnataka, India. All rights reserved.
        </div>
      </section>

      {/* 8. MOBILE DRAWER */}
      <div
        className={`drawer-backdrop ${isMenuOpen ? 'open' : ''}`}
        onClick={closeMenu}
      />
      <div className={`drawer-panel ${isMenuOpen ? 'open' : ''}`}>
        <button
          className={`drawer-close-btn ${isMenuOpen ? 'open' : ''}`}
          onClick={closeMenu}
          aria-label="Close Menu"
        >
          <X size={26} strokeWidth={1.5} />
        </button>

        <div className="drawer-content">
          <div className="drawer-section">
            <div className="drawer-section-label site-index">Site Index</div>
            <div className="drawer-nav-links">
              <a href="#about" className="drawer-nav-link" onClick={(e) => { e.preventDefault(); handleMobileLinkClick('about'); }}>
                About
              </a>
              <a href="#skills" className="drawer-nav-link" onClick={(e) => { e.preventDefault(); handleMobileLinkClick('skills'); }}>
                Skills
              </a>
              <a href="#projects" className="drawer-nav-link" onClick={(e) => { e.preventDefault(); handleMobileLinkClick('projects'); }}>
                Projects
              </a>
              <a href="#experience" className="drawer-nav-link" onClick={(e) => { e.preventDefault(); handleMobileLinkClick('experience'); }}>
                Experience
              </a>
            </div>
          </div>

          <div className="drawer-section">
            <div className="drawer-section-label find-me">Find Me</div>
            <div className="drawer-social-links">
              <a
                href="https://linkedin.com/in/kavya-koudib03289227"
                target="_blank"
                rel="noreferrer"
                className="drawer-social-link"
              >
                LinkedIn
              </a>
              <a
                href="https://github.com/kav2002"
                target="_blank"
                rel="noreferrer"
                className="drawer-social-link"
              >
                GitHub
              </a>
              <a
                href="mailto:kavyakoudi30@gmail.com"
                className="drawer-social-link"
              >
                Email
              </a>
            </div>
          </div>
        </div>
      </div>
      {/* <Chatbot /> */}
    </div>
  );
}

export default App;
