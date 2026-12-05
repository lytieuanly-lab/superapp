import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Play,
  RotateCcw,
  Home,
  Copy,
  Check,
  Volume2,
  VolumeX,
  Trophy,
  Gift,
  Ticket,
} from 'lucide-react';
import { ContentData } from '../types/app';

// ============================================================================
// CẤU HÌNH GAME (Có thể dễ dàng điều chỉnh tại đây)
// ============================================================================
const WIN_SCORE = 20;
const GRAVITY = 0.24;
const JUMP_FORCE = -5.6;
const PIPE_SPEED = 2.1;
const PIPE_GAP = 168;
const PIPE_SPACING = 285;
const VOUCHER_TEXT = 'Voucher 2 lít xăng';
const BRAND_NAME = 'VietinBank';
const GAME_TITLE = 'Chờ vui – Chơi hay – Nhận quà liền tay';

const LOGICAL_WIDTH = 460;
const LOGICAL_HEIGHT = 500;
const GROUND_HEIGHT = 54;
const BIRD_X = 108;
const BIRD_RADIUS = 16;
const PIPE_WIDTH = 62;

const STORAGE_HIGH_SCORE_KEY = 'vb_flappy_high_score';
const STORAGE_LATEST_VOUCHER_KEY = 'vb_flappy_latest_voucher';

interface FlappyWinPayload {
  score: number;
  voucherCode: string;
  reward: string;
  timestamp: string;
}

interface FlappyLosePayload {
  score: number;
  timestamp: string;
}

declare global {
  interface Window {
    onFlappyVoucherWin?: (payload: FlappyWinPayload) => void;
    onFlappyVoucherLose?: (payload: FlappyLosePayload) => void;
  }
}

interface StoredVoucher {
  code: string;
  reward: string;
  timestamp: string;
}

interface PipePair {
  x: number;
  topHeight: number;
  passed: boolean;
}

interface ConfettiParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vRot: number;
}

type GamePhase = 'start' | 'playing' | 'lost' | 'won';

interface FlappyVoucherGameProps {
  gameConfig: ContentData['game'];
  onGoHome: () => void;
}

export const FlappyVoucherGame: React.FC<FlappyVoucherGameProps> = ({
  gameConfig,
  onGoHome,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Mutable game engine state for 60fps loop
  const stateRef = useRef<{
    phase: GamePhase;
    birdY: number;
    birdVy: number;
    pipes: PipePair[];
    score: number;
    lastTimestamp: number;
    voucherGenerated: boolean;
    groundOffset: number;
    confetti: ConfettiParticle[];
  }>({
    phase: 'start',
    birdY: LOGICAL_HEIGHT * 0.42,
    birdVy: 0,
    pipes: [],
    score: 0,
    lastTimestamp: 0,
    voucherGenerated: false,
    groundOffset: 0,
    confetti: [],
  });

  const [phase, setPhase] = useState<GamePhase>('start');
  const [score, setScore] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_HIGH_SCORE_KEY);
      return saved ? Math.max(0, Number(saved) || 0) : 0;
    } catch {
      return 0;
    }
  });
  const [latestVoucher, setLatestVoucher] = useState<StoredVoucher | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_LATEST_VOUCHER_KEY);
      return raw ? (JSON.parse(raw) as StoredVoucher) : null;
    } catch {
      return null;
    }
  });
  const [currentVoucher, setCurrentVoucher] = useState<string>('');
  const [copiedCode, setCopiedCode] = useState<boolean>(false);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(false);
  const [isShaking, setIsShaking] = useState<boolean>(false);

  const soundEnabledRef = useRef(soundEnabled);
  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  // Subtle Web Audio sound effects (disabled by default)
  const playTone = useCallback((type: 'flap' | 'score' | 'lose' | 'win') => {
    if (!soundEnabledRef.current) return;
    try {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === 'suspended') {
        ctx.resume().catch(() => {});
      }
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      if (type === 'flap') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(520, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.start(now);
        osc.stop(now + 0.09);
      } else if (type === 'score') {
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(587.33, now);
        osc.frequency.setValueAtTime(880, now + 0.06);
        gain.gain.setValueAtTime(0.09, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now);
        osc.stop(now + 0.16);
      } else if (type === 'lose') {
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(240, now);
        osc.frequency.exponentialRampToValueAtTime(110, now + 0.25);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.start(now);
        osc.stop(now + 0.26);
      } else if (type === 'win') {
        const notes = [523.25, 659.25, 783.99, 1046.5];
        notes.forEach((freq, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'triangle';
          o.connect(g);
          g.connect(ctx.destination);
          o.frequency.setValueAtTime(freq, now + i * 0.09);
          g.gain.setValueAtTime(0.1, now + i * 0.09);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.25);
          o.start(now + i * 0.09);
          o.stop(now + i * 0.09 + 0.26);
        });
      }
    } catch {
      // Ignore audio errors
    }
  }, []);

  // Sinh mã voucher ngẫu nhiên dạng VB-XXXXXX
  const generateVoucherCode = useCallback((): string => {
    const digits = Math.floor(100000 + Math.random() * 900000);
    return `VB-${digits}`;
  }, []);

  // Sao chép mã voucher vào clipboard (không dùng alert mặc định)
  const copyVoucherCode = useCallback(
    async (codeToCopy?: string) => {
      const code = codeToCopy || currentVoucher;
      if (!code) return;
      try {
        await navigator.clipboard.writeText(code);
        setCopiedCode(true);
        setTimeout(() => setCopiedCode(false), 2200);
      } catch {
        setCopiedCode(false);
      }
    },
    [currentVoucher]
  );

  const createInitialPipes = useCallback((): PipePair[] => {
    const playableHeight = LOGICAL_HEIGHT - GROUND_HEIGHT;
    const minTop = 58;
    const maxTop = playableHeight - PIPE_GAP - 58;
    const list: PipePair[] = [];
    for (let i = 0; i < 3; i++) {
      const topHeight = minTop + Math.random() * (maxTop - minTop);
      list.push({
        x: LOGICAL_WIDTH + 90 + i * PIPE_SPACING,
        topHeight,
        passed: false,
      });
    }
    return list;
  }, []);

  const spawnConfetti = useCallback((): ConfettiParticle[] => {
    const colors = ['#D91E2A', '#005993', '#FBBF24', '#10B981', '#38BDF8'];
    return Array.from({ length: 65 }, () => ({
      x: Math.random() * LOGICAL_WIDTH,
      y: -20 - Math.random() * 140,
      vx: (Math.random() - 0.5) * 3.2,
      vy: 1.8 + Math.random() * 2.8,
      size: 6 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      rotation: Math.random() * Math.PI * 2,
      vRot: (Math.random() - 0.5) * 0.16,
    }));
  }, []);

  const updateHighScore = useCallback((newScore: number) => {
    setHighScore((prev) => {
      const best = Math.max(prev, newScore);
      try {
        localStorage.setItem(STORAGE_HIGH_SCORE_KEY, String(best));
      } catch {
        // ignore
      }
      return best;
    });
  }, []);

  // Reset toàn bộ trạng thái game cho lượt mới
  const resetGame = useCallback(() => {
    stateRef.current = {
      phase: 'start',
      birdY: LOGICAL_HEIGHT * 0.42,
      birdVy: 0,
      pipes: createInitialPipes(),
      score: 0,
      lastTimestamp: 0,
      voucherGenerated: false,
      groundOffset: 0,
      confetti: [],
    };
    setScore(0);
    setCurrentVoucher('');
    setCopiedCode(false);
    setIsShaking(false);
    setPhase('start');
  }, [createInitialPipes]);

  // Bắt đầu lượt chơi
  const startGame = useCallback(() => {
    stateRef.current = {
      phase: 'playing',
      birdY: LOGICAL_HEIGHT * 0.42,
      birdVy: JUMP_FORCE * 0.75,
      pipes: createInitialPipes(),
      score: 0,
      lastTimestamp: 0,
      voucherGenerated: false,
      groundOffset: 0,
      confetti: [],
    };
    setScore(0);
    setCurrentVoucher('');
    setCopiedCode(false);
    setIsShaking(false);
    setPhase('playing');
    playTone('flap');
  }, [createInitialPipes, playTone]);

  // Xử lý thua cuộc & gọi callback tích hợp webapp
  const endGame = useCallback(() => {
    if (stateRef.current.phase !== 'playing') return;
    stateRef.current.phase = 'lost';
    const finalScore = stateRef.current.score;
    setPhase('lost');
    setIsShaking(true);
    setTimeout(() => setIsShaking(false), 380);
    playTone('lose');
    updateHighScore(finalScore);

    if (typeof window.onFlappyVoucherLose === 'function') {
      window.onFlappyVoucherLose({
        score: finalScore,
        timestamp: new Date().toISOString(),
      });
    }
  }, [playTone, updateHighScore]);

  // Xử lý chiến thắng khi đạt 20 điểm & sinh duy nhất 1 mã voucher
  const winGame = useCallback(() => {
    if (stateRef.current.phase !== 'playing' || stateRef.current.voucherGenerated) {
      return;
    }
    stateRef.current.phase = 'won';
    stateRef.current.voucherGenerated = true;
    stateRef.current.score = WIN_SCORE;
    stateRef.current.confetti = spawnConfetti();

    const voucherCode = generateVoucherCode();
    const timestamp = new Date().toISOString();
    const voucherObj: StoredVoucher = {
      code: voucherCode,
      reward: VOUCHER_TEXT,
      timestamp,
    };

    try {
      localStorage.setItem(STORAGE_LATEST_VOUCHER_KEY, JSON.stringify(voucherObj));
    } catch {
      // ignore
    }

    setScore(WIN_SCORE);
    setCurrentVoucher(voucherCode);
    setLatestVoucher(voucherObj);
    setPhase('won');
    playTone('win');
    updateHighScore(WIN_SCORE);

    if (typeof window.onFlappyVoucherWin === 'function') {
      window.onFlappyVoucherWin({
        score: WIN_SCORE,
        voucherCode,
        reward: VOUCHER_TEXT,
        timestamp,
      });
    }
  }, [generateVoucherCode, playTone, spawnConfetti, updateHighScore]);

  // Thao tác nhảy / bay lên
  const flap = useCallback(() => {
    if (stateRef.current.phase !== 'playing') return;
    stateRef.current.birdVy = JUMP_FORCE;
    playTone('flap');
  }, [playTone]);

  // Hỗ trợ phím Space để nhảy hoặc bắt đầu
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        if (stateRef.current.phase === 'playing') {
          e.preventDefault();
          flap();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [flap]);

  // Vẽ Canvas & Game Loop chính
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = LOGICAL_WIDTH * dpr;
    canvas.height = LOGICAL_HEIGHT * dpr;

    const drawScene = () => {
      const st = stateRef.current;
      ctx.save();
      ctx.scale(dpr, dpr);

      // 1. Bầu trời gradient dịu mắt
      const skyGrad = ctx.createLinearGradient(0, 0, 0, LOGICAL_HEIGHT - GROUND_HEIGHT);
      skyGrad.addColorStop(0, '#E0F2FE');
      skyGrad.addColorStop(0.6, '#F0F9FF');
      skyGrad.addColorStop(1, '#FFFFFF');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

      // 2. Mây trắng trang trí nhẹ
      ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
      const drawCloud = (cx: number, cy: number, scale: number) => {
        ctx.beginPath();
        ctx.arc(cx, cy, 18 * scale, 0, Math.PI * 2);
        ctx.arc(cx + 16 * scale, cy - 6 * scale, 22 * scale, 0, Math.PI * 2);
        ctx.arc(cx + 34 * scale, cy, 16 * scale, 0, Math.PI * 2);
        ctx.fill();
      };
      drawCloud(70, 88, 0.9);
      drawCloud(255, 64, 1.1);
      drawCloud(390, 118, 0.8);

      // 3. Đường chân trời tòa nhà ngân hàng mờ nhẹ
      ctx.fillStyle = 'rgba(0, 89, 147, 0.06)';
      const buildings = [
        { x: 18, w: 36, h: 75 },
        { x: 64, w: 48, h: 105 },
        { x: 122, w: 34, h: 65 },
        { x: 210, w: 54, h: 115 },
        { x: 274, w: 40, h: 80 },
        { x: 350, w: 50, h: 95 },
        { x: 410, w: 38, h: 70 },
      ];
      buildings.forEach((b) => {
        ctx.fillRect(b.x, LOGICAL_HEIGHT - GROUND_HEIGHT - b.h, b.w, b.h);
      });

      // 4. Vẽ các cặp ống chướng ngại vật
      const playableHeight = LOGICAL_HEIGHT - GROUND_HEIGHT;
      st.pipes.forEach((pipe) => {
        const bottomY = pipe.topHeight + PIPE_GAP;
        const bottomHeight = playableHeight - bottomY;

        // Thân ống xanh VietinBank
        const pipeGrad = ctx.createLinearGradient(pipe.x, 0, pipe.x + PIPE_WIDTH, 0);
        pipeGrad.addColorStop(0, '#004A80');
        pipeGrad.addColorStop(0.35, '#0077C8');
        pipeGrad.addColorStop(1, '#003366');

        ctx.fillStyle = pipeGrad;
        // Ống trên
        ctx.fillRect(pipe.x, 0, PIPE_WIDTH, pipe.topHeight);
        // Đầu ống trên
        ctx.fillStyle = '#D91E2A';
        ctx.fillRect(pipe.x - 4, pipe.topHeight - 16, PIPE_WIDTH + 8, 16);

        // Ống dưới
        ctx.fillStyle = pipeGrad;
        ctx.fillRect(pipe.x, bottomY, PIPE_WIDTH, bottomHeight);
        // Đầu ống dưới
        ctx.fillStyle = '#D91E2A';
        ctx.fillRect(pipe.x - 4, bottomY, PIPE_WIDTH + 8, 16);
      });

      // 5. Vẽ mặt đất di chuyển
      const groundY = LOGICAL_HEIGHT - GROUND_HEIGHT;
      ctx.fillStyle = '#003366';
      ctx.fillRect(0, groundY, LOGICAL_WIDTH, GROUND_HEIGHT);
      ctx.fillStyle = '#D91E2A';
      ctx.fillRect(0, groundY, LOGICAL_WIDTH, 6);

      ctx.fillStyle = 'rgba(255,255,255,0.14)';
      for (let gx = -st.groundOffset; gx < LOGICAL_WIDTH + 32; gx += 32) {
        ctx.fillRect(gx, groundY + 14, 16, 4);
      }

      // 6. Vẽ nhân vật chính (Chú chim / Thẻ ngân hàng có cánh thân thiện)
      ctx.save();
      ctx.translate(BIRD_X, st.birdY);
      const tilt = Math.max(-0.42, Math.min(0.65, st.birdVy * 0.065));
      ctx.rotate(tilt);

      // Cánh nhỏ vỗ theo vận tốc
      const wingY = st.birdVy < 0 ? -4 : 3;
      ctx.fillStyle = '#FEF3C7';
      ctx.beginPath();
      ctx.ellipse(-8, wingY, 10, 6, -0.25, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#D97706';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Thân tròn mascot xanh-đỏ
      ctx.fillStyle = '#005993';
      ctx.beginPath();
      ctx.arc(0, 0, BIRD_RADIUS, 0, Math.PI * 2);
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#FFFFFF';
      ctx.stroke();

      // Dải đỏ VietinBank trên mascot
      ctx.fillStyle = '#D91E2A';
      ctx.beginPath();
      ctx.arc(0, 0, BIRD_RADIUS - 3, Math.PI * 0.85, Math.PI * 1.65);
      ctx.lineTo(0, 0);
      ctx.closePath();
      ctx.fill();

      // Mắt trắng + con ngươi
      ctx.fillStyle = '#FFFFFF';
      ctx.beginPath();
      ctx.arc(6, -4, 5.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#0F172A';
      ctx.beginPath();
      ctx.arc(7.5, -4, 2.5, 0, Math.PI * 2);
      ctx.fill();

      // Mỏ vàng thân thiện
      ctx.fillStyle = '#FBBF24';
      ctx.beginPath();
      ctx.moveTo(13, -1);
      ctx.lineTo(23, 3);
      ctx.lineTo(13, 7);
      ctx.closePath();
      ctx.fill();

      ctx.restore();

      // 7. Confetti khi chiến thắng
      if (st.phase === 'won' && st.confetti.length > 0) {
        st.confetti.forEach((p) => {
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rotation);
          ctx.fillStyle = p.color;
          ctx.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2);
          ctx.restore();
        });
      }

      ctx.restore();
    };

    const tick = (timestamp: number) => {
      const st = stateRef.current;
      if (!st.lastTimestamp) st.lastTimestamp = timestamp;
      const rawDt = (timestamp - st.lastTimestamp) / 16.6667; // Normalize to 60fps
      const dt = Math.min(rawDt, 2.2);
      st.lastTimestamp = timestamp;

      if (st.phase === 'playing') {
        // Trọng lực và vị trí nhân vật
        st.birdVy += GRAVITY * dt;
        st.birdY += st.birdVy * dt;

        // Di chuyển mặt đất
        st.groundOffset = (st.groundOffset + PIPE_SPEED * dt) % 32;

        // Cập nhật ống
        const playableHeight = LOGICAL_HEIGHT - GROUND_HEIGHT;
        const minTop = 58;
        const maxTop = playableHeight - PIPE_GAP - 58;

        for (let i = 0; i < st.pipes.length; i++) {
          const pipe = st.pipes[i];
          pipe.x -= PIPE_SPEED * dt;

          // Tính điểm khi vượt qua ống
          if (!pipe.passed && pipe.x + PIPE_WIDTH < BIRD_X - BIRD_RADIUS) {
            pipe.passed = true;
            if (st.score < WIN_SCORE) {
              st.score += 1;
              setScore(st.score);
              if (st.score >= WIN_SCORE) {
                winGame();
                break;
              } else {
                playTone('score');
              }
            }
          }
        }

        // Tái sử dụng ống đi qua màn hình
        if (st.pipes.length > 0 && st.pipes[0].x + PIPE_WIDTH < -10) {
          const lastX = st.pipes[st.pipes.length - 1].x;
          st.pipes.shift();
          st.pipes.push({
            x: lastX + PIPE_SPACING,
            topHeight: minTop + Math.random() * (maxTop - minTop),
            passed: false,
          });
        }

        // Kiểm tra va chạm (sử dụng hitbox hơi nhỏ hơn hình vẽ một chút để thân thiện)
        if (st.phase === 'playing') {
          const hitRadius = BIRD_RADIUS - 3;
          // Va chạm trần hoặc mặt đất
          if (
            st.birdY - hitRadius <= 0 ||
            st.birdY + hitRadius >= LOGICAL_HEIGHT - GROUND_HEIGHT
          ) {
            endGame();
          } else {
            // Va chạm ống
            for (const pipe of st.pipes) {
              const withinX =
                BIRD_X + hitRadius > pipe.x &&
                BIRD_X - hitRadius < pipe.x + PIPE_WIDTH;
              if (withinX) {
                const hitTop = st.birdY - hitRadius < pipe.topHeight;
                const hitBottom = st.birdY + hitRadius > pipe.topHeight + PIPE_GAP;
                if (hitTop || hitBottom) {
                  endGame();
                  break;
                }
              }
            }
          }
        }
      } else if (st.phase === 'won') {
        // Cập nhật confetti nhẹ nhàng
        st.confetti.forEach((p) => {
          p.x += p.vx * dt;
          p.y += p.vy * dt;
          p.rotation += p.vRot * dt;
          if (p.y > LOGICAL_HEIGHT + 20) {
            p.y = -15;
            p.x = Math.random() * LOGICAL_WIDTH;
          }
        });
      }

      drawScene();
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [endGame, playTone, winGame]);

  const getEncouragement = (currentScore: number): string => {
    if (currentScore >= WIN_SCORE) return gameConfig.encouragements.at20;
    if (currentScore >= 15) return gameConfig.encouragements.from15to19;
    if (currentScore >= 10) return gameConfig.encouragements.from10to14;
    if (currentScore >= 5) return gameConfig.encouragements.from5to9;
    return gameConfig.encouragements.under5;
  };

  const progressPercent = Math.min(100, Math.round((score / WIN_SCORE) * 100));

  return (
    <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8 pt-6 md:pt-8 space-y-6">
      {/* Page Intro */}
      <div className="border-b border-slate-200 pb-4 flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
        <div>
          <p className="text-xs font-semibold text-[#D91E2A]">
            {BRAND_NAME} · Mini Game Giải Trí Tại Quầy
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-[#0F172A] tracking-tight">
            {GAME_TITLE}
          </h1>
        </div>
        <div className="flex items-center gap-4 text-xs sm:text-sm font-semibold text-slate-700">
          <span className="inline-flex items-center gap-1.5 tabular-nums">
            <Trophy className="h-4 w-4 text-amber-500" />
            <span>
              {gameConfig.highScoreLabel}: {highScore}/{WIN_SCORE}
            </span>
          </span>
          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-700 transition-colors min-h-[40px]"
          >
            {soundEnabled ? (
              <>
                <Volume2 className="h-4 w-4 text-[#005993]" />
                <span>Âm thanh: Bật</span>
              </>
            ) : (
              <>
                <VolumeX className="h-4 w-4 text-slate-400" />
                <span>Âm thanh: Tắt</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Scoped Game Container */}
      <div
        id="flappy-voucher-game"
        className={`grid grid-cols-1 lg:grid-cols-12 gap-6 items-start select-none ${
          isShaking ? 'vb-game-shake' : ''
        }`}
        style={{ touchAction: 'manipulation' }}
      >
        {/* Canvas Stage */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="w-full max-w-[460px] rounded-2xl border border-slate-200 bg-white p-3 shadow-sm space-y-3">
            {/* HUD Progress & Score */}
            <div className="space-y-2 px-1">
              <div className="flex items-center justify-between text-xs sm:text-sm font-bold">
                <span className="font-mono text-[#003366] tabular-nums">
                  Điểm: {score}/{WIN_SCORE}
                </span>
                <span className="text-[#005993]">{getEncouragement(score)}</span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#005993] to-[#D91E2A] transition-all duration-200"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
            </div>

            {/* Canvas Viewport + Overlays */}
            <div
              className="relative w-full overflow-hidden rounded-xl border border-slate-200 bg-sky-50"
              style={{ aspectRatio: `${LOGICAL_WIDTH} / ${LOGICAL_HEIGHT}` }}
            >
              <canvas
                ref={canvasRef}
                onPointerDown={(e) => {
                  if (phase === 'playing') {
                    e.preventDefault();
                    flap();
                  }
                }}
                className="block h-full w-full cursor-pointer"
                style={{ touchAction: 'none' }}
              />

              {/* Start Overlay */}
              {phase === 'start' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#003366]/55 backdrop-blur-[2px] p-6 text-center text-white">
                  <div className="w-full max-w-xs rounded-2xl bg-white p-6 text-[#0F172A] shadow-xl space-y-4">
                    <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-[#EEF5FB] text-[#D91E2A]">
                      <Gift className="h-6 w-6" />
                    </div>
                    <div className="space-y-1.5">
                      <h2 className="text-lg font-extrabold text-[#003366]">
                        {gameConfig.title}
                      </h2>
                      <p className="text-sm text-slate-600 leading-relaxed">
                        {gameConfig.subtitle}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={startGame}
                      className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#D91E2A] hover:bg-[#B81620] active:scale-[0.98] px-5 py-3.5 text-base font-bold text-white transition-all min-h-[48px]"
                    >
                      <Play className="h-5 w-5 fill-current" />
                      <span>{gameConfig.startButton}</span>
                    </button>
                    <p className="text-xs font-medium text-slate-500">
                      {gameConfig.controlHint}
                    </p>
                  </div>
                </div>
              )}

              {/* Lose Overlay */}
              {phase === 'lost' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-slate-900/55 backdrop-blur-[2px] p-5 text-center">
                  <div className="w-full max-w-xs rounded-2xl bg-white p-6 text-[#0F172A] shadow-xl space-y-4">
                    <div className="space-y-1.5">
                      <p className="text-base font-extrabold text-[#D91E2A]">
                        {gameConfig.loseTitle} {score}/{WIN_SCORE} thử thách
                      </p>
                      <p className="text-sm text-slate-600">{gameConfig.loseSubtitle}</p>
                    </div>
                    <div className="space-y-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => {
                          resetGame();
                          startGame();
                        }}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#005993] hover:bg-[#004473] active:scale-[0.98] px-5 py-3.5 text-sm font-bold text-white transition-all min-h-[46px]"
                      >
                        <RotateCcw className="h-4 w-4" />
                        <span>{gameConfig.retryButton}</span>
                      </button>
                      <button
                        type="button"
                        onClick={onGoHome}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-5 py-3 text-sm font-semibold text-slate-700 transition-colors min-h-[44px]"
                      >
                        <Home className="h-4 w-4" />
                        <span>{gameConfig.homeButton}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* Win Overlay */}
              {phase === 'won' && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#003366]/45 backdrop-blur-[2px] p-4 text-center">
                  <div className="w-full max-w-sm rounded-2xl bg-white p-5 sm:p-6 text-[#0F172A] shadow-2xl space-y-4 border-2 border-amber-300">
                    <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-xl bg-amber-100 text-amber-600">
                      <Trophy className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                      <h2 className="text-xl font-extrabold text-[#003366]">
                        {gameConfig.winTitle}
                      </h2>
                      <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                        Bạn đã vượt qua {WIN_SCORE} thử thách và đủ điều kiện nhận{' '}
                        <strong className="text-[#D91E2A]">{VOUCHER_TEXT.toLowerCase()}</strong>.
                      </p>
                    </div>

                    <div className="rounded-xl bg-[#EEF5FB] border border-[#005993]/30 px-4 py-3 space-y-1">
                      <span className="text-[11px] font-semibold text-[#005993] uppercase tracking-wider block">
                        Mã nhận quà của Quý khách
                      </span>
                      <span className="font-mono text-2xl font-extrabold tracking-widest text-[#D91E2A] select-all">
                        {currentVoucher}
                      </span>
                    </div>

                    <p className="text-xs font-medium text-slate-600 leading-relaxed">
                      {gameConfig.winInstruction}
                    </p>

                    <div className="grid grid-cols-2 gap-2.5 pt-1">
                      <button
                        type="button"
                        onClick={() => copyVoucherCode(currentVoucher)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#005993] hover:bg-[#004473] px-3 py-3 text-xs sm:text-sm font-bold text-white transition-colors min-h-[46px]"
                      >
                        {copiedCode ? (
                          <>
                            <Check className="h-4 w-4" />
                            <span>{gameConfig.copiedCodeButton}</span>
                          </>
                        ) : (
                          <>
                            <Copy className="h-4 w-4" />
                            <span>{gameConfig.copyCodeButton}</span>
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          resetGame();
                          startGame();
                        }}
                        className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#D91E2A] hover:bg-[#B81620] px-3 py-3 text-xs sm:text-sm font-bold text-white transition-colors min-h-[46px]"
                      >
                        <RotateCcw className="h-4 w-4" />
                        <span>{gameConfig.retryButton}</span>
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Side Rules & Latest Voucher Panel */}
        <div className="lg:col-span-5 space-y-4">
          {/* Latest Voucher Saved in localStorage */}
          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
            <div className="flex items-center gap-2 text-sm font-bold text-[#003366]">
              <Ticket className="h-4 w-4 text-[#D91E2A]" />
              <span>{gameConfig.latestVoucherLabel}</span>
            </div>

            {latestVoucher ? (
              <div className="rounded-xl bg-[#F8FAFC] border border-slate-200 p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-lg font-extrabold text-[#D91E2A] tracking-wider">
                    {latestVoucher.code}
                  </span>
                  <button
                    type="button"
                    onClick={() => copyVoucherCode(latestVoucher.code)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-semibold text-slate-700"
                  >
                    <Copy className="h-3.5 w-3.5" />
                    <span>Sao chép</span>
                  </button>
                </div>
                <p className="text-xs text-slate-600">
                  Phần thưởng: <strong className="text-slate-800">{latestVoucher.reward}</strong>
                </p>
                <p className="text-[11px] text-slate-400">
                  Cấp lúc: {new Date(latestVoucher.timestamp).toLocaleString('vi-VN')}
                </p>
              </div>
            ) : (
              <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
                Chưa có mã quà tặng nào được lưu. Vượt qua {WIN_SCORE} chướng ngại vật để nhận ngay{' '}
                <strong>{VOUCHER_TEXT}</strong>.
              </p>
            )}
          </div>

          {/* How to Play */}
          <div className="rounded-2xl bg-white border border-slate-200 p-5 space-y-3">
            <h3 className="text-sm font-bold text-[#0F172A]">Hướng dẫn nhanh</h3>
            <ul className="space-y-2 text-xs sm:text-sm text-slate-600 leading-relaxed">
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#005993] shrink-0" />
                <span>Chạm vào màn hình, nhấn chuột hoặc nhấn phím Space để nhân vật bay lên.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#005993] shrink-0" />
                <span>Mỗi lần vượt qua 1 cặp cột, Quý khách được cộng 1 điểm.</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-[#D91E2A] shrink-0" />
                <span>Đạt đủ 20/20 điểm, hệ thống tự động cấp mã quà tặng để xuất trình cho giao dịch viên tại quầy.</span>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};
