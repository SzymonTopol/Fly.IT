import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import i18n from '../i18n.ts';
import { FLIGHT_ROUTES, type CountryId } from '../data/worldData.ts';

export interface ActiveFlight {
  origin: CountryId;
  destination: CountryId;
  totalDurationMs: number;
  elapsedMs: number;
  isPaused: boolean;
}

interface UserProgressState {
  homeCountry: CountryId | null;
  discoveredCountries: CountryId[];
  onlyUndiscovered: boolean;
  activeFlight: ActiveFlight | null;
  debugSpeedMultiplier: number;

  setHomeCountry: (country: CountryId) => void;
  markDiscovered: (country: CountryId) => void;
  setOnlyUndiscovered: (value: boolean) => void;
  startFlight: (destination: CountryId) => void;
  tickFlight: (deltaMs: number) => void;
  toggleFlightPause: () => void;
  completeFlight: () => void;
  cancelFlight: () => void;
  toggleDebugSpeedup: () => void;
  resetProgress: () => void;
}

export const useUserStore = create<UserProgressState>()(
  persist(
    (set, get) => ({
      homeCountry: null,
      discoveredCountries: [],
      onlyUndiscovered: true,
      activeFlight: null,
      debugSpeedMultiplier: 1,

      setHomeCountry: (country) => set({ homeCountry: country }),

      markDiscovered: (country) =>
        set((state) => ({
          discoveredCountries: state.discoveredCountries.includes(country)
            ? state.discoveredCountries
            : [...state.discoveredCountries, country],
        })),

      setOnlyUndiscovered: (value) => set({ onlyUndiscovered: value }),

      startFlight: (destination) => {
        const { homeCountry, activeFlight } = get();
        if (!homeCountry || activeFlight || homeCountry === destination) return;

        const durationMinutes = FLIGHT_ROUTES[homeCountry]?.[destination];
        if (durationMinutes === undefined) return;

        set({
          activeFlight: {
            origin: homeCountry,
            destination,
            totalDurationMs: durationMinutes * 60 * 1000,
            elapsedMs: 0,
            isPaused: false,
          },
        });
      },

      tickFlight: (deltaMs) =>
        set((state) => {
          const flight = state.activeFlight;
          if (!flight || flight.isPaused || deltaMs <= 0) return state;

          const nextElapsed = flight.elapsedMs + deltaMs;

          if (nextElapsed >= flight.totalDurationMs) {
            const updatedDiscovered = state.discoveredCountries.includes(flight.destination)
              ? state.discoveredCountries
              : [...state.discoveredCountries, flight.destination];

            return {
              discoveredCountries: updatedDiscovered,
              activeFlight: null,
            };
          }

          return {
            activeFlight: {
              ...flight,
              elapsedMs: nextElapsed,
            },
          };
        }),

      toggleFlightPause: () =>
        set((state) => {
          if (!state.activeFlight) return state;
          return {
            activeFlight: {
              ...state.activeFlight,
              isPaused: !state.activeFlight.isPaused,
            },
          };
        }),

      completeFlight: () =>
        set((state) => {
          const flight = state.activeFlight;
          if (!flight) return state;

          const updatedDiscovered = state.discoveredCountries.includes(flight.destination)
            ? state.discoveredCountries
            : [...state.discoveredCountries, flight.destination];

          return {
            discoveredCountries: updatedDiscovered,
            activeFlight: null,
          };
        }),

      cancelFlight: () => set({ activeFlight: null }),

      toggleDebugSpeedup: () =>
        set((state) => ({
          debugSpeedMultiplier: state.debugSpeedMultiplier === 1 ? 1000 : 1,
        })),

      resetProgress: () => {
        set({
          homeCountry: null,
          discoveredCountries: [],
          onlyUndiscovered: true,
          activeFlight: null,
          debugSpeedMultiplier: 1,
        });
        localStorage.removeItem('fly-it-user-progress');

        localStorage.removeItem('i18nextLng');
        i18n.changeLanguage('en');
        
        window.location.reload();
      },
    }),
    {
      name: 'fly-it-user-progress',
      partialize: (state) => ({
        homeCountry: state.homeCountry,
        discoveredCountries: state.discoveredCountries,
        onlyUndiscovered: state.onlyUndiscovered,
        activeFlight: state.activeFlight,
      }),
    }
  )
);