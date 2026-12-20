import { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { ArrowRight, Flame, Mic, MicOff, Wind } from 'lucide-react';
import { BIRTHDAY_CONFIG } from '../data/birthdayData';
import { birthdayAudio } from '../utils/sound';

const INITIAL_CANDLES = [true, true, true, true, true];

export default function BirthdayCake({ onComplete }) {
  const [candles, setCandles] = useState(INITIAL_CANDLES);
  const [micActive, setMicActive] = useState(false);
  const [micError, setMicError] = useState('');
  const [celebrated, setCelebrated] = useState(false);

  const streamRef = useRef(null);
  const rafRef = useRef(null);
  const audioCtxRef = useRef(null);

  const litCount = candles.filter(Boolean).length;

  const stopMic = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    setMicActive(false);
  };

  useEffect(() => {
    return () => stopMic();
  }, []);

  useEffect(() => {
    if (litCount === 0 && !celebrated) {
      setCelebrated(true);
      stopMic();
      birthdayAudio.playPop();
      confetti({
        particleCount: 150,
        spread: 100,
        origin: { y: 0.55 },
      });
    }
  }, [litCount, celebrated]);

  const blowCandle = (index) => {
    setCandles((prev) => {
      if (!prev[index]) return prev;
      const next = [...prev];
      next[index] = false;
      return next;
    });
  };

  const blowAll = () => {
    setCandles(INITIAL_CANDLES.map(() => false));
  };

  const relightAll = () => {
    setCelebrated(false);
    setCandles(INITIAL_CANDLES);
  };

  const toggleMic = async () => {
    if (micActive) {
      stopMic();
      return;
    }
    setMicError('');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      const ctx = new AudioCtx();
      audioCtxRef.current = ctx;

      const source = ctx.createMediaStreamSource(stream);
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      source.connect(analyser);

      const data = new Uint8Array(analyser.frequencyBinCount);
      setMicActive(true);

      let lastBlowTime = 0;
      const detectBlow = () => {
        analyser.getByteFrequencyData(data);
        // Năng lượng âm thanh trung bình ở dải tần thấp-trung (tiếng thổi)
        let sum = 0;
        for (let i = 0; i < 32; i++) sum += data[i];
        const avg = sum / 32;

        const now = Date.now();
        if (avg > 55 && now - lastBlowTime > 260) {
          lastBlowTime = now;
          setCandles((prev) => {
            const litIdx = prev.findIndex(Boolean);
            if (litIdx === -1) return prev;
            const next = [...prev];
            next[litIdx] = false;
            return next;
          });
        }
        rafRef.current = requestAnimationFrame(detectBlow);
      };
      detectBlow();
    } catch {
      setMicError('Không thể truy cập micro. Bạn hãy bấm trực tiếp vào từng ngọn nến nhé!');
    }
  };

  return (
    <section className="glass-card">
      <div className="badge-date">
        <Flame size={15} />
        <span>Bước 2 • Ước một điều & thổi nến</span>
      </div>

      <h2 className="hero-title" style={{ fontSize: 'clamp(1.7rem, 4vw, 2.5rem)' }}>
        {litCount > 0
          ? `Hãy ước một điều cho tuổi mới, ${BIRTHDAY_CONFIG.shortName}!`
          : 'Tuyệt vời! Điều ước 23/12 sẽ thành hiện thực! 🎉'}
      </h2>

      <p className="hero-sub" style={{ marginBottom: '10px' }}>
        {litCount > 0
          ? `Còn ${litCount} ngọn nến đang cháy. Bấm vào từng ngọn nến hoặc bật Micro để thổi tắt nhé.`
          : 'Tất cả nến đã tắt! Cùng mở thiệp chúc mừng và album kỷ niệm nào.'}
      </p>

      <div className="cake-stage">
        <div className="candles-row">
          {candles.map((isLit, idx) => (
            <button
              key={idx}
              type="button"
              className="candle"
              onClick={() => blowCandle(idx)}
              aria-label={`Ngọn nến ${idx + 1}`}
              title="Bấm để thổi tắt"
            >
              <div className="wick" />
              {isLit ? <div className="flame" /> : <div className="smoke" />}
            </button>
          ))}
        </div>
        <div className="cake-top-layer" />
        <div className="cake-bottom-layer">23 • 12 • 2005</div>
        <div className="cake-plate" />
      </div>

      {micError && (
        <p style={{ color: '#fda4af', fontSize: '0.88rem', marginBottom: '10px' }}>
          {micError}
        </p>
      )}

      <div className="cake-controls">
        {litCount > 0 ? (
          <>
            <button
              type="button"
              className={`secondary-btn ${micActive ? 'listening' : ''}`}
              onClick={toggleMic}
            >
              {micActive ? <Mic size={17} /> : <MicOff size={17} />}
              <span>{micActive ? 'Đang nghe... Hãy thổi vào mic!' : 'Thổi bằng Micro'}</span>
            </button>

            <button type="button" className="secondary-btn" onClick={blowAll}>
              <Wind size={17} />
              <span>Thổi tất cả</span>
            </button>
          </>
        ) : (
          <>
            <button type="button" className="secondary-btn" onClick={relightAll}>
              <Flame size={17} />
              <span>Thắp nến lại</span>
            </button>

            <button type="button" className="primary-btn" onClick={onComplete}>
              <span>Xem thiệp & Album ảnh</span>
              <ArrowRight size={18} />
            </button>
          </>
        )}
      </div>
    </section>
  );
}
