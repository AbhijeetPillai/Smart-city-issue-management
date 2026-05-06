/**
 * PageShell — wraps every page with the consistent Smart City
 * sky-blue hero header + city skyline, then a white content area.
 */
export function CitySkyline() {
  return (
    <svg viewBox="0 0 1440 220" className="absolute bottom-0 left-0 w-full"
      preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
      <g opacity="0.30">
        {[
          [0,130,38],[42,110,28],[74,90,52],[130,120,34],[168,75,44],
          [216,105,28],[248,60,54],[306,88,38],[348,115,34],[386,70,58],
          [448,95,38],[490,50,48],[542,85,34],[580,108,44],[628,65,54],
          [686,90,38],[728,72,48],[780,100,34],[818,80,58],[880,115,38],
          [922,55,52],[978,92,44],[1026,75,48],[1078,105,34],[1116,65,58],
          [1178,88,38],[1220,115,34],[1258,70,52],[1314,95,44],[1360,80,38],
          [1402,110,38],
        ].map(([x, y, w], i) => (
          <rect key={i} x={x} y={y} width={w} height={220 - y}
            fill={i % 3 === 0 ? '#2563eb' : i % 3 === 1 ? '#60a5fa' : '#93c5fd'} rx="2" />
        ))}
        {/* windows */}
        {[74,168,248,386,490,628,728,818,978,1078,1178].map((x, i) => (
          <g key={i}>
            <rect x={x+8}  y={100+(i%3)*18} width="7" height="7" fill="#fef08a" opacity="0.75"/>
            <rect x={x+20} y={100+(i%3)*18} width="7" height="7" fill="#fef08a" opacity="0.55"/>
            <rect x={x+8}  y={122+(i%3)*18} width="7" height="7" fill="#fef08a" opacity="0.45"/>
            <rect x={x+20} y={122+(i%3)*18} width="7" height="7" fill="#fef08a" opacity="0.65"/>
          </g>
        ))}
      </g>
      {/* road */}
      <rect x="0" y="188" width="1440" height="32" fill="#94a3b8" opacity="0.35"/>
      <rect x="0" y="194" width="1440" height="3"  fill="#e2e8f0" opacity="0.5"/>
      {/* trees */}
      {[40,140,280,430,580,730,880,1030,1180,1330].map((x, i) => (
        <g key={i}>
          <rect x={x+7} y="174" width="5" height="16" fill="#4ade80" opacity="0.7"/>
          <ellipse cx={x+9} cy="172" rx="11" ry="9" fill="#22c55e" opacity="0.8"/>
        </g>
      ))}
      {/* white fade at bottom */}
      <rect x="0" y="200" width="1440" height="20" fill="white" opacity="0.6"/>
    </svg>
  );
}

/** Thin blue banner shown at top of every page */
export function PageHeroBanner({ title, subtitle, children }) {
  return (
    <div className="relative overflow-hidden bg-gradient-to-b from-sky-400 via-sky-200 to-white pt-10 pb-24 px-6">
      {/* clouds */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-4  left-[8%]  w-28 h-8  bg-white/55 rounded-full blur-sm"/>
        <div className="absolute top-8  left-[13%] w-18 h-6  bg-white/45 rounded-full blur-sm"/>
        <div className="absolute top-3  right-[15%] w-36 h-10 bg-white/55 rounded-full blur-sm"/>
        <div className="absolute top-10 right-[22%] w-22 h-7  bg-white/45 rounded-full blur-sm"/>
        <div className="absolute top-2  left-[42%] w-24 h-8  bg-white/50 rounded-full blur-sm"/>
      </div>
      <CitySkyline />
      <div className="relative z-10 max-w-6xl mx-auto text-center">
        {title && <h1 className="text-3xl md:text-4xl font-extrabold text-gray-900 mb-2">{title}</h1>}
        {subtitle && <p className="text-gray-700 text-sm max-w-md mx-auto">{subtitle}</p>}
        {children}
      </div>
    </div>
  );
}
