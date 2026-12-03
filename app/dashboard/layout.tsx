'use client';

import React, {
  useState, useEffect, createContext, useContext,
} from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import {
  Bell, MessageCircle, User, Search, ChevronDown,
  Menu, LogOut,
} from 'lucide-react';
import { signOut } from 'firebase/auth';
import { auth } from '../../lib/firebase'; // Pastikan path ini benar
import './layout.css';
import ThemeToggle from '../components/app/ThemeToggle';
import InstallAppButton from '../components/app/InstallAppButton';
import { PENGURUS, isKetuaBidang, bisaAksesRecapPSP } from '../data/pengurus';
import logoPMBE from '../assets/logo_pmbe.png';
import logoIMG from '../assets/sekber_logo.png';

/* ---------- Profil Dummy ---------- */
const userProfiles: Record<string, any> = {
  'Admin Sekber': {
    major: 'Administrator Sistem', divisi: 'Pengurus Pusat',
    status: '-', isActive: true, pspStatus: '-', isPspActive: true,
    avatarUrl: 'https://drive.google.com/file/d/1p6bVHSzbwErthF5_6IJH6jBmXeQYm5TB/view?usp=sharing',
  },
  'PMBE': {
    major: 'PMB Ehipassiko', divisi: 'Anggota Biasa',
    status: 'Tidak Aktif', isActive: true, pspStatus: 'Selesai', isPspActive: true,
    avatarUrl: 'https://drive.google.com/file/d/1e7sKgaE_O3AHTk4d3gmPw-Jqr21ECGtE/view?usp=drive_link',
  },
  'PMVDA': {
    major: 'PMV Dharma Aura', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Selesai', isPspActive: true,
    avatarUrl: 'https://drive.google.com/file/d/1xMkbFkiPsh5G6O29QxHaurB532heqHu6/view?usp=drive_link',
  },
  'PMVMAS': {
    major: 'PMV Maha Aura Sala', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: 'https://drive.google.com/file/d/1SEJ7O1SyX3G11u4BG7-7kH8QSzJFEfOP/view?usp=drive_link',
  },
'PMVMDA': {
    major: 'PMV Magga Dhamma', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVP': {
    major: 'PMV Paradipa', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVSM': {
    major: 'PMV Swastimuni', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMPJM': {
    major: 'PM Prasadha Jinadhammo', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVBLM': {
    major: 'PMV Buddha Loka Manggala', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVBN': {
    major: 'PMV Buddha Narada', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVBR': {
    major: 'PMV Buddha Ramsi', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVBA': {
    major: 'PMV Budi Abadi', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVHTT': {
    major: 'PMV Hok Tek Tong', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMMITBC': {
    major: 'PMV Sakyamuni Buddha - Indonesia Theravada Buddhist Centre (ITBC)', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVSD': {
    major: 'PMV Satya Dharma', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMCVD': {
    major: 'PMC Virya Dharma', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVBJ': {
    major: 'PMV Buddha Jayanti', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMCB': {
    major: 'PMC Buddhayana', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVJ': {
    major: 'PMV Jetavana', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMMABT': {
    major: 'PMM Asokarama Buddhist Temple', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVL': {
    major: 'PMV Lokesvara', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVSB': {
    major: 'PMV Sakyamuni Buddha', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMSBGBC': {
    major: 'PM Sakya Buddha Gautama Buddhist Center', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'SAMUVDA': {
    major: 'PMV Buddha Paduma', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVBP': {
    major: 'PMV Buddha Paduma', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVVD': {
    major: 'PMV Vimala Dharma', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVDCBC': {
    major: 'PMV Dharma Cakra Buddhist Center', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMBV': {
    major: 'PMB Viriyadhika', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMCA': {
    major: 'PMC Aryavamsa', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVADS': {
    major: 'PMV Adi Dharma Shanti', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVB': {
    major: 'PMV Borobudur', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVDW': {
    major: 'PMV Dharma Wijaya', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVLS': {
    major: 'PMV Loka Shanti', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVMM': {
    major: 'PMV Maha Manggala', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVM': {
    major: 'PMV Mendut', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVMJ': {
    major: 'PMV Metta Jaya', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVMBC': {
    major: 'PMV Mitra Buddhist Center', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVRSA': {
    major: 'PMV Ratana Stupa Agung', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVS': {
    major: 'PMV Sakyamuni', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVAPS': {
    major: 'PMV Avalokitesvara', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMCBB': {
    major: 'PMC Bodhi Buddhayana', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVAS': {
    major: 'PMV Avalokitesvara', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVTR': {
    major: 'PMV Tri Ratna', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVV': {
    major: 'PMV Vessabhu', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMCE': {
    major: 'PMC Ekayana', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVATT': {
    major: 'PMV Avalokitesvara', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVMD': {
    major: 'PMV Maha Dana', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  'PMVVVG': {
    major: 'PMV Vidya Vajra Ganda', divisi: 'Anggota Biasa',
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: '',
  },
  // Profil pengurus dibuat otomatis dari app/data/pengurus.ts
  ...Object.fromEntries(PENGURUS.map((p) => [p.username, {
    major: 'Sekber PMVBI Sumatera Utara', divisi: p.jabatan,
    status: 'Aktif', isActive: true, pspStatus: 'Belum Selesai', isPspActive: false,
    avatarUrl: p.avatarUrl || '',
  }])),
};

/* ---------- Menu ---------- */
type SubMenu = { name: string; href: string; onlyRecapPSP?: boolean };
type MenuItem = {
  name: string; href: string; hasSubmenu: boolean;
  subItems?: SubMenu[]; onlyKetuaBidang?: boolean;
};

const menuItems: MenuItem[] = [
  { name: 'Dashboard',       href: '/dashboard', hasSubmenu: false },
  { name: 'Profil Pengurus', href: '#', hasSubmenu: true,
    subItems: [{ name: 'Wasekprov', href: '#' }, { name: 'Bidang Humas', href: '#' }] },
  { name: 'List PMV/C',      href: '#', hasSubmenu: true,
    subItems: [{ name: 'PMV A', href: '#' }, { name: 'PMV B', href: '#' }, { name: 'PMV C', href: '#' }] },
  { name: 'Program Standar PMV/C (PSP)', href: '#', hasSubmenu: true,
    subItems: [
      { name: 'Pengisian PSP', href: '/dashboard/formpsp' },
      // Hanya tampil untuk Admin Sekber & Ketua Bidang PSDM (lihat bisaAksesRecapPSP)
      { name: 'Recap PSP', href: '/dashboard/psp/recap', onlyRecapPSP: true },
    ] },
  { name: 'Pengkinian Data', href:'/dashboard/formpendataan', hasSubmenu:false },
  // Hanya tampil untuk akun Ketua Bidang (lihat app/data/pengurus.ts → seksi)
  { name: 'Laporan Kegiatan', href: '/dashboard/laporan', hasSubmenu: false, onlyKetuaBidang: true },
  { name: 'Berita',          href: '#', hasSubmenu: false },
  { name: 'Pelatihan',       href: '#', hasSubmenu: false },
];

/* ---------- Context ---------- */
type UserCtx = { username: string; profile: any };
const UserContext = createContext<UserCtx | null>(null);

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser harus di dalam DashboardLayout');
  return ctx;
}

/* ---------- Layout Component ---------- */
export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();

  const [username, setUsername] = useState('');
  const [profile, setProfile]   = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [openMenus, setOpenMenus] = useState<string[]>([]);
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  useEffect(() => {
    const isLoggedIn = localStorage.getItem('isLoggedIn');
    const savedUser  = localStorage.getItem('username');
    
    if (!isLoggedIn || !savedUser) {
      router.push('/login');
      return;
    }
    
    setUsername(savedUser);
    setProfile(userProfiles[savedUser] || {
      major: 'Tidak Diketahui', divisi: 'Anggota',
      status: 'Tidak Aktif', isActive: false,
      pspStatus: 'Belum Lunas', isPspActive: false, avatarUrl: '',
    });
    setIsLoading(false);
  }, [router]);

    const handleLogout = async () => {
    try {
      if (auth) { // <-- TAMBAHKAN PENGECEKAN INI
        await signOut(auth);
      }
    } catch (error) {
      console.error("Gagal logout dari Firebase", error);
    }
    
    localStorage.removeItem('isLoggedIn');
    localStorage.removeItem('username');
    router.push('/login');
  };

  // Buka otomatis menu yang berisi halaman yang sedang dibuka
  useEffect(() => {
    const induk = menuItems.find((m) => m.subItems?.some((s) => s.href === pathname));
    if (induk) setOpenMenus((prev) => (prev.includes(induk.name) ? prev : [...prev, induk.name]));
  }, [pathname]);

  const toggleDropdown = (name: string) => {
    setOpenMenus(prev =>
      prev.includes(name) ? prev.filter(n => n !== name) : [...prev, name]);
  };

  return (
    <UserContext.Provider value={{ username, profile }}>
      <div
        className="dashboard-container"
        data-sidebar={isSidebarOpen ? 'open' : 'closed'}
      >
        {/* ================= TOPBAR ================= */}
        <header className="topbar">
          <div className="topbar-left">
            <img src={logoIMG.src} alt="Logo Sekber PMVBI" className="topbar-logo" />
            <div className="nav-brand-text">
              <span className="nav-brand-title">Sekber PMVBI</span>
              <span className="nav-brand-sub">Sumatera Utara</span>
            </div>
          </div>
          <div className="topbar-right">
            <InstallAppButton variant="icon" />
            <ThemeToggle />
            <button className="icon-btn"><Bell size={20} /></button>
            <button className="icon-btn"><MessageCircle size={20} /></button>
            <div className="profile-dropdown-container">
              <div className="user-profile-btn" onClick={() => setIsProfileOpen(v => !v)}>
                <User size={18} style={{ color: 'var(--sk-green-text)' }} />
                <span>{username || 'User'}</span>
                <ChevronDown size={16} className={`profile-chevron ${isProfileOpen ? 'rotated' : ''}`} />
              </div>
              {isProfileOpen && (
                <div className="profile-dropdown-menu">
                  <button onClick={handleLogout} className="logout-item">
                    <LogOut size={16} /> Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        <div className="main-layout">
          {/* Hamburger */}
          <button
            className={`floating-hamburger ${isSidebarOpen ? 'open' : 'closed'}`}
            onClick={() => setIsSidebarOpen(v => !v)}
            aria-label="Toggle Sidebar"
          >
            <Menu size={20} />
          </button>

          {isSidebarOpen && (
            <div className="sidebar-overlay" onClick={() => setIsSidebarOpen(false)} />
          )}

          {/* ================= SIDEBAR ================= */}
          <aside className={`sidebar ${isSidebarOpen ? 'open' : 'closed'}`}>
            <div className="sidebar-search">
              <div className="search-wrapper">
                <input type="text" placeholder="Cari Menu Secara Cepat..." />
                <Search className="search-icon" size={16} />
              </div>
            </div>
            <ul className="sidebar-menu">
              {menuItems.filter((item) => !item.onlyKetuaBidang || isKetuaBidang(username)).map((item) => {
                const isOpen = openMenus.includes(item.name);
                const isActive = pathname === item.href;

                if (item.hasSubmenu) {
                  return (
                    <li key={item.name}>
                      <div
                        className={`menu-item-toggle ${isOpen ? 'active' : ''}`}
                        onClick={() => toggleDropdown(item.name)}
                      >
                        <span>{item.name}</span>
                        <ChevronDown size={14} className={`chevron-icon ${isOpen ? 'rotated' : ''}`} />
                      </div>
                      {isOpen && (
                        <ul className="sub-menu">
                          {item.subItems
                            ?.filter((sub) => !sub.onlyRecapPSP || bisaAksesRecapPSP(username))
                            .map((sub) => (
                              <li key={sub.name}>
                                {sub.href.startsWith('/') ? (
                                  <Link href={sub.href} className={pathname === sub.href ? 'active' : ''}>
                                    {sub.name}
                                  </Link>
                                ) : (
                                  <a href={sub.href}>{sub.name}</a>
                                )}
                              </li>
                            ))}
                        </ul>
                      )}
                    </li>
                  );
                }

                if (item.href.startsWith('/')) {
                  return (
                    <li key={item.name}>
                      <Link href={item.href} className={isActive ? 'active' : ''}>
                        {item.name}
                      </Link>
                    </li>
                  );
                }

                return (
                  <li key={item.name}>
                    <a href={item.href}>{item.name}</a>
                  </li>
                );
              })}
            </ul>
          </aside>

          {/* ================= KONTEN ================= */}
          <main className="content-area" style={{ position: 'relative' }}>
            
            {/* Render Halaman (Dashboard) */}
            {children}

            {/* Loading Overlay */}
            {isLoading && (
              <div style={{
                position: 'fixed', inset: 0, background: 'var(--sk-surface)',
                zIndex: 9999, display: 'flex', flexDirection: 'column',
                alignItems: 'center', justifyContent: 'center', gap: '16px',
                color: 'var(--sk-text)'
              }}>
                <div className="spinner"></div>
                <p>Memuat data...</p>
              </div>
            )}

          </main>
        </div>
      </div>
    </UserContext.Provider>
  );
}