export function formatFileSize(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) {
    return '0 B';
  }

  const units = ['B', 'KB', 'MB', 'GB'];
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
  const value = bytes / 1024 ** index;

  return `${value >= 10 || index === 0 ? value.toFixed(0) : value.toFixed(1)} ${units[index]}`;
}

export function formatSavings(originalBytes: number, resultBytes: number): string {
  if (originalBytes <= 0 || resultBytes <= 0) {
    return '0%';
  }

  const savings = Math.max(0, ((originalBytes - resultBytes) / originalBytes) * 100);
  return `${savings.toFixed(1)}%`;
}

