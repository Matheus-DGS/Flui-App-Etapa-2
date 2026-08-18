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
import { FiltersProvider } from "./src/context/FiltersContext";
import AppNavigator from "./src/navigation/AppNavigator";

SplashScreen.preventAutoHideAsync().catch(() => {});

function BrandedLoader() {
  // Pequeno "pulso de energia" no logo enquanto as fontes carregam —
  // a primeira impressão de movimento do app, reforçando a identidade
  // "Flui" (fluxo/energia) já no instante de abertura.
  const scale = useSharedValue(1);

  useEffect(() => {
    scale.value = withRepeat(
      withSequence(withTiming(1.12, { duration: 550 }), withTiming(1, { duration: 550 })),
      -1,
      true
    );
  }, []);

  const animatedStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <View style={styles.loaderContainer}>
      <Animated.View style={[styles.loaderLogo, animatedStyle]}>
        <MaterialCommunityIcons name="lightning-bolt" size={30} color={colors.white} />
      </Animated.View>
      <Text style={[typography.h2, { color: colors.textOnDark, marginTop: 16 }]}>Flui</Text>
      <Text style={{ color: colors.textOnDarkMuted, marginTop: 4 }}>carregando pontos de recarga…</Text>
    </View>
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
    if (fontsLoaded) {
      await SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded]);

  if (!fontsLoaded) {
    return <BrandedLoader />;
  }

  return (
    <GestureHandlerRootView style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <SafeAreaProvider>
        <FiltersProvider>
          <StatusBar style="dark" />
          <AppNavigator />
        </FiltersProvider>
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
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
});
