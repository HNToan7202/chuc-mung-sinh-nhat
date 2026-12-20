import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Calendar, Gift, Lock, Sparkles } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../data/birthdayData';
import { birthdayAudio } from '../utils/sound';

function getCountdownState() {
  const now = new Date();
  const currentYear = now.getFullYear();
  const isBirthdayToday =
    now.getDate() === BIRTHDAY_CONFIG.birthDay &&
    now.getMonth() + 1 === BIRTHDAY_CONFIG.birthMonth;

  const age = currentYear - BIRTHDAY_CONFIG.birthYear;

  if (isBirthdayToday) {
    return { isToday: true, days: 0, hours: 0, minutes: 0, seconds: 0, age };
  }

  let target = new Date(
    currentYear,
    BIRTHDAY_CONFIG.birthMonth - 1,
    BIRTHDAY_CONFIG.birthDay,
    0,
    0,
    0
  );

  if (now > target) {
    target = new Date(
      currentYear + 1,
      BIRTHDAY_CONFIG.birthMonth - 1,
      BIRTHDAY_CONFIG.birthDay,
      0,
      0,
      0
    );
  }

  const diff = Math.max(0, target.getTime() - now.getTime());
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const minutes = Math.floor((diff / (1000 * 60)) % 60);
  const seconds = Math.floor((diff / 1000) % 60);

  return {
    isToday: false,
    days,
    hours,
    minutes,
    seconds,
    age: target.getFullYear() - BIRTHDAY_CONFIG.birthYear,
  };
}

export default function CountdownGift({ isUnlocked, onOpenGift }) {
  const [timeLeft, setTimeLeft] = useState(getCountdownState);
  const [opening, setOpening] = useState(false);
  const [lockedHint, setLockedHint] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getCountdownState());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const handleOpen = () => {
    if (!isUnlocked) {
      setLockedHint(true);
      setTimeout(() => setLockedHint(false), 2600);
      return;
    }
    if (opening) return;
    setOpening(true);
    birthdayAudio.playPop();

    confetti({
      particleCount: 110,
      spread: 80,
      origin: { y: 0.6 },
    });

    setTimeout(() => {
      onOpenGift();
    }, 750);
  };

  const pad = (n) => String(n).padStart(2, '0');

  return (
    <section className="glass-card">
      <div className="badge-date">
        <Calendar size={15} />
        <span>
          {BIRTHDAY_CONFIG.birthDay}/{BIRTHDAY_CONFIG.birthMonth}/
          {BIRTHDAY_CONFIG.birthYear} • Tuổi {timeLeft.age} rực rỡ
        </span>
      </div>

      <h1 className="hero-title">
        Chúc Mừng Sinh Nhật
        <br />
        {BIRTHDAY_CONFIG.fullName}
      </h1>

      <p className="hero-sub">
        {isUnlocked
          ? 'Hôm nay chính là ngày đặc biệt 23/12! Bấm vào hộp quà bên dưới để mở điều bất ngờ nhé.'
          : 'Hộp quà đang được niêm phong! Hệ thống sẽ tự động mở khóa đúng 00:00 ngày 23/12.'}
      </p>

      <div className="countdown-grid">
        <div className="time-box">
          <div className="time-val">{pad(timeLeft.days)}</div>
          <div className="time-label">Ngày</div>
        </div>
        <div className="time-box">
          <div className="time-val">{pad(timeLeft.hours)}</div>
          <div className="time-label">Giờ</div>
        </div>
        <div className="time-box">
          <div className="time-val">{pad(timeLeft.minutes)}</div>
          <div className="time-label">Phút</div>
        </div>
        <div className="time-box">
          <div className="time-val">{pad(timeLeft.seconds)}</div>
          <div className="time-label">Giây</div>
        </div>
      </div>

      <div className="gift-wrapper">
        <button
          type="button"
          className={`gift-box-btn ${opening ? 'opening' : ''} ${!isUnlocked ? 'gift-locked' : ''}`}
          onClick={handleOpen}
          aria-label={isUnlocked ? 'Mở hộp quà sinh nhật' : 'Hộp quà đang khóa đến 23/12'}
        >
          <div className="gift-bow">{isUnlocked ? '🎀' : '🔒'}</div>
          <div className="gift-lid">
            <div className="gift-ribbon-v" />
          </div>
          <div className="gift-body">
            <div className="gift-ribbon-v" />
          </div>
        </button>

        {isUnlocked ? (
          <button type="button" className="primary-btn" onClick={handleOpen}>
            <Gift size={18} />
            <span>Mở hộp quà ngay</span>
            <Sparkles size={18} />
          </button>
        ) : (
          <button type="button" className="locked-btn" onClick={handleOpen}>
            <Lock size={17} />
            <span>Chờ đúng 23/12 để mở quà</span>
          </button>
        )}

        {lockedHint && !isUnlocked && (
          <p className="locked-hint">
            Suỵt! Hộp quà chỉ mở được từ 00:00 ngày 23/12 thôi nha 😉
          </p>
        )}
      </div>
    </section>
  );
}
