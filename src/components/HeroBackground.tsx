import React from "react";

// Exact cubic Bezier trace of the curved guide line in /images/page-bg.png (1024x961 SVG space)
const HERO_CURVE_PATH =
  "M 0.00 652.04 C 5.21 647.52, 20.45 633.46, 31.28 624.94 C 42.11 616.43, 53.08 607.74, 64.97 600.96 C 76.87 594.17, 89.62 588.33, 102.67 584.25 C 115.72 580.17, 129.68 578.88, 143.26 576.49 C 156.84 574.10, 170.73 573.03, 184.13 569.91 C 197.54 566.79, 210.99 563.06, 223.67 557.80 C 236.34 552.54, 248.59 545.73, 260.20 538.36 C 271.80 530.98, 282.53 522.15, 293.30 513.55 C 304.08 504.95, 313.81 494.95, 324.85 486.75 C 335.90 478.55, 347.62 471.19, 359.58 464.36 C 371.54 457.53, 384.12 451.63, 396.61 445.75 C 409.11 439.88, 421.51 433.42, 434.54 429.11 C 447.57 424.81, 461.23 422.11, 474.81 419.92 C 488.39 417.73, 502.26 416.30, 516.02 415.98 C 529.78 415.67, 543.68 416.47, 557.36 418.03 C 571.04 419.59, 584.48 423.15, 598.10 425.33 C 611.72 427.50, 625.37 430.64, 639.06 431.09 C 652.76 431.55, 666.62 429.78, 680.26 428.07 C 693.91 426.37, 707.61 424.17, 720.94 420.88 C 734.28 417.60, 747.73 413.85, 760.27 408.37 C 772.80 402.88, 785.26 396.19, 796.15 387.98 C 807.04 379.77, 817.28 369.89, 825.62 359.11 C 833.95 348.32, 840.44 335.76, 846.16 323.29 C 851.87 310.82, 855.64 297.39, 859.91 284.29 C 864.18 271.19, 867.15 257.65, 871.78 244.69 C 876.41 231.73, 881.33 218.72, 887.69 206.54 C 894.06 194.36, 902.43 183.20, 909.96 171.64 C 917.50 160.07, 925.22 148.63, 932.91 137.18 C 940.61 125.72, 948.35 114.30, 956.11 102.89 C 963.87 91.48, 971.76 80.14, 979.46 68.71 C 987.17 57.28, 995.10 45.78, 1002.36 34.33 C 1009.62 22.87, 1019.58 5.72, 1023.02 0.00";

export function HeroBackground() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 overflow-hidden select-none"
    >
      <div
        className="relative h-[164svh] w-full"
        style={{
          maskImage:
            "linear-gradient(to bottom, black 0%, black 52%, transparent 60.2%)",
          WebkitMaskImage:
            "linear-gradient(to bottom, black 0%, black 52%, transparent 60.2%)",
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src="/images/page-bg.png"
          alt=""
          width={2048}
          height={1922}
          draggable={false}
          decoding="sync"
          fetchPriority="high"
          className="h-full w-full object-fill"
        />

        {/* Crisp non-scaling vector overlays matching page-bg.png 1:1 on all widths */}
        <svg
          className="absolute inset-0 h-full w-full"
          viewBox="0 0 1024 961"
          preserveAspectRatio="none"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <line
            x1="185"
            y1="0"
            x2="0"
            y2="187"
            stroke="rgba(162, 166, 174, 0.35)"
            strokeWidth="1"
            vectorEffect="non-scaling-stroke"
          />

          {/* Neutralize baked grey line underneath so only the red stroke shows cleanly */}
          <path
            d={HERO_CURVE_PATH}
            stroke="rgba(246, 246, 247, 0.78)"
            strokeWidth="2"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />

          <path
            d={HERO_CURVE_PATH}
            stroke="#E81E1E"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
        </svg>
      </div>
    </div>
  );
}
