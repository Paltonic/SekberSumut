// ============================================================
// DAFTAR PENGURUS SEKBER PMVBI (Pemuda Buddhayana) PROVINSI SUMATERA UTARA
// Satu-satunya tempat untuk menambah / mengubah pengurus.
// Dipakai oleh: dashboard (role & jabatan) dan profil di layout dashboard.
// Password login ada di app/login/page.tsx (validUsers).
// username harus sama persis dengan username login.
// ============================================================
export type Pengurus = {
  username: string;
  jabatan: string;
  avatarUrl?: string;
  /** Nama seksi yang dipimpin. Diisi = Ketua Bidang → bisa membuat Laporan Kegiatan Seksi */
  seksi?: string;
};

export const PENGURUS: Pengurus[] = [
  { username: 'Ricky Martin',     jabatan: 'Sekretaris Provinsi',
    avatarUrl: 'https://drive.google.com/file/d/1ZUvHHepub0A4m_lah9y0iz-cTWICUe1S/view?usp=drive_link' },

  { username: 'Jeffrey Prasetio', jabatan: 'Wakil Sekretaris Provinsi I',
    avatarUrl: 'https://drive.google.com/file/d/1u4IUy1dur-2pW3u01cC9mcWtpSBCjAuH/view?usp=drive_link'},

  { username: 'Tomy Wijaya',      jabatan: 'Wakil Sekretaris Provinsi II',
    avatarUrl: 'https://drive.google.com/file/d/1HCpqnBbq7hkqR62hdJbWpi5TMfJEc6B1/view?usp=drive_link'},

  { username: 'Felicia Livana',   jabatan: 'Wakil Sekretaris Provinsi III',
    avatarUrl: 'https://drive.google.com/file/d/1OdmiH1ptY8qv_-ymGlqNO-z4N9tDopqa/view?usp=drive_link'},

  { username: 'Calvin',           jabatan: 'Wakil Sekretaris Provinsi IV',
    avatarUrl:'https://drive.google.com/file/d/1sIn5aZ3Qn9mrUKq8MmRMVUutZVWDmkjl/view?usp=drive_link'},

  { username: 'Swadistra Waren',  jabatan: 'Wakil Sekretaris Provinsi V',
    avatarUrl: 'https://drive.google.com/file/d/1Y_Fdx7kO3ZDUAHul-OvkRjli7F0QrB38/view?usp=drive_link'},

  { username: 'Sher Lie',         jabatan: 'Wakil Sekretaris Provinsi VI',
    avatarUrl: 'https://drive.google.com/file/d/1eTCzInNHuqxjksE33zlpo6rAU8F0VJtW/view?usp=drive_link'},

  { username: 'Chinny Paramita',  jabatan: 'Wakil Sekretaris Provinsi VII', 
    avatarUrl: 'https://drive.google.com/file/d/11lk7nQ2ydE71fh-5sXOKInu-5tMv_UX-/view?usp=drive_link'},

  { username: 'Louise Derizhy',   jabatan: 'Ketua Bidang Kesekretariatan', seksi: 'Kesekretariatan',
    avatarUrl: 'https://drive.google.com/file/d/1xNTLWQzCWoAyjA1bSKiqJSVCj7gQ-V-h/view?usp=drive_link'},
    
  { username: 'Chelyfen',         jabatan: 'Ketua Bidang Keuangan (Bendahara)', seksi: 'Keuangan',
    avatarUrl: 'https://drive.google.com/file/d/1TykVMqhDUu6e4b78qzeVgmyWR1mUWPJQ/view?usp=drive_link'},

  { username: 'Budiman',          jabatan: 'Ketua Bidang GABI', seksi: 'GABI',
    avatarUrl: 'https://drive.google.com/file/d/1BTQbfd66aQe6GkGclRjO9xJuKSn_Gnm2/view?usp=drive_link'},

  { username: 'Phantohan',        jabatan: 'Ketua Bidang Pelayanan Dharma', seksi: 'Pelayanan Dharma',
    avatarUrl: 'https://drive.google.com/file/d/10JxN5gaEqgzQaltA74Pg_wDBUZ-7NGMK/view?usp=drive_link'},

  { username: 'Frederick Liko',   jabatan: 'Ketua Bidang PSDM', seksi: 'Pengembangan SDM' },

  { username: 'Ryan Efendi',      jabatan: 'Ketua Bidang Kemitraan', seksi: 'Kemitraan',
    avatarUrl: 'https://drive.google.com/file/d/1a1J8B5XelowB82KYvIfrM0Tko3URRCxD/view?usp=drive_link'},

  { username: 'Chintya',          jabatan: 'Ketua Bidang Media Komunikasi', seksi: 'Media Komunikasi',
    avatarUrl : 'https://drive.google.com/file/d/1YIAFOFj_VgkY0Qat_03StsFih9ZlBTDY/view?usp=drive_link'},
];

export const PENGURUS_USERNAMES = PENGURUS.map((p) => p.username);

export const JABATAN_PENGURUS: Record<string, string> = Object.fromEntries(
  PENGURUS.map((p) => [p.username, p.jabatan]),
);

/** Nama seksi milik akun ini (hanya Ketua Bidang), atau null */
export function seksiOf(username: string): string | null {
  return PENGURUS.find((p) => p.username === username)?.seksi || null;
}

export function isKetuaBidang(username: string): boolean {
  return !!seksiOf(username);
}

// ============================================================
// HAK AKSES PSP
// ============================================================
/** Username admin (login lewat Firebase di app/login/page.tsx) */
export const ADMIN_USERNAMES = ['Admin Sekber'];

/** Seksi yang boleh membuka Recap PSP selain admin */
export const SEKSI_RECAP_PSP = 'Pengembangan SDM';

/** Recap PSP hanya untuk Admin Sekber dan Ketua Bidang PSDM */
export function bisaAksesRecapPSP(username: string): boolean {
  return ADMIN_USERNAMES.includes(username) || seksiOf(username) === SEKSI_RECAP_PSP;
}
