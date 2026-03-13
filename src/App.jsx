import React, { useState, useEffect, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  onAuthStateChanged,
  signInAnonymously,
  signInWithCustomToken,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  serverTimestamp,
  doc,
  deleteDoc,
} from 'firebase/firestore';
import {
  Trophy,
  ArrowRight,
  RefreshCcw,
  LogOut,
  CheckCircle2,
  XCircle,
  Clock,
  Star,
  Play,
  Settings,
  X,
  MousePointer2,
} from 'lucide-react';

// --- 1. FIREBASE SETUP ---
const canvasConfig =
  typeof __firebase_config !== 'undefined' && __firebase_config
    ? JSON.parse(__firebase_config)
    : null;

// Cấu hình Firebase gốc của bạn
const fallbackConfig = {
  apiKey: 'AIzaSyCTsk7WdhLH0Dtyu7lHtHrirHneIyE-Pjw',
  authDomain: 'dondep-34d77.firebaseapp.com',
  projectId: 'dondep-34d77',
  storageBucket: 'dondep-34d77.firebasestorage.app',
  messagingSenderId: '2643044467',
  appId: '1:2643044467:web:e3f45925a6c31804df2206',
  measurementId: 'G-08VR3Z9076',
};

const firebaseConfig = canvasConfig || fallbackConfig;

// Khởi tạo Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'don-nha-co-tam-app';

// --- 2. GAME DATA ---
const ALL_ITEMS = [
  {
    id: 'choi',
    name: 'Cái chổi',
    emoji: '🧹',
    imgUrl: 'https://img.icons8.com/color/144/broom.png',
    isCleaning: true,
  },
  {
    id: 'xo',
    name: 'Xô nước',
    emoji: '🪣',
    imgUrl: 'https://img.icons8.com/color/144/bucket.png',
    isCleaning: true,
  },
  {
    id: 'gangtay',
    name: 'Găng tay',
    emoji: '🧤',
    imgUrl: 'https://img.icons8.com/color/144/mitten.png',
    isCleaning: true,
  },
  {
    id: 'nuoclau',
    name: 'Nước lau sàn',
    emoji: '🧴',
    imgUrl: 'https://img.icons8.com/color/144/spray.png',
    isCleaning: true,
  },
  {
    id: 'mayhutbui',
    name: 'Máy hút bụi',
    emoji: '🌪️',
    imgUrl: 'https://img.icons8.com/color/144/vacuum-cleaner.png',
    isCleaning: true,
  },
  {
    id: 'khanlau',
    name: 'Khăn lau',
    emoji: '🧽',
    imgUrl: 'https://img.icons8.com/color/144/sponge.png',
    isCleaning: true,
  },
  {
    id: 'tapde',
    name: 'Tạp dề',
    emoji: '🎽',
    imgUrl: 'https://img.icons8.com/color/144/apron.png',
    isCleaning: true,
  },
  {
    id: 'oto',
    name: 'Ô tô đồ chơi',
    emoji: '🚗',
    imgUrl: 'https://img.icons8.com/color/144/car.png',
    isCleaning: false,
  },
  {
    id: 'gaubong',
    name: 'Gấu bông',
    emoji: '🧸',
    imgUrl: 'https://img.icons8.com/color/144/teddy-bear.png',
    isCleaning: false,
  },
  {
    id: 'kẹo',
    name: 'Kẹo ngọt',
    emoji: '🍬',
    imgUrl: 'https://img.icons8.com/color/144/candy.png',
    isCleaning: false,
  },
  {
    id: 'bong',
    name: 'Quả bóng',
    emoji: '⚽',
    imgUrl: 'https://img.icons8.com/color/144/soccer-ball.png',
    isCleaning: false,
  },
  {
    id: 'sach',
    name: 'Quyển truyện',
    emoji: '📚',
    imgUrl: 'https://img.icons8.com/color/144/book.png',
    isCleaning: false,
  },
];

// ==========================================
// KHU VỰC THAY ẢNH NHÂN VẬT VINH DANH CỦA BẠN
const ANH_HANG_1 = 'https://img.icons8.com/3d-fluency/256/student-female.png';
const ANH_HANG_2 = 'https://img.icons8.com/3d-fluency/256/student-male.png';
const ANH_HANG_3 = 'https://img.icons8.com/3d-fluency/256/boy-front-color.png';
// ==========================================

// --- 3. REUSABLE UI COMPONENTS ---
const WaygroundBg = ({ children, hideNav = false, onLogout }) => (
  <div className="min-h-screen bg-[#3B132B] font-nunito text-white flex flex-col relative overflow-hidden">
    <svg
      className="absolute top-0 left-0 w-full h-full pointer-events-none opacity-20"
      preserveAspectRatio="none"
    >
      <path
        d="M-100 300 C 150 100, 300 600, 600 200 S 1000 800, 1500 300"
        fill="transparent"
        stroke="#F01588"
        strokeWidth="2"
      />
      <path
        d="M-50 800 C 200 850, 400 300, 800 500 S 1200 100, 1800 600"
        fill="transparent"
        stroke="#F0E5D1"
        strokeWidth="1"
      />
      <circle
        cx="20%"
        cy="40%"
        r="250"
        fill="transparent"
        stroke="#F01588"
        strokeWidth="1"
      />
    </svg>

    {!hideNav && (
      <header className="flex items-center justify-between px-6 py-4 relative z-10 border-b border-white/5">
        <div className="flex items-center gap-8">
          <div className="flex flex-col">
            <div className="flex items-center gap-1">
              <div className="flex gap-[2px]">
                <div className="w-2 h-5 bg-[#F01588] rounded-sm transform -skew-x-12"></div>
                <div className="w-2 h-6 bg-[#F01588] rounded-sm transform -skew-x-12"></div>
                <div className="w-2 h-4 bg-[#F01588] rounded-sm transform -skew-x-12"></div>
              </div>
              <span className="text-[#F01588] font-black text-2xl tracking-tighter ml-1">
                CÔTẤM.APP
              </span>
            </div>
            <span className="text-[10px] text-gray-300 ml-8 tracking-widest uppercase">
              Hoạt động lớp học 1A4
            </span>
          </div>
        </div>

        <div className="flex items-center gap-6">
          {onLogout && (
            <button
              onClick={onLogout}
              className="flex items-center gap-2 text-sm font-bold bg-white/10 px-3 py-2 rounded-lg hover:bg-white/20 transition-colors"
            >
              <LogOut size={16} /> Thoát
            </button>
          )}
        </div>
      </header>
    )}

    <div className="relative z-10 flex-1 flex flex-col h-full">{children}</div>
  </div>
);

export default function App() {
  const [user, setUser] = useState(null);
  const [role, setRole] = useState(null);
  const [studentName, setStudentName] = useState('');

  // Game State
  const [gameState, setGameState] = useState('start');
  const [gameItems, setGameItems] = useState([]);
  const [score, setScore] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [timeLeft, setTimeLeft] = useState(15);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Custom Drag & Drop State
  const [dragState, setDragState] = useState({
    isDragging: false,
    index: null,
    x: 0,
    y: 0,
  });
  const [basketFlash, setBasketFlash] = useState(null);
  const [imgErrors, setImgErrors] = useState({});
  const [basketError, setBasketError] = useState(false);

  // Teacher State
  const [classResults, setClassResults] = useState([]);
  const hasSubmittedRef = useRef(false);
  const [authError, setAuthError] = useState('');

  // --- TỰ ĐỘNG CHÈN TAILWIND CSS ĐỂ SỬA LỖI TRẮNG GIAO DIỆN TRÊN STACKBLITZ ---
  useEffect(() => {
    if (!document.getElementById('tailwind-cdn')) {
      const script = document.createElement('script');
      script.id = 'tailwind-cdn';
      script.src = 'https://cdn.tailwindcss.com';
      document.head.appendChild(script);
    }
  }, []);

  // --- FIREBASE AUTH ---
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (
          typeof __initial_auth_token !== 'undefined' &&
          __initial_auth_token
        ) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else {
          await signInAnonymously(auth);
        }
      } catch (error) {
        console.error('Lỗi đăng nhập ẩn danh Firebase:', error);
        if (
          error.code === 'auth/configuration-not-found' ||
          error.code === 'auth/admin-restricted-operation'
        ) {
          setAuthError(
            'Bạn cần phải bật chế độ Đăng nhập Ẩn danh (Anonymous) cho dự án này. Hãy vào Firebase Console -> Authentication -> Sign-in method để bật nhé!'
          );
        } else {
          setAuthError('Đã xảy ra lỗi kết nối Firebase: ' + error.message);
        }
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, setUser);
    return () => unsubscribe();
  }, []);

  // --- FETCH TEACHER DATA & SORT ---
  useEffect(() => {
    if (!user || role !== 'teacher' || !db) return;

    try {
      const scoresRef = collection(
        db,
        'artifacts',
        appId,
        'public',
        'data',
        'scores'
      );
      const unsubscribe = onSnapshot(
        scoresRef,
        (snapshot) => {
          const results = snapshot.docs.map((doc) => ({
            id: doc.id,
            ...doc.data(),
          }));
          results.sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            if (a.timeElapsed !== b.timeElapsed)
              return a.timeElapsed - b.timeElapsed;
            return a.mistakes - b.mistakes;
          });
          setClassResults(results);
        },
        (error) => {
          console.error('Lỗi lấy điểm số:', error);
          if (error.code === 'permission-denied') {
            setAuthError(
              'Quyền truy cập bị từ chối. Hãy vào Firebase Console -> Firestore Database -> Rules và cho phép đọc/ghi (Test mode).'
            );
          }
        }
      );

      return () => unsubscribe();
    } catch (error) {
      console.error('Lỗi khi tạo listener cho Firestore:', error);
    }
  }, [user, role]);

  // --- DELETE SCORE ---
  const handleDeleteScore = async (scoreId) => {
    if (!db) return;
    try {
      // Gọi lệnh xóa trực tiếp từ Firebase Firestore
      await deleteDoc(
        doc(db, 'artifacts', appId, 'public', 'data', 'scores', scoreId)
      );
    } catch (error) {
      console.error('Lỗi khi xóa kết quả:', error);
    }
  };

  // --- 15 SECONDS TIMER LOGIC ---
  useEffect(() => {
    let timer;
    if (gameState === 'playing' && timeLeft > 0) {
      timer = setInterval(() => setTimeLeft((prev) => prev - 1), 1000);
    } else if (gameState === 'playing' && timeLeft === 0) {
      setGameState('end');
    }
    return () => clearInterval(timer);
  }, [gameState, timeLeft]);

  // --- SUBMIT SCORE WHEN GAME ENDS ---
  useEffect(() => {
    const submitScore = async () => {
      if (
        gameState === 'end' &&
        role === 'student' &&
        user &&
        !hasSubmittedRef.current &&
        db
      ) {
        hasSubmittedRef.current = true;
        setIsSubmitting(true);
        const timeElapsed = 15 - timeLeft;

        try {
          const scoresRef = collection(
            db,
            'artifacts',
            appId,
            'public',
            'data',
            'scores'
          );
          await addDoc(scoresRef, {
            studentName: studentName || 'Học sinh ẩn danh',
            score: score,
            mistakes: mistakes,
            timeElapsed: timeElapsed,
            timestamp: serverTimestamp(),
            userId: user.uid,
          });
        } catch (error) {
          console.error('Lỗi khi lưu điểm:', error);
          if (error.code === 'permission-denied') {
            // Log lỗi để biết chứ không được dùng alert trong iframe
            console.error(
              'Không thể nộp bài vì Firebase đang chặn quyền (Rules chưa mở Test mode).'
            );
          }
        } finally {
          setIsSubmitting(false);
        }
      }
    };
    submitScore();
  }, [gameState, role, user, score, mistakes, studentName, timeLeft]);

  // --- GAME LOGIC ---
  const startGame = () => {
    const cleaningItems = ALL_ITEMS.filter((i) => i.isCleaning)
      .sort(() => 0.5 - Math.random())
      .slice(0, 5);
    const distractorItems = ALL_ITEMS.filter((i) => !i.isCleaning)
      .sort(() => 0.5 - Math.random())
      .slice(0, 4);

    const combined = [...cleaningItems, ...distractorItems]
      .sort(() => 0.5 - Math.random())
      .map((item) => ({
        ...item,
        status: 'idle',
      }));

    setGameItems(combined);
    setScore(0);
    setMistakes(0);
    setTimeLeft(15);
    hasSubmittedRef.current = false;
    setGameState('playing');
  };

  // --- CUSTOM DRAG & DROP EVENT HANDLERS ---
  const handlePointerDown = (e, index) => {
    if (gameItems[index].status !== 'idle' || timeLeft === 0) return;

    setDragState({
      isDragging: true,
      index,
      x: e.clientX,
      y: e.clientY,
    });
  };

  const handlePointerMove = (e) => {
    if (!dragState.isDragging) return;
    setDragState((prev) => ({ ...prev, x: e.clientX, y: e.clientY }));
  };

  const handlePointerUp = (e) => {
    if (!dragState.isDragging) return;

    const overlay = document.getElementById('drag-overlay');
    if (overlay) overlay.style.visibility = 'hidden';

    const dropTarget = document.elementFromPoint(e.clientX, e.clientY);

    if (overlay) overlay.style.visibility = 'visible';

    const isBasket = dropTarget && dropTarget.closest('.drop-zone-basket');

    if (isBasket) {
      const item = gameItems[dragState.index];
      if (item.isCleaning) {
        const newItems = [...gameItems];
        newItems[dragState.index].status = 'correct';
        setGameItems(newItems);
        setScore((prev) => prev + 10);
        setBasketFlash('correct');
        setTimeout(() => setBasketFlash(null), 600);
      } else {
        const newItems = [...gameItems];
        newItems[dragState.index].status = 'wrong';
        setGameItems(newItems);
        setMistakes((prev) => prev + 1);
        setScore((prev) => Math.max(0, prev - 5));
        setBasketFlash('wrong');

        setTimeout(() => {
          setBasketFlash(null);
          setGameItems((current) => {
            const resetItems = [...current];
            if (resetItems[dragState.index]) {
              resetItems[dragState.index].status = 'idle';
            }
            return resetItems;
          });
        }, 800);
      }
    }

    setDragState({ isDragging: false, index: null, x: 0, y: 0 });
  };

  // --- RENDERERS ---

  if (authError) {
    return (
      <div className="min-h-screen bg-[#3B132B] text-white flex flex-col items-center justify-center p-6 text-center font-nunito">
        <div className="bg-red-500/20 p-8 rounded-3xl border-2 border-red-500 max-w-2xl shadow-2xl">
          <h1 className="text-3xl font-black mb-4 text-red-400">
            ⚠️ Lỗi Cấu Hình Firebase
          </h1>
          <p className="text-lg mb-6 leading-relaxed font-bold">{authError}</p>
          <div className="bg-black/30 p-6 rounded-xl text-left border border-white/10">
            <h3 className="font-bold text-[#F01588] mb-2 uppercase text-sm">
              Hướng dẫn sửa lỗi trên StackBlitz:
            </h3>
            <ol className="list-decimal pl-5 space-y-2 text-sm text-gray-300">
              <li>Mở Firebase Console dự án của bạn.</li>
              <li>
                Vào mục <strong>Authentication</strong>, chọn tab{' '}
                <strong>Sign-in method</strong>.
              </li>
              <li>
                Thêm nhà cung cấp mới và chọn <strong>Anonymous</strong> (Ẩn
                danh), bật Enable và Lưu lại.
              </li>
              <li>
                Vào mục <strong>Firestore Database</strong>, chọn tab{' '}
                <strong>Rules</strong>.
              </li>
              <li>
                Đổi <code>allow read, write: if false;</code> thành{' '}
                <code>allow read, write: if true;</code> để cho phép học sinh
                gửi điểm.
              </li>
            </ol>
          </div>
          <button
            onClick={() => window.location.reload()}
            className="mt-8 bg-white text-red-600 px-6 py-3 rounded-xl font-bold hover:bg-gray-100 transition-colors shadow-lg"
          >
            Tải lại trang sau khi đã sửa
          </button>
        </div>
      </div>
    );
  }

  const renderRoleSelection = () => (
    <WaygroundBg>
      <main className="flex-1 flex flex-col items-center justify-center text-center p-6 px-4 md:px-8 mt-[-5vh] relative">
        <h1 className="text-[4rem] md:text-[6rem] mb-6 text-[#F0E5D1] leading-none font-be tracking-tight drop-shadow-lg">
          DỌN NHÀ <br className="md:hidden" />
          CÙNG TẤM
        </h1>
        <p className="text-lg md:text-xl text-white/90 max-w-2xl mb-12 font-medium">
          Thời gian có hạn! Hãy nhanh tay phân loại đồ dùng vệ sinh nhà cửa giúp
          cô Tấm dọn dẹp thật nhanh nhé.
        </p>

        <div className="flex flex-col items-center gap-5 w-full">
          <button
            onClick={() => setRole('student')}
            className="bg-[#F01588] hover:bg-[#d11075] text-white px-12 py-6 rounded-2xl flex flex-col items-center justify-center transition-transform hover:scale-105 shadow-[0_0_30px_rgba(240,21,136,0.5)] w-full max-w-sm border-2 border-[#ff47a5]"
          >
            <span className="text-3xl font-black uppercase tracking-wider">
              Vào chơi ngay
            </span>
          </button>
        </div>

        <button
          onClick={() => setRole('teacher')}
          className="absolute bottom-6 right-6 md:bottom-10 md:right-10 bg-black/20 hover:bg-black/50 text-white/50 hover:text-white px-4 py-2 rounded-xl flex items-center justify-center gap-2 transition-all backdrop-blur-md border border-white/5"
        >
          <Settings size={18} />
          <span className="text-xs font-bold uppercase tracking-wider">
            Giáo Viên
          </span>
        </button>
      </main>
    </WaygroundBg>
  );

  const renderStudentLogin = () => (
    <WaygroundBg onLogout={() => setRole(null)}>
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="bg-white p-8 md:p-10 rounded-3xl shadow-2xl max-w-md w-full text-center text-[#3B132B] transform transition-all">
          <div className="bg-[#3B132B] w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-lg transform -rotate-6">
            <Play size={32} className="text-[#F01588]" fill="currentColor" />
          </div>
          <h2 className="text-3xl font-black mb-2 font-be">Sẵn sàng chưa?</h2>
          <p className="text-gray-500 font-bold mb-8">
            Nhập tên của em để bắt đầu thử thách 15 giây!
          </p>

          <input
            type="text"
            value={studentName}
            onChange={(e) => setStudentName(e.target.value)}
            placeholder="Tên của em là..."
            className="w-full p-4 rounded-xl border-2 border-gray-200 text-center text-xl font-bold mb-6 focus:border-[#F01588] focus:ring-4 focus:ring-[#F01588]/20 focus:outline-none transition-all font-nunito"
            autoFocus
          />
          <button
            onClick={startGame}
            disabled={!studentName.trim()}
            className="w-full py-4 bg-[#F01588] text-white rounded-xl font-black text-xl transition-all hover:bg-[#d11075] hover:shadow-[0_0_15px_rgba(240,21,136,0.5)] disabled:opacity-50 disabled:shadow-none flex items-center justify-center gap-2 uppercase tracking-wide"
          >
            Bắt đầu <ArrowRight size={24} />
          </button>
        </div>
      </div>
    </WaygroundBg>
  );

  const renderGame = () => (
    <WaygroundBg hideNav>
      <div
        className="flex-1 flex flex-col p-2 md:p-4 w-full h-full relative"
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        {/* Game Header */}
        <div className="flex justify-between items-center bg-black/30 backdrop-blur-md p-3 md:p-4 rounded-2xl mb-4 border border-white/10 shadow-lg flex-shrink-0 z-10 mx-auto max-w-5xl w-full">
          <div
            className={`flex items-center gap-2 px-4 py-2 rounded-xl font-bold transition-colors ${
              timeLeft <= 5
                ? 'bg-red-500 animate-pulse text-white'
                : 'bg-white/10 text-[#F0E5D1]'
            }`}
          >
            <Clock size={24} />
            <span className="text-2xl font-black w-8 text-center">
              {timeLeft}s
            </span>
          </div>
          <div className="text-center">
            <p className="text-[#F0E5D1] font-bold text-xs md:text-sm uppercase tracking-wider opacity-80 flex items-center justify-center gap-1">
              <MousePointer2 size={14} /> Kéo đồ vào giỏ nhé!
            </p>
            <p className="font-be text-lg md:text-2xl tracking-tight hidden md:block">
              Chỉ dọn những đồ lau dọn
            </p>
          </div>
          <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl font-bold">
            <Star size={24} className="text-[#F01588]" fill="currentColor" />
            <span className="text-2xl font-black">{score}</span>
          </div>
        </div>

        {/* LỚP OVERLAY BÁM THEO TAY (HIỂN THỊ ẢNH ĐANG KÉO) */}
        {dragState.isDragging && (
          <div
            id="drag-overlay"
            className="fixed pointer-events-none z-50 transform -translate-x-1/2 -translate-y-1/2"
            style={{ left: dragState.x, top: dragState.y }}
          >
            {!imgErrors[gameItems[dragState.index].id] ? (
              <img
                src={gameItems[dragState.index].imgUrl}
                className="w-28 h-28 md:w-36 md:h-36 drop-shadow-[0_20px_20px_rgba(0,0,0,0.6)] scale-110 transition-transform"
                alt="Dragging"
                onError={() =>
                  setImgErrors((prev) => ({
                    ...prev,
                    [gameItems[dragState.index].id]: true,
                  }))
                }
              />
            ) : (
              <div className="w-28 h-28 md:w-36 md:h-36 flex items-center justify-center text-7xl md:text-8xl drop-shadow-[0_20px_20px_rgba(0,0,0,0.6)] scale-110 transition-transform">
                {gameItems[dragState.index].emoji}
              </div>
            )}
          </div>
        )}

        {/* KHU VỰC CÁC MÓN ĐỒ (Phía trên) */}
        <div className="flex-1 max-w-5xl mx-auto w-full">
          <div className="grid grid-cols-3 md:grid-cols-5 gap-2 md:gap-4 content-start">
            {gameItems.map((item, index) => {
              if (item.status === 'correct') {
                return (
                  <div key={index} className="aspect-square opacity-0"></div>
                );
              }

              const isBeingDragged =
                dragState.isDragging && dragState.index === index;

              return (
                <div
                  key={index}
                  onPointerDown={(e) => handlePointerDown(e, index)}
                  className={`
                    relative aspect-square flex flex-col items-center justify-center rounded-3xl transition-all duration-200 cursor-grab select-none
                    ${
                      isBeingDragged
                        ? 'opacity-20 scale-95'
                        : 'bg-white hover:-translate-y-1 shadow-[0_6px_0_#d1d5db] border-2 border-gray-100'
                    }
                    ${
                      item.status === 'wrong'
                        ? 'bg-[#f87171] border-4 border-[#ef4444] animate-shake shadow-inner'
                        : ''
                    }
                  `}
                  style={{ touchAction: 'none' }}
                >
                  <div className="w-1/2 h-1/2 md:w-3/5 md:h-3/5 mb-1 relative flex items-center justify-center pointer-events-none">
                    {!imgErrors[item.id] ? (
                      <img
                        src={item.imgUrl}
                        alt={item.name}
                        className="w-full h-full object-contain drop-shadow-xl pointer-events-none"
                        onError={() =>
                          setImgErrors((prev) => ({ ...prev, [item.id]: true }))
                        }
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-5xl md:text-6xl drop-shadow-xl pointer-events-none">
                        {item.emoji}
                      </div>
                    )}
                  </div>
                  <span
                    className={`font-black text-xs md:text-sm px-1 text-center leading-tight pointer-events-none ${
                      item.status === 'idle' ? 'text-[#3B132B]' : 'text-white'
                    }`}
                  >
                    {item.name}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* KHU VỰC GIỎ ĐỒ BÊN DƯỚI */}
        <div className="flex-shrink-0 w-full flex flex-col items-center justify-end pb-4 pt-2">
          <div
            className={`drop-zone-basket relative transition-transform duration-300 flex justify-center w-full max-w-[280px] md:max-w-[320px] 
              ${
                basketFlash === 'correct'
                  ? 'scale-110'
                  : basketFlash === 'wrong'
                  ? 'animate-shake'
                  : 'hover:scale-105'
              }`}
          >
            {basketFlash === 'correct' && (
              <div className="absolute inset-0 bg-[#4ade80] rounded-full blur-[50px] opacity-80 z-[-1]"></div>
            )}
            {basketFlash === 'wrong' && (
              <div className="absolute inset-0 bg-[#ef4444] rounded-full blur-[50px] opacity-80 z-[-1]"></div>
            )}

            {!basketError ? (
              <img
                src="https://img.icons8.com/3d-fluency/256/shopping-basket-2.png"
                alt="Basket"
                className="w-48 h-48 md:w-60 md:h-60 object-contain drop-shadow-[0_25px_25px_rgba(0,0,0,0.6)]"
                draggable="false"
                onError={() => setBasketError(true)}
              />
            ) : (
              <div className="w-48 h-48 md:w-60 md:h-60 flex items-center justify-center text-[8rem] md:text-[10rem] drop-shadow-[0_25px_25px_rgba(0,0,0,0.6)]">
                🛒
              </div>
            )}
            <div className="absolute bottom-4 bg-[#F01588] text-white px-5 py-1.5 rounded-full border-2 border-[#ff47a5] font-black text-sm uppercase tracking-widest shadow-lg">
              Giỏ Đồ Của Tấm
            </div>
          </div>
        </div>

        {/* NÚT NỘP BÀI SỚM (Góc Dưới) */}
        <div className="fixed bottom-4 right-4 md:bottom-8 md:right-8 z-20">
          <button
            onClick={() => setGameState('end')}
            className="bg-white text-[#F01588] px-6 py-3 rounded-2xl font-black text-lg md:text-xl shadow-[0_8px_0_#d1d5db] active:shadow-[0_0_0_#d1d5db] active:translate-y-2 hover:-translate-y-1 transition-all flex items-center gap-2 border-2 border-gray-100"
          >
            NỘP BÀI <CheckCircle2 size={24} />
          </button>
        </div>
      </div>
    </WaygroundBg>
  );

  const renderGameEnd = () => (
    <WaygroundBg onLogout={() => setRole(null)}>
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="bg-white p-8 md:p-12 rounded-3xl shadow-2xl max-w-lg w-full text-center text-[#3B132B] relative mt-10">
          <div className="absolute -top-16 left-1/2 transform -translate-x-1/2">
            <div className="w-28 h-28 bg-[#F0E5D1] rounded-full flex items-center justify-center shadow-[0_10px_20px_rgba(0,0,0,0.2)] border-8 border-white">
              <Trophy
                size={56}
                className="text-[#F01588]"
                fill="currentColor"
              />
            </div>
          </div>

          <h2 className="text-4xl font-be mt-10 mb-2 uppercase text-[#3B132B]">
            Hoàn Thành!
          </h2>
          <p className="text-gray-500 font-bold text-xl mb-8">
            Bạn <span className="text-[#F01588]">{studentName}</span> đã ghi
            được:
          </p>

          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-pink-50 p-6 rounded-2xl border border-pink-100 flex flex-col items-center shadow-inner">
              <span className="text-pink-400 text-sm font-black uppercase mb-1">
                Tổng điểm
              </span>
              <span className="text-5xl font-black text-[#F01588]">
                {score}
              </span>
            </div>
            <div className="bg-blue-50 p-6 rounded-2xl border border-blue-100 flex flex-col items-center shadow-inner">
              <span className="text-blue-400 text-sm font-black uppercase mb-1">
                Thời gian (giây)
              </span>
              <span className="text-5xl font-black text-blue-500">
                {15 - timeLeft}
              </span>
            </div>
            <div className="col-span-2 bg-red-50 p-4 rounded-xl border border-red-100 flex justify-between items-center px-8">
              <span className="text-red-400 text-sm font-black uppercase">
                Kéo nhầm (lỗi)
              </span>
              <span className="text-2xl font-black text-red-500">
                {mistakes}
              </span>
            </div>
          </div>

          {isSubmitting ? (
            <div className="flex items-center justify-center gap-2 text-[#F01588] font-bold mb-6 bg-pink-50 py-3 rounded-xl border border-pink-100">
              <div className="animate-spin w-5 h-5 border-2 border-[#F01588] border-t-transparent rounded-full"></div>
              Đang gửi bảng điểm...
            </div>
          ) : (
            <div className="bg-[#4ade80]/20 text-[#22c55e] font-black py-3 rounded-xl mb-6 flex items-center justify-center gap-2 border border-[#4ade80]/30 uppercase text-sm tracking-wider">
              <CheckCircle2 size={20} /> Đã nộp lên máy giáo viên
            </div>
          )}

          <div className="w-full py-4 bg-[#F0E5D1] text-[#3B132B] rounded-xl font-black text-lg md:text-xl shadow-md flex justify-center items-center gap-2 uppercase text-center px-4">
            🤫 Hãy ngồi ngoan đợi kết quả nhé!
          </div>
        </div>
      </div>
    </WaygroundBg>
  );

  const renderTeacherDashboard = () => (
    <WaygroundBg onLogout={() => setRole(null)}>
      <div className="flex-1 p-4 md:p-8 max-w-5xl mx-auto w-full flex flex-col h-full relative">
        {/* HIỆU ỨNG PHÁO HOA */}
        {classResults.length > 0 && (
          <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
            <div
              className="firework"
              style={{
                '--x': '-30vmin',
                '--initialY': '50vmin',
                '--y': '5vmin',
                animationDelay: '0.1s',
              }}
            ></div>
            <div
              className="firework"
              style={{
                '--x': '30vmin',
                '--initialY': '50vmin',
                '--y': '15vmin',
                animationDelay: '0.5s',
              }}
            ></div>
            <div
              className="firework"
              style={{
                '--x': '0vmin',
                '--initialY': '50vmin',
                '--y': '0vmin',
                animationDelay: '1.2s',
              }}
            ></div>
          </div>
        )}

        {/* BỤC VINH DANH */}
        {classResults.length > 0 && (
          <div className="flex items-end justify-center gap-4 md:gap-8 h-64 md:h-72 mb-12 mt-12 relative z-10">
            <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3/4 h-3/4 bg-[#F01588] rounded-full blur-[100px] opacity-20 pointer-events-none"></div>

            {/* HẠNG 2 */}
            <div className="flex flex-col items-center w-1/4 max-w-[150px] animate-podium-2 z-10">
              {classResults[1] && (
                <>
                  <div className="relative mb-1 flex justify-center w-full">
                    <img
                      src={ANH_HANG_2}
                      alt="2nd"
                      className="w-24 h-24 object-contain drop-shadow-[0_10px_10px_rgba(0,0,0,0.5)] z-10"
                    />
                    <Trophy
                      size={36}
                      className="text-gray-300 drop-shadow-[0_5px_10px_rgba(255,255,255,0.4)] absolute bottom-0 -right-2 z-20 transform -rotate-12"
                      fill="currentColor"
                    />
                  </div>
                  <p className="font-bold text-white truncate w-full text-center mb-3">
                    {classResults[1].studentName}
                  </p>
                  <div className="w-full h-28 bg-gradient-to-t from-[#134e4a] to-[#0f766e] rounded-t-xl border-t-4 border-teal-400 shadow-[0_0_20px_rgba(45,212,191,0.3)] relative overflow-hidden flex justify-center">
                    <div className="absolute inset-0 bg-white opacity-10 animate-pulse"></div>
                    <span className="mt-4 text-4xl font-black text-white/30">
                      2
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* HẠNG 1 */}
            <div className="flex flex-col items-center w-1/4 max-w-[180px] animate-podium-1 z-20">
              {classResults[0] && (
                <>
                  <div className="relative mb-2 flex justify-center w-full">
                    <img
                      src={ANH_HANG_1}
                      alt="1st"
                      className="w-32 h-32 object-contain drop-shadow-[0_15px_15px_rgba(0,0,0,0.6)] z-10"
                    />
                    <Trophy
                      size={48}
                      className="text-yellow-400 drop-shadow-[0_0_15px_rgba(250,204,21,0.8)] absolute bottom-2 -right-4 z-20 transform rotate-12"
                      fill="currentColor"
                    />
                  </div>
                  <p className="font-black text-xl text-white truncate w-full text-center mb-3">
                    {classResults[0].studentName}
                  </p>
                  <div className="w-full h-40 bg-gradient-to-t from-[#831843] to-[#be185d] rounded-t-xl border-t-4 border-[#F01588] shadow-[0_0_30px_rgba(240,21,136,0.6)] relative overflow-hidden flex justify-center">
                    <div
                      className="absolute inset-0 bg-white opacity-20 animate-pulse"
                      style={{ animationDuration: '2s' }}
                    ></div>
                    <span className="mt-6 text-6xl font-black text-white/40">
                      1
                    </span>
                  </div>
                </>
              )}
            </div>

            {/* HẠNG 3 */}
            <div className="flex flex-col items-center w-1/4 max-w-[150px] animate-podium-3 z-0">
              {classResults[2] && (
                <>
                  <div className="relative mb-1 flex justify-center w-full">
                    <img
                      src={ANH_HANG_3}
                      alt="3rd"
                      className="w-20 h-20 object-contain drop-shadow-[0_10px_10px_rgba(0,0,0,0.4)] z-10"
                    />
                    <Trophy
                      size={28}
                      className="text-orange-500 drop-shadow-[0_5px_10px_rgba(249,115,22,0.4)] absolute bottom-0 -right-2 z-20 transform rotate-12"
                      fill="currentColor"
                    />
                  </div>
                  <p className="font-bold text-white/90 truncate w-full text-center mb-3">
                    {classResults[2].studentName}
                  </p>
                  <div className="w-full h-20 bg-gradient-to-t from-[#7c2d12] to-[#c2410c] rounded-t-xl border-t-4 border-orange-400 shadow-[0_0_15px_rgba(251,146,60,0.3)] relative overflow-hidden flex justify-center">
                    <div className="absolute inset-0 bg-white opacity-5"></div>
                    <span className="mt-2 text-3xl font-black text-white/20">
                      3
                    </span>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* LEADERBOARD */}
        <div className="bg-[#2a1b26]/95 backdrop-blur-xl rounded-2xl border border-white/10 shadow-2xl flex flex-col max-h-[500px] overflow-hidden relative z-10">
          <div className="flex gap-2 px-6 pt-4 border-b border-white/5">
            <button className="px-6 py-3 border-b-2 border-white text-white font-bold text-sm tracking-wide bg-white/5 rounded-t-lg">
              Bảng Xếp Hạng
            </button>
          </div>

          <div className="flex justify-between items-center px-6 py-4 bg-[#1f131c]">
            <span className="text-gray-400 text-sm font-bold">
              {classResults.length} Học Sinh Nộp Bài
            </span>
            <label className="flex items-center gap-2 text-gray-400 text-sm cursor-pointer hover:text-white">
              <span className="text-xs uppercase tracking-wider font-bold">
                Chỉ hiện Top 5
              </span>
              <input
                type="checkbox"
                className="rounded bg-black border-gray-600 text-[#F01588] focus:ring-[#F01588] w-4 h-4 cursor-pointer"
              />
            </label>
          </div>

          <div className="flex items-center px-8 py-3 text-gray-500 text-xs font-bold uppercase tracking-wider bg-[#1f131c] border-b border-white/5">
            <div className="w-12">Hạng</div>
            <div className="w-56 pl-2">Tên Học Sinh</div>
            <div className="flex-1 text-center hidden md:block">
              Tiến trình (Thời gian & Lỗi)
            </div>
            <div className="w-24 text-right">Điểm</div>
            <div className="w-8"></div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2 bg-[#1f131c]">
            {classResults.length === 0 ? (
              <div className="text-center py-10 text-gray-500 font-bold">
                Đang chờ học sinh tham gia...
              </div>
            ) : (
              classResults.map((result, index) => (
                <div
                  key={result.id}
                  className="bg-[#2e2029] rounded-xl p-3 flex items-center gap-4 border border-white/5 hover:bg-[#3a2733] transition-colors group"
                >
                  <span className="w-8 text-center text-gray-400 font-black">
                    {index + 1}
                  </span>

                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold flex-shrink-0 shadow-inner border border-white/10">
                    {result.studentName.charAt(0).toUpperCase()}
                  </div>

                  <span className="w-32 md:w-48 text-white font-bold truncate text-base">
                    {result.studentName}
                  </span>

                  <div className="flex-1 h-7 bg-black/40 rounded-full overflow-hidden flex shadow-inner relative group-hover:bg-black/60 transition-colors hidden md:flex items-center">
                    <div
                      className="h-full bg-gradient-to-r from-[#818cf8] via-[#c084fc] to-[#f472b6] transition-all duration-1000 flex items-center justify-end px-3"
                      style={{
                        width: `${Math.min(
                          100,
                          Math.max(15, (result.score / 50) * 100)
                        )}%`,
                      }}
                    >
                      <span className="text-[11px] font-black text-white drop-shadow-md whitespace-nowrap">
                        ⏱ {result.timeElapsed}s
                      </span>
                    </div>

                    {result.mistakes > 0 && (
                      <div
                        className="h-full bg-[#ef4444] opacity-90 flex items-center justify-center px-2"
                        style={{
                          width: `${Math.min(25, result.mistakes * 5)}%`,
                        }}
                      >
                        <span className="text-[11px] font-black text-white drop-shadow-md whitespace-nowrap">
                          ✖ {result.mistakes}
                        </span>
                      </div>
                    )}
                  </div>

                  <span className="w-20 text-right text-white font-black text-lg">
                    {result.score}{' '}
                    <span className="text-[10px] text-gray-500 opacity-0 group-hover:opacity-100">
                      x
                    </span>
                  </span>

                  <button
                    onClick={() => handleDeleteScore(result.id)}
                    title="Xóa kết quả"
                    className="w-8 flex justify-end text-gray-600 hover:text-red-500 transition-colors"
                  >
                    <X size={16} strokeWidth={3} />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </WaygroundBg>
  );

  return (
    <>
      <style
        dangerouslySetInnerHTML={{
          __html: `
        @import url('https://fonts.googleapis.com/css2?family=Be+Vietnam+Pro:wght@900&family=Nunito:wght@400;600;700;800;900&display=swap');
        .font-nunito { font-family: 'Nunito', sans-serif !important; }
        .font-be { font-family: 'Be Vietnam Pro', sans-serif !important; }
        
        @keyframes slideUpFade {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-podium-1 { animation: slideUpFade 0.6s cubic-bezier(0.16, 1, 0.3, 1) forwards; }
        .animate-podium-2 { animation: slideUpFade 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.2s forwards; opacity: 0; }
        .animate-podium-3 { animation: slideUpFade 0.6s cubic-bezier(0.16, 1, 0.3, 1) 0.4s forwards; opacity: 0; }
        
        .animate-shake { animation: shake 0.5s cubic-bezier(.36,.07,.19,.97) both; }
        @keyframes shake { 
          10%, 90% { transform: translate3d(-1px, 0, 0); }
          20%, 80% { transform: translate3d(2px, 0, 0); }
          30%, 50%, 70% { transform: translate3d(-4px, 0, 0); }
          40%, 60% { transform: translate3d(4px, 0, 0); }
        }
        
        /* HIỆU ỨNG PHÁO HOA BẰNG CSS */
        @keyframes firework-anim {
          0% { transform: translate(var(--x), var(--initialY)); width: var(--initialSize); opacity: 1; }
          50% { width: 0.5vmin; opacity: 1; }
          100% { width: var(--finalSize); opacity: 0; }
        }
        .firework {
          --initialSize: 1vmin;
          --finalSize: 55vmin;
          --particleSize: 1.2vmin;
          --color1: yellow; --color2: khaki; --color3: white; --color4: lime; --color5: gold; --color6: pink;
          animation: firework-anim 2s infinite;
          position: absolute;
          top: 50%;
          left: 50%;
          transform: translate(-50%, var(--y));
          width: var(--initialSize);
          aspect-ratio: 1;
          background:
            radial-gradient(circle, var(--color1) var(--particleSize), #0000 0) 50% 0%,
            radial-gradient(circle, var(--color2) var(--particleSize), #0000 0) 100% 50%,
            radial-gradient(circle, var(--color3) var(--particleSize), #0000 0) 50% 100%,
            radial-gradient(circle, var(--color4) var(--particleSize), #0000 0) 0% 50%,
            radial-gradient(circle, var(--color5) var(--particleSize), #0000 0) 80% 90%,
            radial-gradient(circle, var(--color6) var(--particleSize), #0000 0) 95% 90%,
            radial-gradient(circle, var(--color1) var(--particleSize), #0000 0) 90% 70%,
            radial-gradient(circle, var(--color2) var(--particleSize), #0000 0) 100% 60%,
            radial-gradient(circle, var(--color3) var(--particleSize), #0000 0) 55% 80%,
            radial-gradient(circle, var(--color4) var(--particleSize), #0000 0) 70% 77%,
            radial-gradient(circle, var(--color5) var(--particleSize), #0000 0) 22% 90%,
            radial-gradient(circle, var(--color6) var(--particleSize), #0000 0) 45% 90%,
            radial-gradient(circle, var(--color1) var(--particleSize), #0000 0) 33% 70%,
            radial-gradient(circle, var(--color2) var(--particleSize), #0000 0) 10% 60%,
            radial-gradient(circle, var(--color3) var(--particleSize), #0000 0) 31% 80%,
            radial-gradient(circle, var(--color4) var(--particleSize), #0000 0) 28% 77%,
            radial-gradient(circle, var(--color5) var(--particleSize), #0000 0) 13% 72%,
            radial-gradient(circle, var(--color6) var(--particleSize), #0000 0) 80% 10%,
            radial-gradient(circle, var(--color1) var(--particleSize), #0000 0) 95% 14%,
            radial-gradient(circle, var(--color2) var(--particleSize), #0000 0) 90% 23%,
            radial-gradient(circle, var(--color3) var(--particleSize), #0000 0) 100% 43%,
            radial-gradient(circle, var(--color4) var(--particleSize), #0000 0) 85% 27%,
            radial-gradient(circle, var(--color5) var(--particleSize), #0000 0) 77% 37%,
            radial-gradient(circle, var(--color6) var(--particleSize), #0000 0) 60% 7%;
          background-size: var(--initialSize) var(--initialSize);
          background-repeat: no-repeat;
        }

        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: #1f131c; }
        ::-webkit-scrollbar-thumb { background: #443540; border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: #5a4755; }
      `,
        }}
      />

      <div className="font-nunito h-full overflow-hidden overscroll-none">
        {!user && !authError ? (
          <div className="min-h-screen flex items-center justify-center bg-[#3B132B]">
            <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-[#F01588]"></div>
          </div>
        ) : role === null ? (
          renderRoleSelection()
        ) : role === 'teacher' ? (
          renderTeacherDashboard()
        ) : gameState === 'start' ? (
          renderStudentLogin()
        ) : gameState === 'playing' ? (
          renderGame()
        ) : gameState === 'end' ? (
          renderGameEnd()
        ) : null}
      </div>
    </>
  );
}
