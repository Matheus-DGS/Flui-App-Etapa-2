import React from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";

import { colors } from "../theme/colors";
import { useSettings } from "../context/SettingsContext";
import { useFavorites } from "../context/FavoritesContext";
import TabBar from "../components/TabBar";

import OnboardingScreen from "../screens/OnboardingScreen";
import MapScreen from "../screens/MapScreen";
import FavoritesScreen from "../screens/FavoritesScreen";
import HistoryScreen from "../screens/HistoryScreen";
import ProfileScreen from "../screens/ProfileScreen";
import SearchScreen from "../screens/SearchScreen";
import PointDetailScreen from "../screens/PointDetailScreen";
import ReviewsScreen from "../screens/ReviewsScreen";
import WriteReviewScreen from "../screens/WriteReviewScreen";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    primary: colors.primaryDark,
    card: colors.surface,
    text: colors.textPrimary,
    border: colors.border,
  },
};

// Etapa 3: 4 abas (Mapa, Favoritos, Histórico, Perfil) + telas empilhadas
// por cima (Busca, Ficha, Avaliações, Avaliar).
function Tabs() {
  const { favorites } = useFavorites();
  return (
    <Tab.Navigator
      tabBar={(props) => <TabBar {...props} />}
      screenOptions={{ headerShown: false }}
      backBehavior="history"
    >
      <Tab.Screen name="MapTab" component={MapScreen} options={{ title: "Mapa" }} />
      <Tab.Screen
        name="FavoritesTab"
        component={FavoritesScreen}
        options={{ title: "Favoritos", tabBarBadge: favorites.length || undefined }}
      />
      <Tab.Screen name="HistoryTab" component={HistoryScreen} options={{ title: "Histórico" }} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ title: "Perfil" }} />
    </Tab.Navigator>
  );
}

// Transições do stack (motion design entre telas):
// - Ficha e Avaliações: slide lateral, com gesto de voltar por arraste.
// - Busca: sobe com fade (continuidade com a barra de busca do mapa).
// - Avaliar: modal de baixo para cima (tarefa pontual, "por cima" da ficha).
// Com "reduzir movimento" ativo, as transições viram fade simples.
export default function AppNavigator() {
  const { onboardingDone, reduceMotion } = useSettings();
  const motion = (animation) => (reduceMotion ? "fade" : animation);

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          animation: motion("slide_from_right"),
          gestureEnabled: true,
          fullScreenGestureEnabled: true,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        {!onboardingDone ? (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} options={{ animation: "fade" }} />
        ) : (
          <>
            <Stack.Screen name="Tabs" component={Tabs} options={{ animation: "fade" }} />
            <Stack.Screen name="Search" component={SearchScreen} options={{ animation: motion("fade_from_bottom") }} />
            <Stack.Screen name="PointDetail" component={PointDetailScreen} />
            <Stack.Screen name="Reviews" component={ReviewsScreen} />
            <Stack.Screen
              name="WriteReview"
              component={WriteReviewScreen}
              options={{ animation: motion("slide_from_bottom"), gestureEnabled: false }}
            />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
