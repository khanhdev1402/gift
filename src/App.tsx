import { useEffect, useMemo, useRef, useState } from "react";
import "./App.css";

function App() {
  const [isCelebrating, setIsCelebrating] = useState(false);
  const [displayed, setDisplayed] = useState("");
  const [showButton, setShowButton] = useState(false);

  const keyBufferRef = useRef<string>("");
  const message = useMemo(
    () =>
      `  Bạn Nhun dễ thương nhất hệ mặt trời 🌟\n` +
      ` 20/10 chúc bạn một ngày thật vui, thật xinh và luôn cười rạng rỡ 💐✨\n` +
      ` ... \n` +
      ` Happy Women’s Day 💐\n` +
      ` Hope you get all the flowers, smiles, and maybe… a message from someone special`,

    []
  );
  const containerRef = useRef<HTMLDivElement | null>(null);
  const autoCelebrateIntervalRef = useRef<number | null>(null);
  const autoCelebrateTimeoutRef = useRef<number | null>(null);
  const autoCelebratingRef = useRef(false);
  const resultCelebrateIntervalRef = useRef<number | null>(null);
  const resultCelebrateTimeoutRef = useRef<number | null>(null);
  const [gameActive, setGameActive] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const gameSpawnIntervalRef = useRef<number | null>(null);
  const gameTimerRef = useRef<number | null>(null);
  const [timeLeft, setTimeLeft] = useState(0);
  const [showGameTip, setShowGameTip] = useState(false);

  useEffect(() => {
    document.documentElement.setAttribute("data-theme", "light");
  }, []);
  useEffect(() => {
    if (!message) return;
    let index = 0;
    setDisplayed("");
    setShowButton(false);

    const interval = setInterval(() => {
      if (index < message.length - 1) {
        setDisplayed((prev) => (prev ?? "") + message[index]);
        index += 1;
      } else {
        clearInterval(interval);
        startAutoCelebrate();
      }
    }, 38);

    return () => clearInterval(interval);
  }, [message]);

  function startAutoCelebrate() {
    if (autoCelebratingRef.current) return;
    autoCelebratingRef.current = true;
    celebrate();
    autoCelebrateIntervalRef.current = window.setInterval(() => {
      celebrate();
    }, 800);
    autoCelebrateTimeoutRef.current = window.setTimeout(() => {
      if (autoCelebrateIntervalRef.current) {
        clearInterval(autoCelebrateIntervalRef.current);
        autoCelebrateIntervalRef.current = null;
      }
      autoCelebratingRef.current = false;
      setShowButton(true);
      startMiniGame();
    }, 5000);
  }

  function startMiniGame() {
    if (!containerRef.current) return;
    setGameActive(true);
    setGameOver(false);
    setScore(0);
    setTimeLeft(20);
    setShowGameTip(true);
    window.setTimeout(() => setShowGameTip(false), 2200);
    // Spawn clickable balloons during the game
    gameSpawnIntervalRef.current = window.setInterval(() => {
      spawnGameBalloon(containerRef.current!);
    }, 700);
    // Countdown timer
    gameTimerRef.current = window.setInterval(() => {
      setTimeLeft((t) => {
        const next = t - 1;
        if (next <= 0) {
          endMiniGame();
          return 0;
        }
        return next;
      });
    }, 1000);
  }

  function endMiniGame() {
    if (gameSpawnIntervalRef.current) {
      clearInterval(gameSpawnIntervalRef.current);
      gameSpawnIntervalRef.current = null;
    }
    if (gameTimerRef.current) {
      clearInterval(gameTimerRef.current);
      gameTimerRef.current = null;
    }
    setGameActive(false);
    setGameOver(true);
    showResultEffects();
    startResultCelebrate();
  }

  function startResultCelebrate() {
    if (resultCelebrateIntervalRef.current) return;
    celebrate();
    resultCelebrateIntervalRef.current = window.setInterval(() => {
      celebrate();
    }, 800);
    resultCelebrateTimeoutRef.current = window.setTimeout(() => {
      if (resultCelebrateIntervalRef.current) {
        clearInterval(resultCelebrateIntervalRef.current);
        resultCelebrateIntervalRef.current = null;
      }
      if (resultCelebrateTimeoutRef.current) {
        clearTimeout(resultCelebrateTimeoutRef.current);
        resultCelebrateTimeoutRef.current = null;
      }
    }, 3000);
  }

  function showResultEffects() {
    const host = containerRef.current;
    if (!host) return;
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 2.2;
    for (let i = 0; i < 18; i++) {
      const s = document.createElement("span");
      s.className = "sparkle";
      s.textContent = "✦";
      const angle = (i / 18) * Math.PI * 2;
      const dist = 40 + Math.random() * 30;
      s.style.left = centerX + Math.cos(angle) * dist + "px";
      s.style.top = centerY + Math.sin(angle) * dist + "px";
      s.style.animationDelay = (Math.random() * 0.2).toFixed(2) + "s";
      host.appendChild(s);
      s.addEventListener("animationend", () => s.remove());
    }
    for (let i = 0; i < 14; i++) {
      const c = document.createElement("span");
      c.className = "confetti";
      c.style.left = Math.random() * 100 + "vw";
      c.style.background = randomColor();
      c.style.width = 8 + Math.random() * 6 + "px";
      c.style.height = 8 + Math.random() * 6 + "px";
      host.appendChild(c);
      c.addEventListener("animationend", () => c.remove());
    }
  }

  function spawnGameBalloon(host: HTMLDivElement) {
    const node = document.createElement("button");
    node.className = "game-balloon";
    node.style.left = Math.random() * 90 + "vw";
    node.style.bottom = "-40px";
    node.style.background = randomColor();
    node.style.setProperty("--dx", (Math.random() * 60 - 30).toFixed(0) + "px");
    node.addEventListener("animationend", () => node.remove());
    node.onclick = () => {
      setScore((s) => s + 1);
      node.classList.add("popped");
      setTimeout(() => node.remove(), 160);
    };
    host.appendChild(node);
  }

  // Secret unlock on typing keywords
  useEffect(() => {
    function onKeydown(e: KeyboardEvent) {
      keyBufferRef.current = (keyBufferRef.current + e.key.toLowerCase()).slice(
        -8
      );
      if (
        keyBufferRef.current.includes("love") ||
        keyBufferRef.current.includes("nhun")
      ) {
        celebrate();
      }
    }
    window.addEventListener("keydown", onKeydown);
    return () => window.removeEventListener("keydown", onKeydown);
  }, []);

  // Mouse heart trail
  useEffect(() => {
    function onMove(e: MouseEvent) {
      if (!containerRef.current) return;
      const heart = document.createElement("span");
      heart.className = "trail-heart";
      heart.textContent = "❤";
      heart.style.left = e.clientX + "px";
      heart.style.top = e.clientY + "px";
      containerRef.current.appendChild(heart);
      heart.addEventListener("animationend", () => heart.remove());
    }
    function onClick(e: MouseEvent) {
      if (!containerRef.current) return;
      const count = 10;
      for (let i = 0; i < count; i++) {
        const s = document.createElement("span");
        s.className = "sparkle";
        s.textContent = "✦";
        const angle = (i / count) * Math.PI * 2;
        const dist = 12 + Math.random() * 20;
        s.style.left = e.clientX + Math.cos(angle) * dist + "px";
        s.style.top = e.clientY + Math.sin(angle) * dist + "px";
        s.style.animationDelay = (Math.random() * 0.15).toFixed(2) + "s";
        containerRef.current.appendChild(s);
        s.addEventListener("animationend", () => s.remove());
      }
    }

    window.addEventListener("mousemove", onMove);
    window.addEventListener("click", onClick);
    return () => {
      window.removeEventListener("mousemove", onMove);
      window.removeEventListener("click", onClick);
      if (autoCelebrateIntervalRef.current)
        clearInterval(autoCelebrateIntervalRef.current);
      if (autoCelebrateTimeoutRef.current)
        clearTimeout(autoCelebrateTimeoutRef.current);
      if (gameSpawnIntervalRef.current)
        clearInterval(gameSpawnIntervalRef.current);
      if (gameTimerRef.current) clearInterval(gameTimerRef.current);
      if (resultCelebrateIntervalRef.current)
        clearInterval(resultCelebrateIntervalRef.current);
      if (resultCelebrateTimeoutRef.current)
        clearTimeout(resultCelebrateTimeoutRef.current);
    };
  }, []);

  function celebrate() {
    if (!containerRef.current) return;
    setIsCelebrating(true);
    const host = containerRef.current;

    spawnBurst(host);
    spawnRain(host, 42);
    spawnHearts(host, 24);
    spawnPetals(host, 28);
    spawnBalloons(host, 8);

    setTimeout(() => setIsCelebrating(false), 1500);
  }

  function spawnBurst(host: HTMLDivElement) {
    const centerX = window.innerWidth / 2;
    const centerY = window.innerHeight / 3;
    const count = 36;
    for (let i = 0; i < count; i++) {
      const node = document.createElement("span");
      node.className = "particle burst";
      node.style.left = centerX + "px";
      node.style.top = centerY + "px";
      node.style.background = randomColor();
      node.style.setProperty(
        "--tx",
        (Math.cos((i / count) * Math.PI * 2) * 240).toFixed(2) + "px"
      );
      node.style.setProperty(
        "--ty",
        (Math.sin((i / count) * Math.PI * 2) * 240).toFixed(2) + "px"
      );
      host.appendChild(node);
      node.addEventListener("animationend", () => node.remove());
    }
  }

  function spawnRain(host: HTMLDivElement, total: number) {
    for (let i = 0; i < total; i++) {
      const piece = document.createElement("span");
      piece.className = "confetti";
      piece.style.left = Math.random() * 100 + "vw";
      piece.style.animationDelay = (Math.random() * 0.6).toFixed(2) + "s";
      piece.style.background = randomColor();
      piece.style.width = 8 + Math.random() * 10 + "px";
      piece.style.height = 8 + Math.random() * 10 + "px";
      host.appendChild(piece);
      piece.addEventListener("animationend", () => piece.remove());
    }
  }

  function spawnHearts(host: HTMLDivElement, total: number) {
    for (let i = 0; i < total; i++) {
      const node = document.createElement("span");
      node.className = "heart";
      node.textContent = "❤";
      node.style.left = Math.random() * 100 + "vw";
      node.style.animationDelay = (Math.random() * 0.8).toFixed(2) + "s";
      node.style.fontSize = 14 + Math.random() * 14 + "px";
      host.appendChild(node);
      node.addEventListener("animationend", () => node.remove());
    }
  }

  function spawnPetals(host: HTMLDivElement, total: number) {
    for (let i = 0; i < total; i++) {
      const node = document.createElement("span");
      node.className = "petal";
      node.style.left = Math.random() * 100 + "vw";
      node.style.animationDelay = (Math.random() * 0.8).toFixed(2) + "s";
      node.style.transform = `rotate(${Math.random() * 360}deg)`;
      host.appendChild(node);
      node.addEventListener("animationend", () => node.remove());
    }
  }

  function spawnBalloons(host: HTMLDivElement, total: number) {
    for (let i = 0; i < total; i++) {
      const node = document.createElement("span");
      node.className = "balloon";
      node.style.left = Math.random() * 100 + "vw";
      node.style.animationDelay = (Math.random() * 1.5).toFixed(2) + "s";
      node.style.background = randomColor();
      node.style.setProperty(
        "--dx",
        (Math.random() * 40 - 20).toFixed(0) + "px"
      );
      node.style.width = 18 + Math.random() * 10 + "px";
      node.style.height = 24 + Math.random() * 14 + "px";
      host.appendChild(node);
      node.addEventListener("animationend", () => node.remove());
    }
  }

  function randomColor() {
    const colors = ["#ff6b6b", "#ffd93d", "#6bcBef", "#95e1d3", "#c77dff"];
    return colors[Math.floor(Math.random() * colors.length)];
  }

  return (
    <div className="page" ref={containerRef}>
      <header className="header">
        {/* <div className="brand">{"</>"} Dev gửi em</div> */}
      </header>

      <main className="hero">
        <h1>
          Chúc mừng 20/10 <span className="highlight">đến bạn</span> 🌸
        </h1>
        <p className="subtitle">
          Dòng code nhỏ, tấm lòng to — chúc pạn một 20/10 thật rực rỡ 💻💐
        </p>

        <div className="card">
          <p className="wish">{displayed}</p>
        </div>

        {gameActive && (
          <div className="hud">
            <span>Điểm: {score}</span>
            <span>Thời gian: {timeLeft}s</span>
          </div>
        )}

        {gameActive && showGameTip && (
          <div className="game-tip">Hãy bắt bóng để nhận quà nhé! 🎁🎈</div>
        )}

        {gameOver && (
          <div className="card result-card">
            <div className="score-badge">🎈 {score} bóng</div>
            <p className="wish">
              Tuyệt vời! Bạn đã “pop” được <strong>{score}</strong> bóng bay! ✨
            </p>
            <p className="wish sub">Thưởng một nụ cười thật tươi nhé 😊</p>
            <div className="result-emojis">🎉 💖 🌸 ✨</div>
            <div className="cta">
              <button className="btn primary" onClick={startMiniGame}>
                Chơi lại
              </button>
            </div>
          </div>
        )}

        {showButton && !gameActive && !gameOver && (
          <div className="cta">
            <button className="btn primary" onClick={celebrate}>
              {isCelebrating ? "..." : "    🎉    "}
            </button>
          </div>
        )}
      </main>

      <footer className="footer">
        {/* <span>Gửi từ một người bạn ...</span> */}
      </footer>
    </div>
  );
}

export default App;
