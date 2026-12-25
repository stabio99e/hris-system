import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

export default function ConfirmModal({
    open,
    title = 'Konfirmasi Hapus',
    description,
    confirmLabel = 'Hapus',
    variant = 'danger',
    requirePassword = false,
    processing = false,
    error = null,
    onClose,
    onConfirm,
}) {
    const [password, setPassword] = useState('');

    useEffect(() => {
        if (open) setPassword('');
    }, [open]);

    if (!open) return null;

    const isDanger = variant === 'danger';

    const handleSubmit = (e) => {
        e.preventDefault();
        onConfirm(password);
    };

    const modalNode = (
        <div
            onClick={onClose}
            style={{ zIndex: 100 }}
            className="fixed inset-0 flex items-center justify-center bg-slate-900/55 backdrop-blur-xs p-4"
        >
            <div onClick={(e) => e.stopPropagation()} className="bg-white rounded-2xl border border-slate-200 shadow-2xl w-full max-w-md overflow-hidden">
                <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
                    <h3 className={`text-base font-semibold ${isDanger ? 'text-rose-700' : 'text-slate-900'}`}>
                        {title}
                    </h3>
                    <button type="button" onClick={onClose} className="text-slate-400 hover:text-slate-600 text-xl leading-none">
                        &times;
                    </button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div className="text-xs text-slate-600 leading-relaxed">
                        {description}
                    </div>
                    {error && (
                        <div className="px-3 py-2 rounded-lg bg-rose-50 border border-rose-200 text-xs text-rose-700 font-medium">
                            {error}
                        </div>
                    )}
                    {requirePassword && (
                        <input
                            type="password"
                            required
                            autoFocus
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Masukkan kata sandi Anda..."
                            className="w-full border border-slate-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#0E3A8F]/15 focus:border-[#0E3A8F]"
                        />
                    )}
                    <div className="flex justify-end gap-2 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 border border-slate-300 rounded-lg text-sm text-slate-700 hover:bg-slate-50"
                        >
                            Batal
                        </button>
                        <button
                            type="submit"
                            disabled={processing || (requirePassword && !password)}
                            className={`px-4 py-2 text-white rounded-lg text-sm font-semibold transition disabled:opacity-50 ${
                                isDanger ? 'bg-rose-600 hover:bg-rose-700' : 'bg-[#0E3A8F] hover:bg-[#0A2D73]'
                            }`}
                        >
                            {processing ? 'Memproses...' : confirmLabel}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );

    return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
}
