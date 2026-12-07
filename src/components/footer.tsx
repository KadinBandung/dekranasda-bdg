import { ArrowUpRight, Camera } from "lucide-react";
import { Brand } from "./brand";
import { Ornament } from "./ornament";

export function Footer() {
  return <footer className="site-footer">
    <div className="container footer-main">
      <div className="footer-brand"><Brand /><p>Temukan karya yang dekat di hati.<br />Dukung kreativitas dari kota sendiri.</p></div>
      <div className="footer-links">
        <a className="footer-channel" href="https://www.instagram.com/dekranasda_bdg/" target="_blank" rel="noopener noreferrer">
          <span className="footer-channel-icon" aria-hidden="true"><Camera size={15} /></span>
          <span>@dekranasda_bdg</span>
          <ArrowUpRight size={14} className="footer-channel-arrow" aria-hidden="true" />
        </a>
      </div>
      <Ornament className="footer-ornament" />
    </div>
    <div className="container footer-bottom">
      <div className="footer-legal">
        <span>© {new Date().getFullYear()} Dekranasda Kota Bandung</span>
      </div>
      <div className="footer-credits">
        <a href="https://www.tactlink.com/id" target="_blank" rel="noopener noreferrer" className="credit-link" title="Kunjungi Situs Resmi Tactlink">
          <span>Powered by</span>
          <img src="/brand/tactlink.webp" alt="" width="16" height="16" />
          <strong>Tactlink</strong>
        </a>
        <span className="credit-dot" aria-hidden="true">•</span>
        <div className="credit-dev">
          <span>Dev by</span>
          <a href="https://www.linkedin.com/in/irsyad-andika/" target="_blank" rel="noopener noreferrer" className="credit-link credit-dev-link" title="Profil LinkedIn Muhammad Irsyad Andika">
            <span>Muhammad Irsyad Andika</span>
            <ArrowUpRight size={13} aria-hidden="true" />
          </a>
        </div>
      </div>
    </div>
  </footer>;
}
