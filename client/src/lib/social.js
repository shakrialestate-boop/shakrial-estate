/** Platforms an office can link to. Keep in step with SOCIAL_PLATFORMS in server/src/models/shared.js. */
export const socialPlatforms = {
  facebook: 'Facebook',
  instagram: 'Instagram',
  youtube: 'YouTube',
  tiktok: 'TikTok',
  linkedin: 'LinkedIn',
  x: 'X (Twitter)',
  threads: 'Threads',
  snapchat: 'Snapchat',
  website: 'Website',
};

export const socialLabel = (platform) => socialPlatforms[platform] ?? platform;
