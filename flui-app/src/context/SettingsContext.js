import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import { AccessibilityInfo } from "react-native";
import usePersistedState from "../utils/usePersistedState";
import { setHapticsEnabled } from "../utils/haptics";
import { getVehicleById } from "../data/mockData";

// Perfil do motorista + preferências do app, persistidos no aparelho.
// - vehicleId / batteryPct / targetPct: alimentam a estimativa de tempo e
//   custo de recarga e o filtro "compatível com meu carro".
// - reduceMotionApp: "Reduzir animações" dentro do app, somado à
//   preferência do sistema (qualquer uma das duas ligada já reduz).
// - hapticsEnabled: vibração ao tocar.
const SettingsContext = createContext(null);

const DEFAULT_SETTINGS = {
  vehicleId: null,
  batteryPct: 25,
  targetPct: 80,
  reduceMotionApp: false,
  hapticsEnabled: true,
  onboardingDone: false,
};

export function SettingsProvider({ children }) {
  const [settings, setSettings, ready] = usePersistedState("settings", DEFAULT_SETTINGS);
  const [systemReduceMotion, setSystemReduceMotion] = useState(false);

  useEffect(() => {
    let mounted = true;
    AccessibilityInfo.isReduceMotionEnabled?.()
      .then((value) => mounted && setSystemReduceMotion(!!value))
      .catch(() => {});
    const sub = AccessibilityInfo.addEventListener?.("reduceMotionChanged", (value) => setSystemReduceMotion(!!value));
    return () => {
      mounted = false;
      sub?.remove?.();
    };
  }, []);

  useEffect(() => {
    setHapticsEnabled(settings.hapticsEnabled);
  }, [settings.hapticsEnabled]);

  const value = useMemo(() => {
    const merged = { ...DEFAULT_SETTINGS, ...settings };
    return {
      ...merged,
      ready,
      vehicle: getVehicleById(merged.vehicleId),
      systemReduceMotion,
      reduceMotion: systemReduceMotion || merged.reduceMotionApp,
      updateSettings: (patch) => setSettings((prev) => ({ ...DEFAULT_SETTINGS, ...prev, ...patch })),
      resetOnboarding: () => setSettings((prev) => ({ ...prev, onboardingDone: false })),
    };
  }, [settings, ready, systemReduceMotion, setSettings]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error("useSettings precisa estar dentro de <SettingsProvider>");
  return ctx;
}
