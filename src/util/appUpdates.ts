import appUpdates from '../assets/updates/appUpdates.json';

export type AppRelease = {
  version: number;
  date: string;
  title: string;
  features: string[];
};

export type AppUpdates = {
  version: number;
  releases: AppRelease[];
};

const APP_UPDATES_URL = 'app-updates.json';

export const CURRENT_APP_UPDATES: AppUpdates = appUpdates;

export async function fetchLatestAppUpdates(): Promise<AppUpdates | undefined> {
  try {
    const response = await fetch(`${APP_UPDATES_URL}?${Date.now()}`);
    if (!response.ok) return undefined;

    return await response.json() as AppUpdates;
  } catch (err) {
    return undefined;
  }
}

export function getNewerReleases(latest: AppUpdates) {
  return latest.releases.filter((release) => release.version > CURRENT_APP_UPDATES.version);
}
