import React from "react";
import { NavigationContainer, DefaultTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";

import { colors } from "../theme/colors";
import MapScreen from "../screens/MapScreen";
import SearchScreen from "../screens/SearchScreen";
import PointDetailScreen from "../screens/PointDetailScreen";

const Stack = createNativeStackNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    primary: colors.primary,
  },
};

// Navegação entre as 3 áreas do app (mapa, busca e ficha do ponto),
// herdada da estrutura validada na Etapa 1. Animação padrão em slide
// horizontal, com gesto de "voltar" por arraste ativado (iOS e Android).
export default function AppNavigator() {
  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        initialRouteName="Map"
        screenOptions={{
          headerShown: false,
          animation: "slide_from_right",
          gestureEnabled: true,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="Map" component={MapScreen} />
        <Stack.Screen name="Search" component={SearchScreen} />
        <Stack.Screen name="PointDetail" component={PointDetailScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
