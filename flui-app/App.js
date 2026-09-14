import React, { useCallback, useEffect } from "react";
import { View, Text, StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as SplashScreen from "expo-splash-screen";
import { useFonts, Sora_700Bold, Sora_600SemiBold, Sora_500Medium } from "@expo-google-fonts/sora";
import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold } from "@expo-google-fonts/inter";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
} from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { colors } from "./src/theme/colors";
import { type as typography } from "./src/theme/typography";
import { SettingsProvider, useSettings } from "./src/context/SettingsContext";
import { ReviewsProvider } from "./src/context/ReviewsContext";
import { FavoritesProvider } from "./src/context/FavoritesContext";
import { HistoryProvider } from "./src/context/HistoryContext";
import { FiltersProvider } from "./src/context/FiltersContext";
import { ToastProvider } from "./src/context/ToastContext";
import AppNavigator from "./src/navigation/AppNavigator";

SplashScreen.preventAutoHideAsync().catch(() => {});

function BrandedLoader({ reduceMotion = false }) {
  // Pequeno "pulso de energia" no logo enquanto fontes e dados salvos
  // carregam — a primeira impressão de movimento do app, reforçando a
  // identidade "Flui" (fluxo/energia) já no instante de abertura.
  const scale = useSharedValue(1);

  useEffect(() => {
    if (reduceMotion) return;
    scale.value = withRepeat(
      withSequence(withTiming(1.12, { duration: 550 }), withTiming(1, { duration: 550 })),
      -1,
      true,
    );
  }, [reduceMotion]);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <View style={styles.loaderContainer} accessible accessibilityLabel="Flui, carregando pontos de recarga">
      <Animated.View style={[styles.loaderLogo, animatedStyle]}>
        <MaterialCommunityIcons name="lightning-bolt" size={30} color={colors.white} />
      </Animated.View>
      <Text style={[typography.h2, { color: colors.textOnDark, marginTop: 16 }]}>Flui</Text>
      <Text style={{ color: colors.textOnDarkMuted, marginTop: 4 }}>carregando pontos de recarga…</Text>
    </View>
  );
}

// Espera as preferências salvas (onboarding, carro, "reduzir animações")
// antes de desenhar a navegação, para não piscar a tela errada.
function Root() {
  const { ready, reduceMotion } = useSettings();
  if (!ready) return <BrandedLoader reduceMotion={reduceMotion} />;
  return (
    <ReviewsProvider>
      <FavoritesProvider>
        <HistoryProvider>
          <FiltersProvider>
            <ToastProvider>
              <StatusBar style="dark" />
              <AppNavigator />
            </ToastProvider>
          </FiltersProvider>
        </HistoryProvider>
      </FavoritesProvider>
    </ReviewsProvider>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts({
    Sora_700Bold,
    Sora_600SemiBold,
    Sora_500Medium,
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });

  const onLayoutRootView = useCallback(async () => {
    await SplashScreen.hideAsync().catch(() => {});
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <SafeAreaProvider>
        {fontsLoaded ? (
          <SettingsProvider>
            <Root />
          </SettingsProvider>
        ) : (
          <BrandedLoader />
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  loaderContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surfaceDark,
  },
  loaderLogo: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: colors.primaryDark,
    alignItems: "center",
    justifyContent: "center",
  },
});
