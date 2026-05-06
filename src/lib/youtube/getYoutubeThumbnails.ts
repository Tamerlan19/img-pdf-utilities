export type YoutubeThumbnail = {
  key: string;
  label: string;
  url: string;
};

const variants = [
  { key: 'maxresdefault', label: 'Max resolution' },
  { key: 'sddefault', label: 'Standard definition' },
  { key: 'hqdefault', label: 'High quality' },
  { key: 'mqdefault', label: 'Medium quality' },
  { key: 'default', label: 'Default' },
];

export function getYoutubeThumbnails(videoId: string): YoutubeThumbnail[] {
  return variants.map((variant) => ({
    ...variant,
    url: `https://img.youtube.com/vi/${videoId}/${variant.key}.jpg`,
  }));
}
