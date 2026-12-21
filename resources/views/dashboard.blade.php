<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Dashboard Admin HR — TepatHR</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet" />
  <script src="https://cdn.tailwindcss.com"></script>
  <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.4/dist/chart.umd.min.js"></script>
  <script>
    tailwind.config = {
      theme: {
        extend: {
          fontFamily: {
            sans: ['"Plus Jakarta Sans"', 'system-ui', '-apple-system', 'sans-serif'],
            mono: ['"JetBrains Mono"', 'monospace'],
          },
          colors: {
            brand: {
              50: '#ECFDF5',
              100: '#D1FAE5',
              500: '#10B981',
              600: '#059669',
              700: '#047857',
              800: '#065F46',
              900: '#064E3B',
            },
          },
        },
      },
    };
  </script>
  <style>
    body {
      background-color: #F8FAFC;
      color: #0F172A;
      -webkit-font-smoothing: antialiased;
    }
    .tabular-nums {
      font-variant-numeric: tabular-nums;
    }
    .map-grid {
      background-image: linear-gradient(to right, rgba(15, 23, 42, 0.045) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(15, 23, 42, 0.045) 1px, transparent 1px);
      background-size: 28px 28px;
    }
    /* Custom scrollbar */
    ::-webkit-scrollbar {
      width: 6px;
      height: 6px;
    }
    ::-webkit-scrollbar-track {
      background: transparent;
    }
    ::-webkit-scrollbar-thumb {
      background: #CBD5E1;
      border-radius: 9999px;
    }
  </style>
</head>
<body class="font-sans min-h-screen flex bg-[#F8FAFC] text-slate-900">

  <!-- Mobile Sidebar Backdrop -->
  <div id="sidebarBackdrop" onclick="toggleSidebar(false)" class="hidden fixed inset-0 z-40 bg-slate-950/50 backdrop-blur-xs lg:hidden"></div>

  <!-- Modern Dark Sidebar -->
  <aside id="sidebar" class="fixed inset-y-0 left-0 z-50 w-[268px] h-screen bg-[#0B0F17] text-slate-300 flex flex-col justify-between border-r border-white/[0.06] transform -translate-x-full lg:translate-x-0 transition-transform duration-200 shrink-0">
    <div class="flex-1 overflow-y-auto min-h-0">
      <!-- Brand Header -->
      <div class="h-16 px-5 flex items-center justify-between border-b border-white/[0.06]">
        <a href="index.html" class="flex items-center gap-2.5 group">
          <div class="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-700 flex items-center justify-center text-white shadow-sm">
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.3">
              <path stroke-linecap="round" stroke-linejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div class="flex items-center gap-2">
            <span class="font-bold text-[15px] text-white tracking-tight">TepatHR</span>
            <span class="text-[10px] font-medium px-1.5 py-0.5 rounded-md bg-white/[0.08] text-slate-300">Cloud</span>
          </div>
        </a>
        <button type="button" onclick="toggleSidebar(false)" class="lg:hidden text-slate-400 hover:text-white p-1" aria-label="Tutup sidebar">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" />
          </svg>
        </button>
      </div>

      <!-- Interactive Workspace Switcher -->
      <div class="px-3.5 pt-4 pb-2 relative">
        <button type="button" id="wsTrigger" onclick="toggleWorkspaceMenu()" class="w-full flex items-center justify-between gap-2.5 p-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.09] border border-white/[0.08] transition-all text-left">
          <div class="flex items-center gap-2.5 min-w-0">
            <div id="wsBadge" class="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">NL</div>
            <div class="min-w-0">
              <div id="wsName" class="text-xs font-semibold text-white truncate">PT Nusantara Logistik</div>
              <div id="wsMeta" class="text-[11px] text-slate-400 truncate">342 karyawan · 6 cabang</div>
            </div>
          </div>
          <svg class="w-4 h-4 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 9l4-4 4 4m0 6l-4 4-4-4" />
          </svg>
        </button>

        <!-- Workspace Switcher Popover -->
        <div id="wsMenu" class="hidden absolute left-3.5 right-3.5 top-[74px] z-50 bg-[#131924] border border-white/10 rounded-xl shadow-2xl p-1.5 space-y-1">
          <div class="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Pilih Workspace Perusahaan</div>
          <div id="wsList" class="space-y-0.5 max-h-64 overflow-y-auto">
            <!-- Populated by JS -->
          </div>
          <div class="pt-1 mt-1 border-t border-white/[0.08]">
            <button type="button" onclick="openNewWorkspaceModal()" class="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-xs font-medium text-emerald-400 hover:bg-white/[0.06] transition-colors">
              <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              Tambah Workspace PT Baru
            </button>
          </div>
        </div>
      </div>

      <!-- Navigation Links -->
      <nav class="px-3.5 py-3 space-y-1 text-[13px] font-medium">
        <div class="px-2.5 pb-1.5 text-[11px] font-semibold text-slate-500">Menu Utama</div>

        <button type="button" onclick="switchView('overview')" id="nav-overview" class="nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-white/[0.09] text-white transition-all">
          <svg class="w-4 h-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 5a1 1 0 011-1h4a1 1 0 011 1v5a1 1 0 01-1 1H5a1 1 0 01-1-1V5zM14 5a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zM14 12a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1v-7z" />
          </svg>
          <span>Ringkasan &amp; Analitik</span>
        </button>

        <button type="button" onclick="switchView('employees')" id="nav-employees" class="nav-item w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-slate-400 hover:bg-white/[0.05] hover:text-slate-100 transition-all">
          <span class="flex items-center gap-3">
            <svg class="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9">
              <path stroke-linecap="round" stroke-linejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>Karyawan &amp; Akun</span>
          </span>
          <span id="sidebarEmpBadge" class="font-mono text-[10px] px-1.5 py-0.5 rounded-md bg-white/[0.08] text-slate-300">342</span>
        </button>

        <button type="button" onclick="switchView('absensi')" id="nav-absensi" class="nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:bg-white/[0.05] hover:text-slate-100 transition-all">
          <svg class="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9">
            <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
            <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span>Absensi Face &amp; GPS</span>
        </button>

        <button type="button" onclick="switchView('patrol')" id="nav-patrol" class="nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:bg-white/[0.05] hover:text-slate-100 transition-all">
          <svg class="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 0h.01M5 8h2a1 1 0 001-1V5a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1zm12 0h2a1 1 0 001-1V5a1 1 0 00-1-1h-2a1 1 0 00-1 1v2a1 1 0 001 1zM5 20h2a1 1 0 001-1v-2a1 1 0 00-1-1H5a1 1 0 00-1 1v2a1 1 0 001 1z" />
          </svg>
          <span>Patrol &amp; Guard QR</span>
        </button>

        <button type="button" onclick="switchView('shift')" id="nav-shift" class="nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:bg-white/[0.05] hover:text-slate-100 transition-all">
          <svg class="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9">
            <path stroke-linecap="round" stroke-linejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>Shift &amp; Jadwal Kerja</span>
        </button>

        <div class="px-2.5 pt-4 pb-1.5 text-[11px] font-semibold text-slate-500">Payroll &amp; Pengaturan</div>

        <button type="button" onclick="switchView('payroll')" id="nav-payroll" class="nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:bg-white/[0.05] hover:text-slate-100 transition-all">
          <svg class="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9">
            <path stroke-linecap="round" stroke-linejoin="round" d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
          <span>Payroll, BPJS &amp; Slip</span>
        </button>

        <button type="button" onclick="switchView('reimburse')" id="nav-reimburse" class="nav-item w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-slate-400 hover:bg-white/[0.05] hover:text-slate-100 transition-all">
          <span class="flex items-center gap-3">
            <svg class="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9">
              <path stroke-linecap="round" stroke-linejoin="round" d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
            </svg>
            <span>Reimbursement</span>
          </span>
          <span id="sidebarPendingBadge" class="font-mono text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300">3</span>
        </button>

        <button type="button" onclick="switchView('settings')" id="nav-settings" class="nav-item w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-slate-400 hover:bg-white/[0.05] hover:text-slate-100 transition-all">
          <svg class="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="1.9">
            <path stroke-linecap="round" stroke-linejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
          </svg>
          <span>Cabang &amp; White-Label</span>
        </button>
      </nav>
    </div>

    <!-- Bottom Admin Profile -->
    <div class="p-3.5 border-t border-white/[0.06] space-y-2.5">
      <div class="flex items-center gap-3 px-2 py-1.5">
        <div id="adminInitials" class="w-8 h-8 rounded-full bg-slate-800 border border-white/10 flex items-center justify-center text-xs font-bold text-white shrink-0">RK</div>
        <div class="min-w-0 flex-1">
          <div id="adminNameDisplay" class="text-xs font-semibold text-white truncate">Rina Kartika</div>
          <div id="adminEmailDisplay" class="text-[11px] text-slate-400 truncate">hrd@nusantaralogistik.co.id</div>
        </div>
      </div>
      <a href="login.html" class="w-full flex items-center justify-center gap-2 py-2 rounded-xl border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.07] text-xs font-medium text-slate-300 hover:text-white transition-colors">
        <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
          <path stroke-linecap="round" stroke-linejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
        </svg>
        Keluar Sesi
      </a>
    </div>
  </aside>

  <!-- Main Workspace Container -->
  <div class="flex-1 flex flex-col min-w-0 lg:pl-[268px]">

    <!-- Top Sticky Bar -->
    <header class="sticky top-0 z-30 h-16 bg-white/90 backdrop-blur-md border-b border-slate-200/80 px-4 sm:px-7 flex items-center justify-between gap-4">
      <div class="flex items-center gap-3 min-w-0">
        <button type="button" onclick="toggleSidebar(true)" class="lg:hidden p-2 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50" aria-label="Buka navigasi">
          <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
        <div class="min-w-0">
          <div class="flex items-center gap-2">
            <h1 id="pageTitle" class="text-sm sm:text-base font-bold text-slate-900 truncate">Ringkasan &amp; Analitik HR</h1>
            <span id="headerWsChip" class="hidden md:inline-flex items-center gap-1.5 text-[11px] font-medium px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
              <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
              <span id="headerWsLabel">PT Nusantara Logistik</span>
            </span>
          </div>
          <div class="text-xs text-slate-500 hidden sm:block">Selasa, 8 Desember 2026 · Siklus Payroll Berjalan</div>
        </div>
      </div>

      <div class="flex items-center gap-2.5">
        <!-- Interactive Branch Switcher -->
        <div id="branchSwitcherWrap" class="relative">
          <button type="button" id="branchTrigger" onclick="toggleBranchMenu()" class="flex items-center gap-2 text-xs font-medium rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white px-3 py-2 text-slate-700 transition-colors max-w-[200px] sm:max-w-none">
            <svg class="w-3.5 h-3.5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path stroke-linecap="round" stroke-linejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span id="branchActiveLabel" class="truncate">Semua Cabang</span>
            <svg class="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
              <path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          <!-- Branch Switcher Popover -->
          <div id="branchMenu" class="hidden absolute right-0 top-11 z-50 w-72 bg-white border border-slate-200 rounded-2xl shadow-xl p-1.5 space-y-1">
            <div class="px-2.5 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-400">Pilih Cabang / Site</div>
            <div id="branchList" class="space-y-0.5 max-h-64 overflow-y-auto">
              <!-- Populated dynamically by JS -->
            </div>
            <div class="pt-1 mt-1 border-t border-slate-100">
              <button type="button" onclick="openNewBranchModal()" class="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-xs font-semibold text-emerald-700 hover:bg-emerald-50 transition-colors">
                <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                  <path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" />
                </svg>
                Tambah Cabang Baru
              </button>
            </div>
          </div>
        </div>

        <div class="relative hidden sm:block">
          <input id="globalSearch" type="text" oninput="applyFilters()" placeholder="Cari karyawan atau NIP..." class="w-44 lg:w-60 text-xs rounded-xl border border-slate-200 pl-8 pr-3 py-2 bg-slate-50/70 focus:bg-white focus:outline-none focus:border-emerald-600 transition-colors" />
          <svg class="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>

        <button type="button" onclick="showToast('Laporan Excel & PDF periode berjalan berhasil diunduh.')" class="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors shadow-xs">
          <svg class="w-3.5 h-3.5 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
            <path stroke-linecap="round" stroke-linejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
          <span class="hidden sm:inline">Ekspor Data</span>
        </button>
      </div>
    </header>

    <!-- Main Dashboard Content -->
    <main class="flex-1 p-4 sm:p-7 space-y-6 max-w-[1440px] w-full mx-auto">

      <!-- ==================== VIEW 1: OVERVIEW + CHARTS ==================== -->
      <section id="view-overview" class="space-y-6">

        <!-- Modern KPI Row (Clean spacing, zero awkward wrapping) -->
        <div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium text-slate-500">Kehadiran Hari Ini</span>
              <span id="kpiHadirPct" class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 whitespace-nowrap">93.0% hadir</span>
            </div>
            <div class="mt-3 flex items-baseline gap-2">
              <span id="kpiHadirNum" class="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">318</span>
              <span id="kpiHadirTotal" class="text-xs text-slate-400 tabular-nums">/ 342 karyawan</span>
            </div>
            <div id="kpiHadirSub" class="mt-2.5 text-xs text-slate-500">9 terlambat · 10 cuti · 5 shift malam</div>
          </div>

          <div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium text-slate-500">Verifikasi Wajah &amp; GPS</span>
              <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 whitespace-nowrap">Anti-Spoofing</span>
            </div>
            <div class="mt-3 flex items-baseline gap-2">
              <span id="kpiLiveness" class="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">99.94%</span>
              <span class="text-xs text-slate-400">rata-rata akurasi</span>
            </div>
            <div id="kpiSpoofSub" class="mt-2.5 text-xs text-slate-500">2 percobaan mock GPS diblokir sistem</div>
          </div>

          <div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium text-slate-500">Patrol Checkpoint Guard</span>
              <span id="kpiPatrolBadge" class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 whitespace-nowrap">48 Titik QR</span>
            </div>
            <div class="mt-3 flex items-baseline gap-2">
              <span id="kpiPatrolNum" class="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">46 / 48</span>
              <span class="text-xs text-slate-400">titik terscan</span>
            </div>
            <div class="mt-2.5 text-xs text-slate-500">Laporan PDF shift otomatis terkirim</div>
          </div>

          <div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium text-slate-500">Klaim &amp; Approval</span>
              <span id="kpiApprovalBadge" class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 whitespace-nowrap">Perlu Tindakan</span>
            </div>
            <div class="mt-3 flex items-baseline gap-2">
              <span id="kpiPendingCount" class="text-2xl font-bold tracking-tight text-slate-900 tabular-nums">3</span>
              <span class="text-xs text-slate-400">pengajuan menunggu</span>
            </div>
            <div class="mt-2.5 text-xs text-slate-500">Total klaim: <span id="kpiPendingAmount" class="font-semibold text-slate-800 font-mono tabular-nums">Rp 1.155.000</span></div>
          </div>
        </div>

        <!-- Analytics Charts Row -->
        <div class="grid xl:grid-cols-12 gap-5 items-stretch">
          <!-- Chart 1: Attendance Trend (Line/Area Chart) -->
          <div class="xl:col-span-8 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col justify-between">
            <div class="flex flex-wrap items-center justify-between gap-3 mb-4">
              <div>
                <h2 class="text-sm font-bold text-slate-900">Tren Kehadiran &amp; Kedisiplinan Karyawan</h2>
                <p class="text-xs text-slate-500 mt-0.5">Perbandingan hadir tepat waktu, terlambat, dan izin/cuti</p>
              </div>
              <div class="inline-flex bg-slate-100 p-1 rounded-xl text-xs font-medium">
                <button type="button" id="range-7d" onclick="setChartRange('7d')" class="px-3 py-1 rounded-lg bg-white text-slate-900 shadow-2xs transition-all">7 Hari</button>
                <button type="button" id="range-30d" onclick="setChartRange('30d')" class="px-3 py-1 rounded-lg text-slate-500 hover:text-slate-900 transition-all">30 Hari</button>
              </div>
            </div>
            <div class="relative h-64 w-full">
              <canvas id="attendanceTrendChart"></canvas>
            </div>
          </div>

          <!-- Chart 2: Payroll & Cost Distribution (Doughnut Chart) -->
          <div class="xl:col-span-4 bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] flex flex-col justify-between">
            <div class="flex items-center justify-between mb-3">
              <div>
                <h2 class="text-sm font-bold text-slate-900">Alokasi Payroll Bulanan</h2>
                <p class="text-xs text-slate-500 mt-0.5">Estimasi komponen periode berjalan</p>
              </div>
              <button type="button" onclick="switchView('payroll')" class="text-xs font-semibold text-emerald-700 hover:text-emerald-800">Detail &rarr;</button>
            </div>

            <div class="relative h-44 w-full flex items-center justify-center my-1">
              <canvas id="payrollMixChart"></canvas>
              <div class="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span class="text-[11px] text-slate-400">Total Estimasi</span>
                <span id="chartPayrollTotal" class="text-sm font-bold text-slate-900 font-mono tabular-nums">Rp 2,48 M</span>
              </div>
            </div>

            <div id="payrollLegend" class="grid grid-cols-2 gap-2 pt-3 border-t border-slate-100 text-xs">
              <!-- Populated by JS -->
            </div>
          </div>
        </div>

        <!-- Split Grid: Live Check-in Table + Quick Approvals -->
        <div class="grid xl:grid-cols-12 gap-5 items-start">
          <!-- Live Check-in Log -->
          <div class="xl:col-span-8 bg-white border border-slate-200/80 rounded-2xl shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
            <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
              <div>
                <h2 class="text-sm font-bold text-slate-900">Log Absensi Face Recognition Real-Time</h2>
                <p class="text-xs text-slate-500">Verifikasi wajah liveness &amp; geolokasi hari ini</p>
              </div>
              <button type="button" onclick="switchView('absensi')" class="text-xs font-semibold text-emerald-700 hover:text-emerald-800">Lihat Semua &rarr;</button>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-50/80 border-b border-slate-100 text-slate-500 font-semibold text-[11px]">
                  <tr>
                    <th class="px-5 py-3">Karyawan</th>
                    <th class="px-4 py-3">Cabang &amp; Shift</th>
                    <th class="px-4 py-3">Jam Masuk</th>
                    <th class="px-4 py-3">Verifikasi</th>
                    <th class="px-5 py-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody id="overviewAttendanceBody" class="divide-y divide-slate-100">
                  <!-- Populated by JS -->
                </tbody>
              </table>
            </div>
          </div>

          <!-- Quick Approval Queue -->
          <div class="xl:col-span-4 bg-white border border-slate-200/80 rounded-2xl shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
            <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 class="text-sm font-bold text-slate-900">Persetujuan Cepat</h2>
                <p class="text-xs text-slate-500">Reimbursement &amp; klaim karyawan</p>
              </div>
              <button type="button" onclick="switchView('reimburse')" class="text-xs font-semibold text-emerald-700 hover:text-emerald-800">Kelola</button>
            </div>
            <div id="quickApprovalList" class="divide-y divide-slate-100">
              <!-- Populated by JS -->
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== VIEW 2: ABSENSI & GPS MONITORING ==================== -->
      <section id="view-absensi" class="hidden space-y-6">
        <div class="grid lg:grid-cols-12 gap-6 items-start">
          <div class="lg:col-span-5 bg-white border border-slate-200/80 rounded-2xl p-5 space-y-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div class="flex items-center justify-between">
              <div>
                <h2 class="text-sm font-bold text-slate-900">GPS Monitoring Tim Lapangan</h2>
                <p class="text-xs text-slate-500">Pelacakan real-time sales, teknisi, dan security</p>
              </div>
              <span class="inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>Live GPS
              </span>
            </div>

            <div class="relative h-64 rounded-xl border border-slate-200 bg-slate-50 map-grid overflow-hidden p-4">
              <div class="absolute top-12 left-14 w-28 h-28 rounded-full border border-dashed border-emerald-600/50 bg-emerald-500/5 flex items-center justify-center">
                <span class="text-[10px] font-mono text-emerald-800 bg-white/95 px-2 py-0.5 rounded-md border border-emerald-200 shadow-2xs">Radius 50m</span>
              </div>
              <div id="gpsPinsContainer">
                <!-- Populated dynamically by Workspace -->
              </div>
            </div>

            <div class="text-xs text-slate-600 bg-slate-50 border border-slate-200/80 rounded-xl p-3.5 flex items-center justify-between">
              <span>Deteksi Mock Location / Fake GPS</span>
              <span class="font-mono font-semibold text-emerald-700">Strict Mode · Aktif</span>
            </div>
          </div>

          <div class="lg:col-span-7 bg-white border border-slate-200/80 rounded-2xl shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
            <div class="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 class="text-sm font-bold text-slate-900">Rekam Absensi Wajah &amp; Koordinat</h2>
                <p class="text-xs text-slate-500">Log check-in, jam pulang, dan verifikasi liveness</p>
              </div>
              <button type="button" onclick="showToast('Log absensi CSV berhasil diunduh.')" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">Ekspor CSV</button>
            </div>
            <div class="overflow-x-auto">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-50/80 border-b border-slate-100 text-slate-500 font-semibold text-[11px]">
                  <tr>
                    <th class="px-4 py-3">Karyawan</th>
                    <th class="px-4 py-3">Cabang</th>
                    <th class="px-4 py-3">Masuk - Pulang</th>
                    <th class="px-4 py-3">Liveness</th>
                    <th class="px-4 py-3">Koordinat</th>
                  </tr>
                </thead>
                <tbody id="fullAttendanceBody" class="divide-y divide-slate-100">
                  <!-- Populated by JS -->
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </section>

      <!-- ==================== VIEW 3: PATROL & GUARD QR ==================== -->
      <section id="view-patrol" class="hidden space-y-6">
        <div class="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div>
            <h2 class="text-base font-bold text-slate-900">Patrol &amp; Checkpoint Guard (QR Code)</h2>
            <p class="text-xs text-slate-500 mt-0.5">Scan titik QR patroli, bukti foto area real-time, dan laporan PDF otomatis.</p>
          </div>
          <div class="flex items-center gap-2">
            <button type="button" onclick="showToast('Poster QR seluruh titik patroli siap dicetak.')" class="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">Cetak Poster QR</button>
            <button type="button" onclick="showToast('Laporan Patroli PDF real-time berhasil digenerate.')" class="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold">Generate Laporan PDF</button>
          </div>
        </div>

        <div id="patrolCardsGrid" class="grid md:grid-cols-2 xl:grid-cols-3 gap-4">
          <!-- Populated dynamically by Workspace -->
        </div>
      </section>

      <!-- ==================== VIEW 4: SHIFT & JADWAL ==================== -->
      <section id="view-shift" class="hidden space-y-6">
        <div class="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="text-base font-bold text-slate-900">Roster Shift &amp; Jadwal Multi-Cabang</h2>
              <p class="text-xs text-slate-500">Pengaturan rotasi shift, WFO/WFA, dan cuti karyawan lintas cabang</p>
            </div>
            <button type="button" onclick="showToast('Pola rotasi shift berhasil diperbarui.')" class="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold">+ Atur Pola Shift</button>
          </div>
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left border-collapse min-w-[640px]">
              <thead>
                <tr class="bg-slate-50 border-y border-slate-200 text-slate-500 font-semibold text-[11px]">
                  <th class="px-4 py-3">Karyawan</th>
                  <th class="px-4 py-3">Cabang</th>
                  <th class="px-4 py-3 text-center">Senin</th>
                  <th class="px-4 py-3 text-center">Selasa</th>
                  <th class="px-4 py-3 text-center">Rabu</th>
                  <th class="px-4 py-3 text-center">Kamis</th>
                  <th class="px-4 py-3 text-center">Jumat</th>
                  <th class="px-4 py-3 text-center">Sabtu</th>
                </tr>
              </thead>
              <tbody id="shiftTableBody" class="divide-y divide-slate-100 font-mono">
                <!-- Populated dynamically by Workspace -->
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- ==================== VIEW 5: PAYROLL, BPJS & SLIP GAJI ==================== -->
      <section id="view-payroll" class="hidden space-y-6">
        <!-- Header Bar -->
        <div class="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div class="flex flex-wrap items-center gap-3">
            <div>
              <div class="flex items-center gap-2">
                <h2 class="text-base font-bold text-slate-900">Manajemen Payroll, BPJS &amp; PPh 21</h2>
                <span id="payrollLockBadge" class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700">Draft · Belum Dikunci</span>
              </div>
              <p class="text-xs text-slate-500 mt-0.5">Kalkulasi otomatis dari log absensi, lembur Depnaker, cost meal, BPJS, PPh 21 TER, dan reimbursement.</p>
            </div>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <select id="payrollPeriodSelect" onchange="changePayrollPeriod()" class="text-xs font-semibold rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-slate-700 focus:outline-none focus:border-emerald-600">
              <option value="Desember 2026">Desember 2026</option>
              <option value="November 2026">November 2026</option>
              <option value="Oktober 2026">Oktober 2026</option>
            </select>
            <button type="button" onclick="syncPayrollFromAttendance()" class="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 inline-flex items-center gap-1.5">
              <svg class="w-3.5 h-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
              Sinkron Absensi
            </button>
            <button type="button" onclick="showToast('File transfer bank massal (BCA/Mandiri/BRI) & Excel Register diunduh.')" class="px-3 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">Ekspor Bank CSV</button>
            <button type="button" onclick="sendAllSlips()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold">Kunci &amp; Kirim Semua Slip</button>
          </div>
        </div>

        <!-- 4 Payroll KPI Cards -->
        <div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium text-slate-500">Total Take Home Pay</span>
              <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">Nett Transfer</span>
            </div>
            <div id="payKpiThp" class="mt-2.5 text-xl font-bold font-mono tabular-nums text-slate-900">Rp 0</div>
            <div id="payKpiEmpCount" class="mt-1.5 text-xs text-slate-500">4 sampel akun · Siap transfer bank</div>
          </div>

          <div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium text-slate-500">Total Iuran BPJS (Kes + TK)</span>
              <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700">PT + Karyawan</span>
            </div>
            <div id="payKpiBpjs" class="mt-2.5 text-xl font-bold font-mono tabular-nums text-slate-900">Rp 0</div>
            <div id="payKpiBpjsSub" class="mt-1.5 text-xs text-slate-500">Potongan Kry: Rp 0 · PT: Rp 0</div>
          </div>

          <div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium text-slate-500">Total PPh 21 (TER 2026)</span>
              <span class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">Siap e-Bupot</span>
            </div>
            <div id="payKpiPph" class="mt-2.5 text-xl font-bold font-mono tabular-nums text-slate-900">Rp 0</div>
            <div class="mt-1.5 text-xs text-slate-500">Skema TER Kategori A, B &amp; C</div>
          </div>

          <div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div class="flex items-center justify-between">
              <span class="text-xs font-medium text-slate-500">Meal, Lembur &amp; Reimburse</span>
              <span id="payKpiSlipPct" class="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700">25% terkirim</span>
            </div>
            <div id="payKpiExtras" class="mt-2.5 text-xl font-bold font-mono tabular-nums text-slate-900">Rp 0</div>
            <div class="mt-1.5 text-xs text-slate-500">Terhitung otomatis dari kehadiran</div>
          </div>
        </div>

        <!-- Payroll Module Sub-Tabs -->
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="inline-flex flex-wrap bg-white border border-slate-200/80 p-1 rounded-2xl text-xs font-semibold shadow-2xs">
            <button type="button" onclick="switchPayrollTab('run')" id="paytab-btn-run" class="paytab-btn px-4 py-2 rounded-xl bg-slate-900 text-white transition-all">Run Payroll &amp; Rekap</button>
            <button type="button" onclick="switchPayrollTab('bpjs')" id="paytab-btn-bpjs" class="paytab-btn px-4 py-2 rounded-xl text-slate-600 hover:text-slate-900 transition-all">Rincian BPJS Kes &amp; TK</button>
            <button type="button" onclick="switchPayrollTab('pph21')" id="paytab-btn-pph21" class="paytab-btn px-4 py-2 rounded-xl text-slate-600 hover:text-slate-900 transition-all">Pajak PPh 21 (TER)</button>
            <button type="button" onclick="switchPayrollTab('slip')" id="paytab-btn-slip" class="paytab-btn px-4 py-2 rounded-xl text-slate-600 hover:text-slate-900 transition-all">Distribusi Slip Digital</button>
          </div>
        </div>

        <!-- SUBTAB 1: RUN PAYROLL & REKAP -->
        <div id="paytab-run" class="space-y-5">
          <div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div class="flex items-center justify-between mb-3">
              <div>
                <h3 class="text-sm font-bold text-slate-900">Distribusi Beban Payroll per Cabang</h3>
                <p class="text-xs text-slate-500">Dalam jutaan Rupiah (termasuk tunjangan, lembur, &amp; BPJS)</p>
              </div>
            </div>
            <div class="relative h-48 w-full">
              <canvas id="branchPayrollChart"></canvas>
            </div>
          </div>

          <div class="bg-white border border-slate-200/80 rounded-2xl shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-50/80 border-b border-slate-100 text-slate-500 font-semibold text-[11px]">
                  <tr>
                    <th class="px-4 py-3">Karyawan &amp; Kehadiran</th>
                    <th class="px-4 py-3 text-right">Gaji Pokok</th>
                    <th class="px-4 py-3 text-right">Cost Meal</th>
                    <th class="px-4 py-3 text-right">Lembur &amp; Bonus</th>
                    <th class="px-4 py-3 text-right">Reimburse</th>
                    <th class="px-4 py-3 text-right">Potongan BPJS &amp; Telat</th>
                    <th class="px-4 py-3 text-right">PPh 21</th>
                    <th class="px-4 py-3 text-right">Take Home Pay</th>
                    <th class="px-4 py-3 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody id="payrollTableBody" class="divide-y divide-slate-100"></tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- SUBTAB 2: RINCIAN BPJS KES & TK -->
        <div id="paytab-bpjs" class="hidden space-y-4">
          <div class="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Rekap Iuran BPJS Kesehatan &amp; BPJS Ketenagakerjaan</h3>
              <p class="text-xs text-slate-500">Kesehatan (4% PT / 1% Kry), JHT (3.7% PT / 2% Kry), JKK+JKM (0.54% PT), JP (2% PT / 1% Kry)</p>
            </div>
            <button type="button" onclick="showToast('File SIPP BPJS Ketenagakerjaan & Edabu Kesehatan berhasil diekspor.')" class="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">Ekspor SIPP &amp; Edabu</button>
          </div>
          <div class="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div class="overflow-x-auto">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-50/80 border-b border-slate-100 text-slate-500 font-semibold text-[11px]">
                  <tr>
                    <th class="px-4 py-3">Karyawan</th>
                    <th class="px-4 py-3 text-right">Dasar Upah</th>
                    <th class="px-4 py-3 text-right">BPJS Kes (4% / 1%)</th>
                    <th class="px-4 py-3 text-right">JHT (3.7% / 2%)</th>
                    <th class="px-4 py-3 text-right">JKK + JKM (PT)</th>
                    <th class="px-4 py-3 text-right">JP (2% / 1%)</th>
                    <th class="px-4 py-3 text-right">Total Setoran</th>
                  </tr>
                </thead>
                <tbody id="bpjsTableBody" class="divide-y divide-slate-100"></tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- SUBTAB 3: PAJAK PPH 21 TER -->
        <div id="paytab-pph21" class="hidden space-y-4">
          <div class="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Kalkulasi Pajak PPh 21 (PP 58 / TER 2026)</h3>
              <p class="text-xs text-slate-500">Penghasilan bruto mencakup gaji, tunjangan, meal, lembur, dan premi asuransi perusahaan.</p>
            </div>
            <button type="button" onclick="showToast('CSV e-Bupot 21/26 DJP siap diunggah ke Coretax.')" class="px-3.5 py-2 rounded-xl bg-slate-900 text-white text-xs font-semibold">Ekspor CSV e-Bupot 21</button>
          </div>
          <div class="bg-white border border-slate-200/80 rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div class="overflow-x-auto">
              <table class="w-full text-xs text-left">
                <thead class="bg-slate-50/80 border-b border-slate-100 text-slate-500 font-semibold text-[11px]">
                  <tr>
                    <th class="px-4 py-3">Karyawan</th>
                    <th class="px-4 py-3">PTKP &amp; Kategori</th>
                    <th class="px-4 py-3 text-right">Bruto Pajak</th>
                    <th class="px-4 py-3 text-right">Tarif TER</th>
                    <th class="px-4 py-3 text-center">Skema</th>
                    <th class="px-4 py-3 text-right">PPh 21 Terutang</th>
                  </tr>
                </thead>
                <tbody id="pphTableBody" class="divide-y divide-slate-100"></tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- SUBTAB 4: DISTRIBUSI SLIP GAJI DIGITAL -->
        <div id="paytab-slip" class="hidden space-y-4">
          <div class="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 class="text-sm font-bold text-slate-900">Status Pengiriman Slip Gaji Digital Terenkripsi</h3>
              <p class="text-xs text-slate-500">Otomatis terkirim ke Aplikasi Android Karyawan, Email PDF (berpassword tanggal lahir), dan notifikasi WhatsApp.</p>
            </div>
            <button type="button" onclick="sendAllSlips()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold">Kirim Ulang Semua Slip</button>
          </div>
          <div id="slipDistGrid" class="grid md:grid-cols-2 gap-4"></div>
        </div>
      </section>

      <!-- ==================== VIEW 6: REIMBURSEMENT ==================== -->
      <section id="view-reimburse" class="hidden space-y-6">
        <div class="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div>
            <h2 class="text-base font-bold text-slate-900">Reimbursement &amp; Klaim Karyawan</h2>
            <p class="text-xs text-slate-500 mt-0.5">Klaim BBM, tol, dinas, dan medis otomatis terhubung ke payroll bulan berjalan.</p>
          </div>
          <div class="flex items-center gap-2 text-xs">
            <button type="button" onclick="renderReimbursements('ALL')" class="px-3 py-1.5 rounded-xl border border-slate-200 font-semibold text-slate-700 hover:bg-slate-50">Semua</button>
            <button type="button" onclick="renderReimbursements('Menunggu')" class="px-3 py-1.5 rounded-xl border border-amber-200 bg-amber-50 font-semibold text-amber-800">Menunggu</button>
            <button type="button" onclick="renderReimbursements('Disetujui')" class="px-3 py-1.5 rounded-xl border border-emerald-200 bg-emerald-50 font-semibold text-emerald-800">Disetujui</button>
          </div>
        </div>
        <div id="reimburseListContainer" class="space-y-3">
          <!-- Populated by JS -->
        </div>
      </section>

      <!-- ==================== VIEW 1B: KARYAWAN, DATA DIRI & AKUN ==================== -->
      <section id="view-employees" class="hidden space-y-6">
        <!-- Summary Cards -->
        <div class="grid sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div class="text-xs font-medium text-slate-500">Total Database Karyawan</div>
            <div class="mt-2.5 flex items-baseline gap-2">
              <span id="empStatTotal" class="text-2xl font-bold text-slate-900 tabular-nums">5</span>
              <span class="text-xs text-slate-400">profil terdaftar</span>
            </div>
          </div>
          <div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div class="text-xs font-medium text-slate-500">Akun App Mobile Aktif</div>
            <div class="mt-2.5 flex items-baseline gap-2">
              <span id="empStatActive" class="text-2xl font-bold text-emerald-700 tabular-nums">4</span>
              <span class="text-xs text-slate-400">terhubung ke HP</span>
            </div>
          </div>
          <div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div class="text-xs font-medium text-slate-500">Wajah Face ID Terdaftar</div>
            <div class="mt-2.5 flex items-baseline gap-2">
              <span id="empStatFace" class="text-2xl font-bold text-slate-900 tabular-nums">4</span>
              <span class="text-xs text-slate-400">siap absen biometrik</span>
            </div>
          </div>
          <div class="bg-white border border-slate-200/80 rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div class="text-xs font-medium text-slate-500">Belum Aktivasi / Nonaktif</div>
            <div class="mt-2.5 flex items-baseline gap-2">
              <span id="empStatPending" class="text-2xl font-bold text-amber-700 tabular-nums">1</span>
              <span class="text-xs text-slate-400">perlu undangan app</span>
            </div>
          </div>
        </div>

        <!-- Toolbar & Filters -->
        <div class="bg-white border border-slate-200/80 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div class="flex flex-wrap items-center gap-2 text-xs">
            <button type="button" onclick="setEmpStatusFilter('ALL')" id="emp-filter-ALL" class="emp-filter-btn px-3 py-1.5 rounded-xl bg-slate-900 text-white font-semibold transition-colors">Semua</button>
            <button type="button" onclick="setEmpStatusFilter('Aktif')" id="emp-filter-Aktif" class="emp-filter-btn px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold transition-colors">Akun Aktif</button>
            <button type="button" onclick="setEmpStatusFilter('Belum Aktivasi')" id="emp-filter-Belum Aktivasi" class="emp-filter-btn px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold transition-colors">Belum Aktivasi</button>
            <button type="button" onclick="setEmpStatusFilter('Nonaktif')" id="emp-filter-Nonaktif" class="emp-filter-btn px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold transition-colors">Nonaktif</button>
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <button type="button" onclick="showToast('Template impor data karyawan Excel (.xlsx) berhasil diunduh.')" class="px-3.5 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">Impor Excel</button>
            <button type="button" onclick="openAddEmployeeModal()" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5">
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" /></svg>
              Tambah Karyawan
            </button>
          </div>
        </div>

        <!-- Employee Directory Table -->
        <div class="bg-white border border-slate-200/80 rounded-2xl shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
          <div class="overflow-x-auto">
            <table class="w-full text-xs text-left">
              <thead class="bg-slate-50/80 border-b border-slate-100 text-slate-500 font-semibold text-[11px]">
                <tr>
                  <th class="px-5 py-3.5">Karyawan &amp; NIP</th>
                  <th class="px-4 py-3.5">Cabang &amp; Kontak</th>
                  <th class="px-4 py-3.5">Data Diri, PTKP &amp; Bank</th>
                  <th class="px-4 py-3.5">Akun App &amp; Face ID</th>
                  <th class="px-5 py-3.5 text-right">Kelola</th>
                </tr>
              </thead>
              <tbody id="employeeTableBody" class="divide-y divide-slate-100">
                <!-- Populated by JS -->
              </tbody>
            </table>
          </div>
        </div>
      </section>

      <!-- ==================== VIEW 7: SETTINGS & WHITE-LABEL ==================== -->
      <section id="view-settings" class="hidden space-y-6">
        <!-- Branch Management Card -->
        <div class="bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div class="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 class="text-base font-bold text-slate-900">Daftar Cabang &amp; Radius Geofencing</h2>
              <p class="text-xs text-slate-500 mt-0.5">Tambah, pantau, atau beralih antar lokasi cabang pada workspace aktif.</p>
            </div>
            <button type="button" onclick="openNewBranchModal()" class="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold inline-flex items-center gap-1.5">
              <svg class="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2"><path stroke-linecap="round" stroke-linejoin="round" d="M12 4v16m8-8H4" /></svg>
              Tambah Cabang
            </button>
          </div>
          <div id="settingsBranchGrid" class="grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <!-- Populated dynamically by JS -->
          </div>
        </div>

        <div class="grid lg:grid-cols-12 gap-6">
          <div class="lg:col-span-6 bg-white border border-slate-200/80 rounded-2xl p-6 space-y-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <h2 class="text-base font-bold text-slate-900">Konfigurasi Mobile App White-Label (Android)</h2>
            <p class="text-xs text-slate-500">Sesuaikan identitas aplikasi Play Store untuk workspace yang sedang aktif.</p>
            <div class="space-y-3 text-sm">
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Aplikasi di Google Play Store</label>
                <input id="wlAppName" type="text" value="NusantaraHR Mobile" class="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:border-emerald-600" />
              </div>
              <div>
                <label class="block text-xs font-semibold text-slate-700 mb-1">Package ID Android</label>
                <input id="wlPackageId" type="text" value="id.co.nusantaralogistik.hris" class="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-mono bg-slate-50" />
              </div>
              <div class="grid grid-cols-2 gap-3">
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Radius Geofencing</label>
                  <input type="text" value="50 Meter" class="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-mono" />
                </div>
                <div>
                  <label class="block text-xs font-semibold text-slate-700 mb-1">Skema Pajak PPh 21</label>
                  <select class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white">
                    <option>TER 2026 - Gross</option>
                    <option>TER 2026 - Gross Up</option>
                    <option>TER 2026 - Nett</option>
                  </select>
                </div>
              </div>
              <button type="button" onclick="showToast('Pengaturan White-Label & geofencing cabang disimpan.')" class="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold">Simpan Konfigurasi</button>
            </div>
          </div>

          <div class="lg:col-span-6 bg-[#0B0F17] text-slate-200 border border-slate-800 rounded-2xl p-6 flex flex-col justify-between space-y-5">
            <div class="space-y-2">
              <div class="text-xs font-semibold text-emerald-400">Status Build Play Store</div>
              <h3 id="wlBuildTitle" class="text-lg font-bold text-white">NusantaraHR Mobile · Siap Rilis</h3>
              <p class="text-xs text-slate-400 leading-relaxed">
                Aplikasi karyawan dipublikasikan dengan nama, ikon, dan logo perusahaan Anda sendiri di Google Play Store.
              </p>
            </div>
            <div class="bg-white/[0.04] border border-white/[0.08] rounded-xl p-4 space-y-2.5 text-xs">
              <div class="flex justify-between"><span class="text-slate-400">Versi Build</span><span class="font-mono text-white">v4.3.0-whitelabel</span></div>
              <div class="flex justify-between"><span class="text-slate-400">Liveness Face SDK</span><span class="font-mono text-emerald-400">Aktif (99.94%)</span></div>
              <div class="flex justify-between"><span class="text-slate-400">Dukungan OS</span><span class="font-mono text-white">Android 9.0+</span></div>
            </div>
          </div>
        </div>
      </section>

    </main>
  </div>

  <!-- Create New Workspace Modal -->
  <div id="newWsModal" class="hidden fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
      <div class="flex items-start justify-between">
        <div>
          <h3 class="text-lg font-bold text-slate-900">Tambah Workspace Perusahaan</h3>
          <p class="text-xs text-slate-500 mt-0.5">Kelola anak perusahaan atau entitas PT berbeda dalam satu akun admin.</p>
        </div>
        <button type="button" onclick="closeNewWorkspaceModal()" class="text-slate-400 hover:text-slate-700 p-1">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>
      <form onsubmit="createWorkspace(event)" class="space-y-3.5 text-sm">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Perusahaan / PT</label>
          <input id="newWsName" type="text" required placeholder="Contoh: PT Bintang Konstruksi" class="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:border-emerald-600" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Jumlah Karyawan</label>
            <input id="newWsEmpCount" type="number" required min="5" value="120" class="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-mono focus:outline-none focus:border-emerald-600" />
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Jumlah Cabang</label>
            <input id="newWsBranchCount" type="number" required min="1" value="3" class="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-mono focus:outline-none focus:border-emerald-600" />
          </div>
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold">Buat &amp; Beralih ke Workspace Ini</button>
      </form>
    </div>
  </div>

  <!-- Create New Branch Modal -->
  <div id="newBranchModal" class="hidden fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
      <div class="flex items-start justify-between">
        <div>
          <h3 class="text-lg font-bold text-slate-900">Tambah Cabang / Site Baru</h3>
          <p class="text-xs text-slate-500 mt-0.5">Cabang baru akan ditambahkan ke workspace <span id="newBranchWsLabel" class="font-semibold text-slate-700">-</span>.</p>
        </div>
        <button type="button" onclick="closeNewBranchModal()" class="text-slate-400 hover:text-slate-700 p-1">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>
      <form onsubmit="createBranch(event)" class="space-y-3.5 text-sm">
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Cabang / Site</label>
          <input id="newBranchName" type="text" required placeholder="Contoh: Cabang Medan atau Gudang Semarang" class="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:border-emerald-600" />
        </div>
        <div>
          <label class="block text-xs font-semibold text-slate-700 mb-1">Kota / Alamat Singkat</label>
          <input id="newBranchCity" type="text" required placeholder="Contoh: Kawasan Industri KIM, Medan" class="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm focus:outline-none focus:border-emerald-600" />
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Radius Geofencing</label>
            <select id="newBranchRadius" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:border-emerald-600">
              <option value="50m">50 Meter</option>
              <option value="100m" selected>100 Meter</option>
              <option value="200m">200 Meter</option>
              <option value="500m">500 Meter (Proyek)</option>
            </select>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Jumlah Karyawan</label>
            <input id="newBranchEmp" type="number" required min="1" value="35" class="w-full rounded-xl border border-slate-200 px-3.5 py-2 text-sm font-mono focus:outline-none focus:border-emerald-600" />
          </div>
        </div>
        <button type="submit" class="w-full py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold">Simpan &amp; Beralih ke Cabang Ini</button>
      </form>
    </div>
  </div>

  <!-- Edit Komponen Payroll Modal -->
  <div id="payrollEditModal" class="hidden fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
      <div class="flex items-start justify-between border-b border-slate-100 pb-3">
        <div>
          <div class="text-[11px] font-semibold text-emerald-700">Penyesuaian Komponen Payroll</div>
          <h3 id="payEditTitle" class="text-base font-bold text-slate-900 mt-0.5">-</h3>
        </div>
        <button type="button" onclick="closePayrollEditModal()" class="text-slate-400 hover:text-slate-700 p-1">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>
      <form onsubmit="savePayrollEdit(event)" class="space-y-3 text-xs">
        <input type="hidden" id="payEditIdx" value="-1" />
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Gaji Pokok (Rp)</label>
            <input id="payEditGaji" type="number" min="0" step="50000" class="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono focus:outline-none focus:border-emerald-600" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Cost Meal (Rp)</label>
            <input id="payEditMeal" type="number" min="0" step="10000" class="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono focus:outline-none focus:border-emerald-600" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Upah Lembur (Rp)</label>
            <input id="payEditLembur" type="number" min="0" step="10000" class="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono focus:outline-none focus:border-emerald-600" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Bonus / Insentif (Rp)</label>
            <input id="payEditBonus" type="number" min="0" step="50000" class="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono focus:outline-none focus:border-emerald-600" />
          </div>
        </div>
        <div class="grid grid-cols-2 gap-3">
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Potongan Telat / Kasbon (Rp)</label>
            <input id="payEditPotongan" type="number" min="0" step="10000" class="w-full rounded-xl border border-slate-200 px-3 py-2 font-mono focus:outline-none focus:border-emerald-600" />
          </div>
          <div>
            <label class="block font-semibold text-slate-700 mb-1">Status PTKP</label>
            <select id="payEditPtkp" class="w-full rounded-xl border border-slate-200 px-3 py-2 bg-white">
              <option value="TK/0">TK/0 (Kat. A)</option>
              <option value="K/0">K/0 (Kat. A)</option>
              <option value="K/1">K/1 (Kat. B)</option>
              <option value="K/2">K/2 (Kat. B)</option>
              <option value="K/3">K/3 (Kat. C)</option>
            </select>
          </div>
        </div>
        <div class="pt-2 flex justify-end gap-2">
          <button type="button" onclick="closePayrollEditModal()" class="px-3.5 py-2 rounded-xl border border-slate-200 font-semibold text-slate-700">Batal</button>
          <button type="submit" class="px-4 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white font-semibold">Hitung Ulang &amp; Simpan</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Slip Gaji Digital Preview Modal -->
  <div id="slipModal" class="hidden fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white border border-slate-200 rounded-2xl max-w-xl w-full p-6 shadow-2xl space-y-4">
      <div class="flex items-start justify-between border-b border-slate-100 pb-3.5">
        <div>
          <div id="slipCompanyHeader" class="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider">PT Nusantara Logistik · Slip Gaji Digital</div>
          <h3 id="slipEmpName" class="text-lg font-bold text-slate-900 mt-0.5">-</h3>
          <p id="slipEmpRole" class="text-xs text-slate-500">-</p>
        </div>
        <button type="button" onclick="closeSlipModal()" class="text-slate-400 hover:text-slate-700 p-1">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>
      <div id="slipDetails" class="space-y-3 text-xs"></div>
      <div class="pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2">
        <span class="text-[11px] text-slate-500 font-mono">Dokumen PDF terenkripsi · Valid tanpa tanda tangan basah</span>
        <div class="flex gap-2">
          <button type="button" onclick="showToast('Slip gaji PDF diunduh ke perangkat Anda.')" class="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50">Unduh PDF</button>
          <button type="button" onclick="closeSlipModal(); showToast('Slip gaji PDF berhasil dikirim ke aplikasi & email karyawan.')" class="px-3.5 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-semibold">Kirim ke Karyawan</button>
        </div>
      </div>
    </div>
  </div>

  <!-- Employee Detail / Edit / Add Modal -->
  <div id="empModal" class="hidden fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
    <div class="bg-white border border-slate-200 rounded-2xl max-w-2xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
      <div class="px-6 py-4 border-b border-slate-100 flex items-start justify-between">
        <div>
          <div id="empModalSubtitle" class="text-[11px] font-semibold text-emerald-700">Kelola Data Diri &amp; Akun Karyawan</div>
          <h3 id="empModalTitle" class="text-lg font-bold text-slate-900 mt-0.5">Detail Karyawan</h3>
        </div>
        <button type="button" onclick="closeEmpModal()" class="text-slate-400 hover:text-slate-700 p-1">
          <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      <!-- Modal Tabs -->
      <div class="px-6 pt-3 border-b border-slate-100 flex items-center gap-4 text-xs font-semibold">
        <button type="button" onclick="switchEmpTab('profile')" id="emp-tab-btn-profile" class="emp-tab-btn pb-2.5 border-b-2 border-emerald-700 text-emerald-800">Data Diri &amp; Kontak</button>
        <button type="button" onclick="switchEmpTab('job')" id="emp-tab-btn-job" class="emp-tab-btn pb-2.5 border-b-2 border-transparent text-slate-500 hover:text-slate-800">Kepegawaian, BPJS &amp; Bank</button>
        <button type="button" onclick="switchEmpTab('account')" id="emp-tab-btn-account" class="emp-tab-btn pb-2.5 border-b-2 border-transparent text-slate-500 hover:text-slate-800">Akun App &amp; Face ID</button>
      </div>

      <form id="empForm" onsubmit="saveEmployee(event)" class="p-6 overflow-y-auto space-y-4 text-sm">
        <input type="hidden" id="empEditIdx" value="-1" />

        <!-- Tab 1: Data Diri & Kontak -->
        <div id="emp-tab-profile" class="space-y-3.5">
          <div class="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Nama Lengkap</label>
              <input id="empName" type="text" required class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-emerald-600" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">NIK (KTP 16 Digit)</label>
              <input id="empNik" type="text" required placeholder="3174xxxxxxxxxxxx" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono focus:outline-none focus:border-emerald-600" />
            </div>
          </div>
          <div class="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">No. WhatsApp Aktif</label>
              <input id="empPhone" type="tel" required placeholder="0812xxxxxxxx" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono focus:outline-none focus:border-emerald-600" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Email Pribadi / Kerja</label>
              <input id="empEmail" type="email" required placeholder="nama@perusahaan.co.id" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-emerald-600" />
            </div>
          </div>
          <div class="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Tanggal Lahir</label>
              <input id="empDob" type="date" value="1995-05-14" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-emerald-600" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Kontak Darurat</label>
              <input id="empEmergency" type="text" placeholder="Istri / Orang Tua · 0813xxxx" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-emerald-600" />
            </div>
          </div>
          <div>
            <label class="block text-xs font-semibold text-slate-700 mb-1">Alamat Domisili</label>
            <input id="empAddress" type="text" placeholder="Jl. Contoh No. 12, Jakarta Selatan" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-emerald-600" />
          </div>
        </div>

        <!-- Tab 2: Kepegawaian, BPJS & Bank -->
        <div id="emp-tab-job" class="hidden space-y-3.5">
          <div class="grid sm:grid-cols-3 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">NIP Karyawan</label>
              <input id="empNip" type="text" required class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono focus:outline-none focus:border-emerald-600" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Cabang Penempatan</label>
              <select id="empBranch" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:border-emerald-600"></select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Status Kontrak</label>
              <select id="empContract" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:border-emerald-600">
                <option value="PKWTT (Tetap)">PKWTT (Tetap)</option>
                <option value="PKWT (Kontrak)">PKWT (Kontrak)</option>
                <option value="Harian / Freelance">Harian / Freelance</option>
              </select>
            </div>
          </div>
          <div class="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Jabatan / Divisi</label>
              <input id="empRole" type="text" required class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm focus:outline-none focus:border-emerald-600" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Status PTKP (PPh 21)</label>
              <select id="empPtkp" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:border-emerald-600">
                <option value="TK/0">TK/0 (Tidak Kawin, 0 Tanggungan)</option>
                <option value="K/0">K/0 (Kawin, 0 Tanggungan)</option>
                <option value="K/1">K/1 (Kawin, 1 Tanggungan)</option>
                <option value="K/2">K/2 (Kawin, 2 Tanggungan)</option>
                <option value="K/3">K/3 (Kawin, 3 Tanggungan)</option>
              </select>
            </div>
          </div>
          <div class="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">No. BPJS Kesehatan</label>
              <input id="empBpjsKes" type="text" placeholder="0001xxxxxxxxx" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono focus:outline-none focus:border-emerald-600" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">No. BPJS Ketenagakerjaan</label>
              <input id="empBpjsTk" type="text" placeholder="2104xxxxxxxx" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono focus:outline-none focus:border-emerald-600" />
            </div>
          </div>
          <div class="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Bank &amp; No. Rekening Payroll</label>
              <input id="empBank" type="text" placeholder="BCA · 5420xxxxxx" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono focus:outline-none focus:border-emerald-600" />
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Gaji Pokok (Rp)</label>
              <input id="empSalary" type="number" min="0" step="100000" value="6500000" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm font-mono focus:outline-none focus:border-emerald-600" />
            </div>
          </div>
        </div>

        <!-- Tab 3: Akun App & Face ID -->
        <div id="emp-tab-account" class="hidden space-y-4">
          <div class="grid sm:grid-cols-2 gap-3.5">
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Status Akun Mobile App</label>
              <select id="empAccStatus" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:border-emerald-600">
                <option value="Aktif">Aktif</option>
                <option value="Belum Aktivasi">Belum Aktivasi</option>
                <option value="Nonaktif">Nonaktif (Suspended)</option>
              </select>
            </div>
            <div>
              <label class="block text-xs font-semibold text-slate-700 mb-1">Status Face Recognition</label>
              <select id="empFaceStatus" class="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:border-emerald-600">
                <option value="Terdaftar">Terdaftar (99.9%)</option>
                <option value="Belum Enroll">Belum Enroll Wajah</option>
              </select>
            </div>
          </div>

          <div class="bg-slate-50 border border-slate-200/80 rounded-xl p-4 space-y-3 text-xs">
            <div class="flex items-center justify-between">
              <div>
                <div class="font-semibold text-slate-900">Device Binding Android (Anti Titip Absen)</div>
                <div id="empDeviceLabel" class="text-slate-500 mt-0.5 font-mono">Samsung Galaxy A54 · Terkunci 1 Perangkat</div>
              </div>
              <button type="button" onclick="resetEmployeeDevice()" class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white hover:bg-slate-100 font-semibold text-slate-700">Unbind HP</button>
            </div>
            <div class="pt-3 border-t border-slate-200/70 flex flex-wrap gap-2">
              <button type="button" onclick="showToast('Tautan aktivasi akun & OTP telah dikirim ke WhatsApp karyawan.')" class="px-3 py-1.5 rounded-lg bg-slate-900 text-white font-semibold">Kirim Undangan WhatsApp</button>
              <button type="button" onclick="showToast('Password sementara telah direset dan dikirim ke email karyawan.')" class="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 font-semibold">Reset Kata Sandi App</button>
              <button type="button" onclick="resetEmployeeFace()" class="px-3 py-1.5 rounded-lg border border-amber-200 bg-amber-50 text-amber-800 font-semibold">Minta Enroll Wajah Ulang</button>
            </div>
          </div>
        </div>

        <div class="pt-4 border-t border-slate-100 flex items-center justify-end gap-2">
          <button type="button" onclick="closeEmpModal()" class="px-4 py-2 rounded-xl border border-slate-200 text-xs font-semibold text-slate-700">Batal</button>
          <button type="submit" class="px-5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold">Simpan Data Karyawan</button>
        </div>
      </form>
    </div>
  </div>

  <!-- Toast -->
  <div id="toast" class="hidden fixed bottom-5 right-5 z-50 bg-slate-900 text-white border border-slate-700 rounded-xl px-4 py-3 shadow-xl text-xs font-medium flex items-center gap-2.5 max-w-sm">
    <svg class="w-4 h-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.2">
      <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
    </svg>
    <span id="toastText">Aksi berhasil diproses.</span>
  </div>

  <script>
    // ==================== MULTI-WORKSPACE DATA STORE ====================
    const workspaces = {
      'nusantara-logistik': {
        id: 'nusantara-logistik',
        name: 'PT Nusantara Logistik',
        initials: 'NL',
        employees: 342,
        branchesCount: 6,
        branches: ['Jakarta HQ', 'Cikarang', 'Surabaya', 'Bandung'],
        present: 318,
        late: 9,
        leave: 10,
        nightShift: 5,
        liveness: '99.94%',
        spoofBlocked: 2,
        patrolDone: 46,
        patrolTotal: 48,
        wlAppName: 'NusantaraHR Mobile',
        wlPkg: 'id.co.nusantaralogistik.hris',
        payrollTotalLabel: 'Rp 2,48 M',
        payrollMix: [1720, 310, 295, 155], // Gaji Pokok, Meal+Lembur, BPJS+PPh21, Reimburse (Juta)
        branchPayroll: [890, 640, 520, 430],
        trend7d: {
          labels: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
          onTime: [312, 318, 309, 321, 315, 210, 140],
          late: [14, 9, 16, 8, 12, 5, 2],
          leave: [16, 15, 17, 13, 15, 7, 4],
        },
        trend30d: {
          labels: ['Mg 1', 'Mg 2', 'Mg 3', 'Mg 4'],
          onTime: [305, 314, 319, 318],
          late: [18, 13, 10, 9],
          leave: [19, 15, 13, 15],
        },
        attendance: [
          { nip: '20240188', name: 'Raka Pratama', role: 'Sales Supervisor', branch: 'Jakarta HQ', shift: 'Pagi 08:00', timeIn: '07:56:14', timeOut: '17:05', face: '99.94%', gps: '-6.2297, 106.8295', status: 'Tepat Waktu' },
          { nip: '20240204', name: 'Dewi Anggraini', role: 'Teknisi Lapangan', branch: 'Bandung', shift: 'Lapangan', timeIn: '08:01:09', timeOut: '17:12', face: '99.91%', gps: '-6.9175, 107.6191', status: 'GPS Valid' },
          { nip: '20240091', name: 'Budi Santoso', role: 'Danru Security', branch: 'Cikarang', shift: 'Shift 1 (07:00)', timeIn: '06:54:42', timeOut: '15:02', face: '99.96%', gps: '-6.3021, 107.1452', status: 'Tepat Waktu' },
          { nip: '20240312', name: 'Nadia Kusuma', role: 'Finance Staff', branch: 'Jakarta HQ', shift: 'Pagi 08:00', timeIn: '07:59:11', timeOut: '17:00', face: '99.89%', gps: '-6.2296, 106.8294', status: 'Tepat Waktu' },
          { nip: '20240415', name: 'Fajar Hidayat', role: 'Admin Gudang', branch: 'Surabaya', shift: 'Pagi 08:00', timeIn: '08:19:03', timeOut: '-', face: '99.85%', gps: '-7.2575, 112.7521', status: 'Terlambat 19m' },
        ],
        gpsPins: [
          { pos: 'top-10 right-10', dot: 'bg-emerald-500', title: 'Raka (Sales)', sub: 'Kuningan · 14m dr klien' },
          { pos: 'bottom-8 left-10', dot: 'bg-blue-500', title: 'Dewi (Teknisi)', sub: 'Bandung · Kunjungan #2' },
          { pos: 'bottom-10 right-8', dot: 'bg-amber-500', title: 'Arif (Kurir)', sub: 'Tol Cikampek · 42 km/j' },
        ],
        patrols: [
          { code: 'CP-01 · CIKARANG', status: 'Aman', badge: 'bg-emerald-50 text-emerald-700', title: 'Gerbang Bongkar Muat Timur', officer: 'Budi Santoso (Danru)', time: '05:45 WIB', note: 'Segel kontainer utuh, foto bukti terlampir (480 KB).' },
          { code: 'CP-02 · CIKARANG', status: 'Aman', badge: 'bg-emerald-50 text-emerald-700', title: 'Ruang Panel & Genset', officer: 'Budi Santoso (Danru)', time: '06:02 WIB', note: 'Suhu ruang normal 26C, foto meteran tersimpan.' },
          { code: 'CP-03 · SURABAYA', status: 'Menunggu', badge: 'bg-amber-50 text-amber-700', title: 'Area Parkir Armada', officer: 'Heri Gunawan', time: '08:30 WIB', note: 'Menunggu scan QR petugas patroli pagi.' },
        ],
        shifts: [
          { name: 'Budi Santoso (Security)', branch: 'Cikarang', days: ['S1 (07-15)', 'S1 (07-15)', 'S3 (23-07)', 'S3 (23-07)', 'Libur', 'S2 (15-23)'] },
          { name: 'Nadia Kusuma (Finance)', branch: 'Jakarta HQ', days: ['WFO', 'WFO', 'WFO', 'WFO', 'WFO', 'Libur'] },
          { name: 'Dewi Anggraini (Teknisi)', branch: 'Bandung', days: ['Lapangan', 'Lapangan', 'Cuti', 'Lapangan', 'Lapangan', 'Libur'] },
        ],
        approvals: [
          { id: 1, emp: 'Hendra Wijaya', dept: 'Sales B2B · Jakarta HQ', type: 'Reimbursement BBM & Tol', amount: 485000, proof: 'Struk_SPBU_08Des.jpg', status: 'Menunggu' },
          { id: 2, emp: 'Dimas Saputra', dept: 'Teknisi · Bandung', type: 'Reimbursement Sparepart', amount: 320000, proof: 'Nota_Teknik_BDG.jpg', status: 'Menunggu' },
          { id: 3, emp: 'Siti Rahmawati', dept: 'HR Admin · Surabaya', type: 'Reimbursement Rawat Jalan', amount: 350000, proof: 'Kwitansi_Klinik.pdf', status: 'Menunggu' },
          { id: 4, emp: 'Budi Santoso', dept: 'Security · Cikarang', type: 'Uang Makan Lembur Shift', amount: 150000, proof: 'Log_Lembur.pdf', status: 'Disetujui' },
        ],
        payroll: [
          { nip: '20240312', name: 'Nadia Kusuma', role: 'Finance Staff', gaji: 7500000, meal: 660000, lembur: 390000, reimburse: 0, bpjs: 300000, pph21: 185000, sent: true },
          { nip: '20240188', name: 'Raka Pratama', role: 'Sales Supervisor', gaji: 9500000, meal: 660000, lembur: 0, reimburse: 485000, bpjs: 380000, pph21: 355000, sent: false },
          { nip: '20240091', name: 'Budi Santoso', role: 'Danru Security', gaji: 5400000, meal: 660000, lembur: 620000, reimburse: 150000, bpjs: 216000, pph21: 83000, sent: false },
          { nip: '20240204', name: 'Dewi Anggraini', role: 'Teknisi Lapangan', gaji: 6200000, meal: 660000, lembur: 410000, reimburse: 320000, bpjs: 248000, pph21: 109000, sent: false },
        ],
      },
      'surya-garda': {
        id: 'surya-garda',
        name: 'PT Surya Garda Security',
        initials: 'SG',
        employees: 518,
        branchesCount: 12,
        branches: ['Kawasan MM2100', 'SCBD Tower', 'Pelabuhan Priok', 'Pabrik Karawang'],
        present: 504,
        late: 4,
        leave: 6,
        nightShift: 180,
        liveness: '99.97%',
        spoofBlocked: 5,
        patrolDone: 118,
        patrolTotal: 120,
        wlAppName: 'SuryaGuard Patrol & HR',
        wlPkg: 'id.co.suryagarda.patrol',
        payrollTotalLabel: 'Rp 3,12 M',
        payrollMix: [2180, 480, 340, 120],
        branchPayroll: [980, 760, 720, 660],
        trend7d: {
          labels: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
          onTime: [498, 504, 501, 507, 499, 495, 492],
          late: [7, 4, 6, 3, 5, 6, 4],
          leave: [13, 10, 11, 8, 14, 17, 22],
        },
        trend30d: {
          labels: ['Mg 1', 'Mg 2', 'Mg 3', 'Mg 4'],
          onTime: [492, 498, 502, 504],
          late: [9, 7, 5, 4],
          leave: [17, 13, 11, 10],
        },
        attendance: [
          { nip: 'SG-1021', name: 'Komarudin', role: 'Komandan Regu', branch: 'Kawasan MM2100', shift: 'Shift 1 (06:00)', timeIn: '05:51:08', timeOut: '14:00', face: '99.98%', gps: '-6.3055, 107.0982', status: 'Tepat Waktu' },
          { nip: 'SG-1088', name: 'Teguh Prasetyo', role: 'Security K9', branch: 'Pelabuhan Priok', shift: 'Shift 1 (06:00)', timeIn: '05:55:21', timeOut: '14:04', face: '99.95%', gps: '-6.1045, 106.8832', status: 'Tepat Waktu' },
          { nip: 'SG-1140', name: 'Agus Salim', role: 'Lobby Guard', branch: 'SCBD Tower', shift: 'Pagi 07:00', timeIn: '06:58:12', timeOut: '15:01', face: '99.92%', gps: '-6.2254, 106.8091', status: 'Tepat Waktu' },
          { nip: 'SG-1204', name: 'Wahyu Ramadhan', role: 'Patrol Motor', branch: 'Pabrik Karawang', shift: 'Shift 1 (06:00)', timeIn: '06:11:44', timeOut: '-', face: '99.88%', gps: '-6.3422, 107.2911', status: 'Terlambat 11m' },
        ],
        gpsPins: [
          { pos: 'top-8 left-12', dot: 'bg-emerald-500', title: 'Komarudin (Danru)', sub: 'MM2100 · Pos Gerbang A' },
          { pos: 'top-14 right-10', dot: 'bg-emerald-500', title: 'Agus (Lobby)', sub: 'SCBD · Radius 8m' },
          { pos: 'bottom-8 right-12', dot: 'bg-blue-500', title: 'Wahyu (Patrol)', sub: 'Karawang · Checkpoint 4' },
        ],
        patrols: [
          { code: 'QR-MM01 · MM2100', status: 'Aman', badge: 'bg-emerald-50 text-emerald-700', title: 'Pos Utama & Portal Truk', officer: 'Komarudin', time: '06:15 WIB', note: 'Pemeriksaan kendaraan masuk sesuai SOP, foto area terlampir.' },
          { code: 'QR-PR04 · PRIOK', status: 'Aman', badge: 'bg-emerald-50 text-emerald-700', title: 'Gudang Bea Cukai Sektor 3', officer: 'Teguh Prasetyo', time: '06:40 WIB', note: 'Gembok perimeter aman, pencahayaan berfungsi baik.' },
          { code: 'QR-KR09 · KARAWANG', status: 'Menunggu', badge: 'bg-amber-50 text-amber-700', title: 'Tangki Solar & Hidran', officer: 'Wahyu Ramadhan', time: '08:20 WIB', note: 'Patroli sedang berjalan menuju titik QR-KR09.' },
        ],
        shifts: [
          { name: 'Komarudin (Danru)', branch: 'Kawasan MM2100', days: ['S1 (06-14)', 'S1 (06-14)', 'S2 (14-22)', 'S2 (14-22)', 'S3 (22-06)', 'Libur'] },
          { name: 'Agus Salim (Lobby)', branch: 'SCBD Tower', days: ['Pagi', 'Pagi', 'Pagi', 'Pagi', 'Pagi', 'Libur'] },
        ],
        approvals: [
          { id: 101, emp: 'Wahyu Ramadhan', dept: 'Patrol · Karawang', type: 'Reimbursement BBM Motor Patrol', amount: 275000, proof: 'Struk_BBM_KRW.jpg', status: 'Menunggu' },
          { id: 102, emp: 'Teguh Prasetyo', dept: 'K9 · Priok', type: 'Tunjangan Shift Lembur Malam', amount: 420000, proof: 'Surat_Tugas_Priok.pdf', status: 'Menunggu' },
        ],
        payroll: [
          { nip: 'SG-1021', name: 'Komarudin', role: 'Komandan Regu', gaji: 5800000, meal: 770000, lembur: 840000, reimburse: 0, bpjs: 232000, pph21: 112000, sent: true },
          { nip: 'SG-1140', name: 'Agus Salim', role: 'Lobby Guard', gaji: 5200000, meal: 660000, lembur: 320000, reimburse: 0, bpjs: 208000, pph21: 68000, sent: false },
          { nip: 'SG-1204', name: 'Wahyu Ramadhan', role: 'Patrol Motor', gaji: 5100000, meal: 660000, lembur: 450000, reimburse: 275000, bpjs: 204000, pph21: 71000, sent: false },
        ],
      },
      'karya-retail': {
        id: 'karya-retail',
        name: 'PT Karya Retail Sentosa',
        initials: 'KR',
        employees: 184,
        branchesCount: 9,
        branches: ['Gerai Grand Indonesia', 'Gerai Pondok Indah', 'Gerai Tunjungan SBY', 'Gudang Pusat'],
        present: 171,
        late: 6,
        leave: 7,
        nightShift: 0,
        liveness: '99.91%',
        spoofBlocked: 1,
        patrolDone: 18,
        patrolTotal: 18,
        wlAppName: 'KaryaStaff HR',
        wlPkg: 'id.co.karyaretail.staff',
        payrollTotalLabel: 'Rp 1,14 M',
        payrollMix: [810, 145, 130, 55],
        branchPayroll: [360, 310, 270, 200],
        trend7d: {
          labels: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'],
          onTime: [165, 171, 168, 170, 174, 178, 175],
          late: [9, 6, 8, 5, 4, 3, 5],
          leave: [10, 7, 8, 9, 6, 3, 4],
        },
        trend30d: {
          labels: ['Mg 1', 'Mg 2', 'Mg 3', 'Mg 4'],
          onTime: [164, 168, 172, 171],
          late: [10, 8, 6, 6],
          leave: [10, 8, 6, 7],
        },
        attendance: [
          { nip: 'KR-041', name: 'Melati Putri', role: 'Store Manager', branch: 'Gerai Grand Indonesia', shift: 'Opening 09:30', timeIn: '09:18:10', timeOut: '18:10', face: '99.93%', gps: '-6.1950, 106.8205', status: 'Tepat Waktu' },
          { nip: 'KR-088', name: 'Kevin Anggara', role: 'Visual Merchandiser', branch: 'Gerai Pondok Indah', shift: 'Opening 09:30', timeIn: '09:24:45', timeOut: '18:00', face: '99.90%', gps: '-6.2654, 106.7844', status: 'Tepat Waktu' },
          { nip: 'KR-105', name: 'Larasati', role: 'Kasir Senior', branch: 'Gerai Tunjungan SBY', shift: 'Closing 13:00', timeIn: '13:12:04', timeOut: '-', face: '99.87%', gps: '-7.2622, 112.7391', status: 'Terlambat 12m' },
        ],
        gpsPins: [
          { pos: 'top-12 right-14', dot: 'bg-emerald-500', title: 'Melati (Store Mgr)', sub: 'Grand Indonesia · Valid' },
          { pos: 'bottom-10 left-12', dot: 'bg-emerald-500', title: 'Kevin (VM)', sub: 'Pondok Indah · Valid' },
        ],
        patrols: [
          { code: 'STORE-GI · OPENING', status: 'Aman', badge: 'bg-emerald-50 text-emerald-700', title: 'Checklist Brankas & Rolling Door', officer: 'Melati Putri', time: '09:20 WIB', note: 'Brankas kasir terkunci rapi, display area siap buka.' },
          { code: 'STORE-PI · OPENING', status: 'Aman', badge: 'bg-emerald-50 text-emerald-700', title: 'Ruang Stok & CCTV', officer: 'Kevin Anggara', time: '09:26 WIB', note: 'Semua kamera CCTV gerai merekam normal.' },
        ],
        shifts: [
          { name: 'Melati Putri (Store Mgr)', branch: 'Gerai Grand Indonesia', days: ['Opening', 'Opening', 'Opening', 'Libur', 'Opening', 'Opening'] },
          { name: 'Larasati (Kasir)', branch: 'Gerai Tunjungan SBY', days: ['Closing', 'Closing', 'Closing', 'Closing', 'Libur', 'Closing'] },
        ],
        approvals: [
          { id: 201, emp: 'Kevin Anggara', dept: 'VM · Pondok Indah', type: 'Reimbursement Perlengkapan Display', amount: 240000, proof: 'Struk_AceHardware.jpg', status: 'Menunggu' },
        ],
        payroll: [
          { nip: 'KR-041', name: 'Melati Putri', role: 'Store Manager', gaji: 8200000, meal: 550000, lembur: 220000, reimburse: 0, bpjs: 328000, pph21: 210000, sent: true },
          { nip: 'KR-088', name: 'Kevin Anggara', role: 'Visual Merchandiser', gaji: 6400000, meal: 550000, lembur: 180000, reimburse: 240000, bpjs: 256000, pph21: 115000, sent: false },
        ],
      },
    };

    // Check if user registered a company in register.html
    (function bootstrapCustomWorkspace() {
      const regComp = localStorage.getItem('tepathr_company_display');
      if (regComp && !Object.values(workspaces).some(w => w.name.toLowerCase() === regComp.toLowerCase())) {
        const id = 'custom-' + Date.now();
        const initials = regComp.split(' ').filter(Boolean).slice(0, 2).map(s => s[0].toUpperCase()).join('') || 'PT';
        const cloned = JSON.parse(JSON.stringify(workspaces['nusantara-logistik']));
        cloned.id = id;
        cloned.name = regComp;
        cloned.initials = initials;
        cloned.wlAppName = regComp.split(' ')[0] + ' HR Mobile';
        workspaces[id] = cloned;
        localStorage.setItem('tepathr_active_ws', id);
      }
      const adminName = localStorage.getItem('tepathr_admin_name');
      const adminEmail = localStorage.getItem('tepathr_admin_email');
      if (adminName) {
        document.getElementById('adminNameDisplay').textContent = adminName;
        document.getElementById('adminInitials').textContent = adminName.split(' ').slice(0, 2).map(w => w[0]?.toUpperCase() || '').join('');
      }
      if (adminEmail) document.getElementById('adminEmailDisplay').textContent = adminEmail;
    })();

    let activeWsId = localStorage.getItem('tepathr_active_ws');
    if (!activeWsId || !workspaces[activeWsId]) activeWsId = 'nusantara-logistik';

    let activeBranch = 'ALL';
    let currentChartRange = '7d';
    let currentReimburseFilter = 'ALL';
    let attendanceChartInstance = null;
    let payrollMixChartInstance = null;
    let branchPayrollChartInstance = null;

    function formatRp(num) {
      return 'Rp ' + Math.round(num).toLocaleString('id-ID');
    }

    function getWs() {
      return workspaces[activeWsId];
    }

    function ensureBranchDetails(ws) {
      if (!ws.branchDetails) {
        ws.branchDetails = ws.branches.map((name, idx) => ({
          name,
          city: name === 'Jakarta HQ' ? 'Jakarta Selatan' : name,
          radius: idx === 0 ? '50m' : '100m',
          employees: Math.max(12, Math.round(ws.employees / ws.branches.length)),
        }));
      }
      return ws.branchDetails;
    }

    // ==================== WORKSPACE SWITCHER ====================
    function toggleWorkspaceMenu() {
      document.getElementById('branchMenu').classList.add('hidden');
      document.getElementById('wsMenu').classList.toggle('hidden');
    }

    document.addEventListener('click', (e) => {
      const wsMenu = document.getElementById('wsMenu');
      const wsTrigger = document.getElementById('wsTrigger');
      if (!wsMenu.contains(e.target) && !wsTrigger.contains(e.target)) {
        wsMenu.classList.add('hidden');
      }
      const brMenu = document.getElementById('branchMenu');
      const brTrigger = document.getElementById('branchTrigger');
      if (brMenu && brTrigger && !brMenu.contains(e.target) && !brTrigger.contains(e.target)) {
        brMenu.classList.add('hidden');
      }
    });

    // ==================== BRANCH SWITCHER & CREATE ====================
    function toggleBranchMenu() {
      document.getElementById('wsMenu').classList.add('hidden');
      document.getElementById('branchMenu').classList.toggle('hidden');
    }

    function renderBranchMenu() {
      const ws = getWs();
      const details = ensureBranchDetails(ws);
      const labelEl = document.getElementById('branchActiveLabel');
      labelEl.textContent = activeBranch === 'ALL' ? `Semua Cabang (${details.length})` : activeBranch;

      const listEl = document.getElementById('branchList');
      const allBtn = `
        <button type="button" onclick="switchBranch('ALL')" class="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left transition-colors ${activeBranch === 'ALL' ? 'bg-emerald-50 text-emerald-900' : 'text-slate-700 hover:bg-slate-50'}">
          <div class="min-w-0">
            <div class="text-xs font-semibold">Semua Cabang / Site</div>
            <div class="text-[10px] text-slate-500">${details.length} cabang aktif · ${ws.employees} karyawan</div>
          </div>
          ${activeBranch === 'ALL' ? `<svg class="w-4 h-4 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.3"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>` : ''}
        </button>
      `;

      const branchItems = details.map((b) => {
        const isActive = activeBranch === b.name;
        return `
          <button type="button" onclick="switchBranch('${b.name.replace(/'/g, "\\'")}')" class="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-xl text-left transition-colors ${isActive ? 'bg-emerald-50 text-emerald-900' : 'text-slate-700 hover:bg-slate-50'}">
            <div class="min-w-0">
              <div class="text-xs font-semibold truncate">${b.name}</div>
              <div class="text-[10px] text-slate-500 truncate">${b.city} · Radius ${b.radius} · ${b.employees} org</div>
            </div>
            ${isActive ? `<svg class="w-4 h-4 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.3"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>` : ''}
          </button>
        `;
      }).join('');

      listEl.innerHTML = allBtn + branchItems;
    }

    function switchBranch(branchName) {
      activeBranch = branchName;
      document.getElementById('branchMenu').classList.add('hidden');
      renderBranchMenu();
      renderSettingsBranches();
      applyFilters();
      renderEmployees();
      renderShifts();
      renderBranchPayrollChart();
      const msg = branchName === 'ALL'
        ? `Menampilkan semua cabang di ${getWs().name}`
        : `Beralih ke cabang ${branchName}`;
      showToast(msg);
    }

    function openNewBranchModal() {
      document.getElementById('branchMenu').classList.add('hidden');
      document.getElementById('newBranchWsLabel').textContent = getWs().name;
      document.getElementById('newBranchName').value = '';
      document.getElementById('newBranchCity').value = '';
      document.getElementById('newBranchModal').classList.remove('hidden');
    }

    function closeNewBranchModal() {
      document.getElementById('newBranchModal').classList.add('hidden');
    }

    function createBranch(e) {
      e.preventDefault();
      const ws = getWs();
      const details = ensureBranchDetails(ws);
      const name = document.getElementById('newBranchName').value.trim();
      const city = document.getElementById('newBranchCity').value.trim();
      const radius = document.getElementById('newBranchRadius').value;
      const empCount = Number(document.getElementById('newBranchEmp').value) || 25;

      if (!name) return;
      if (!ws.branches.includes(name)) {
        ws.branches.push(name);
        details.push({ name, city: city || name, radius, employees: empCount });
        ws.branchesCount = details.length;
        ws.employees += empCount;
        ws.present += Math.round(empCount * 0.94);
        ws.branchPayroll.push(Math.round(empCount * 6.2));
      }

      closeNewBranchModal();
      activeBranch = name;
      loadWorkspaceData();
      showToast(`Cabang "${name}" berhasil ditambahkan dan diaktifkan.`);
    }

    function renderSettingsBranches() {
      const ws = getWs();
      const details = ensureBranchDetails(ws);
      const grid = document.getElementById('settingsBranchGrid');
      if (!grid) return;
      grid.innerHTML = details.map((b) => {
        const isActive = activeBranch === b.name;
        return `
          <div class="border ${isActive ? 'border-emerald-500 bg-emerald-50/40' : 'border-slate-200 bg-slate-50/50'} rounded-xl p-4 flex flex-col justify-between gap-3">
            <div>
              <div class="flex items-center justify-between gap-2">
                <span class="text-xs font-bold text-slate-900 truncate">${b.name}</span>
                <span class="text-[10px] font-mono px-2 py-0.5 rounded-full bg-white border border-slate-200 text-slate-600 shrink-0">${b.radius}</span>
              </div>
              <div class="text-[11px] text-slate-500 mt-1 truncate">${b.city}</div>
            </div>
            <div class="flex items-center justify-between pt-2 border-t border-slate-200/70 text-[11px]">
              <span class="font-mono text-slate-600">${b.employees} karyawan</span>
              <button type="button" onclick="switchBranch('${b.name.replace(/'/g, "\\'")}')" class="font-semibold ${isActive ? 'text-emerald-700' : 'text-slate-700 hover:text-emerald-700'}">
                ${isActive ? 'Cabang Aktif' : 'Pilih Cabang'}
              </button>
            </div>
          </div>
        `;
      }).join('');
    }

    function renderWorkspaceMenu() {
      const list = document.getElementById('wsList');
      list.innerHTML = Object.values(workspaces).map((w) => {
        const isActive = w.id === activeWsId;
        return `
          <button type="button" onclick="switchWorkspace('${w.id}')" class="w-full flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-lg text-left transition-colors ${isActive ? 'bg-white/10 text-white' : 'text-slate-300 hover:bg-white/[0.05]'}">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-7 h-7 rounded-md bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center font-bold text-[11px] shrink-0">${w.initials}</div>
              <div class="min-w-0">
                <div class="text-xs font-semibold truncate">${w.name}</div>
                <div class="text-[10px] text-slate-400">${w.employees} karyawan · ${w.branchesCount} cabang</div>
              </div>
            </div>
            ${isActive ? `<svg class="w-4 h-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.3"><path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" /></svg>` : ''}
          </button>
        `;
      }).join('');
    }

    function switchWorkspace(wsId) {
      activeWsId = wsId;
      activeBranch = 'ALL';
      localStorage.setItem('tepathr_active_ws', wsId);
      document.getElementById('wsMenu').classList.add('hidden');
      loadWorkspaceData();
      showToast(`Beralih ke workspace ${getWs().name}`);
    }

    function openNewWorkspaceModal() {
      document.getElementById('wsMenu').classList.add('hidden');
      document.getElementById('newWsModal').classList.remove('hidden');
    }

    function closeNewWorkspaceModal() {
      document.getElementById('newWsModal').classList.add('hidden');
    }

    function createWorkspace(e) {
      e.preventDefault();
      const name = document.getElementById('newWsName').value.trim();
      const empCount = Number(document.getElementById('newWsEmpCount').value) || 100;
      const brCount = Number(document.getElementById('newWsBranchCount').value) || 2;
      const id = 'ws-' + Date.now();
      const initials = name.split(' ').filter(Boolean).slice(0, 2).map(w => w[0].toUpperCase()).join('') || 'PT';

      const base = JSON.parse(JSON.stringify(workspaces['nusantara-logistik']));
      base.id = id;
      base.name = name;
      base.initials = initials;
      base.employees = empCount;
      base.branchesCount = brCount;
      base.present = Math.round(empCount * 0.94);
      base.late = Math.max(1, Math.round(empCount * 0.02));
      base.leave = empCount - base.present - base.late;
      base.wlAppName = name.replace(/^PT\s+/i, '') + ' HR';
      base.wlPkg = 'id.co.' + name.toLowerCase().replace(/[^a-z0-9]/g, '') + '.hris';
      workspaces[id] = base;

      closeNewWorkspaceModal();
      switchWorkspace(id);
    }

    // ==================== LOAD WORKSPACE DATA INTO UI & CHARTS ====================
    function loadWorkspaceData() {
      const ws = getWs();

      // Sidebar & Header labels
      document.getElementById('wsBadge').textContent = ws.initials;
      document.getElementById('wsName').textContent = ws.name;
      document.getElementById('wsMeta').textContent = `${ws.employees} karyawan · ${ws.branchesCount} cabang`;
      document.getElementById('headerWsLabel').textContent = ws.name;
      document.getElementById('sidebarEmpBadge').textContent = ws.employees;

      // Branch switcher menu & settings grid
      renderBranchMenu();
      renderSettingsBranches();

      // KPIs
      const pct = ((ws.present / ws.employees) * 100).toFixed(1);
      document.getElementById('kpiHadirPct').textContent = `${pct}% hadir`;
      document.getElementById('kpiHadirNum').textContent = ws.present;
      document.getElementById('kpiHadirTotal').textContent = `/ ${ws.employees} karyawan`;
      document.getElementById('kpiHadirSub').textContent = `${ws.late} terlambat · ${ws.leave} cuti/izin · ${ws.nightShift} shift malam`;
      document.getElementById('kpiLiveness').textContent = ws.liveness;
      document.getElementById('kpiSpoofSub').textContent = `${ws.spoofBlocked} percobaan mock GPS diblokir sistem`;
      document.getElementById('kpiPatrolBadge').textContent = `${ws.patrolTotal} Titik QR`;
      document.getElementById('kpiPatrolNum').textContent = `${ws.patrolDone} / ${ws.patrolTotal}`;

      // White-label fields
      document.getElementById('wlAppName').value = ws.wlAppName;
      document.getElementById('wlPackageId').value = ws.wlPkg;
      document.getElementById('wlBuildTitle').textContent = `${ws.wlAppName} · Siap Rilis`;

      // Render dynamic sections
      renderWorkspaceMenu();
      updatePendingKPIs();
      applyFilters();
      renderEmployees();
      renderGpsPins();
      renderPatrols();
      renderShifts();
      renderQuickApprovals();
      renderReimbursements(currentReimburseFilter);
      renderPayrollTable();
      renderCharts();
    }

    // ==================== CHART.JS ANALYTICS ====================
    function setChartRange(range) {
      currentChartRange = range;
      const b7 = document.getElementById('range-7d');
      const b30 = document.getElementById('range-30d');
      if (range === '7d') {
        b7.classList.add('bg-white', 'text-slate-900', 'shadow-2xs');
        b7.classList.remove('text-slate-500');
        b30.classList.remove('bg-white', 'text-slate-900', 'shadow-2xs');
        b30.classList.add('text-slate-500');
      } else {
        b30.classList.add('bg-white', 'text-slate-900', 'shadow-2xs');
        b30.classList.remove('text-slate-500');
        b7.classList.remove('bg-white', 'text-slate-900', 'shadow-2xs');
        b7.classList.add('text-slate-500');
      }
      renderAttendanceChart();
    }

    function renderCharts() {
      renderAttendanceChart();
      renderPayrollMixChart();
      renderBranchPayrollChart();
    }

    function renderAttendanceChart() {
      const ws = getWs();
      const dataset = currentChartRange === '7d' ? ws.trend7d : ws.trend30d;
      const ctx = document.getElementById('attendanceTrendChart').getContext('2d');

      const gradient = ctx.createLinearGradient(0, 0, 0, 240);
      gradient.addColorStop(0, 'rgba(16, 185, 129, 0.22)');
      gradient.addColorStop(1, 'rgba(16, 185, 129, 0.0)');

      if (attendanceChartInstance) attendanceChartInstance.destroy();
      attendanceChartInstance = new Chart(ctx, {
        type: 'line',
        data: {
          labels: dataset.labels,
          datasets: [
            {
              label: 'Tepat Waktu',
              data: dataset.onTime,
              borderColor: '#059669',
              backgroundColor: gradient,
              borderWidth: 2.2,
              tension: 0.35,
              fill: true,
              pointRadius: 3,
              pointBackgroundColor: '#059669',
            },
            {
              label: 'Terlambat',
              data: dataset.late,
              borderColor: '#F59E0B',
              backgroundColor: 'transparent',
              borderWidth: 2,
              borderDash: [4, 4],
              tension: 0.35,
              pointRadius: 2.5,
              pointBackgroundColor: '#F59E0B',
            },
            {
              label: 'Cuti / Izin',
              data: dataset.leave,
              borderColor: '#64748B',
              backgroundColor: 'transparent',
              borderWidth: 1.8,
              tension: 0.35,
              pointRadius: 2,
              pointBackgroundColor: '#64748B',
            },
          ],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          interaction: { mode: 'index', intersect: false },
          plugins: {
            legend: {
              position: 'top',
              align: 'end',
              labels: { boxWidth: 8, usePointStyle: true, pointStyle: 'circle', font: { family: 'Plus Jakarta Sans', size: 11 } },
            },
          },
          scales: {
            x: {
              grid: { display: false },
              ticks: { color: '#64748B', font: { family: 'Plus Jakarta Sans', size: 11 } },
            },
            y: {
              beginAtZero: true,
              border: { display: false },
              grid: { color: '#F1F5F9' },
              ticks: { color: '#64748B', font: { family: 'JetBrains Mono', size: 10 } },
            },
          },
        },
      });
    }

    function renderPayrollMixChart() {
      const ws = getWs();
      const ctx = document.getElementById('payrollMixChart').getContext('2d');
      document.getElementById('chartPayrollTotal').textContent = ws.payrollTotalLabel;

      const labels = ['Gaji Pokok', 'Meal & Lembur', 'BPJS & PPh 21', 'Reimbursement'];
      const colors = ['#0F172A', '#059669', '#3B82F6', '#F59E0B'];

      if (payrollMixChartInstance) payrollMixChartInstance.destroy();
      payrollMixChartInstance = new Chart(ctx, {
        type: 'doughnut',
        data: {
          labels,
          datasets: [{
            data: ws.payrollMix,
            backgroundColor: colors,
            borderWidth: 0,
            hoverOffset: 4,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          cutout: '72%',
          plugins: { legend: { display: false } },
        },
      });

      document.getElementById('payrollLegend').innerHTML = labels.map((lbl, i) => `
        <div class="flex items-center justify-between gap-2">
          <span class="flex items-center gap-1.5 text-slate-600 truncate">
            <span class="w-2 h-2 rounded-full shrink-0" style="background:${colors[i]}"></span>
            ${lbl}
          </span>
          <span class="font-mono font-semibold text-slate-900">${ws.payrollMix[i]}jt</span>
        </div>
      `).join('');
    }

    function renderBranchPayrollChart() {
      const ws = getWs();
      const ctx = document.getElementById('branchPayrollChart').getContext('2d');
      if (branchPayrollChartInstance) branchPayrollChartInstance.destroy();
      const barColors = ws.branches.map((b) =>
        activeBranch === 'ALL' || activeBranch === b ? '#059669' : '#CBD5E1'
      );
      branchPayrollChartInstance = new Chart(ctx, {
        type: 'bar',
        data: {
          labels: ws.branches,
          datasets: [{
            label: 'Total Payroll (Juta Rp)',
            data: ws.branchPayroll,
            backgroundColor: barColors,
            borderRadius: 8,
            barThickness: 32,
          }],
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { display: false } },
          scales: {
            x: { grid: { display: false }, ticks: { color: '#475569', font: { size: 11 } } },
            y: { beginAtZero: true, border: { display: false }, grid: { color: '#F1F5F9' }, ticks: { color: '#64748B', font: { family: 'JetBrains Mono', size: 10 } } },
          },
        },
      });
    }

    // ==================== TABLES & MODULES ====================
    function applyFilters() {
      const ws = getWs();
      const branch = activeBranch;
      const q = document.getElementById('globalSearch').value.toLowerCase().trim();

      const filtered = ws.attendance.filter((row) => {
        const matchB = branch === 'ALL' || row.branch === branch;
        const matchQ = !q || row.name.toLowerCase().includes(q) || row.nip.toLowerCase().includes(q) || row.role.toLowerCase().includes(q);
        return matchB && matchQ;
      });

      const overviewBody = document.getElementById('overviewAttendanceBody');
      const fullBody = document.getElementById('fullAttendanceBody');

      if (filtered.length === 0) {
        const emptyRow = `<tr><td colspan="5" class="px-5 py-6 text-center text-slate-400">Tidak ada data absensi sesuai filter.</td></tr>`;
        overviewBody.innerHTML = emptyRow;
        fullBody.innerHTML = emptyRow;
        return;
      }

      overviewBody.innerHTML = filtered.map((r) => {
        const badgeCls = r.status.includes('Terlambat')
          ? 'bg-amber-50 text-amber-700'
          : 'bg-emerald-50 text-emerald-700';
        return `
          <tr class="hover:bg-slate-50/70 transition-colors">
            <td class="px-5 py-3.5">
              <div class="font-semibold text-slate-900">${r.name}</div>
              <div class="text-[11px] text-slate-500">${r.role} · <span class="font-mono">${r.nip}</span></div>
            </td>
            <td class="px-4 py-3.5">
              <div class="text-slate-800 font-medium">${r.branch}</div>
              <div class="text-[11px] text-slate-400">${r.shift}</div>
            </td>
            <td class="px-4 py-3.5 font-mono text-slate-800">${r.timeIn} WIB</td>
            <td class="px-4 py-3.5">
              <div class="font-mono text-emerald-700 font-medium">Wajah ${r.face}</div>
              <div class="text-[10px] font-mono text-slate-400">${r.gps}</div>
            </td>
            <td class="px-5 py-3.5 text-right">
              <span class="inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold ${badgeCls}">${r.status}</span>
            </td>
          </tr>
        `;
      }).join('');

      fullBody.innerHTML = filtered.map((r) => `
        <tr class="hover:bg-slate-50/70">
          <td class="px-4 py-3.5">
            <div class="font-semibold text-slate-900">${r.name}</div>
            <div class="text-[11px] font-mono text-slate-500">${r.nip} · ${r.role}</div>
          </td>
          <td class="px-4 py-3.5 text-slate-700">${r.branch}</td>
          <td class="px-4 py-3.5 font-mono text-slate-800">${r.timeIn} - ${r.timeOut}</td>
          <td class="px-4 py-3.5 font-mono text-emerald-700 font-semibold">${r.face} (Live)</td>
          <td class="px-4 py-3.5 font-mono text-slate-500">${r.gps}</td>
        </tr>
      `).join('');
      renderEmployees();
    }

    // ==================== KARYAWAN, DATA DIRI & AKUN ====================
    let currentEmpStatusFilter = 'ALL';

    function ensureEmployees(ws) {
      if (!ws.employeeList) {
        const banks = ['BCA · 5420918821', 'Mandiri · 1240098123', 'BRI · 034101009211', 'BNI · 0892112093'];
        const ptkps = ['TK/0', 'K/1', 'K/2', 'K/0'];
        ws.employeeList = ws.attendance.map((a, i) => ({
          nip: a.nip,
          name: a.name,
          role: a.role,
          branch: a.branch,
          contract: i === 4 ? 'PKWT (Kontrak)' : 'PKWTT (Tetap)',
          nik: `31740812059${i}000${i + 1}`,
          phone: `081298110${i + 1}2${i}`,
          email: a.name.toLowerCase().replace(/\s+/g, '.') + '@' + ws.id.replace(/[^a-z]/g, '') + '.co.id',
          dob: `199${3 + i}-0${(i % 8) + 1}-14`,
          address: `Jl. Merdeka Raya No. ${12 + i * 5}, ${a.branch}`,
          emergency: `Keluarga · 081311220${i + 1}9`,
          ptkp: ptkps[i % ptkps.length],
          bpjsKes: `00019283710${i + 1}`,
          bpjsTk: `210488291${i + 1}`,
          bank: banks[i % banks.length],
          salary: 6200000 + i * 950000,
          accStatus: i === ws.attendance.length - 1 ? 'Belum Aktivasi' : 'Aktif',
          faceStatus: i === ws.attendance.length - 1 ? 'Belum Enroll' : 'Terdaftar',
          device: i === ws.attendance.length - 1 ? 'Belum Terikat Perangkat' : 'Samsung Galaxy A54 · Terkunci',
        }));
      }
      return ws.employeeList;
    }

    function setEmpStatusFilter(status) {
      currentEmpStatusFilter = status;
      document.querySelectorAll('.emp-filter-btn').forEach((btn) => {
        const isMatch = btn.id === `emp-filter-${status}`;
        btn.className = isMatch
          ? 'emp-filter-btn px-3 py-1.5 rounded-xl bg-slate-900 text-white font-semibold transition-colors'
          : 'emp-filter-btn px-3 py-1.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold transition-colors';
      });
      renderEmployees();
    }

    function renderEmployees() {
      const ws = getWs();
      const list = ensureEmployees(ws);
      const q = (document.getElementById('globalSearch')?.value || '').toLowerCase().trim();

      const byBranch = list.filter((e) => activeBranch === 'ALL' || e.branch === activeBranch);
      document.getElementById('empStatTotal').textContent = byBranch.length;
      document.getElementById('empStatActive').textContent = byBranch.filter(e => e.accStatus === 'Aktif').length;
      document.getElementById('empStatFace').textContent = byBranch.filter(e => e.faceStatus === 'Terdaftar').length;
      document.getElementById('empStatPending').textContent = byBranch.filter(e => e.accStatus !== 'Aktif').length;

      const filtered = byBranch.filter((e) => {
        const matchStatus = currentEmpStatusFilter === 'ALL' || e.accStatus === currentEmpStatusFilter;
        const matchQ = !q || e.name.toLowerCase().includes(q) || e.nip.toLowerCase().includes(q) || e.email.toLowerCase().includes(q) || e.role.toLowerCase().includes(q);
        return matchStatus && matchQ;
      });

      const tbody = document.getElementById('employeeTableBody');
      if (!tbody) return;
      if (filtered.length === 0) {
        tbody.innerHTML = `<tr><td colspan="5" class="px-5 py-8 text-center text-slate-400">Tidak ada data karyawan pada filter ini.</td></tr>`;
        return;
      }

      tbody.innerHTML = filtered.map((e) => {
        const realIdx = list.indexOf(e);
        const accBadge = e.accStatus === 'Aktif'
          ? 'bg-emerald-50 text-emerald-700'
          : e.accStatus === 'Belum Aktivasi'
            ? 'bg-amber-50 text-amber-700'
            : 'bg-rose-50 text-rose-700';
        const faceBadge = e.faceStatus === 'Terdaftar'
          ? 'text-emerald-700'
          : 'text-amber-700';

        return `
          <tr class="hover:bg-slate-50/70 transition-colors">
            <td class="px-5 py-3.5">
              <div class="font-semibold text-slate-900">${e.name}</div>
              <div class="text-[11px] text-slate-500">${e.role} · <span class="font-mono">${e.nip}</span> · ${e.contract}</div>
            </td>
            <td class="px-4 py-3.5">
              <div class="text-slate-800 font-medium">${e.branch}</div>
              <div class="text-[11px] text-slate-500">${e.phone} · ${e.email}</div>
            </td>
            <td class="px-4 py-3.5">
              <div class="font-mono text-slate-800">NIK ${e.nik.slice(0, 6)}••••••${e.nik.slice(-4)} · ${e.ptkp}</div>
              <div class="text-[11px] font-mono text-slate-400">${e.bank}</div>
            </td>
            <td class="px-4 py-3.5">
              <span class="inline-block px-2 py-0.5 rounded-full text-[11px] font-semibold ${accBadge}">${e.accStatus}</span>
              <div class="text-[11px] font-medium mt-1 ${faceBadge}">Face ID: ${e.faceStatus}</div>
            </td>
            <td class="px-5 py-3.5 text-right space-x-1.5 whitespace-nowrap">
              <button type="button" onclick="openEditEmployeeModal(${realIdx})" class="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold text-slate-700">Edit Data &amp; Akun</button>
              <button type="button" onclick="toggleEmployeeStatus(${realIdx})" class="px-2.5 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold ${e.accStatus === 'Nonaktif' ? 'text-emerald-700' : 'text-rose-700'}">
                ${e.accStatus === 'Nonaktif' ? 'Aktifkan' : 'Nonaktifkan'}
              </button>
            </td>
          </tr>
        `;
      }).join('');
    }

    function switchEmpTab(tab) {
      ['profile', 'job', 'account'].forEach((t) => {
        document.getElementById(`emp-tab-${t}`).classList.toggle('hidden', t !== tab);
        const btn = document.getElementById(`emp-tab-btn-${t}`);
        if (t === tab) {
          btn.classList.add('border-emerald-700', 'text-emerald-800');
          btn.classList.remove('border-transparent', 'text-slate-500');
        } else {
          btn.classList.remove('border-emerald-700', 'text-emerald-800');
          btn.classList.add('border-transparent', 'text-slate-500');
        }
      });
    }

    function populateEmpBranchSelect(selectedBranch) {
      const ws = getWs();
      const sel = document.getElementById('empBranch');
      sel.innerHTML = ws.branches.map((b) => `<option value="${b}" ${b === selectedBranch ? 'selected' : ''}>${b}</option>`).join('');
    }

    function openAddEmployeeModal() {
      const ws = getWs();
      document.getElementById('empEditIdx').value = '-1';
      document.getElementById('empModalTitle').textContent = 'Tambah Karyawan & Akun Baru';
      document.getElementById('empModalSubtitle').textContent = `Workspace: ${ws.name}`;
      document.getElementById('empForm').reset();
      document.getElementById('empNip').value = 'EMP-' + Math.floor(1000 + Math.random() * 9000);
      populateEmpBranchSelect(activeBranch === 'ALL' ? ws.branches[0] : activeBranch);
      document.getElementById('empAccStatus').value = 'Belum Aktivasi';
      document.getElementById('empFaceStatus').value = 'Belum Enroll';
      document.getElementById('empDeviceLabel').textContent = 'Belum Terikat Perangkat';
      switchEmpTab('profile');
      document.getElementById('empModal').classList.remove('hidden');
    }

    function openEditEmployeeModal(idx) {
      const ws = getWs();
      const e = ensureEmployees(ws)[idx];
      if (!e) return;
      document.getElementById('empEditIdx').value = String(idx);
      document.getElementById('empModalTitle').textContent = e.name;
      document.getElementById('empModalSubtitle').textContent = `NIP ${e.nip} · ${e.branch}`;
      document.getElementById('empName').value = e.name;
      document.getElementById('empNik').value = e.nik;
      document.getElementById('empPhone').value = e.phone;
      document.getElementById('empEmail').value = e.email;
      document.getElementById('empDob').value = e.dob || '1995-05-14';
      document.getElementById('empAddress').value = e.address || '';
      document.getElementById('empEmergency').value = e.emergency || '';
      document.getElementById('empNip').value = e.nip;
      populateEmpBranchSelect(e.branch);
      document.getElementById('empContract').value = e.contract;
      document.getElementById('empRole').value = e.role;
      document.getElementById('empPtkp').value = e.ptkp;
      document.getElementById('empBpjsKes').value = e.bpjsKes || '';
      document.getElementById('empBpjsTk').value = e.bpjsTk || '';
      document.getElementById('empBank').value = e.bank || '';
      document.getElementById('empSalary').value = e.salary || 6000000;
      document.getElementById('empAccStatus').value = e.accStatus;
      document.getElementById('empFaceStatus').value = e.faceStatus;
      document.getElementById('empDeviceLabel').textContent = e.device || 'Belum Terikat Perangkat';
      switchEmpTab('profile');
      document.getElementById('empModal').classList.remove('hidden');
    }

    function closeEmpModal() {
      document.getElementById('empModal').classList.add('hidden');
    }

    function saveEmployee(ev) {
      ev.preventDefault();
      const ws = getWs();
      const list = ensureEmployees(ws);
      const idx = Number(document.getElementById('empEditIdx').value);

      const record = {
        nip: document.getElementById('empNip').value.trim(),
        name: document.getElementById('empName').value.trim(),
        role: document.getElementById('empRole').value.trim(),
        branch: document.getElementById('empBranch').value,
        contract: document.getElementById('empContract').value,
        nik: document.getElementById('empNik').value.trim(),
        phone: document.getElementById('empPhone').value.trim(),
        email: document.getElementById('empEmail').value.trim(),
        dob: document.getElementById('empDob').value,
        address: document.getElementById('empAddress').value.trim(),
        emergency: document.getElementById('empEmergency').value.trim(),
        ptkp: document.getElementById('empPtkp').value,
        bpjsKes: document.getElementById('empBpjsKes').value.trim(),
        bpjsTk: document.getElementById('empBpjsTk').value.trim(),
        bank: document.getElementById('empBank').value.trim(),
        salary: Number(document.getElementById('empSalary').value) || 6000000,
        accStatus: document.getElementById('empAccStatus').value,
        faceStatus: document.getElementById('empFaceStatus').value,
        device: document.getElementById('empDeviceLabel').textContent,
      };

      if (idx >= 0 && list[idx]) {
        list[idx] = record;
        showToast(`Data diri & akun ${record.name} berhasil diperbarui.`);
      } else {
        list.unshift(record);
        ws.employees += 1;
        document.getElementById('sidebarEmpBadge').textContent = ws.employees;
        document.getElementById('wsMeta').textContent = `${ws.employees} karyawan · ${ws.branchesCount} cabang`;
        document.getElementById('kpiHadirTotal').textContent = `/ ${ws.employees} karyawan`;
        showToast(`Karyawan baru ${record.name} berhasil ditambahkan.`);
      }

      closeEmpModal();
      renderEmployees();
    }

    function toggleEmployeeStatus(idx) {
      const e = ensureEmployees(getWs())[idx];
      if (!e) return;
      e.accStatus = e.accStatus === 'Nonaktif' ? 'Aktif' : 'Nonaktif';
      renderEmployees();
      showToast(`Akun ${e.name} sekarang berstatus ${e.accStatus}.`);
    }

    function resetEmployeeDevice() {
      document.getElementById('empDeviceLabel').textContent = 'Device Reset · Menunggu Login HP Baru';
      showToast('Device binding Android direset. Karyawan dapat login dari perangkat baru.');
    }

    function resetEmployeeFace() {
      document.getElementById('empFaceStatus').value = 'Belum Enroll';
      showToast('Permintaan enroll ulang Face ID dikirim ke aplikasi karyawan.');
    }

    function renderGpsPins() {
      const ws = getWs();
      document.getElementById('gpsPinsContainer').innerHTML = ws.gpsPins.map((p) => `
        <div class="absolute ${p.pos} bg-white border border-slate-200 shadow-sm rounded-xl px-2.5 py-1.5 text-[11px]">
          <div class="font-bold text-slate-900 flex items-center gap-1.5">
            <span class="w-2 h-2 rounded-full ${p.dot}"></span>${p.title}
          </div>
          <div class="font-mono text-[10px] text-slate-500">${p.sub}</div>
        </div>
      `).join('');
    }

    function renderPatrols() {
      const ws = getWs();
      document.getElementById('patrolCardsGrid').innerHTML = ws.patrols.map((p) => `
        <div class="bg-white border border-slate-200/80 rounded-2xl p-5 space-y-3 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div class="flex items-center justify-between">
            <span class="font-mono text-xs font-semibold text-slate-500">${p.code}</span>
            <span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${p.badge}">${p.status}</span>
          </div>
          <h3 class="font-bold text-slate-900 text-sm">${p.title}</h3>
          <p class="text-xs text-slate-600">Petugas: <strong class="text-slate-900">${p.officer}</strong> · <span class="font-mono">${p.time}</span></p>
          <div class="bg-slate-50 border border-slate-200/70 rounded-xl p-3 text-xs text-slate-600">${p.note}</div>
        </div>
      `).join('');
    }

    function renderShifts() {
      const ws = getWs();
      const rows = ws.shifts.filter((s) => activeBranch === 'ALL' || s.branch === activeBranch);
      if (rows.length === 0) {
        document.getElementById('shiftTableBody').innerHTML = `<tr><td colspan="8" class="px-4 py-6 text-center font-sans text-slate-400">Belum ada jadwal shift terdaftar untuk cabang ${activeBranch}.</td></tr>`;
        return;
      }
      document.getElementById('shiftTableBody').innerHTML = rows.map((s) => `
        <tr>
          <td class="px-4 py-3 font-sans font-semibold text-slate-900">${s.name}</td>
          <td class="px-4 py-3 font-sans text-slate-600">${s.branch}</td>
          ${s.days.map((d) => {
            const cls = d === 'Libur' ? 'bg-slate-100 text-slate-500'
              : d === 'Cuti' ? 'bg-amber-50 text-amber-700'
              : d.includes('S3') ? 'bg-slate-900 text-white'
              : d.includes('S2') || d.includes('Closing') ? 'bg-blue-50 text-blue-700'
              : 'bg-emerald-50 text-emerald-700';
            return `<td class="px-4 py-3 text-center"><span class="px-2 py-1 rounded-lg font-medium ${cls}">${d}</span></td>`;
          }).join('')}
        </tr>
      `).join('');
    }

    function updatePendingKPIs() {
      const ws = getWs();
      const pending = ws.approvals.filter((a) => a.status === 'Menunggu');
      const total = pending.reduce((sum, a) => sum + a.amount, 0);
      document.getElementById('kpiPendingCount').textContent = pending.length;
      document.getElementById('kpiPendingAmount').textContent = formatRp(total);
      document.getElementById('sidebarPendingBadge').textContent = pending.length;
      const badge = document.getElementById('kpiApprovalBadge');
      if (pending.length === 0) {
        badge.textContent = 'Semua Selesai';
        badge.className = 'text-[11px] font-semibold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 whitespace-nowrap';
      } else {
        badge.textContent = 'Perlu Tindakan';
        badge.className = 'text-[11px] font-semibold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 whitespace-nowrap';
      }
    }

    function handleApproval(id, newStatus) {
      const ws = getWs();
      const item = ws.approvals.find((a) => a.id === id);
      if (!item) return;
      item.status = newStatus;
      updatePendingKPIs();
      renderQuickApprovals();
      renderReimbursements(currentReimburseFilter);
      showToast(`Pengajuan ${item.emp} (${formatRp(item.amount)}) telah ${newStatus.toLowerCase()}.`);
    }

    function renderQuickApprovals() {
      const ws = getWs();
      const container = document.getElementById('quickApprovalList');
      container.innerHTML = ws.approvals.slice(0, 3).map((a) => `
        <div class="p-4 space-y-2.5">
          <div class="flex items-start justify-between gap-2">
            <div>
              <div class="text-xs font-bold text-slate-900">${a.type}</div>
              <div class="text-[11px] text-slate-500">${a.emp} · ${a.dept}</div>
            </div>
            <div class="font-mono font-bold text-xs text-slate-900 tabular-nums shrink-0">${formatRp(a.amount)}</div>
          </div>
          ${a.status === 'Menunggu' ? `
            <div class="flex items-center gap-2">
              <button type="button" onclick="handleApproval(${a.id}, 'Disetujui')" class="flex-1 py-1.5 rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white text-[11px] font-semibold transition-colors">Setujui</button>
              <button type="button" onclick="handleApproval(${a.id}, 'Ditolak')" class="px-3 py-1.5 rounded-lg border border-slate-200 hover:bg-slate-50 text-slate-700 text-[11px] font-semibold transition-colors">Tolak</button>
            </div>
          ` : `
            <div class="text-[11px] font-semibold ${a.status === 'Disetujui' ? 'text-emerald-700' : 'text-rose-700'}">Status: ${a.status}</div>
          `}
        </div>
      `).join('');
    }

    function renderReimbursements(filter) {
      currentReimburseFilter = filter;
      const ws = getWs();
      const items = ws.approvals.filter((a) => filter === 'ALL' || a.status === filter);
      document.getElementById('reimburseListContainer').innerHTML = items.map((a) => {
        const pill = a.status === 'Menunggu'
          ? 'bg-amber-50 text-amber-700'
          : a.status === 'Disetujui'
            ? 'bg-emerald-50 text-emerald-700'
            : 'bg-rose-50 text-rose-700';
        return `
          <div class="bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <span class="text-sm font-bold text-slate-900">${a.type}</span>
                <span class="text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${pill}">${a.status}</span>
              </div>
              <div class="text-xs text-slate-500">${a.emp} (${a.dept}) · Lampiran: <span class="font-mono text-slate-700">${a.proof}</span></div>
            </div>
            <div class="flex items-center gap-3">
              <div class="text-right font-mono font-bold text-sm text-slate-900 tabular-nums">${formatRp(a.amount)}</div>
              ${a.status === 'Menunggu' ? `
                <button type="button" onclick="handleApproval(${a.id}, 'Disetujui')" class="px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold">Setujui</button>
                <button type="button" onclick="handleApproval(${a.id}, 'Ditolak')" class="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold">Tolak</button>
              ` : ''}
            </div>
          </div>
        `;
      }).join('');
    }

    let currentPayrollTab = 'run';
    let payrollLocked = false;

    function calcPayrollItem(p) {
      const bonus = p.bonus || 0;
      const deduction = p.deduction || 0;
      const ptkp = p.ptkp || 'TK/0';
      const hadir = p.hadir || '22/22 hr';
      const jamLembur = p.jamLembur ?? (p.lembur > 0 ? Math.round(p.lembur / 55000) : 0);

      // BPJS Kesehatan (4% PT, 1% Kry, cap 12 jt)
      const baseKes = Math.min(p.gaji, 12000000);
      const kesPt = Math.round(baseKes * 0.04);
      const kesKry = Math.round(baseKes * 0.01);

      // BPJS TK JHT (3.7% PT, 2% Kry)
      const jhtPt = Math.round(p.gaji * 0.037);
      const jhtKry = Math.round(p.gaji * 0.02);

      // BPJS TK JKK + JKM (0.24% + 0.30% PT)
      const jkkJkmPt = Math.round(p.gaji * 0.0054);

      // BPJS TK JP (2% PT, 1% Kry, cap 10.042.300)
      const baseJp = Math.min(p.gaji, 10042300);
      const jpPt = Math.round(baseJp * 0.02);
      const jpKry = Math.round(baseJp * 0.01);

      const bpjsKry = kesKry + jhtKry + jpKry;
      const bpjsPt = kesPt + jhtPt + jkkJkmPt + jpPt;

      // PPh 21 TER 2026 estimation
      const brutoPajak = p.gaji + p.meal + p.lembur + bonus + kesPt + jkkJkmPt;
      const kat = (ptkp === 'TK/0' || ptkp === 'K/0') ? 'Kat. A' : (ptkp === 'K/3' ? 'Kat. C' : 'Kat. B');
      let terRate = 0;
      if (kat === 'Kat. A') {
        if (brutoPajak > 11600000) terRate = 0.04;
        else if (brutoPajak > 9650000) terRate = 0.03;
        else if (brutoPajak > 7500000) terRate = 0.0225;
        else if (brutoPajak > 6300000) terRate = 0.015;
        else if (brutoPajak > 5400000) terRate = 0.0075;
      } else if (kat === 'Kat. B') {
        if (brutoPajak > 9500000) terRate = 0.02;
        else if (brutoPajak > 7500000) terRate = 0.0125;
        else if (brutoPajak > 6200000) terRate = 0.005;
      } else {
        if (brutoPajak > 10500000) terRate = 0.015;
        else if (brutoPajak > 6600000) terRate = 0.005;
      }
      const pph21 = Math.round(brutoPajak * terRate);
      const thp = p.gaji + p.meal + p.lembur + bonus + p.reimburse - bpjsKry - deduction - pph21;

      return {
        ...p,
        bonus,
        deduction,
        ptkp,
        hadir,
        jamLembur,
        kat,
        terRate,
        brutoPajak,
        pph21,
        kesPt,
        kesKry,
        jhtPt,
        jhtKry,
        jkkJkmPt,
        jpPt,
        jpKry,
        bpjsKry,
        bpjsPt,
        thp,
        bank: p.bank || 'BCA · 5420•••821',
        branch: p.branch || getWs().branches[0],
      };
    }

    function switchPayrollTab(tab) {
      currentPayrollTab = tab;
      ['run', 'bpjs', 'pph21', 'slip'].forEach((t) => {
        document.getElementById(`paytab-${t}`).classList.toggle('hidden', t !== tab);
        const btn = document.getElementById(`paytab-btn-${t}`);
        if (t === tab) {
          btn.classList.add('bg-slate-900', 'text-white');
          btn.classList.remove('text-slate-600');
        } else {
          btn.classList.remove('bg-slate-900', 'text-white');
          btn.classList.add('text-slate-600');
        }
      });
      if (tab === 'run') renderBranchPayrollChart();
    }

    function changePayrollPeriod() {
      const period = document.getElementById('payrollPeriodSelect').value;
      const badge = document.getElementById('payrollLockBadge');
      if (period !== 'Desember 2026') {
        badge.textContent = 'Selesai · Terkunci';
        badge.className = 'text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700';
      } else {
        badge.textContent = payrollLocked ? 'Terkunci · Siap Transfer' : 'Draft · Belum Dikunci';
        badge.className = payrollLocked
          ? 'text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700'
          : 'text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700';
      }
      renderPayrollTable();
      showToast(`Menampilkan periode payroll ${period}.`);
    }

    function syncPayrollFromAttendance() {
      const ws = getWs();
      ws.payroll.forEach((p) => {
        p.lembur = (p.lembur || 0) + 55000;
        p.jamLembur = (p.jamLembur ?? 4) + 1;
      });
      renderPayrollTable();
      showToast('Data kehadiran, uang makan (cost meal), dan lembur terbaru berhasil disinkronkan.');
    }

    function renderPayrollTable() {
      const ws = getWs();
      const computed = ws.payroll.map((p, idx) => ({ ...calcPayrollItem(p), idx }));

      // KPI Summary Updates
      const sumThp = computed.reduce((s, r) => s + r.thp, 0);
      const sumBpjsKry = computed.reduce((s, r) => s + r.bpjsKry, 0);
      const sumBpjsPt = computed.reduce((s, r) => s + r.bpjsPt, 0);
      const sumPph = computed.reduce((s, r) => s + r.pph21, 0);
      const sumExtras = computed.reduce((s, r) => s + r.meal + r.lembur + r.bonus + r.reimburse, 0);
      const sentCount = computed.filter((r) => r.sent).length;

      document.getElementById('payKpiThp').textContent = formatRp(sumThp);
      document.getElementById('payKpiEmpCount').textContent = `${computed.length} akun sampel · Siap transfer bank`;
      document.getElementById('payKpiBpjs').textContent = formatRp(sumBpjsKry + sumBpjsPt);
      document.getElementById('payKpiBpjsSub').textContent = `Kry: ${formatRp(sumBpjsKry)} · PT: ${formatRp(sumBpjsPt)}`;
      document.getElementById('payKpiPph').textContent = formatRp(sumPph);
      document.getElementById('payKpiExtras').textContent = formatRp(sumExtras);
      document.getElementById('payKpiSlipPct').textContent = `${Math.round((sentCount / Math.max(1, computed.length)) * 100)}% terkirim`;

      // Table 1: Run Payroll
      document.getElementById('payrollTableBody').innerHTML = computed.map((p) => `
        <tr class="hover:bg-slate-50/70 transition-colors">
          <td class="px-4 py-3.5">
            <div class="font-semibold text-slate-900">${p.name}</div>
            <div class="text-[11px] text-slate-500 font-mono">${p.nip} · ${p.hadir} · ${p.jamLembur}j lembur</div>
          </td>
          <td class="px-4 py-3.5 text-right font-mono tabular-nums">${formatRp(p.gaji)}</td>
          <td class="px-4 py-3.5 text-right font-mono tabular-nums">${formatRp(p.meal)}</td>
          <td class="px-4 py-3.5 text-right font-mono tabular-nums">${formatRp(p.lembur + p.bonus)}</td>
          <td class="px-4 py-3.5 text-right font-mono tabular-nums">${formatRp(p.reimburse)}</td>
          <td class="px-4 py-3.5 text-right font-mono tabular-nums text-rose-700">-${formatRp(p.bpjsKry + p.deduction)}</td>
          <td class="px-4 py-3.5 text-right font-mono tabular-nums text-rose-700">-${formatRp(p.pph21)}</td>
          <td class="px-4 py-3.5 text-right font-mono tabular-nums font-bold text-emerald-700">${formatRp(p.thp)}</td>
          <td class="px-4 py-3.5 text-center whitespace-nowrap space-x-1">
            <button type="button" onclick="openPayrollEditModal(${p.idx})" class="px-2 py-1 rounded-lg border border-slate-200 hover:bg-slate-100 text-[11px] font-semibold text-slate-700">Edit</button>
            <button type="button" onclick="openSlipModal(${p.idx})" class="px-2.5 py-1 rounded-lg ${p.sent ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-900 text-white'} text-[11px] font-semibold">
              ${p.sent ? 'Slip ✓' : 'Lihat Slip'}
            </button>
          </td>
        </tr>
      `).join('');

      // Table 2: BPJS Breakdown
      document.getElementById('bpjsTableBody').innerHTML = computed.map((p) => {
        const totalSetor = p.bpjsKry + p.bpjsPt;
        return `
          <tr class="hover:bg-slate-50/70">
            <td class="px-4 py-3.5">
              <div class="font-semibold text-slate-900">${p.name}</div>
              <div class="text-[11px] font-mono text-slate-500">${p.nip} · ${p.role}</div>
            </td>
            <td class="px-4 py-3.5 text-right font-mono tabular-nums">${formatRp(p.gaji)}</td>
            <td class="px-4 py-3.5 text-right font-mono tabular-nums">
              <div class="text-slate-900">${formatRp(p.kesPt)} <span class="text-[10px] text-slate-400">PT</span></div>
              <div class="text-rose-700 text-[11px]">-${formatRp(p.kesKry)} <span class="text-[10px]">Kry</span></div>
            </td>
            <td class="px-4 py-3.5 text-right font-mono tabular-nums">
              <div class="text-slate-900">${formatRp(p.jhtPt)} <span class="text-[10px] text-slate-400">PT</span></div>
              <div class="text-rose-700 text-[11px]">-${formatRp(p.jhtKry)} <span class="text-[10px]">Kry</span></div>
            </td>
            <td class="px-4 py-3.5 text-right font-mono tabular-nums text-slate-700">${formatRp(p.jkkJkmPt)}</td>
            <td class="px-4 py-3.5 text-right font-mono tabular-nums">
              <div class="text-slate-900">${formatRp(p.jpPt)} <span class="text-[10px] text-slate-400">PT</span></div>
              <div class="text-rose-700 text-[11px]">-${formatRp(p.jpKry)} <span class="text-[10px]">Kry</span></div>
            </td>
            <td class="px-4 py-3.5 text-right font-mono tabular-nums font-bold text-slate-900">${formatRp(totalSetor)}</td>
          </tr>
        `;
      }).join('');

      // Table 3: PPh 21 TER
      document.getElementById('pphTableBody').innerHTML = computed.map((p) => `
        <tr class="hover:bg-slate-50/70">
          <td class="px-4 py-3.5">
            <div class="font-semibold text-slate-900">${p.name}</div>
            <div class="text-[11px] font-mono text-slate-500">${p.nip} · ${p.role}</div>
          </td>
          <td class="px-4 py-3.5">
            <span class="font-mono font-semibold text-slate-800">${p.ptkp}</span>
            <span class="text-[11px] text-slate-500 ml-1">(${p.kat})</span>
          </td>
          <td class="px-4 py-3.5 text-right font-mono tabular-nums">${formatRp(p.brutoPajak)}</td>
          <td class="px-4 py-3.5 text-right font-mono tabular-nums">${(p.terRate * 100).toFixed(2)}%</td>
          <td class="px-4 py-3.5 text-center"><span class="px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium text-[11px]">Gross</span></td>
          <td class="px-4 py-3.5 text-right font-mono tabular-nums font-bold text-rose-700">${formatRp(p.pph21)}</td>
        </tr>
      `).join('');

      // Tab 4: Slip Gaji Distribution Cards
      document.getElementById('slipDistGrid').innerHTML = computed.map((p) => `
        <div class="bg-white border border-slate-200/80 rounded-2xl p-4 flex items-center justify-between gap-4 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
          <div class="space-y-1 min-w-0">
            <div class="flex items-center gap-2">
              <span class="text-sm font-bold text-slate-900 truncate">${p.name}</span>
              <span class="text-[10px] font-semibold px-2 py-0.5 rounded-full ${p.sent ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}">
                ${p.sent ? 'Terkirim ke App & Email' : 'Belum Dikirim'}
              </span>
            </div>
            <div class="text-xs text-slate-500 font-mono truncate">${p.bank} · THP ${formatRp(p.thp)}</div>
          </div>
          <div class="flex items-center gap-2 shrink-0">
            <button type="button" onclick="openSlipModal(${p.idx})" class="px-3 py-1.5 rounded-xl border border-slate-200 hover:bg-slate-50 text-xs font-semibold text-slate-700">Preview Slip</button>
          </div>
        </div>
      `).join('');
    }

    function openPayrollEditModal(idx) {
      const p = calcPayrollItem(getWs().payroll[idx]);
      document.getElementById('payEditIdx').value = String(idx);
      document.getElementById('payEditTitle').textContent = `${p.name} (${p.nip})`;
      document.getElementById('payEditGaji').value = p.gaji;
      document.getElementById('payEditMeal').value = p.meal;
      document.getElementById('payEditLembur').value = p.lembur;
      document.getElementById('payEditBonus').value = p.bonus;
      document.getElementById('payEditPotongan').value = p.deduction;
      document.getElementById('payEditPtkp').value = p.ptkp;
      document.getElementById('payrollEditModal').classList.remove('hidden');
    }

    function closePayrollEditModal() {
      document.getElementById('payrollEditModal').classList.add('hidden');
    }

    function savePayrollEdit(e) {
      e.preventDefault();
      const idx = Number(document.getElementById('payEditIdx').value);
      const item = getWs().payroll[idx];
      if (!item) return;
      item.gaji = Number(document.getElementById('payEditGaji').value) || 0;
      item.meal = Number(document.getElementById('payEditMeal').value) || 0;
      item.lembur = Number(document.getElementById('payEditLembur').value) || 0;
      item.bonus = Number(document.getElementById('payEditBonus').value) || 0;
      item.deduction = Number(document.getElementById('payEditPotongan').value) || 0;
      item.ptkp = document.getElementById('payEditPtkp').value;
      closePayrollEditModal();
      renderPayrollTable();
      showToast(`Komponen payroll ${item.name} diperbarui & PPh 21/BPJS dihitung ulang.`);
    }

    function sendAllSlips() {
      payrollLocked = true;
      const badge = document.getElementById('payrollLockBadge');
      badge.textContent = 'Terkunci · Terkirim';
      badge.className = 'text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700';
      getWs().payroll.forEach((p) => (p.sent = true));
      renderPayrollTable();
      showToast('Payroll dikunci & seluruh slip gaji digital dikirim ke aplikasi Android karyawan.');
    }

    function openSlipModal(idx) {
      const ws = getWs();
      const p = calcPayrollItem(ws.payroll[idx]);
      const period = document.getElementById('payrollPeriodSelect').value;
      document.getElementById('slipCompanyHeader').textContent = `${ws.name} · Slip Gaji Digital (${period})`;
      document.getElementById('slipEmpName').textContent = p.name;
      document.getElementById('slipEmpRole').textContent = `NIP ${p.nip} · ${p.role} · PTKP ${p.ptkp} · ${p.bank}`;
      document.getElementById('slipDetails').innerHTML = `
        <div class="grid sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-200/80 rounded-xl p-4">
          <div class="space-y-1.5">
            <div class="font-semibold text-slate-800 border-b border-slate-200 pb-1">Penerimaan</div>
            <div class="flex justify-between"><span class="text-slate-600">Gaji Pokok</span><span class="font-mono">${formatRp(p.gaji)}</span></div>
            <div class="flex justify-between"><span class="text-slate-600">Cost Meal (${p.hadir})</span><span class="font-mono">${formatRp(p.meal)}</span></div>
            <div class="flex justify-between"><span class="text-slate-600">Lembur (${p.jamLembur} jam)</span><span class="font-mono">${formatRp(p.lembur)}</span></div>
            <div class="flex justify-between"><span class="text-slate-600">Bonus / Insentif</span><span class="font-mono">${formatRp(p.bonus)}</span></div>
            <div class="flex justify-between"><span class="text-slate-600">Reimbursement</span><span class="font-mono">${formatRp(p.reimburse)}</span></div>
          </div>
          <div class="space-y-1.5">
            <div class="font-semibold text-slate-800 border-b border-slate-200 pb-1">Potongan</div>
            <div class="flex justify-between"><span class="text-slate-600">BPJS Kesehatan (1%)</span><span class="font-mono text-rose-700">-${formatRp(p.kesKry)}</span></div>
            <div class="flex justify-between"><span class="text-slate-600">BPJS TK JHT (2%)</span><span class="font-mono text-rose-700">-${formatRp(p.jhtKry)}</span></div>
            <div class="flex justify-between"><span class="text-slate-600">BPJS TK JP (1%)</span><span class="font-mono text-rose-700">-${formatRp(p.jpKry)}</span></div>
            <div class="flex justify-between"><span class="text-slate-600">PPh 21 (${p.kat})</span><span class="font-mono text-rose-700">-${formatRp(p.pph21)}</span></div>
            <div class="flex justify-between"><span class="text-slate-600">Potongan Telat/Lain</span><span class="font-mono text-rose-700">-${formatRp(p.deduction)}</span></div>
          </div>
        </div>
        <div class="flex items-center justify-between text-[11px] text-slate-500 px-1">
          <span>Iuran BPJS ditanggung Perusahaan (Kes 4%, JHT 3.7%, JKK/JKM, JP 2%)</span>
          <span class="font-mono font-semibold text-slate-700">${formatRp(p.bpjsPt)}</span>
        </div>
        <div class="bg-slate-900 text-white rounded-xl px-4 py-3 flex items-center justify-between">
          <span class="font-semibold text-xs">Take Home Pay (Ditransfer)</span>
          <span class="font-mono font-bold text-base text-emerald-400">${formatRp(p.thp)}</span>
        </div>
      `;
      document.getElementById('slipModal').classList.remove('hidden');
    }

    function closeSlipModal() {
      document.getElementById('slipModal').classList.add('hidden');
    }

    // ==================== NAVIGATION & TOAST ====================
    function toggleSidebar(open) {
      const sb = document.getElementById('sidebar');
      const bd = document.getElementById('sidebarBackdrop');
      if (open) {
        sb.classList.remove('-translate-x-full');
        bd.classList.remove('hidden');
      } else {
        sb.classList.add('-translate-x-full');
        bd.classList.add('hidden');
      }
    }

    const viewTitles = {
      overview: 'Ringkasan & Analitik HR',
      employees: 'Kelola Karyawan, Data Diri & Akun',
      absensi: 'Absensi Face Recognition & GPS',
      patrol: 'Patrol & Checkpoint Guard',
      shift: 'Manajemen Shift & Jadwal',
      payroll: 'Payroll, BPJS, PPh 21 & Slip Gaji',
      reimburse: 'Reimbursement Karyawan',
      settings: 'Cabang & Mobile App White-Label',
    };

    function switchView(view) {
      Object.keys(viewTitles).forEach((v) => {
        document.getElementById(`view-${v}`).classList.toggle('hidden', v !== view);
        const navBtn = document.getElementById(`nav-${v}`);
        if (v === view) {
          navBtn.classList.add('bg-white/[0.09]', 'text-white');
          navBtn.classList.remove('text-slate-400');
        } else {
          navBtn.classList.remove('bg-white/[0.09]', 'text-white');
          navBtn.classList.add('text-slate-400');
        }
      });
      document.getElementById('pageTitle').textContent = viewTitles[view];
      toggleSidebar(false);
      if (view === 'payroll') renderBranchPayrollChart();
    }

    let toastTimer;
    function showToast(msg) {
      const toast = document.getElementById('toast');
      document.getElementById('toastText').textContent = msg;
      toast.classList.remove('hidden');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => toast.classList.add('hidden'), 3200);
    }

    // Initial Boot
    loadWorkspaceData();
  </script>
</body>
</html>
