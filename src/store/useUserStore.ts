import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import i18n from '../i18n.ts';
import { FLIGHT_ROUTES, type CountryId } from '../data/worldData.ts';
import { DEFAULT_RADIO_STREAM_URL, soundEngine } from '../audio/soundEngine.ts';

export interface ActiveFlight {
  origin: CountryId;
  destination: CountryId;
  totalDurationMs: number;
  elapsedMs: number;
  isPaused: boolean;
}

export interface CompletedFlightSummary {
  destination: CountryId;
  durationMinutes: number;
}

interface UserProgressState {
  homeCountry: CountryId | null;
  discoveredCountries: CountryId[];
  flightsTaken: number;
  onlyUndiscovered: boolean;
  activeFlight: ActiveFlight | null;
  lastCompletedFlight: CompletedFlightSummary | null;
  debugSpeedMultiplier: number;
  radioEnabled: boolean;
  cabinEnabled: boolean;
  radioVolume: number;
  cabinVolume: number;
  radioStreamUrl: string;

  setHomeCountry: (country: CountryId) => void;
  markDiscovered: (country: CountryId) => void;
  setOnlyUndiscovered: (value: boolean) => void;
  startFlight: (destination: CountryId) => void;
  tickFlight: (deltaMs: number) => void;
  toggleFlightPause: () => void;
  completeFlight: () => void;
  cancelFlight: () => void;
  clearLastCompletedFlight: () => void;
  toggleDebugSpeedup: () => void;
  resetProgress: () => void;
  toggleRadio(): void;
  toggleCabin(): void;
  setRadioVolume(volume: number): void;
  setCabinVolume(volume: number): void;
  setRadioStreamUrl(url: string): void;
}

export const useUserStore = create<UserProgressState>()(
  persist(
    (set, get) => ({
      homeCountry: null,
      discoveredCountries: [],
      flightsTaken: 0,
      onlyUndiscovered: true,
      activeFlight: null,
      lastCompletedFlight: null,
      debugSpeedMultiplier: 1,
      radioEnabled: false,
      cabinEnabled: false,
      radioVolume: 0.5,
      cabinVolume: 0.5,
      radioStreamUrl: DEFAULT_RADIO_STREAM_URL,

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
              flightsTaken: state.flightsTaken + 1,
              activeFlight: null,
              lastCompletedFlight: {
                destination: flight.destination,
                durationMinutes: Math.round(flight.totalDurationMs / 60000),
              },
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
            flightsTaken: state.flightsTaken + 1,
            activeFlight: null,
            lastCompletedFlight: {
              destination: flight.destination,
              durationMinutes: Math.round(flight.totalDurationMs / 60000),
            },
          };
        }),

      cancelFlight: () => set({ activeFlight: null }),

      clearLastCompletedFlight: () => set({ lastCompletedFlight: null }),

      toggleDebugSpeedup: () =>
        set((state) => ({
          debugSpeedMultiplier: state.debugSpeedMultiplier === 1 ? 1000 : 1,
        })),

      toggleRadio: () => {
        const { radioEnabled, radioVolume, radioStreamUrl } = get();
        const next = !radioEnabled;
        set({ radioEnabled: next });
        void soundEngine.syncRadio(next, radioVolume, radioStreamUrl).then((playing) => {
          if (!playing) {
            set({ radioEnabled: false });
          }
        });
      },

      toggleCabin: () => {
        const { cabinEnabled, cabinVolume } = get();
        const next = !cabinEnabled;
        set({ cabinEnabled: next });
        void soundEngine.syncCabin(next, cabinVolume);
      },

      setRadioVolume: (volume) => {
        const clamped = Math.min(1, Math.max(0, volume));
        set({ radioVolume: clamped });
        const { radioEnabled, radioStreamUrl } = get();
        void soundEngine.syncRadio(radioEnabled, clamped, radioStreamUrl);
      },

      setCabinVolume: (volume) => {
        const clamped = Math.min(1, Math.max(0, volume));
        set({ cabinVolume: clamped });
        const { cabinEnabled } = get();
        void soundEngine.syncCabin(cabinEnabled, clamped);
      },

      setRadioStreamUrl: (url) => {
        set({ radioStreamUrl: url });
        const { radioEnabled, radioVolume } = get();
        if (radioEnabled) {
          void soundEngine.syncRadio(true, radioVolume, url).then((playing) => {
            if (!playing) set({ radioEnabled: false });
          });
        }
      },

      resetProgress: () => {
        set({
          homeCountry: null,
          discoveredCountries: [],
          flightsTaken: 0,
          onlyUndiscovered: true,
          activeFlight: null,
          lastCompletedFlight: null,
          debugSpeedMultiplier: 1,
          radioEnabled: false,
          cabinEnabled: false,
          radioVolume: 0.5,
          cabinVolume: 0.5,
          radioStreamUrl: DEFAULT_RADIO_STREAM_URL,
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
        flightsTaken: state.flightsTaken,
        onlyUndiscovered: state.onlyUndiscovered,
        activeFlight: state.activeFlight,
        radioVolume: state.radioVolume,
        cabinVolume: state.cabinVolume,
        radioStreamUrl: state.radioStreamUrl,
      }),
    }
  )
);