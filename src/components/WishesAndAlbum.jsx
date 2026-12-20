import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Camera, Heart, PartyPopper, RotateCcw, X } from 'lucide-react';
import { BIRTHDAY_CONFIG, POLAROID_MEMORIES } from '../data/birthdayData';

const FULL_LETTER = `${BIRTHDAY_CONFIG.letterParagraphs.join('\n\n')}\n\n${BIRTHDAY_CONFIG.letterSignOff}`;

export default function WishesAndAlbum({ onReplay }) {
  const [typedLength, setTypedLength] = useState(0);
  const [selectedMemory, setSelectedMemory] = useState(null);

  useEffect(() => {
    if (typedLength >= FULL_LETTER.length) return;
    const timer = setTimeout(() => {
      setTypedLength((n) => n + 1);
    }, 24);
    return () => clearTimeout(timer);
  }, [typedLength]);

  const fireConfetti = () => {
    confetti({
      particleCount: 120,
      spread: 90,
      origin: { y: 0.6 },
    });
  };

  return (
    <section className="glass-card">
      <div className="badge-date">
        <Heart size={15} />
        <span>Thiệp Chúc Mừng • Đinh Thành Trung (23/12/2005)</span>
      </div>

      <h2 className="hero-title" style={{ fontSize: 'clamp(1.8rem, 4vw, 2.6rem)' }}>
        Happy Birthday, {BIRTHDAY_CONFIG.shortName}! 🎂
      </h2>

      <div className="letter-box">
        <div className="letter-title">{BIRTHDAY_CONFIG.letterTitle}</div>
        <div className="letter-text">
          {FULL_LETTER.slice(0, typedLength)}
          {typedLength < FULL_LETTER.length && <span className="cursor-blink" />}
        </div>
      </div>

      <h3 className="album-heading">
        <Camera
          size={20}
          style={{ verticalAlign: 'middle', marginRight: '8px', color: '#fbbf24' }}
        />
        Album Kỷ Niệm Polaroid (Bấm vào ảnh để xem)
      </h3>

      <div className="polaroid-grid">
        {POLAROID_MEMORIES.map((item) => (
          <div
            key={item.id}
            className="polaroid-card"
            style={{ '--rot': item.rotation }}
            onClick={() => setSelectedMemory(item)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => e.key === 'Enter' && setSelectedMemory(item)}
          >
            <div className="polaroid-photo" style={{ background: item.gradient }}>
              {item.image ? (
                <img src={item.image} alt={item.caption} />
              ) : (
                <span className="polaroid-emoji">{item.emoji}</span>
              )}
            </div>
            <div className="polaroid-caption">{item.caption}</div>
            <div className="polaroid-date">{item.date}</div>
          </div>
        ))}
      </div>

      <div className="cake-controls">
        <button type="button" className="primary-btn" onClick={fireConfetti}>
          <PartyPopper size={18} />
          <span>Bắn pháo hoa nữa!</span>
        </button>

        <button type="button" className="secondary-btn" onClick={onReplay}>
          <RotateCcw size={17} />
          <span>Xem lại từ đầu</span>
        </button>
      </div>

      {selectedMemory && (
        <div
          className="modal-backdrop"
          onClick={() => setSelectedMemory(null)}
          role="dialog"
          aria-modal="true"
        >
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '8px' }}>
              <button
                type="button"
                onClick={() => setSelectedMemory(null)}
                style={{
                  border: 'none',
                  background: '#e2e8f0',
                  borderRadius: '50%',
                  width: '30px',
                  height: '30px',
                  cursor: 'pointer',
                  display: 'inline-flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
                aria-label="Đóng"
              >
                <X size={16} />
              </button>
            </div>

            <div className="polaroid-photo" style={{ background: selectedMemory.gradient }}>
              {selectedMemory.image ? (
                <img src={selectedMemory.image} alt={selectedMemory.caption} />
              ) : (
                <span className="polaroid-emoji" style={{ fontSize: '4rem' }}>
                  {selectedMemory.emoji}
                </span>
              )}
            </div>

            <div className="polaroid-caption" style={{ fontSize: '1.6rem', marginTop: '8px' }}>
              {selectedMemory.caption}
            </div>
            <div className="polaroid-date">{selectedMemory.date}</div>
            <p className="modal-note">{selectedMemory.note}</p>
          </div>
        </div>
      )}
    </section>
  );
}
