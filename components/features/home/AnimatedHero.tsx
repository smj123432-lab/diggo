// 히어로 섹션 — CSS 애니메이션으로 LCP 최적화 (framer-motion 제거: opacity:0 초기값이 SSR HTML에 포함되어 hydration 전까지 LCP 원소가 invisible 상태가 됨)
export function AnimatedHero() {
  return (
    <div className="relative max-w-6xl mx-auto px-6 py-32 text-center">
      {/* 뱃지 */}
      <div
        className="inline-flex items-center gap-2.5 border border-blue-400/40 bg-blue-500/10 backdrop-blur-sm px-4 py-2 rounded-full text-blue-300 text-xs font-mono tracking-widest uppercase mb-12 animate-fade-in-up [animation-delay:0ms]"
      >
        <span className="w-1.5 h-1.5 bg-blue-400 rounded-full animate-pulse" />
        굴착기 배차 플랫폼
      </div>

      {/* 헤드라인 — LCP 원소: CSS 애니메이션으로 즉시 visible, JS hydration 대기 없음 */}
      <h1
        className="text-5xl sm:text-7xl md:text-8xl font-black leading-[1.05] tracking-tight mb-8 text-white animate-fade-in-up [animation-delay:120ms]"
      >
        경력대로 일하고
        <br />
        <span className="text-blue-400">약속대로 받는다</span>
      </h1>

      {/* 서브텍스트 */}
      <div className="animate-fade-in-up [animation-delay:280ms]">
        <p className="text-slate-300 text-base sm:text-lg max-w-lg mx-auto leading-loose tracking-wide mb-14">
          나이가 아닌 실력으로 선택받는 배차 플랫폼
          <br />
          검증된 기사와 신뢰할 수 있는 소장을 잇습니다
        </p>
      </div>
    </div>
  )
}
