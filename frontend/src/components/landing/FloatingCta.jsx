import { MessageCircle, Users } from "lucide-react";
import { WA_URL } from "../../data/content";

const CIRCLE_URL = "https://chat.whatsapp.com/Fia4WiCjNVBL295siirlHs";

export default function FloatingCta() {
  return (
    <div className="fixed bottom-5 right-5 z-40 flex flex-col items-end gap-2 sm:bottom-6 sm:right-6" data-testid="floating-cta">
      <a
        href={WA_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Konsultasi via WhatsApp"
        data-testid="floating-consultation-btn"
        className="group inline-flex items-center gap-2 rounded-full bg-lime px-4 py-3 font-body text-sm font-bold text-navy shadow-[0_12px_30px_-12px_rgba(11,13,26,0.6)] transition-transform duration-300 hover:-translate-y-0.5"
      >
        <MessageCircle size={17} />
        <span className="hidden sm:inline">Konsultasi</span>
      </a>
      <a
        href={CIRCLE_URL}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Join Circle WhatsApp"
        data-testid="floating-circle-btn"
        className="inline-flex items-center gap-2 rounded-full bg-navy px-4 py-3 font-body text-sm font-bold text-lime shadow-[0_12px_30px_-12px_rgba(11,13,26,0.6)] transition-transform duration-300 hover:-translate-y-0.5"
      >
        <Users size={17} />
        <span className="hidden sm:inline">Join Circle</span>
      </a>
    </div>
  );
}
