import {
  ArrowRight,
  Hash,
  Lock,
  MessageSquare,
  Paperclip,
  ShieldCheck,
  Users,
  Zap,
} from "lucide-react";
import { Link } from "react-router-dom";

function ServerWelcome() {
  return (
    <main className="welcome-page">
      <header className="welcome-nav-wrap">
        <nav className="welcome-nav">
          <Link className="welcome-brand" to="/">
            <span>V</span>Vynq
          </Link>
          <div className="welcome-nav-links">
            <Link to="/login">Log in</Link>
            <Link className="nav-join" to="/register">
              Get started <ArrowRight size={14} />
            </Link>
          </div>
        </nav>
      </header>

      <section className="welcome-hero">
        <div className="hero-copy">
          <span className="eyebrow">REAL-TIME TEAM MESSAGING</span>
          <h1>
            Focused spaces for
            <br />
            <em>serious builders.</em>
          </h1>
          <p>
            Organize channels, share files, and collaborate in real time without
            visual clutter. Built for fast engineering and design teams.
          </p>
          <div className="hero-actions">
            <Link className="primary-action" to="/">
              Open workspace <ArrowRight size={15} />
            </Link>
            <Link className="secondary-action" to="/register">
              Create an account
            </Link>
          </div>
        </div>

        <div className="hero-preview">
          <div className="preview-window">
            <div className="preview-topbar">
              <div className="preview-dots">
                <i />
                <i />
                <i />
              </div>
              <span>vynq.workspace / #engineering</span>
            </div>
            <div className="preview-body">
              <div className="preview-sidebar">
                <div className="preview-section-title">CHANNELS</div>
                <div className="preview-channel active">
                  <Hash size={13} /> engineering
                </div>
                <div className="preview-channel">
                  <Hash size={13} /> design-crit
                </div>
                <div className="preview-channel">
                  <Hash size={13} /> releases
                </div>
              </div>
              <div className="preview-chat">
                <div className="preview-msg">
                  <span className="preview-avatar">AM</span>
                  <div>
                    <strong>Alex Morgan</strong>
                    <p>Shipped the WebSocket sync update for all channels.</p>
                  </div>
                </div>
                <div className="preview-msg">
                  <span className="preview-avatar">SC</span>
                  <div>
                    <strong>Sarah Chen</strong>
                    <p>Monochrome UI audit is live — zero clutter across views.</p>
                  </div>
                </div>
                <div className="preview-composer">
                  <span>Message #engineering...</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="welcome-features">
        <div className="feature-card">
          <div className="feature-icon">
            <Zap size={18} />
          </div>
          <h3>Instant real-time sync</h3>
          <p>
            Powered by Socket.IO rooms so every channel message and edit lands
            immediately across connected members.
          </p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">
            <Paperclip size={18} />
          </div>
          <h3>Rich media & files</h3>
          <p>
            Share images, videos, and documents directly in threads with inline
            previews and lightbox inspection.
          </p>
        </div>
        <div className="feature-card">
          <div className="feature-icon">
            <ShieldCheck size={18} />
          </div>
          <h3>Private server invites</h3>
          <p>
            Spin up dedicated servers, generate invite codes, and manage member
            roles cleanly from one place.
          </p>
        </div>
      </section>

      <section className="welcome-footer-cta">
        <div>
          <span className="eyebrow">READY WHEN YOU ARE</span>
          <h2>Set up your workspace in seconds.</h2>
        </div>
        <div className="footer-stats">
          <div>
            <MessageSquare size={16} />
            <span>Text & Voice Channels</span>
          </div>
          <div>
            <Users size={16} />
            <span>Role-Based Access</span>
          </div>
          <div>
            <Lock size={16} />
            <span>Cookie-Secured Sessions</span>
          </div>
        </div>
      </section>
    </main>
  );
}

export default ServerWelcome;
