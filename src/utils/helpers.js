export function formatRelativeTime(isoString) {
  if (!isoString) return 'Just now';
  const now = Date.now();
  const then = new Date(isoString).getTime();
  if (Number.isNaN(then)) return 'Recently';

  const diffSec = Math.max(0, Math.floor((now - then) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  const diffDay = Math.floor(diffHr / 24);
  if (diffDay < 7) return `${diffDay}d ago`;
  return new Date(isoString).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });
}

export function getInitials(name = 'User') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
}

export function truncateText(text = '', max = 140) {
  if (!text || text.length <= max) return text;
  return `${text.slice(0, max).trim()}...`;
}

export function compressImageFile(file, maxWidth = 800) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => reject(new Error('Could not decode image file.'));
      img.src = event.target.result;
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

export function getRoleDashboardPath(role) {
  if (role === 'mentor') return '/mentor';
  if (role === 'faculty') return '/faculty';
  return '/student';
}

export function getBadgeCatalog(points = 0, acceptedCount = 0, answersCount = 0) {
  const badges = [];
  if (answersCount >= 1) badges.push({ id: 'first-helper', label: 'First Helper', tone: 'cyan' });
  if (points >= 50) badges.push({ id: 'curious-scholar', label: 'Rising Scholar', tone: 'violet' });
  if (acceptedCount >= 1) badges.push({ id: 'solution-architect', label: 'Accepted Solver', tone: 'emerald' });
  if (points >= 150) badges.push({ id: 'campus-pillar', label: 'Peer Champion', tone: 'amber' });
  return badges;
}
