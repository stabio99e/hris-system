import React from 'react';

export default function TepatHrLogo({
    variant = 'color', // 'color' | 'white' | 'monochrome'
    showTagline = false,
    iconOnly = false,
    className = '',
    iconSize = 'w-9 h-9',
    textSize = 'text-xl',
}) {
    const isWhite = variant === 'white';
    const isMono = variant === 'monochrome';

    const leftColor = isWhite ? '#FFFFFF' : isMono ? '#0F172A' : '#2563EB';
    const rightColor = isWhite ? '#93C5FD' : isMono ? '#334155' : '#0B2D5B';
    const rightHeadColor = isWhite ? '#38BDF8' : isMono ? '#0F172A' : '#2563EB';
    const swooshColor = isWhite ? '#FBBF24' : isMono ? '#0F172A' : '#F59E0B';

    return (
        <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
            {/* Official TepatHR.ID Dual-People + Orbital Swoosh SVG Mark */}
            <svg
                className={`${iconSize} shrink-0`}
                viewBox="0 0 48 48"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
            >
                {/* Left Figure Head */}
                <circle cx="16.5" cy="10" r="5" fill={leftColor} />
                {/* Right Figure Head */}
                <circle cx="30.5" cy="12" r="4.5" fill={rightHeadColor} />

                {/* Left Figure Body + Connecting Bridge */}
                <path
                    d="M7.5 22.5C9.5 18.8 13.2 17 17 17C20.5 17 23.4 18.5 25.5 20.4V38.5C25.5 39.6 24.6 40.5 23.5 40.5H21.2C20.1 40.5 19.2 39.6 19.2 38.5V25.2C18.3 24.4 17.2 24 16 24C14.9 24 13.9 24.4 13.2 25.1V38.5C13.2 39.6 12.3 40.5 11.2 40.5H9.5C8.4 40.5 7.5 39.6 7.5 38.5V24.5L7.5 22.5Z"
                    fill={leftColor}
                />

                {/* Right Figure Pillar (Navy) */}
                <path
                    d="M25.5 20.4C27.2 19.1 29.3 18.5 31.6 18.5C34.8 18.5 37.5 20.1 39 22.8L36.2 24.6C35.3 23.5 34.1 23 32.8 23V38.5C32.8 39.6 31.9 40.5 30.8 40.5H27.5C26.4 40.5 25.5 39.6 25.5 38.5V20.4Z"
                    fill={rightColor}
                />

                {/* Dynamic Diagonal Orbital Swoosh */}
                <path
                    d="M5 37.5C15.5 31.5 29.5 23.2 38.2 16.5C41.8 13.7 42.2 11.2 38.5 11.4C36.6 11.5 35.2 12.2 34 13.1C36.2 12.6 38.3 12.9 37.3 14.8C35.5 18.1 21 27.3 5 37.5Z"
                    fill={swooshColor}
                />
            </svg>

            {!iconOnly && (
                <div className="leading-none">
                    <div className={`font-extrabold tracking-tight ${textSize} flex items-baseline`}>
                        <span className={isWhite ? 'text-white' : isMono ? 'text-slate-900' : 'text-[#0B2D5B]'}>
                            Tepat
                        </span>
                        <span className={isWhite ? 'text-[#38BDF8]' : isMono ? 'text-slate-900' : 'text-[#2563EB]'}>
                            HR
                        </span>
                        <span
                            className={`text-[0.76em] font-extrabold ml-0.5 ${
                                isWhite ? 'text-[#38BDF8]' : isMono ? 'text-slate-700' : 'text-[#2563EB]'
                            }`}
                        >
                            .ID
                        </span>
                    </div>
                    {showTagline && (
                        <div className={`text-[10px] font-medium tracking-wide mt-1 ${isWhite ? 'text-blue-200' : 'text-slate-500'}`}>
                            Smart HR Solution for Your Business
                        </div>
                    )}
                </div>
            )}
        </div>
    );
}
