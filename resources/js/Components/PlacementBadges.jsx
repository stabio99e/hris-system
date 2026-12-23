import React, { useState } from 'react';

export default function PlacementBadges({ info, compact = false }) {
    const [expanded, setExpanded] = useState(false);

    if (!info) return null;

    const placements = info.placements || [];
    const totalPts = placements.length;
    const totalBranches = placements.reduce((acc, p) => acc + (p.branches?.length || 0), 0);
    const hasExtra = totalPts > 1 || totalBranches > 1;

    return (
        <div className="mt-1 space-y-1">
            {/* Primary PT, Branch & Department Line */}
            <div className="flex flex-wrap items-center gap-1 text-[11px] text-slate-600">
                <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-slate-100 text-slate-800 font-medium border border-slate-200/80">
                    <span>{info.company_name || 'Perusahaan'}</span>
                    <span className="text-slate-400">&bull;</span>
                    <span className="text-slate-700">{info.branch_name || 'Cabang'}</span>
                </span>

                {info.department_name && info.department_name !== '-' && (
                    <span className="px-1.5 py-0.5 rounded bg-white border border-slate-200 text-slate-600">
                        {info.department_name}
                    </span>
                )}

                {!compact && info.role_name && (
                    <span className="px-1.5 py-0.5 rounded bg-slate-900 text-white text-[10px] font-mono">
                        {info.role_name}
                    </span>
                )}

                {hasExtra && (
                    <button
                        type="button"
                        onClick={(e) => {
                            e.stopPropagation();
                            setExpanded((v) => !v);
                        }}
                        className="px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-semibold hover:bg-blue-100 transition"
                    >
                        {expanded
                            ? 'Sembunyikan'
                            : `+${Math.max(1, totalPts - 1)} PT / ${totalBranches} Cabang`}
                    </button>
                )}
            </div>

            {/* Expandable Full Multi-PT & Multi-Branch Duty List */}
            {expanded && hasExtra && (
                <div className="p-2 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5 text-[11px]">
                    <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
                        Seluruh Penugasan Aktif ({totalPts} PT &bull; {totalBranches} Cabang)
                    </div>
                    {placements.map((p) => (
                        <div key={p.company_id} className="flex flex-wrap items-center justify-between gap-2 bg-white px-2 py-1 rounded border border-slate-200/80">
                            <div className="font-semibold text-slate-800 flex items-center gap-1.5">
                                <span>{p.company_name}</span>
                                {p.role && (
                                    <span className="text-[10px] font-mono px-1 py-0.2 rounded bg-slate-100 text-slate-600">
                                        {p.role}
                                    </span>
                                )}
                            </div>
                            <div className="text-slate-600">
                                {(p.branches || []).join(', ') || '-'}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
