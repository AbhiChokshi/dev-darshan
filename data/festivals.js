// Offline multi-year Panchang lookup table (2026–2035), anchored to Asia/Kolkata (IST) by default.
// Dates reflect standard Drik Panchang India observances. Regional calendars (Amanta/Purnimanta)
// or local sunrise times can occasionally shift a lunar festival by one day.

const NAVRATRI_ROTATION = [
  'navdurga-shailaputri',
  'navdurga-brahmacharini',
  'navdurga-chandraghanta',
  'navdurga-kushmanda',
  'navdurga-skandamata',
  'navdurga-katyayani',
  'navdurga-kalaratri',
  'navdurga-mahagauri',
  'navdurga-siddhidatri',
];

const FESTIVALS = [
  {
    id: 'makar-sankranti',
    name: 'Makar Sankranti / Uttarayan',
    deities: ['surya-dev'],
    specialOffering: 'Til-Gud (Sesame & Jaggery)',
    themeClass: 'fest-sankranti',
    description: 'Saffron-blue sky border with swaying patang kites, firki spools, and til-gud highlight.',
    dates: {
      2026: '2026-01-14', 2027: '2027-01-14', 2028: '2028-01-14', 2029: '2029-01-14', 2030: '2030-01-14',
      2031: '2031-01-14', 2032: '2032-01-14', 2033: '2033-01-14', 2034: '2034-01-14', 2035: '2035-01-14',
    },
    durationDays: 1,
  },
  {
    id: 'vasant-panchami',
    name: 'Vasant Panchami',
    deities: ['saraswati-mata'],
    specialOffering: 'Yellow Sweet Rice & Mishri',
    themeClass: 'fest-vasant',
    description: 'Mustard-yellow marigold toran with lotus and veena motifs.',
    dates: {
      2026: '2026-01-23', 2027: '2027-02-11', 2028: '2028-01-31', 2029: '2029-01-19', 2030: '2030-02-07',
      2031: '2031-01-27', 2032: '2032-02-15', 2033: '2033-02-04', 2034: '2034-01-24', 2035: '2035-02-13',
    },
    durationDays: 1,
  },
  {
    id: 'mahashivratri',
    name: 'Mahashivratri',
    deities: ['shiv-bhagwan'],
    specialOffering: 'Bilva Patra & Jal Abhishek',
    themeClass: 'fest-shivratri',
    description: 'Deep indigo-silver temple arch, glowing crescent moon, bilva garland, and incense wisps.',
    dates: {
      2026: '2026-02-15', 2027: '2027-03-06', 2028: '2028-02-23', 2029: '2029-02-11', 2030: '2030-03-02',
      2031: '2031-02-20', 2032: '2032-03-10', 2033: '2033-02-27', 2034: '2034-02-17', 2035: '2035-03-08',
    },
    durationDays: 1,
  },
  {
    id: 'holi',
    name: 'Holi / Dhulandi',
    deities: ['shri-krishna', 'radha-rani'],
    specialOffering: 'Makhan Mishri & Gujiya',
    themeClass: 'fest-holi',
    description: 'Soft pastel gulal corner blooms with calm drifting color motes.',
    dates: {
      2026: '2026-03-04', 2027: '2027-03-22', 2028: '2028-03-11', 2029: '2029-03-01', 2030: '2030-03-20',
      2031: '2031-03-09', 2032: '2032-03-27', 2033: '2033-03-16', 2034: '2034-03-03', 2035: '2035-03-24',
    },
    durationDays: 1,
  },
  {
    id: 'ram-navami',
    name: 'Ram Navami',
    deities: ['shri-ram'],
    specialOffering: 'Kheer & Tulsi Leaf',
    themeClass: 'fest-ramnavami',
    description: 'Saffron-gold palace arch, ashoka & marigold toran, warm brass lamp accents.',
    dates: {
      2026: '2026-03-26', 2027: '2027-04-15', 2028: '2028-04-03', 2029: '2029-04-23', 2030: '2030-04-12',
      2031: '2031-04-01', 2032: '2032-04-18', 2033: '2033-04-07', 2034: '2034-03-28', 2035: '2035-04-16',
    },
    durationDays: 1,
  },
  {
    id: 'hanuman-jayanti',
    name: 'Hanuman Jayanti',
    deities: ['hanuman-ji'],
    specialOffering: 'Boondi Laddu & Sindoor',
    themeClass: 'fest-hanuman',
    description: 'Vermilion-saffron temple frame with brass gada emblem and jasmine-marigold garland.',
    dates: {
      2026: '2026-04-02', 2027: '2027-04-20', 2028: '2028-04-09', 2029: '2029-04-28', 2030: '2030-04-18',
      2031: '2031-04-07', 2032: '2032-04-25', 2033: '2033-04-14', 2034: '2034-04-03', 2035: '2035-04-22',
    },
    durationDays: 1,
  },
  {
    id: 'rath-yatra',
    name: 'Rath Yatra',
    deities: ['jagannath-bhagwan', 'balram-ji', 'subhadra-mata'],
    specialOffering: 'Khaja & Mahaprasad',
    themeClass: 'fest-rathyatra',
    description: 'Red-yellow-green chandua temple stripes, chariot wheel corners, and 3-deity switcher.',
    dates: {
      2026: '2026-07-16', 2027: '2027-07-05', 2028: '2028-06-24', 2029: '2029-07-13', 2030: '2030-07-02',
      2031: '2031-06-22', 2032: '2032-07-09', 2033: '2033-06-28', 2034: '2034-06-18', 2035: '2035-07-07',
    },
    durationDays: 1,
  },
  {
    id: 'janmashtami',
    name: 'Krishna Janmashtami',
    deities: ['shri-krishna'],
    specialOffering: 'Makhan Mishri',
    themeClass: 'fest-janmashtami',
    description: 'Peacock-feather (mor pankh) crown, clay matki, and starry midnight-blue arch.',
    dates: {
      2026: '2026-09-04', 2027: '2027-08-25', 2028: '2028-08-13', 2029: '2029-09-01', 2030: '2030-08-21',
      2031: '2031-08-09', 2032: '2032-08-28', 2033: '2033-08-18', 2034: '2034-09-05', 2035: '2035-08-26',
    },
    durationDays: 1,
  },
  {
    id: 'ganesh-chaturthi',
    name: 'Ganesh Chaturthi (Ganeshotsav)',
    deities: ['ganesh-bhagwan'],
    specialOffering: 'Ukadiche Modak',
    themeClass: 'fest-ganesh',
    description: '10-day red-and-gold pandal arch, marigold-durva toran, and hanging brass bells.',
    dates: {
      2026: '2026-09-14', 2027: '2027-09-04', 2028: '2028-08-23', 2029: '2029-09-11', 2030: '2030-09-01',
      2031: '2031-09-20', 2032: '2032-09-08', 2033: '2033-08-28', 2034: '2034-09-16', 2035: '2035-09-05',
    },
    durationDays: 10,
  },
  {
    id: 'vishwakarma-puja',
    name: 'Vishwakarma Puja',
    deities: ['vishwakarma-bhagwan'],
    specialOffering: 'Boondi Laddu & Marigold',
    themeClass: 'fest-vishwakarma',
    description: 'Marigold-garlanded brass caliper and gear temple arch crafted for builders & devs.',
    dates: {
      2026: '2026-09-17', 2027: '2027-09-17', 2028: '2028-09-16', 2029: '2029-09-17', 2030: '2030-09-17',
      2031: '2031-09-17', 2032: '2032-09-17', 2033: '2033-09-17', 2034: '2034-09-17', 2035: '2035-09-17',
    },
    durationDays: 1,
  },
  {
    id: 'sharad-navratri',
    name: 'Sharad Navratri',
    deities: [...NAVRATRI_ROTATION, 'jagadamba-amba-mata'],
    dailyRotation: NAVRATRI_ROTATION,
    specialOffering: 'Sukhdi, Halwa & Kheer',
    themeClass: 'fest-navratri',
    description: 'Daily Day 1–9 Navdurga rotation with painted garbo diya pots and mirror-work border.',
    dates: {
      2026: '2026-10-11', 2027: '2027-09-30', 2028: '2028-09-19', 2029: '2029-10-08', 2030: '2030-09-28',
      2031: '2031-10-17', 2032: '2032-10-05', 2033: '2033-09-24', 2034: '2034-10-13', 2035: '2035-10-02',
    },
    durationDays: 9,
  },
  {
    id: 'dussehra',
    name: 'Dussehra (Vijayadashami)',
    deities: ['shri-ram', 'durga-mata'],
    specialOffering: 'Shami Leaf & Sweet Prasad',
    themeClass: 'fest-dussehra',
    description: 'Shami and marigold toran across the top border with warm saffron-gold radiance.',
    dates: {
      2026: '2026-10-20', 2027: '2027-10-09', 2028: '2028-09-27', 2029: '2029-10-16', 2030: '2030-10-06',
      2031: '2031-10-26', 2032: '2032-10-14', 2033: '2033-10-03', 2034: '2034-10-22', 2035: '2035-10-11',
    },
    durationDays: 1,
  },
  {
    id: 'dhanteras',
    name: 'Dhanteras',
    deities: ['dhanvantari-bhagwan', 'kuber-dev'],
    specialOffering: 'Kheer & Earthen Diya',
    themeClass: 'fest-diwali',
    description: 'Warm earthen diyas, lotus rangoli mat, and gentle golden prosperity shimmer.',
    dates: {
      2026: '2026-11-06', 2027: '2027-10-27', 2028: '2028-10-15', 2029: '2029-11-04', 2030: '2030-10-24',
      2031: '2031-11-12', 2032: '2032-10-31', 2033: '2033-10-20', 2034: '2034-11-08', 2035: '2035-10-28',
    },
    durationDays: 1,
  },
  {
    id: 'diwali',
    name: 'Diwali (Lakshmi Pujan)',
    deities: ['lakshmi-mata', 'ganesh-bhagwan'],
    specialOffering: 'Kheer, Batasha & Modak',
    themeClass: 'fest-diwali',
    description: 'Flickering earthen diyas, lotus rangoli under the thali, ashoka-marigold toran, golden shimmer.',
    dates: {
      2026: '2026-11-08', 2027: '2027-10-29', 2028: '2028-10-17', 2029: '2029-11-05', 2030: '2030-10-26',
      2031: '2031-11-14', 2032: '2032-11-02', 2033: '2033-10-22', 2034: '2034-11-10', 2035: '2035-10-30',
    },
    durationDays: 1,
  },
  {
    id: 'dev-deepawali',
    name: 'Dev Deepawali / Kartik Purnima',
    deities: ['shiv-bhagwan', 'ganga-mata'],
    specialOffering: 'Floating River Diya & Batasha',
    themeClass: 'fest-devdeepawali',
    description: 'Floating river-step diyas reflecting over calm shimmering ghat water ripples.',
    dates: {
      2026: '2026-11-24', 2027: '2027-11-13', 2028: '2028-11-01', 2029: '2029-11-20', 2030: '2030-11-09',
      2031: '2031-11-28', 2032: '2032-11-16', 2033: '2033-11-06', 2034: '2034-11-25', 2035: '2035-11-14',
    },
    durationDays: 1,
  },
];

function getDatePartsInTz(date, timezone = 'Asia/Kolkata') {
  const tz = timezone === 'local' ? undefined : timezone;
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: tz,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const parts = fmt.formatToParts(date);
  const y = Number(parts.find((p) => p.type === 'year').value);
  const m = Number(parts.find((p) => p.type === 'month').value);
  const d = Number(parts.find((p) => p.type === 'day').value);
  return {
    year: y,
    month: m,
    day: d,
    iso: `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
    epochDay: Math.floor(Date.UTC(y, m - 1, d) / 86400000),
  };
}

function parseIsoDay(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

function getFestivalById(id) {
  return FESTIVALS.find((f) => f.id === id) || null;
}

function resolveActiveFestival(date = new Date(), timezone = 'Asia/Kolkata', previewId = '') {
  if (previewId) {
    const fest = getFestivalById(previewId);
    if (fest) {
      const dayNumber = fest.dailyRotation ? 1 : null;
      return {
        festival: fest,
        featuredDeityId: fest.dailyRotation ? fest.dailyRotation[0] : fest.deities[0],
        dayNumber,
        isPreview: true,
      };
    }
  }

  const today = getDatePartsInTz(date, timezone);
  // Check matching festivals; prefer single-day highlight festivals over overlapping 10-day spans.
  const matches = [];
  for (const fest of FESTIVALS) {
    const startIso = fest.dates[today.year];
    if (!startIso) continue;
    const diff = today.epochDay - parseIsoDay(startIso);
    if (diff >= 0 && diff < fest.durationDays) {
      const dayNumber = fest.dailyRotation ? diff + 1 : fest.durationDays > 1 ? diff + 1 : null;
      const featuredDeityId = fest.dailyRotation
        ? fest.dailyRotation[diff] || fest.deities[0]
        : fest.deities[0];
      matches.push({ festival: fest, featuredDeityId, dayNumber, isPreview: false, span: fest.durationDays });
    }
  }
  if (matches.length === 0) return null;
  matches.sort((a, b) => a.span - b.span);
  const { span, ...best } = matches[0];
  return best;
}

module.exports = {
  NAVRATRI_ROTATION,
  FESTIVALS,
  getDatePartsInTz,
  getFestivalById,
  resolveActiveFestival,
};
