/**
 * Islam Times - Islamic Prayer Times App
 * Full rewrite: reliable loading, live countdown, working Qibla compass,
 * notifications, PWA install, light/dark mode, share, settings.
 */

// ─── Arabic prayer names lookup ───────────────────────────────────────
const ARABIC = {
    Fajr: 'الفجر', Sunrise: 'الشروق', Dhuhr: 'الظهر',
    Asr: 'العصر', Maghrib: 'المغرب', Isha: 'العشاء'
};

// ─── Main 5 prayers used for next-prayer logic ────────────────────────
const MAIN_PRAYERS = ['Fajr', 'Dhuhr', 'Asr', 'Maghrib', 'Isha'];

// ─── Country → cities mapping (kept compact; add more as needed) ──────
const CITIES = {
    'Egypt': ['Cairo','Alexandria','Giza','Port Said','Suez','Luxor','Aswan','Asyut','Ismailia','Zagazig','Tanta','Mansoura','Hurghada','Minya','Damietta'],
    'Saudi Arabia': ['Mecca','Medina','Riyadh','Jeddah','Dammam','Taif','Khobar','Tabuk','Abha','Najran'],
    'UAE': ['Dubai','Abu Dhabi','Sharjah','Ajman','Ras Al Khaimah'],
    'Turkey': ['Istanbul','Ankara','Izmir','Bursa','Adana','Gaziantep','Konya','Antalya'],
    'Pakistan': ['Karachi','Lahore','Islamabad','Rawalpindi','Faisalabad','Multan','Peshawar','Quetta'],
    'Bangladesh': ['Dhaka','Chittagong','Khulna','Rajshahi','Sylhet'],
    'Indonesia': ['Jakarta','Bandung','Surabaya','Medan','Semarang','Makassar'],
    '���q�^