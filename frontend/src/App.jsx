import { useState, useEffect } from "react";
import discoveries from "./discoveries.json";
import glossary from "./glossary.json";
import spinoHero from "./assets/spinosaurus.png";
import worldMap from "./assets/world-map.jpeg";
import explorerSprite from "./assets/game/explorer.png";
import enemySprite from "./assets/game/enemy-dino.png";
import fossilSprite from "./assets/game/fossil.png";
import farBg from "./assets/game/far.png";
import midBg from "./assets/game/mid.png";
import frontBg from "./assets/game/front.png";
import { playClickSound } from "./utils/sound";
import { isColliding } from "./utils/collision";

function App() {
  const [aiInput, setAiInput] = useState("");
const [aiResponse, setAiResponse] = useState(
  "DINODEX AI ONLINE. Ask me about any dinosaur."
);
const [booting, setBooting] = useState(true);
const [activeModule, setActiveModule] = useState("HOME");
const [selectedDino, setSelectedDino] = useState(null);
const [searchTerm, setSearchTerm] = useState("");
const [eraFilter, setEraFilter] = useState("ALL");
const [dietFilter, setDietFilter] = useState("ALL");
const [time, setTime] = useState("19:87:42");
const [regionFilter, setRegionFilter] = useState("ALL");
const [discoveredDino, setDiscoveredDino] = useState(null);
const [playerDino, setPlayerDino] = useState(null);
const [enemyDino, setEnemyDino] = useState(null);
const [battleResult, setBattleResult] = useState("");
const [battleLog, setBattleLog] = useState([]);
const [mapSearch, setMapSearch] = useState("");
const [isClosed, setIsClosed] = useState(false);
const [isMinimized, setIsMinimized] = useState(false);
const [isMaximized, setIsMaximized] = useState(false);
const [dinos, setDinos] = useState([]);
const [loading, setLoading] = useState(true);
const [playerX, setPlayerX] = useState(120);
const [playerY, setPlayerY] = useState(70);
const [isJumping, setIsJumping] = useState(false);
const [score, setScore] = useState(0);
const [fossils, setFossils] = useState([
  { id: 1, x: 360 },
  { id: 2, x: 560 }
]);
const [nearFossil, setNearFossil] = useState(null);
const [isDigging, setIsDigging] = useState(false);
const [digProgress, setDigProgress] = useState(0);
const [unlockedDinos, setUnlockedDinos] = useState([]);
const [showUnlock, setShowUnlock] = useState(false);
const [lastUnlocked, setLastUnlocked] = useState(null);
const [enemyX, setEnemyX] = useState(900);
const [enemyDirection, setEnemyDirection] = useState(-1);
const [lives, setLives] = useState(3);

const [isHit, setIsHit] = useState(false);
const [quizQuestion, setQuizQuestion] = useState(null);
const [quizOptions, setQuizOptions] = useState([]);
const [quizAnswer, setQuizAnswer] = useState("");
const [quizScore, setQuizScore] = useState(0);
const [quizCount, setQuizCount] = useState(0);
const QUIZ_LIMIT = 5;
const [quizTime, setQuizTime] = useState(10);
const [quizImage, setQuizImage] = useState("");
const [answerStatus, setAnswerStatus] = useState("");
const [aiDisplayed, setAiDisplayed] = useState("");
const [battleData, setBattleData] = useState(null);
const [dino1HP, setDino1HP] = useState(100);
const [dino2HP, setDino2HP] = useState(100);
const [isBattling, setIsBattling] = useState(false);
const [velocity, setVelocity] = useState(0);
const [screenShake, setScreenShake] = useState(false);
const [gameStarted, setGameStarted] = useState(false);


useEffect(() => {
  const timer = setInterval(() => {
    setTime(new Date().toLocaleTimeString());
  }, 1000);

  return () => clearInterval(timer);
}, []);

useEffect(() => {
  const bootTimer = setTimeout(() => {
    setBooting(false);
  }, 2500);

  return () => clearTimeout(bootTimer);
}, []);
useEffect(() => {
  console.log("Fetch useEffect started");

  fetch("https://dinodex.onrender.com/api/dinosaurs")
    .then((res) => {
      console.log("Response received:", res.status);
      return res.json();
    })
    .then((data) => {
      console.log("Loaded", data.length, "dinosaurs");
      setDinos(data);
      setSelectedDino(data[0]);
      setLoading(false);
    })
    .catch((err) => {
      console.error("Fetch failed:", err);
      setLoading(false);
    });
}, []);
useEffect(() => {
  const handleKey = (e) => {
    if (activeModule !== "FOSSILS") return;

    if (e.key === "ArrowRight") {
      setPlayerX((x) => Math.min(1050, x + 20));
    }

    if (e.key === "ArrowLeft") {
      setPlayerX((x) => Math.max(20, x - 20));
    }

    if (e.code === "Space" && playerY === 70) {
  setVelocity(12);

  const jumpSound = new Audio("/jump.wav.mp3");
  jumpSound.volume = 0.5;
  jumpSound.currentTime = 0;
  jumpSound.play().catch((e) => console.log("jump sound error", e));
}
  };

  window.addEventListener("keydown", handleKey);
  return () => window.removeEventListener("keydown", handleKey);
}, [activeModule, isJumping]);
useEffect(() => {
  const fossil = fossils.find(
    (f) => Math.abs(playerX - f.x) < 50 && playerY <= 80
  );

  setNearFossil(fossil || null);
}, [playerX, playerY, fossils]);
useEffect(() => {
  fossils.forEach((fossil) => {
    if (isColliding(playerX, fossil.x, 40) && playerY <= 80) {
      setFossils((prev) => prev.filter((f) => f.id !== fossil.id));
      setScore((s) => s + 10);
      const collectSound = new Audio("/collect.wav.mp3");
collectSound.volume = 0.5;
collectSound.play().catch(() => {});
    }
  });
}, [playerX, playerY, fossils]);
useEffect(() => {
  if (activeModule !== "FOSSILS" || !gameStarted) return;

  const enemyTimer = setInterval(() => {
    setEnemyX((x) => {
     if (x <= 100) {
  setEnemyDirection(1);
  return x + 12;
}

if (x >= 1050) {
  setEnemyDirection(-1);
  return x - 12;
}

      return x + enemyDirection * 12;
    });
  }, 120);

  return () => clearInterval(enemyTimer);
}, [activeModule, enemyDirection]);
useEffect(() => {
  if (activeModule !== "FOSSILS" || !gameStarted) return;
  if (isHit) return;

  const collision =
  isColliding(playerX, enemyX, 55) && playerY <= 90;

  if (collision) {
    const hitSound = new Audio("/hit.wav.mp3");
hitSound.volume = 0.6;
hitSound.play().catch(() => {});
    setIsHit(true);
    setLives((l) => Math.max(0, l - 1));
    setPlayerX(230);
    setScreenShake(true);
setTimeout(() => setScreenShake(false), 300);

    setTimeout(() => {
      setIsHit(false);
    }, 900);
  }
}, [playerX, playerY, enemyX, activeModule, isHit]);
useEffect(() => {
  if (activeModule === "QUIZ" && dinos.length > 0) {
    generateQuiz();
  }
}, [activeModule]);
const generateQuiz = () => {
  if (!dinos || dinos.length < 4) return;

  const randomDino = dinos[Math.floor(Math.random() * dinos.length)];

  const wrongOptions = dinos
    .filter((d) => d.name !== randomDino.name)
    .sort(() => 0.5 - Math.random())
    .slice(0, 3)
    .map((d) => d.name);

  const options = [...wrongOptions, randomDino.name].sort(
    () => 0.5 - Math.random()
  );

  setQuizQuestion("Which dinosaur is shown in this fossil image?");
  setQuizImage(randomDino.image);
  setQuizOptions(options);
  setQuizAnswer(randomDino.name);
  setQuizTime(10);
};
const speakAI = (text) => {
  speechSynthesis.cancel();
  speechSynthesis.speak(new SpeechSynthesisUtterance(text));
};

const typeAI = (text) => {
  let i = 0;
  setAiDisplayed("");

  const interval = setInterval(() => {
    setAiDisplayed(text.slice(0, i));
    i++;

    if (i > text.length) {
      clearInterval(interval);
    }
  }, 18);
};

const askDinoAI = () => {
  const query = aiInput.toLowerCase();
  if (query.includes("battle")) {
  const found = dinos.filter((dino) =>
    query.includes(dino.name.toLowerCase()) ||
    query.includes(dino.nickname?.toLowerCase())
  );

  if (found.length >= 2) {
    const dino1 = found[0];
    const dino2 = found[1];

    const score1 =
      parseInt(dino1.speed) +
      parseInt(dino1.weight) / 1000 +
      Math.floor(Math.random() * 50);

    const score2 =
      parseInt(dino2.speed) +
      parseInt(dino2.weight) / 1000 +
      Math.floor(Math.random() * 50);

    const winner = score1 >= score2 ? dino1 : dino2;

    const log = [
      `${dino1.name} enters battle mode.`,
      `${dino2.name} prepares counter attack.`,
      `${dino1.name} battle power: ${Math.floor(score1)}`,
      `${dino2.name} battle power: ${Math.floor(score2)}`,
      `${winner.name} wins the simulation.`
    ];
    setDino1HP(100);
setDino2HP(100);
setIsBattling(true);
    setBattleData({ dino1, dino2, winner, log });
    setActiveModule("BATTLE");

    const text = `Battle simulation complete. ${winner.name} wins.`;
    setAiResponse(text);
    speakAI(text);
    setAiInput("");
    return;
  }

  const text = "Try: battle T-Rex vs Spinosaurus";
  setAiResponse(text);
  speakAI(text);
  setAiInput("");
  return;
}

  const foundDino = dinos.find((dino) =>
    query.includes(dino.name.toLowerCase()) ||
    query.includes(dino.nickname?.toLowerCase())
  );

  if (query.includes("show") && foundDino) {
    const text = `Opening ${foundDino.name} in DINODEX database.`;
    setSelectedDino(foundDino);
    setActiveModule("DINOSAURS");
    setAiResponse(text);
    typeAI(text);
    speakAI(text);
    setAiInput("");
    return;
  }

  if (foundDino) {
    const text = `${foundDino.name} was a ${foundDino.diet} from the ${foundDino.period}. It lived in ${foundDino.region}. ${foundDino.description}`;
    setAiResponse(text);
    typeAI(text);
    speakAI(text);
    setAiInput("");
    return;
  }

  if (query.includes("fastest")) {
    const fastest = [...dinos].sort(
      (a, b) => parseInt(b.speed) - parseInt(a.speed)
    )[0];

    const text = `The fastest dinosaur in the database is ${fastest.name}, with a speed of ${fastest.speed || "unknown"} km/h.`;
    setAiResponse(text);
    typeAI(text);
    speakAI(text);
    setAiInput("");
    return;
  }

  if (query.includes("carnivore") || query.includes("carnivores")) {
    const carnivores = dinos
      .filter((dino) => dino.diet?.toLowerCase().includes("carnivore"))
      .slice(0, 8)
      .map((dino) => dino.name)
      .join(", ");

    const text = `Carnivores in DINODEX are: ${carnivores}.`;
    setAiResponse(text);
    typeAI(text);
    speakAI(text);
    setAiInput("");
    return;
  }

  if (query.includes("jurassic")) {
    const jurassic = dinos
      .filter((dino) => dino.period?.toLowerCase().includes("jurassic"))
      .slice(0, 8)
      .map((dino) => dino.name)
      .join(", ");

    const text = `Jurassic dinosaurs in DINODEX are: ${jurassic}.`;
    setAiResponse(text);
    typeAI(text);
    speakAI(text);
    setAiInput("");
    return;
  }

  const text =
    "Try asking: Tell me about Spinosaurus, fastest dinosaur, show carnivores, Jurassic dinosaurs, or show Spinosaurus.";
  setAiResponse(text);
  typeAI(text);
  speakAI(text);
  setAiInput("");
};
useEffect(() => {
  if (activeModule !== "QUIZ") return;
  if (quizCount >= QUIZ_LIMIT) return;

  if (quizTime <= 0) {
    setQuizCount((c) => c + 1);

    if (quizCount + 1 < QUIZ_LIMIT) {
      generateQuiz();
    }

    return;
  }
  

  const timer = setTimeout(() => {
    setQuizTime((t) => t - 1);
  }, 1000);

  return () => clearTimeout(timer);
}, [quizTime, activeModule, quizCount]);
useEffect(() => {
  if (!isBattling) return;

  const fight = setInterval(() => {
    setDino1HP((hp) => Math.max(0, hp - Math.random() * 15));
    setDino2HP((hp) => Math.max(0, hp - Math.random() * 15));
  }, 500);

  return () => clearInterval(fight);
}, [isBattling]);
useEffect(() => {
  if (dino1HP <= 0 || dino2HP <= 0) {
    setIsBattling(false);
  }
}, [dino1HP, dino2HP]);

useEffect(() => {
  if (activeModule !== "FOSSILS") return;

  const gravity = -0.8;

  const physics = setInterval(() => {
    setPlayerY((y) => {
      let newY = y + velocity;

      if (newY <= 70) {
        newY = 70;
        setVelocity(0);
      } else {
        setVelocity((v) => v + gravity);
      }

      return newY;
    });
  }, 30);

  return () => clearInterval(physics);
}, [velocity, activeModule]);




  const menuItems = [
    "DINOSAURS",
    "PERIODS",
    "FOSSILS",
    "LOCATIONS",
    "DISCOVERIES",
    "GLOSSARY",
    "QUIZ",
    "AI ASSISTANT",
    "BATTLE",
  ];

  const bottomItems = [
    "BROWSE\nDINOSAURS",
    "EXPLORE\nPERIODS",
    "VIEW\nFOSSILS",
    "FIND\nLOCATIONS",
    "SEE\nTIMELINE",
  ];
const filteredDinos = dinos.filter((dino) => {
  const matchesSearch =
    dino.name.toLowerCase().includes(searchTerm.toLowerCase());
    
  const matchesEra =
    eraFilter === "ALL" ||
    dino.period.toUpperCase().includes(eraFilter);

  const matchesDiet =
    dietFilter === "ALL" ||
    dino.diet.toUpperCase() === dietFilter;
const matchesRegion =
  regionFilter === "ALL" ||
  dino.region.toUpperCase().includes(regionFilter);
  return matchesSearch && matchesEra && matchesDiet && matchesRegion;
});
const searchedDino = mapSearch
  ? dinos.find((dino) =>
      dino.name.toLowerCase().includes(mapSearch.toLowerCase())
    )
  : null;
  const regionPositions = {
  "NORTH AMERICA": { top: "35%", left: "30%" },
  "SOUTH AMERICA": { top: "60%", left: "40%" },
  "EUROPE": { top: "30%", left: "50%" },
  "AFRICA": { top: "55%", left: "52%" },
  "ASIA": { top: "35%", left: "70%" },
  "AUSTRALIA": { top: "70%", left: "82%" }
};


if (booting) {
  return (
    <div className="w-full h-screen bg-[#08140c] text-[#c8ff9a] flex flex-col items-center justify-center font-mono">
      <div className="text-[28px] mb-8 tracking-widest">
        DINODEX TERMINAL BOOTING
      </div>

      <div className="text-[14px] space-y-2 text-[#9edc6f]">
        <p>INITIALIZING SYSTEM...</p>
        <p>LOADING FOSSIL DATABASE...</p>
        <p>CONNECTING GEOLOGICAL TIMELINE...</p>
        <p>STARTING AI TERMINAL...</p>
      </div>

      <div className="mt-8 w-[320px] h-[8px] border border-[#88c95a]">
        <div className="boot-loader h-full bg-[#88c95a]"></div>
      </div>
    </div>
  );
}
if (isClosed) {
  return (
    <div className="w-full h-screen bg-black flex items-center justify-center font-mono text-[#8fd05a]">
      <button
        onClick={() => {
          playClickSound();
          setIsClosed(false);
          setActiveModule("HOME");
        }}
        className="border-2 border-[#6b421d] px-6 py-3"
      >
        RESTART DINODEX
      </button>
    </div>
  );
}
if (loading || !selectedDino) {
  return <div className="text-green-400 p-10">Loading DINODEX database...</div>;
}
  return (
    <div
  onClickCapture={playClickSound}
  className={`min-h-screen w-screen bg-[#0b0b08] flex items-center justify-center p-2 overflow-hidden font-mono text-[#d6bd6b] ${
    screenShake ? "shake" : ""
  }`}
>
      <div className="relative w-full h-[96vh] border-[6px] border-[#6b421d] bg-[#0d1d12] shadow-[0_0_40px_rgba(0,0,0,0.9),inset_0_0_80px_rgba(0,0,0,0.8)] crt-container crt overflow-hidden">

        {/* CRT overlay */}
        <div className="absolute inset-0 pointer-events-none z-50 bg-[radial-gradient(circle_at_center,transparent_35%,rgba(0,0,0,0.65)_100%),repeating-linear-gradient(0deg,rgba(255,255,255,0.035)_0px,rgba(255,255,255,0.035)_1px,transparent_2px,transparent_4px)]"></div>

        {/* Top bar */}
        <div className="h-[46px] bg-[#050504] border-b-[4px] border-[#6b421d] flex items-center justify-between px-4 text-[22px] tracking-widest">
          <button
  onClick={() => {
    setActiveModule("HOME");
    setIsMinimized(false);
    setIsClosed(false);
  }}
  className="font-bold text-[#d8b85a] hover:text-[#f2dc82]"
>
  ▸DINODEX OPERATING SYSTEM
</button>

          <div className="flex items-center gap-6">
            <span className="text-[18px]">© 2026 </span>
            <div className="flex gap-2">
              <div className="flex gap-2">
  <button
    onClick={() => {
      playClickSound();
      setIsMinimized(true);
    }}
    className="w-8 h-7 border-2 border-[#6b421d] bg-[#8a5a2b] text-black font-bold"
  >
    −
  </button>

  <button
    onClick={() => {
      playClickSound();
      setIsMaximized(!isMaximized);
    }}
    className="w-8 h-7 border-2 border-[#6b421d] bg-[#8a5a2b] text-black font-bold"
  >
    □
  </button>

  <button
    onClick={() => {
      playClickSound();
      setIsClosed(true);
    }}
    className="w-8 h-7 border-2 border-[#6b421d] bg-[#8a5a2b] text-black font-bold"
  >
    
  </button>
</div>
            </div>
          </div>
        </div>

        {/* Main body */}
        <div className="h-[calc(100%-46px)] flex flex-col">

          <div className="flex flex-1 min-h-0">

            {/* Sidebar */}
            <aside className="w-[250px] bg-[#2b1c0d] border-r-[4px] border-[#6b421d] p-3 flex flex-col">
              <button
  onClick={() => {
    playClickSound();
    setActiveModule("HOME");
  }}
  className="text-center border-2 border-[#6b421d] bg-[#5b3a18] py-2 mb-3 text-[18px] hover:bg-[#6b421d]"
>
  MAIN MENU
</button>

              <div className="border-2 border-[#6b421d] flex-1 overflow-y-auto">
                {menuItems.map((item) => (
                  <button
                    key={item}
                    onClick={() => setActiveModule(item)}
                    className={`w-full flex items-center justify-between px-5 py-[14px] border-b-2 border-dashed border-[#6b421d] text-[18px] tracking-wider hover:bg-[#5b3a18] transition ${
                      activeModule === item ? "bg-[#6b421d] text-[#f2dc82]" : ""
                    }`}
                  >
                    <span>
  {item === "DINOSAURS" && "🦖 "}
  {item === "PERIODS" && "⏳ "}
  {item === "FOSSILS" && "⛏ "}
  {item === "LOCATIONS" && "🗺 "}
  {item === "DISCOVERIES" && "📜 "}
  {item === "GLOSSARY" && "📚 "}
  {item === "QUIZ" && "❓ "}
  {item === "AI ASSISTANT" && "🤖 "}
  {item === "BATTLE" && "⚔️ "}
  {item}
</span>
                    {activeModule === item && <span>▶</span>}
                  </button>
                ))}
              </div>

              <div className="mt-3 border-2 border-[#7fa747] bg-[#071409] p-3 text-[15px] leading-tight text-[#a9d36b]">
                <p>SYSTEM STATUS</p>
                <p>MEMORY: OK</p>
                <p>GRAPHICS: OK</p>
                <p>DATABASE: ONLINE</p>
                <div className="border-t border-[#7fa747] my-2"></div>
                <p className="text-[13px] text-[#7fa747]">CURRENT TIME</p>
              </div>
            </aside>

            {/* Center screen */}
            <main className="flex-1 relative overflow-hidden bg-[#102415] border-r-[4px] border-[#6b421d]">

              {/* Grid */}
             {activeModule === "HOME" && (
  <div className="absolute right-0 top-0 w-[58%] h-full z-[1] overflow-hidden">

    {/* background tone */}
    <div className="absolute inset-0 bg-[#0b2d1c]"></div>
    <div className="absolute right-[130px] bottom-[90px] w-[320px] h-[260px] bg-[radial-gradient(circle,rgba(180,85,25,0.45)_0%,rgba(80,35,10,0.25)_35%,transparent_70%)] blur-xl"></div>
<div className="absolute inset-0 opacity-20 bg-[linear-gradient(rgba(150,220,90,0.2)_1px,transparent_1px),linear-gradient(90deg,rgba(150,220,90,0.2)_1px,transparent_1px)] bg-[size:20px_20px]"></div>
    {/* spinosaurus */}
   <img
  src={spinoHero}
  alt="Spinosaurus"
  onClick={() => {
    const roar = new Audio("/roar.mp3");
    roar.currentTime = 0;
    roar.volume = 1;
    roar.play().catch(() => {});
  }}
  className="spino-idle absolute right-[-35px] bottom-[-35px] h-[112%] object-contain opacity-95 cursor-pointer z-10"
  style={{
    filter:
      "sepia(1) saturate(1.8) hue-rotate(350deg) brightness(0.85) contrast(1.7) drop-shadow(0 0 18px rgba(196,126,42,0.45))",
    mixBlendMode: "screen",
  }}
/>
<div className="absolute bottom-[40px] right-[120px] w-[420px] h-[80px] bg-black/60 blur-3xl rounded-full"></div>

    {/* left fade blend */}
    <div className="absolute inset-0 pointer-events-none bg-gradient-to-r from-[#102415] via-[#102415]/15 to-transparent"></div>

  </div>
)}
  
              {/* HOME */}
              {activeModule === "HOME" && (
                 <div className="relative z-[5] h-full px-8 py-6">
                  <div className="max-w-[560px] ml-4">
                    <p className="text-[20px] tracking-widest mb-3">
                      WELCOME TO THE ULTIMATE DINOSAUR COMPENDIUM
                    </p>

                    <h1 className="text-[60px] leading-[0.95] font-black text-[#d8d875] tracking-widest text-glow-amber text align-center uppercase">
                      DINODEX
                    </h1>

                   <div className="mt-4 h-[2px] w-[520px] bg-[#d8d875]"></div>
                  </div>

                  <div className="mt-6 ml-4 w-[520px] border-2 border-[#8ab34f] bg-[#102415]/80 p-6 text-[25px] leading-tight text-[#b7d36b] shadow-[0_0_15px_rgba(138,179,79,0.35)]">
                    <p>Explore the prehistoric world of dinosaurs.</p>
                    <br />
                    <p>Learn about their lives, habitats, fossils and the earth they ruled.</p>
                    <br />
                    <button
                      onClick={() => setActiveModule("DINOSAURS")}
                      className="text-[#d8d875] hover:text-white"
                    >
                      &gt; START YOUR JOURNEY_
                    </button>
                  </div>

                  <div className="mt-5 ml-4 w-[520px] border-2 border-[#8ab34f] bg-[#102415]/80 p-4 flex items-center gap-5">
                    <div className="flex-1">
                      <p className="text-[18px] text-[#d8d875]">FEATURED DINOSAUR</p>
                      <p className="text-[20px] text-[#d8d875] mt-2 uppercase">
                        {selectedDino.name}
                      </p>
                      <p className="text-[18px] text-[#b7d36b]">{selectedDino.period}</p>
                      <p className="text-[18px] text-[#b7d36b]">
                        Location: {selectedDino.region}
                      </p>
                    </div>

                 <div className="w-full h-[360px] border-2 border-[#6b421d] bg-black/60 p-4 flex items-center justify-center">
  <img
    src={selectedDino.image}
    alt={selectedDino.name}
    className="max-w-full max-h-full object-contain sepia brightness-90"
  />
</div>
                  </div>
                </div>
              )}

              {/* DINOSAURS */}
              {activeModule === "DINOSAURS" && (
                <div className="relative z-10 h-full p-5">
                  <div className="border-2 border-[#6b421d] bg-[#11190d]/90 h-full flex">
                    <div className="w-[35%] border-r-2 border-[#6b421d] overflow-y-auto p-4">
                      <input
  type="text"
  placeholder="SEARCH SPECIMEN..."
  value={searchTerm}
  onChange={(e) => setSearchTerm(e.target.value)}
  className="w-full mb-4 bg-[#071409] border-2 border-[#6b421d] px-3 py-2 text-[#d8d875] outline-none placeholder:text-[#7fa747]"
/>
<div className="grid grid-cols-2 gap-2 mb-4">
  {["ALL", "TRIASSIC", "JURASSIC", "CRETACEOUS"].map((era) => (
    <button
      key={era}
      onClick={() => setEraFilter(era)}
      className={`border border-[#6b421d] px-2 py-1 text-[13px] ${
        eraFilter === era
          ? "bg-[#6b421d] text-[#f2dc82]"
          : "bg-[#071409] text-[#7fa747] hover:bg-[#2b1c0d]"
      }`}
    >
      {era}
    </button>
  ))}
</div>
<div className="grid grid-cols-2 gap-2 mb-4">
  {["ALL", "CARNIVORE", "HERBIVORE", "OMNIVORE", "PISCIVORE"].map((diet) => (
    <button
      key={diet}
      onClick={() => setDietFilter(diet)}
      className={`border border-[#6b421d] px-2 py-1 text-[13px] ${
        dietFilter === diet
          ? "bg-[#6b421d] text-[#f2dc82]"
          : "bg-[#071409] text-[#7fa747] hover:bg-[#2b1c0d]"
      }`}
    >
      {diet}
    </button>
  ))}
</div>
<h2 className="text-[24px] text-[#d8d875]">
  SPECIMEN DATABASE
</h2>

<p className="text-[14px] text-[#9aa75c] mb-3">
  SPECIMENS FOUND: {filteredDinos.length}
</p>

                     {filteredDinos.map((dino) => (
  <button
    key={dino._id}
    onClick={() => {
      setSelectedDino(dino);

      const roar = new Audio("/roar.mp3");
      roar.currentTime = 0;
      roar.volume = 1;
      roar.play().catch(() => {});
    }}
    className={`block w-full text-left border border-[#6b421d] px-3 py-2 mb-2 hover:bg-[#5b3a18] ${
      selectedDino?._id === dino._id ? "bg-[#5b3a18]" : "bg-[#102415]"
    }`}
  >
    {dino.name}
  </button>
))} 
                    </div>

                    <div className="flex-1 p-6 overflow-y-auto">
                      <h2 className="text-[34px] text-[#d8d875] uppercase">
                        {selectedDino.name}
                      </h2>
                      <p className="text-[20px] text-[#b7d36b] mb-4">
                        [ {selectedDino.period} ]
                      </p>

                      <div className="grid grid-cols-2 gap-6">
                        <div className="text-[21px] leading-relaxed">
                          <p>LENGTH : {selectedDino.length}</p>
                          <p>HEIGHT : {selectedDino.height}</p>
                          <p>WEIGHT : {selectedDino.weight}</p>
                          <p>DIET : {selectedDino.diet}</p>
                          <p>LOCATION : {selectedDino.region}</p>
                          <br />
                          <div className="border-2 border-[#8ab34f] p-4 text-[18px] text-[#b7d36b]">
                            {selectedDino.description}
                          </div>
                          <div className="border-2 border-[#8ab34f] p-4 text-[18px] text-[#b7d36b] mt-4">
  <p className="text-[#d8d875] mb-2">FUN FACTS</p>

  <ul className="list-disc pl-5">
    {selectedDino.funFacts?.map((fact, index) => (
      <li key={index}>{fact}</li>
    ))}
  </ul>
</div>


                        </div>

                        <img
                          src={selectedDino.image}
                          alt={selectedDino.name}
                          className="w-full h-[320px] object-contain sepia brightness-75 border-2 border-[#6b421d]"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

{/* PERIODS*/}
{activeModule === "PERIODS" && (
  <div className="relative z-10 h-full p-6">
    <h2 className="text-[42px] text-[#d8d875] mb-6">
      GEOLOGICAL PERIODS
    </h2>

    <div className="grid grid-cols-3 gap-4">
      {[
        { era: "TRIASSIC", years: "252–201 MYA", desc: "First dinosaurs appeared." },
        { era: "JURASSIC", years: "201–145 MYA", desc: "Giant sauropods dominated." },
        { era: "CRETACEOUS", years: "145–66 MYA", desc: "T-Rex, Triceratops and Spinosaurus era." },
      ].map((period) => (
        <div
          key={period.era}
          onClick={() => {
            setEraFilter(period.era);
            setRegionFilter("ALL");
            setDietFilter("ALL");
            setSearchTerm("");
            setActiveModule("DINOSAURS");
          }}
          className="border-2 border-[#6b421d] bg-[#102415]/90 p-5 hover:bg-[#2b1c0d] cursor-pointer"
        >
          <h3 className="text-[28px] text-[#d8d875]">{period.era}</h3>
          <p className="text-[#9edc6f]">{period.years}</p>
          <p className="mt-4 text-[#b7d36b]">{period.desc}</p>
        </div>
      ))}
    </div>
  </div>
)}

{/* LOCATIONS */}
{activeModule === "LOCATIONS" && (
  <div className="relative z-10 h-full p-6 overflow-y-auto">

    <h2 className="text-[42px] text-[#d8d875] mb-6">
      FOSSIL DISCOVERY MAP
    </h2>

    <div className="flex gap-6 mb-6">
      <div className="flex-1 h-[360px] border-2 border-[#6b421d] bg-[#071409] flex items-center justify-center">
        <div className="relative w-full h-full flex items-center justify-center">
        <img
          src={worldMap}
          alt="World Map"
          className="max-w-full max-h-full opacity-80"
        />
       {searchedDino &&
  Object.keys(regionPositions).some((region) =>
    searchedDino.region.toUpperCase().includes(region)
  ) && (
    <img
      src={searchedDino.image}
      alt={searchedDino.name}
      className="absolute w-[40px] h-[40px] object-contain"
      style={
        regionPositions[
          Object.keys(regionPositions).find((region) =>
            searchedDino.region.toUpperCase().includes(region)
          )
        ]
      }
    />
  )}
        </div>
      </div>

      <div className="w-[320px] border-2 border-[#6b421d] bg-[#102415] p-4">
        <h3 className="text-[24px] text-[#d8d875] mb-4">
          FOSSIL SEARCH
        </h3>

        <input
          type="text"
          placeholder="SEARCH DINOSAUR..."
          value={mapSearch}
          onChange={(e) => setMapSearch(e.target.value)}
          className="w-full bg-[#071409] border border-[#6b421d] px-3 py-2 text-[#d8d875] outline-none"
        />

        <p className="text-[#9edc6f] mt-4 text-[14px]">
          Search a dinosaur to locate its fossil region.
        </p>
      </div>
    </div>

    <div className="grid grid-cols-3 gap-4">
      {[
        "NORTH AMERICA",
        "SOUTH AMERICA",
        "EUROPE",
        "AFRICA",
        "ASIA",
        "AUSTRALIA",
      ].map((region) => (
        <div
          key={region}
          onClick={() => {
            setRegionFilter(region);
            setEraFilter("ALL");
            setDietFilter("ALL");
            setSearchTerm("");
            setActiveModule("DINOSAURS");
          }}
          className="border-2 border-[#6b421d] bg-[#102415]/90 p-5 hover:bg-[#2b1c0d] cursor-pointer"
        >
          <h3 className="text-[26px] text-[#d8d875]">{region}</h3>
          <p className="text-[#b7d36b] mt-2">
            Fossils discovered in this region
          </p>
        </div>
      ))}
    </div>

  </div>
)}

{/* FOSSIL HUNT GAME */}
{activeModule === "FOSSILS" && (
  <div className="relative z-10 h-full p-6 overflow-hidden">
    <h2 className="text-[42px] text-[#d8d875] mb-4">
      FOSSIL HUNT
    </h2>

    <div className="border-2 border-[#6b421d] bg-[#071409] h-[420px] relative overflow-hidden">
      <img
  src={farBg}
  className="absolute inset-0 w-full h-full object-cover opacity-45 z-0"
/>

<img
  src={midBg}
  className="absolute inset-0 w-full h-full object-cover opacity-55 z-0"
/>

<img
  src={frontBg}
  className="absolute bottom-0 left-0 w-full h-[70px] object-cover opacity-70 z-[2]"
/>

      {/* Dark overlay */}
<div className="absolute inset-0 bg-gradient-to-b from-[#12351f]/40 to-[#071409]/70 z-[1]"></div>
      

      {/* Explorer */}
    {gameStarted && (
  <div
    className={`absolute z-20 transition-all duration-100 ${
      isHit ? "opacity-40 scale-125" : ""
    }`}
    style={{ bottom: playerY + 20, left: playerX }}
  >
    <img
      src={explorerSprite}
      alt="Explorer"
      className="w-[70px] h-[70px] object-contain"
    />
  </div>
)}

{/* Fossils */}
{gameStarted &&
  fossils.map((f) => (
    <div
      key={f.id}
      className="absolute bottom-[90px] z-20"
      style={{ left: f.x }}
    >
      <img
        src={fossilSprite}
        alt="Fossil"
        className="w-[50px] h-[50px] object-contain"
      />
    </div>
  ))}

{/* Enemy Dino */}
{gameStarted && (
  <div
    className="absolute bottom-[70px] z-20 transition-all duration-100"
    style={{ left: enemyX, bottom: 95 }}
  >
    <img
      src={enemySprite}
      alt="Enemy Dino"
      className="w-[110px] h-[110px] object-contain"
    />
  </div>
)}

{/* Ground */}
<div className="absolute bottom-0 left-0 w-full h-[90px] bg-[#4a2b13] border-t-4 border-[#8ab34f] z-10"></div>

      {/* Game text */}
      <div className="absolute top-4 left-4 text-[#9edc6f] text-[18px]">
        SCORE: {score} | LIVES: {lives} | MODE: EXCAVATION
      </div>

      <div className="absolute top-4 right-4 text-[#d8d875] text-[18px]">
        CONTROLS: ← → SPACE
      </div>
      {lives <= 0 && (
  <div className="absolute inset-0 z-40 bg-black/80 flex flex-col items-center justify-center text-[#d8d875]">
    <p className="text-[44px] mb-4">GAME OVER</p>
    <button
      onClick={() => {
        setLives(3);
        setScore(0);
        setPlayerX(120);
        setPlayerY(230);
        setFossils([
          { id: 1, x: 360 },
          { id: 2, x: 560 }
        ]);
      }}
      className="border-2 border-[#8ab34f] px-8 py-3 bg-[#102415] hover:bg-[#2b1c0d]"
    >
      RESTART FOSSIL HUNT
    </button>
  </div>
)}
      <button
  onClick={() => {
    setGameStarted(true);
    setLives(3);
    setScore(0);
    setPlayerX(120);
    setPlayerY(70);
    setEnemyX(900);
    setFossils([
      { id: 1, x: 360 },
      { id: 2, x: 560 },
    ]);
  }}
  className="absolute bottom-[25px] left-1/2 -translate-x-1/2 border-2 border-[#8ab34f] px-8 py-3 text-[#d8d875] bg-[#102415] hover:bg-[#2b1c0d] text-[22px] z-40"
>
  START FOSSIL HUNT
</button>
    </div>
  </div>
)}
{/* DISCOVERIES */}
{activeModule === "DISCOVERIES" && (
  <div className="relative z-10 h-full p-6 overflow-y-auto">

    <h2 className="text-[42px] text-[#d8d875] mb-6">
      MAJOR PALEONTOLOGY DISCOVERIES
    </h2>

    <div className="grid grid-cols-2 gap-4">

      {discoveries.map((item) => (
        <div
          key={item.id}
          className="border-2 border-[#6b421d] bg-[#102415]/90 p-5 hover:bg-[#2b1c0d]"
        >
          <h3 className="text-[26px] text-[#d8d875]">
            {item.year} — {item.title}
          </h3>

          <p className="text-[#9edc6f] mt-1">
            Location: {item.location}
          </p>

          <p className="text-[#b7d36b] mt-3">
            {item.summary}
          </p>

        </div>
      ))}

    </div>

  </div>
)}
{/* GLOSSARY */}
{activeModule === "GLOSSARY" && (
  <div className="relative z-10 h-full p-6 overflow-y-auto">

    <h2 className="text-[42px] text-[#d8d875] mb-6">
      MAJOR TERMINOLOGIES
    </h2>

    <div className="grid grid-cols-2 gap-4">

      {glossary.map((item) => (
        <div
          key={item.id}
          className="border-2 border-[#6b421d] bg-[#102415]/90 p-5 hover:bg-[#2b1c0d]"
        >
          <h3 className="text-[26px] text-[#d8d875]">
            {item.term}
          </h3>

          <p className="text-[#b7d36b] mt-2">
            {item.meaning}
          </p>

        </div>
      ))}

    </div>

  </div>
)}
{/* BATTLE SIMULATOR */}
{/* BATTLE SIMULATOR */}
{activeModule === "BATTLE" && (

  !battleData ? (

    <div className="relative z-10 h-full flex items-center justify-center">
      <div className="border-2 border-[#8ab34f] bg-[#071409] p-8 text-center">
        <h2 className="text-[36px] text-[#d8d875] mb-4">
          DINO BATTLE SIMULATOR
        </h2>

        <p className="text-[#9edc6f] text-[22px]">
          Go to AI Assistant and type:
        </p>

        <p className="text-[#d8d875] text-[24px] mt-3">
          battle T-Rex vs Spinosaurus
        </p>
      </div>
    </div>

  ) : (

    <div className="relative z-10 h-full p-6 overflow-y-auto">

      <h2 className="text-[42px] text-[#d8d875] mb-6">
        DINO BATTLE SIMULATOR
      </h2>

      <div className="border-2 border-[#6b421d] bg-[#071409] p-6">

        <div className="flex justify-between items-center mb-6">

          {/* Dino 1 */}
          <div className="text-center">
            <img
              src={battleData.dino1.image}
              className="w-[180px] h-[180px] object-contain mb-2"
            />
            <div className="w-[180px] h-[10px] bg-black border border-[#8ab34f] mt-2">
  <div
    className="h-full bg-red-500"
    style={{ width: `${dino1HP}%` }}
  ></div>
</div>
            <p className="text-[#d8d875] text-[20px]">
              {battleData.dino1.name}
            </p>
          </div>

          <p className="text-[28px] text-[#8ab34f]">VS</p>

          {/* Dino 2 */}
          <div className="text-center">
            <img
              src={battleData.dino2.image}
              className="w-[180px] h-[180px] object-contain mb-2"
            />
            <div className="w-[180px] h-[10px] bg-black border border-[#8ab34f] mt-2">
  <div
    className="h-full bg-red-500"
    style={{ width: `${dino2HP}%` }}
  ></div>
</div>
            <p className="text-[#d8d875] text-[20px]">
              {battleData.dino2.name}
            </p>
          </div>

        </div>

        <div className="text-center mb-6">
          <p className="text-[26px] text-[#9edc6f]">
            WINNER: {battleData.winner.name}
          </p>
        </div>

        <div className="border border-[#8ab34f] bg-black/50 p-4 text-[#b7d36b]">
          {battleData.log.map((line, i) => (
            <p key={i}>{line}</p>
          ))}
        </div>

      </div>
    </div>

  )
)}
{activeModule === "QUIZ" && (
    <div className="relative z-10 h-full p-6 flex items-center justify-center">

    <h2 className="text-[42px] text-[#d8d875] mb-6">
      DINO KNOWLEDGE TEST
    </h2>

    <div
  className={`border-2 bg-[#102415]/90 p-6 w-[720px] max-h-[70vh] overflow-y-auto transition-all duration-300 ${
    answerStatus === "correct"
      ? "border-green-400 shadow-[0_0_30px_rgba(74,222,128,0.8)]"
      : answerStatus === "wrong"
      ? "border-red-500 animate-pulse"
      : "border-[#6b421d]"
  }`}
>

      {quizCount < QUIZ_LIMIT && (
        <>

        <div className="flex justify-between items-center mb-4">
  <p className="text-[#9edc6f]">
    TIME LEFT: {quizTime}s
    <div className="w-full h-[8px] border border-[#6b421d] mt-2 mb-4">
  <div
    className="h-full bg-[#8ab34f] transition-all duration-1000"
    style={{ width: `${(quizTime / 10) * 100}%` }}
  ></div>
</div>
  </p>

  <p className="text-[#d8d875]">
    QUESTION {quizCount + 1} / {QUIZ_LIMIT}
  </p>
</div>

<div className="w-full h-[140px] border-2 border-[#6b421d] bg-black/50 flex items-center justify-center mb-5">
  <img
    src={quizImage}
    alt="Quiz Dinosaur"
    className="max-h-full max-w-full object-contain sepia brightness-90"
  />
</div>
          <p className="text-[22px] text-[#b7d36b] mb-6">
            {quizQuestion}
          </p>

          <div className="grid grid-cols-2 gap-4">
            {quizOptions.map((opt) => (
              <button
                key={opt}
                onClick={() => {
  if (quizCount >= QUIZ_LIMIT) return;

  if (opt === quizAnswer) {
    setQuizScore((s) => s + 1);
    setAnswerStatus("correct");
  } else {
    setAnswerStatus("wrong");
  }

  setTimeout(() => {
    setAnswerStatus("");
    setQuizCount((c) => c + 1);

    if (quizCount + 1 < QUIZ_LIMIT) {
      generateQuiz();
    }
  }, 600);
}}
                className="border border-[#6b421d] px-4 py-3 bg-[#071409] hover:bg-[#2b1c0d]"
              >
                {opt}
              </button>
            ))}
          </div>

          <p className="mt-6 text-[#9edc6f]">
            QUESTION: {quizCount} / {QUIZ_LIMIT} | SCORE: {quizScore}
          </p>
        </>
      )}

      {quizCount >= QUIZ_LIMIT && (
        <div className= "border-2 border- [#8ab34f] p-6 text-center shadow-[0_0_25px_rgba(138,179,79,0.5)]">
          <p className="text-[28px] text-[#d8d875] mb-3">
            QUIZ COMPLETE
          </p>

          <p className="text-[#9edc6f] text-[22px]">
            FINAL SCORE: {quizScore} / {QUIZ_LIMIT}
          </p>

          <button
            onClick={() => {
              setQuizScore(0);
              setQuizCount(0);
              generateQuiz();
            }}
            className="mt-4 border border-[#6b421d] px-4 py-2 bg-[#071409] hover:bg-[#2b1c0d]"
          >
            RESTART QUIZ
          </button>
        </div>
      )}

    </div>
  </div>
)}
            </main>
          </div>
           {activeModule === "AI ASSISTANT" && (
  <div className="relative z-10 h-full p-6">
    <h2 className="text-[42px] text-[#d8d875] mb-6">
      DINODEX AI ASSISTANT
    </h2>

    <div className="border-2 border-[#6b421d] bg-[#071409] p-6 w-[720px]">
      <p className="text-[#9edc6f] text-[18px] mb-4">
        &gt; AI TERMINAL READY
      </p>

      <div className="border border-[#8ab34f] bg-black/50 p-4 min-h-[180px] text-[#b7d36b] text-[20px] mb-5">
        {aiDisplayed || aiResponse}
      </div>

      <div className="flex gap-3">
        <input
          value={aiInput}
          onChange={(e) => setAiInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter") askDinoAI();
          }}
          placeholder="Ask about a dinosaur..."
          className="flex-1 bg-[#102415] border-2 border-[#6b421d] px-4 py-3 text-[#d8d875] outline-none"
        />

        <button
          onClick={askDinoAI}
          className="border-2 border-[#8ab34f] px-6 py-3 bg-[#102415] text-[#d8d875] hover:bg-[#2b1c0d]"
        >
          ASK
        </button>
      </div>
    </div>
  </div>
)}
          {/* Bottom action menu */}
          <div className="h-[145px] bg-[#2b1c0d] border-t-[4px] border-[#6b421d] grid grid-cols-6">
            {bottomItems.map((item, index) => (
              <button
                key={item}
                onClick={() => {
                  const modules = ["DINOSAURS", "PERIODS", "FOSSILS", "LOCATIONS", "DISCOVERIES"];
                  setActiveModule(modules[index]);
                }}
                className="border-r-2 border-[#6b421d] flex flex-col items-center justify-center text-[18px] hover:bg-[#5b3a18]"
              >
                <div className="text-[34px] mb-1">
                  {["🦖", "⏳", "⛏", "🗺", "📜"][index]}
                </div>
                <span className="whitespace-pre-line leading-tight">{item}</span>
              </button>
            ))}
          </div>

          {/* Status bar */}
          <div className="h-[35px] bg-[#030603] border-t-[3px] border-[#6b421d] flex items-center justify-between px-4 text-[18px] text-[#8fd05a]">
            <span>DATABASE CONNECTED...</span>
            <span>{time}</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;