// ==========================================
// 1. Theme & Text Size Persistence
// ==========================================
window.applyFindBackPrefs = function () {
  const theme = localStorage.getItem('fb_theme') || 'light';
  const size = localStorage.getItem('fb_text_size') || 'standard';

  document.documentElement.classList.toggle('dark-mode', theme === 'dark');
  document.documentElement.classList.remove('text-large', 'text-xlarge');
  if (size === 'large') document.documentElement.classList.add('text-large');
  if (size === 'xlarge') document.documentElement.classList.add('text-xlarge');
};
window.applyFindBackPrefs();

// ==========================================
// 2. Centralized FindBack App State (localStorage)
// ==========================================
window.FindBackStore = {
  // Default items belong to OTHER campus members (isUserReport: false)
  defaultReports: [
    {
      id: 'wallet',
      type: 'found',
      badge: 'FOUND ITEM',
      title: 'Black wallet',
      location: 'Campus library',
      when: '2h ago',
      description: 'Black leather bifold wallet found near the main entrance desk.',
      bounty: '',
      photos: [],
      isUserReport: false
    },
    {
      id: 'earbuds',
      type: 'lost',
      badge: 'LOST ITEM',
      title: 'Wireless earbuds',
      location: 'Student center',
      when: 'Yesterday',
      description: 'White wireless earbuds in a charging case.',
      bounty: '₱100',
      photos: [],
      isUserReport: false
    }
  ],

  perksCatalog: [
    { id: 'juniper', icon: '&#9749;', bg: 'bg-sand', title: 'Regular hot drink', biz: 'Juniper Café', addr: 'Apokon Rd, Tagum City', cost: 100, code: 'FB-JUNIPER-100', search: 'regular hot drink juniper cafe' },
    { id: 'crumb', icon: '&#129360;', bg: 'bg-sand', title: 'Bakery pastry', biz: 'Golden Crumb Bakery', addr: 'Mabini St, Tagum City', cost: 120, code: 'FB-CRUMB-120', search: 'bakery pastry golden crumb bakery' },
    { id: 'ninang', icon: '&#129386;', bg: 'bg-sand', title: '₱50 off a sandwich', biz: 'Ninang Joey', addr: 'Erlynville, Tagum City', cost: 160, code: 'FB-NINANG-160', search: '50 off a sandwich ninang joey' },
    { id: 'books', icon: '&#127915;', bg: 'bg-mint', title: '₱50 bookstore voucher', biz: 'Cornerstone Books', addr: 'Pioneer Ave, Tagum City', cost: 150, code: 'FB-BOOKS-150', search: '50 bookstore voucher cornerstone books' },
    { id: 'print', icon: '&#128424;', bg: 'bg-sage', title: '20-page print credit', biz: 'Campus Print Co.', addr: 'Rizal St, Tagum City', cost: 250, code: 'FB-PRINT-250', search: '20-page print credit campus print co' }
  ],

  getPerks() {
    return this.perksCatalog;
  },

  getUser() {
    const saved = localStorage.getItem('fb_user');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    return {
      username: 'Campus Student',
      email: 'student@campus.edu',
      studentId: '2026-01482'
    };
  },

  setUser(userObj) {
    const current = this.getUser();
    const updated = { ...current, ...userObj };
    localStorage.setItem('fb_user', JSON.stringify(updated));
    return updated;
  },

  clearUser() {
    localStorage.removeItem('fb_user');
  },

  getPoints() {
    const pts = localStorage.getItem('fb_points');
    return pts !== null ? parseInt(pts, 10) : 180;
  },

  addPoints(amount) {
    const next = Math.max(0, this.getPoints() + amount);
    localStorage.setItem('fb_points', String(next));
    return next;
  },

  spendPoints(amount) {
    const current = this.getPoints();
    if (current < amount) return { ok: false, points: current };
    const next = current - amount;
    localStorage.setItem('fb_points', String(next));
    return { ok: true, points: next };
  },

  getClaimedRewards() {
    try {
      return JSON.parse(localStorage.getItem('fb_claimed_rewards') || '[]');
    } catch (e) {
      return [];
    }
  },

  claimReward(rewardId, cost) {
    const res = this.spendPoints(cost);
    if (!res.ok) return res;
    const claimed = this.getClaimedRewards();
    claimed.push({ id: rewardId, claimedAt: 'Just now' });
    localStorage.setItem('fb_claimed_rewards', JSON.stringify(claimed));
    return res;
  },

  getReports() {
    const saved = localStorage.getItem('fb_reports');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        // Ensure default items remain marked as posted by other users
        return parsed.map(r => {
          if (r.id === 'wallet' || r.id === 'earbuds') {
            return { ...r, isUserReport: false };
          }
          return r;
        });
      } catch (e) {}
    }
    localStorage.setItem('fb_reports', JSON.stringify(this.defaultReports));
    return [...this.defaultReports];
  },

  addReport({ type, title, location, description, bounty, photos }) {
    const reports = this.getReports();
    const newReport = {
      id: 'rep_' + Date.now(),
      type: type,
      badge: type === 'found' ? 'FOUND ITEM' : 'LOST ITEM',
      title: title.trim() || (type === 'found' ? 'Found item' : 'Lost item'),
      location: location.trim() || 'Campus grounds',
      when: 'Just now',
      description: description.trim() || 'No additional description provided.',
      bounty: bounty || '',
      photos: photos || [],
      isUserReport: true
    };
    reports.unshift(newReport);
    try {
      localStorage.setItem('fb_reports', JSON.stringify(reports));
    } catch (err) {
      alert('Storage is full—try using a smaller image.');
    }

    let pointsEarned = 0;
    if (type === 'found') {
      pointsEarned = 50;
      this.addPoints(pointsEarned);
    }
    return { report: newReport, pointsEarned, totalPoints: this.getPoints() };
  },

  removeReport(reportId) {
    const updated = this.getReports().filter(r => r.id !== reportId);
    localStorage.setItem('fb_reports', JSON.stringify(updated));
    return updated;
  },

  getClaimedItemIds() {
    try {
      return JSON.parse(localStorage.getItem('fb_claimed_items') || '[]');
    } catch (e) {
      return [];
    }
  },

  isItemClaimed(itemId) {
    return this.getClaimedItemIds().includes(itemId);
  },

  markItemClaimed(itemId) {
    const ids = this.getClaimedItemIds();
    if (!ids.includes(itemId)) {
      ids.push(itemId);
      localStorage.setItem('fb_claimed_items', JSON.stringify(ids));
    }
  },

  defaultAlerts: [
    {
      id: 'alert_earbuds_match',
      category: 'lost',
      title: 'Possible match for your earbuds',
      desc: 'A new found-item report may match your wireless earbuds.',
      time: '20 min ago',
      unread: true,
      query: 'Earbuds'
    },
    {
      id: 'alert_earbuds_pub',
      category: 'lost',
      title: 'Report published',
      desc: 'Your wireless earbuds report is visible to the campus community.',
      time: 'Yesterday',
      unread: false,
      query: ''
    },
    {
      id: 'alert_wallet_claim',
      category: 'found',
      title: 'Claim on the wallet you found',
      desc: 'Someone says the black wallet you found is theirs.',
      time: '2 hr ago',
      unread: true,
      query: 'Wallet'
    },
    {
      id: 'alert_umbrella_done',
      category: 'found',
      title: 'Umbrella claim completed',
      desc: 'The claimant confirmed they got the umbrella you found.',
      time: '2 days ago',
      unread: false,
      query: ''
    }
  ],

  getAlerts() {
    const saved = localStorage.getItem('fb_alerts');
    if (saved) {
      try { return JSON.parse(saved); } catch (e) {}
    }
    localStorage.setItem('fb_alerts', JSON.stringify(this.defaultAlerts));
    return [...this.defaultAlerts];
  },

  addAlert({ category, title, desc, query }) {
    const alerts = this.getAlerts();
    const newAlert = {
      id: 'alert_' + Date.now(),
      category: category || 'lost',
      title: title,
      desc: desc,
      time: 'Just now',
      unread: true,
      query: query || ''
    };
    alerts.unshift(newAlert);
    localStorage.setItem('fb_alerts', JSON.stringify(alerts));
    if (window.syncAlertNavIcon) window.syncAlertNavIcon();
    return newAlert;
  },

  markAlertRead(alertId) {
    const alerts = this.getAlerts();
    const updated = alerts.map(a => a.id === alertId ? { ...a, unread: false } : a);
    localStorage.setItem('fb_alerts', JSON.stringify(updated));
    if (window.syncAlertNavIcon) window.syncAlertNavIcon();
  },

  markAllAlertsRead() {
    const alerts = this.getAlerts();
    const updated = alerts.map(a => ({ ...a, unread: false }));
    localStorage.setItem('fb_alerts', JSON.stringify(updated));
    if (window.syncAlertNavIcon) window.syncAlertNavIcon();
  },

  hasUnreadAlerts() {
    return this.getAlerts().some(a => a.unread);
  }
};

// ==========================================
// 3. Alert Nav Icon Red Indicator (Global)
// ==========================================
window.syncAlertNavIcon = function () {
  const hasUnread = window.FindBackStore && window.FindBackStore.hasUnreadAlerts();
  document.querySelectorAll('.bottom-nav a[href="alerts.html"]').forEach(link => {
    const svg = link.querySelector('svg');
    link.classList.toggle('has-new-alert', Boolean(hasUnread));
    if (hasUnread) {
      link.style.setProperty('color', '#D94336', 'important');
      if (svg) svg.style.stroke = '#D94336';
    } else {
      link.style.removeProperty('color');
      if (svg) svg.style.stroke = 'currentColor';
    }
  });
};

document.addEventListener('DOMContentLoaded', window.syncAlertNavIcon);

// ==========================================
// 4. Seamless Page Transitions
// ==========================================
window.addEventListener('pageshow', () => {
  window.syncAlertNavIcon();
  document.body.classList.remove('page-leaving');
  requestAnimationFrame(() => {
    document.body.classList.add('page-ready');
  });
});

document.addEventListener('click', (e) => {
  const link = e.target.closest('a[href]');
  if (!link) return;

  const href = link.getAttribute('href');
  if (!href || href.startsWith('#') || href.startsWith('http') || link.target === '_blank') {
    return;
  }

  e.preventDefault();
  document.body.classList.remove('page-ready');
  document.body.classList.add('page-leaving');

  setTimeout(() => {
    window.location.href = href;
  }, 190);
});

// ==========================================
// 5. Disable Right-Click & Dragging Globally
// ==========================================
document.addEventListener('contextmenu', (e) => {
  e.preventDefault();
});

document.addEventListener('dragstart', (e) => {
  e.preventDefault();
});

// ==========================================
// 6. Adaptive Bottom Tab Bar Over Dark Elements
// ==========================================
window.updateNavContrast = function () {
  const nav = document.querySelector('.bottom-nav');
  if (!nav) return;

  const rect = nav.getBoundingClientRect();
  if (!rect.width || !rect.height) return;

  const samplePoints = [
    [rect.left + rect.width * 0.2, rect.top + rect.height * 0.5],
    [rect.left + rect.width * 0.5, rect.top + rect.height * 0.5],
    [rect.left + rect.width * 0.8, rect.top + rect.height * 0.5]
  ];

  let darkHits = 0;

  samplePoints.forEach(([x, y]) => {
    const stack = document.elementsFromPoint(x, y);
    for (const el of stack) {
      if (nav.contains(el) || el === nav) continue;

      const bg = getComputedStyle(el).backgroundColor;
      const match = bg && bg.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?\)/);
      if (match) {
        const alpha = match[4] !== undefined ? parseFloat(match[4]) : 1;
        if (alpha < 0.25) continue;

        const r = parseInt(match[1], 10);
        const g = parseInt(match[2], 10);
        const b = parseInt(match[3], 10);
        const luminance = 0.299 * r + 0.587 * g + 0.114 * b;
        if (luminance < 145) {
          darkHits++;
        }
        break;
      }
    }
  });

  nav.classList.toggle('over-dark', darkHits >= 2);
};

document.addEventListener('DOMContentLoaded', () => {
  const scroller = document.querySelector('.scroll-area');
  if (scroller) {
    scroller.addEventListener('scroll', window.updateNavContrast, { passive: true });
  }
  window.addEventListener('resize', window.updateNavContrast);
  window.updateNavContrast();
});
