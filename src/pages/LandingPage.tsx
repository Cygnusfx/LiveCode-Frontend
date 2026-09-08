import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, MousePointer2 } from "lucide-react";
import { Link } from "react-router-dom";
import landingImg from "../assets/images/landingImg.png";

type RemoteCursor = {
  x: number;
  y: number;
};

export default function LandingPage() {
  const heroRef = useRef<HTMLDivElement>(null);

  const [aanya, setAanya] = useState<RemoteCursor>({
    x: 24,
    y: 40,
  });

  const [rohan, setRohan] = useState<RemoteCursor>({
    x: 78,
    y: 34,
  });
  const youRef = useRef<HTMLDivElement>(null);

  /*
   * YOU CURSOR
   * Tracks actual mouse position.
   */
  useEffect(() => {
    const hero = heroRef.current;

    if (!hero) return;

    let frame = 0;

    const handleMouseMove = (e: MouseEvent) => {
      cancelAnimationFrame(frame);

      frame = requestAnimationFrame(() => {
        const rect = hero.getBoundingClientRect();

        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;

        if (youRef.current) {
          youRef.current.style.left = `${x}%`;
          youRef.current.style.top = `${y}%`;
        }
      });
    };

    hero.addEventListener("mousemove", handleMouseMove);

    return () => {
      cancelAnimationFrame(frame);
      hero.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  /*
   * FAKE COLLABORATORS
   */
  useEffect(() => {
    let timeout: number;

    const moveAanya = () => {
      setAanya({
        x: Math.random() * 55 + 10,
        y: Math.random() * 55 + 20,
      });

      // pause between movements
      timeout = window.setTimeout(moveAanya, Math.random() * 1800 + 1200);
    };

    moveAanya();

    return () => clearTimeout(timeout);
  }, []);

  useEffect(() => {
    let timeout: number;

    const moveRohan = () => {
      setRohan({
        x: Math.random() * 45 + 50,
        y: Math.random() * 55 + 20,
      });

      timeout = window.setTimeout(moveRohan, Math.random() * 2200 + 1400);
    };

    moveRohan();

    return () => clearTimeout(timeout);
  }, []);

  return (
    <main
      ref={heroRef}
      style={{
        backgroundImage: `url(${landingImg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
      }}
      className="relative min-h-screen sm:cursor-none overflow-hidden bg-[#090909] text-white"
    >
      {/* <div className="absolute inset-0">
        <div className="absolute inset-0 bg-[#090909]" />

       
        <div className="wave wave-one" />
        <div className="wave wave-two" />
        <div className="wave wave-three" />

        
        <div className="absolute inset-0 bg-black/25" />
      </div> */}

      {/* HEADER */}
      <header className="relative z-30 flex items-center justify-between px-6 py-5 sm:px-10">
        {/* Logo */}
        <Link
          to="/"
          className="flex items-center gap-2.5 text-lg font-semibold tracking-tight"
        >
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-black">
            P
          </div>
          PARALLEL
        </Link>

        {/* Auth */}

        {/* {user ? (
          <div className="z-10">
            {user?.avatarUrl ? (
              <div className="flex flex-row items-center gap-0.5">
                <span className="text-sm font-semibold py-1 bg-white px-4 rounded-full text-black">
                  {user?.username ?? "User"}
                </span>
                <img
                  src={user.avatarUrl}
                  alt="User Avatar"
                  className="h-8 w-8 rounded-full"
                />
              </div>
            ) : (
              <span className="text-xs font-semibold border-2 rounded-full h-8 w-8 flex items-center justify-center text-white">
                {(user?.email ?? "?").slice(0, 1).toUpperCase()}
              </span>
            )}
          </div>
        ) : ( */}
        <div className="flex items-center gap-2">
          <Link
            to="/login"
            className="rounded-lg px-4 py-2 text-xs sm:text-sm text-white/70 transition hover:bg-white/10 hover:text-white"
          >
            Sign in
          </Link>

          <Link
            to="/register"
            className="rounded-lg bg-white px-4 py-2 text-xs sm:text-sm font-medium text-black transition hover:bg-white/90"
          >
            Get started
          </Link>
        </div>
        {/* )} */}
      </header>

      {/* CENTER */}
      <div className="relative z-10 flex min-h-[calc(100vh-80px)] items-center justify-center px-5">
        {/* EDITOR */}
        <div className="editor-window relative h-130 sm:h-150 w-full max-w-225 overflow-hidden rounded-2xl">
          {/* Editor header */}
          <div className="flex h-16 items-center justify-between border-b border-white/10 px-5">
            <div className="flex items-center gap-3">
              <button className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-white/60">
                <ArrowLeft size={16} />
              </button>

              <span className="rounded-md bg-white/10 px-2.5 py-1 text-sm text-white/80">
                Untitled
              </span>
            </div>

            <div className="flex items-center gap-2">
              <div className="hidden -space-x-2 sm:flex">
                <div className="avatar">A</div>
                <div className="avatar">R</div>
                <div className="avatar">J</div>
              </div>

              <button className="rounded-lg bg-white/10 px-4 py-2 text-xs text-white/80">
                Share
              </button>

              <button className="rounded-lg bg-blue-500 px-4 py-2 text-xs font-medium">
                Export
              </button>
            </div>
          </div>

          {/* Toolbar */}
          <div className="flex h-12 items-center gap-5 border-b border-white/10 px-5 text-sm text-white/60">
            <span>Normal</span>
            <b>B</b>
            <i>I</i>
            <u>U</u>
            <span>↗</span>
            <span>☷</span>
            <span>☰</span>
            <span>⊞</span>
            <span>⌘</span>
          </div>

          {/* Content */}
          <div className="relative flex h-[calc(100%-112px)] items-center justify-center">
            <div className="max-w-xl px-8">
              <h1 className="text-4xl font-light leading-[1.1] tracking-[-0.04em] text-white/90 sm:text-6xl">
                Ideas flow
                <br />
                better together.
                <span className="ml-1 inline-block h-10 w-0.5 translate-y-1 animate-pulse bg-pink-400" />
              </h1>

              <p className="mt-6 text-base text-white/45 sm:text-lg">
                Write, edit and build — in real time.
              </p>

              <div className="mt-7">
                <Link
                  to="/register"
                  className="group inline-flex items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-medium text-black"
                >
                  Start collaborating
                  <ArrowRight
                    size={15}
                    className="transition-transform group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </div>

            {/* LIVE */}
            <div className="absolute bottom-5 right-5 flex items-center gap-2 rounded-full border border-white/10 bg-black/30 px-3 py-1.5 text-xs text-white/60 backdrop-blur">
              <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
              Live
            </div>
          </div>
        </div>
      </div>

      {/* ========================= */}
      {/* YOU CURSOR */}
      {/* ========================= */}

      <div
        ref={youRef}
        className="pointer-events-none absolute z-40 hidden sm:block"
      >
        <MousePointer2
          size={20}
          fill="#f59e0b"
          strokeWidth={1.5}
          className="text-orange-400"
        />

        <div className="ml-3 -mt-0.5 rounded-md bg-orange-500 px-2.5 py-1 text-xs font-medium">
          You
        </div>
      </div>

      {/* ========================= */}
      {/* AANYA */}
      {/* ========================= */}

      <div
        className="pointer-events-none absolute z-30 hidden transition-all duration-1800 ease-in-out sm:block"
        style={{
          left: `${aanya.x}%`,
          top: `${aanya.y}%`,
        }}
      >
        <MousePointer2
          size={18}
          fill="#ec4899"
          strokeWidth={1.5}
          className="text-pink-500"
        />

        <div className="ml-3 -mt-0.5 rounded-md bg-pink-500 px-2.5 py-1 text-xs font-medium">
          Aanya
        </div>
      </div>

      {/* ========================= */}
      {/* ROHAN */}
      {/* ========================= */}

      <div
        className="pointer-events-none absolute z-30 hidden transition-all duration-2000 ease-in-out sm:block"
        style={{
          left: `${rohan.x}%`,
          top: `${rohan.y}%`,
        }}
      >
        <MousePointer2
          size={18}
          fill="#8b5cf6"
          strokeWidth={1.5}
          className="text-violet-500"
        />

        <div className="ml-3 -mt-0.5 rounded-md bg-violet-600 px-2.5 py-1 text-xs font-medium">
          Rohan
        </div>
      </div>
    </main>
  );
}
