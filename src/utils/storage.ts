import {
  createDemoStateForProfile,
  createNewProfileState,
  getDemoProfilesMeta,
} from '../data/demoData';
import { FinLitState, UserProfileMeta } from '../types';

const PROFILES_LIST_KEY = 'finlit_profiles_v2';
const ACTIVE_PROFILE_KEY = 'finlit_active_profile_v2';
const PROFILE_DATA_PREFIX = 'finlit_profile_data_v2_';

export function loadProfilesRegistry(): UserProfileMeta[] {
  try {
    const raw = localStorage.getItem(PROFILES_LIST_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as UserProfileMeta[];
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }
  } catch {
    // Ignore storage read errors
  }
  const defaults = getDemoProfilesMeta();
  saveProfilesRegistry(defaults);
  return defaults;
}

export function saveProfilesRegistry(profiles: UserProfileMeta[]): void {
  try {
    localStorage.setItem(PROFILES_LIST_KEY, JSON.stringify(profiles));
  } catch {
    // Ignore storage write errors
  }
}

export function loadActiveProfileId(): string | null {
  try {
    return localStorage.getItem(ACTIVE_PROFILE_KEY);
  } catch {
    return null;
  }
}

export function saveActiveProfileId(profileId: string | null): void {
  try {
    if (profileId) {
      localStorage.setItem(ACTIVE_PROFILE_KEY, profileId);
    } else {
      localStorage.removeItem(ACTIVE_PROFILE_KEY);
    }
  } catch {
    // Ignore storage write errors
  }
}

export function loadProfileState(profileId: string): FinLitState {
  try {
    const raw = localStorage.getItem(`${PROFILE_DATA_PREFIX}${profileId}`);
    if (raw) {
      const parsed = JSON.parse(raw) as FinLitState;
      if (parsed && parsed.semesterBudget && Array.isArray(parsed.savingsJars)) {
        return {
          ...parsed,
          ious: Array.isArray(parsed.ious) ? parsed.ious : [],
        };
      }
    }
  } catch {
    // Fall back to demo initialization
  }
  const fresh = createDemoStateForProfile(profileId);
  saveProfileState(profileId, fresh);
  return fresh;
}

export function saveProfileState(profileId: string, state: FinLitState): void {
  try {
    localStorage.setItem(`${PROFILE_DATA_PREFIX}${profileId}`, JSON.stringify(state));
  } catch {
    // Ignore storage write errors
  }
}

export function createCustomProfile(
  name: string,
  startingAllowance: number,
  runwayDays: number
): { meta: UserProfileMeta; state: FinLitState } {
  const cleanName = name.trim();
  const id = `profile-${Date.now()}`;
  const meta: UserProfileMeta = {
    id,
    name: cleanName,
    subtitle: `${Math.round(startingAllowance).toLocaleString('en-US')} RWF starter runway`,
    isDemo: false,
    createdAt: new Date().toISOString().slice(0, 10),
  };
  const state = createNewProfileState(cleanName, startingAllowance, runwayDays);
  saveProfileState(id, state);
  return { meta, state };
}

export function resetDemoProfileState(profileId: string): FinLitState {
  const fresh = createDemoStateForProfile(profileId);
  saveProfileState(profileId, fresh);
  return fresh;
}
