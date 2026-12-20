import { useEffect, useMemo, useState } from 'react';
import { Lock, Sparkles, Volume2, VolumeX } from 'lucide-react';
import CountdownGift from './components/CountdownGift';
import BirthdayCake from './components/BirthdayCake';
import WishesAndAlbum from './components/WishesAndAlbum';
import { birthdayAudio } from './utils/sound';

const UNLOCK_AT = new Date(2026, 11, 23, 0, 0, 0); // 00:00:00 ngày 23/12/2026

const STEPS = [
  { id: 0, label: '1. Hộp quà' },
  { id: 1, label: '2. Thổi nến' },
  { id: 2, label: '3. Thiệp & Ảnh' },
];

export default function App() {
  const [step, setStep] = useState(0);
  const [musicOn, setMusicOn] = useState(false);
  const [isUnlocked, setIsUnlocked] = useState(() => new Date() >= UNLOCK_AT);

  useEffect(() => {
    if (isUnlocked) return;
    const timer = setInterval(() => {
      if (new Date() >= UNLOCK_AT) {
        setIsUnlocked(true);
        clearInterval(timer);
      }
    }, 1000);
    return () => clearInterval(timer);
  }, [isUnlocked]);

  const stars = useMemo(
    () =>
      Array.from({ length: 36 }, (_, i) => ({
        id: i,
        top: `${(i * 29) % 100}%`,
        left: `${(i * 47) % 100}%`,
        dur: `${2.2 + (i % 5) * 0.6}s`,
        delay: `${(i % 4) * 0.4}s`,
      })),
    []
  );

  const toggleMusic = () => {
    if (musicOn) {
      birthdayAudio.stopMelody();
      setMusicOn(false);
    } else {
      birthdayAudio.playMelody();
      setMusicOn(true);
    }
  };

  const handleOpenGift = () => {
    if (!isUnlocked) return;
    if (!musicOn) {
      birthdayAudio.playMelody();
      setMusicOn(true);
    }
    setStep(1);
  };

  const handleStepChange = (targetStep) => {
    if (!isUnlocked && targetStep > 0) return;
    setStep(targetStep);
  };

  return (
    <div className="app-shell">
      <div className="stars-layer" aria-hidden="true">
        {stars.map((s) => (
          <span
            key={s.id}
            className="star-dot"
            style={{
              top: s.top,
              left: s.left,
              '--dur': s.dur,
              '--delay': s.delay,
            }}
          />
        ))}
      </div>

      <header className="top-nav">
        <div className="brand-pill">
          <Sparkles size={15} />
          <span>23/12/2005 • Đinh Thành Trung</span>
        </div>

        <div className="nav-actions">
          <div className="step-dots">
            {STEPS.map((s) => {
              const locked = !isUnlocked && s.id > 0;
              return (
                <button
                  key={s.id}
                  type="button"
                  disabled={locked}
                  className={`step-dot-btn ${step === s.id ? 'active' : ''} ${locked ? 'locked' : ''}`}
                  onClick={() => handleStepChange(s.id)}
                  title={locked ? 'Mở khóa vào 00:00 ngày 23/12' : s.label}
                >
                  {locked && <Lock size={12} style={{ marginRight: '4px', verticalAlign: '-1px' }} />}
                  {s.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={toggleMusic}
            title={musicOn ? 'Tắt nhạc' : 'Bật nhạc Happy Birthday'}
            aria-label={musicOn ? 'Tắt nhạc' : 'Bật nhạc'}
          >
            {musicOn ? <Volume2 size={18} /> : <VolumeX size={18} />}
          </button>
        </div>
      </header>

      <main className="stage-container">
        {step === 0 && <CountdownGift isUnlocked={isUnlocked} onOpenGift={handleOpenGift} />}
        {step === 1 && isUnlocked && <BirthdayCake onComplete={() => setStep(2)} />}
        {step === 2 && isUnlocked && <WishesAndAlbum onReplay={() => setStep(0)} />}
      </main>
    </div>
  );
}
