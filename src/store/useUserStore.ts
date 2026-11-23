import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { CountryId } from '../data/worldData.ts';

interface UserProgressState {
    homeCountry: CountryId | null;
    discoveredCountries: CountryId[];
    onlyUndiscovered: boolean;

    setHomeCountry: (country: CountryId) => void;
    markDiscovered: (country: CountryId) => void;
    setOnlyUndiscovered: (value: boolean) => void;
    resetProgress: () => void;
}

export const useUserStore = create<UserProgressState>()(
    persist(
        (set) => ({
            homeCountry: null,
            discoveredCountries: [],
            onlyUndiscovered: false,

            setHomeCountry: (country) => set({ homeCountry: country }),
            markDiscovered: (country) =>
                set((state) => ({
                    discoveredCountries: state.discoveredCountries.includes(country)
                        ? state.discoveredCountries
                        : [...state.discoveredCountries, country],
                })),
            setOnlyUndiscovered: (value) => set({ onlyUndiscovered: value }),

            resetProgress: () =>
                set({
                    homeCountry: null,
                    discoveredCountries: [],
                    onlyUndiscovered: false,
                }),
        }),
            {
                name: 'fly-it-user-progress', // as a local storage key
            }
    )
);