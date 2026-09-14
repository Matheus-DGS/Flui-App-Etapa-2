import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, minTouchTarget } from "../theme/spacing";

// Cabeçalho padrão das telas de conteúdo (Favoritos, Histórico, Perfil,
// Avaliações). Título com papel "header" e botão de voltar opcional.
export default function ScreenHeader({ title, subtitle, onBack, right, dark = false }) {
  const insets = useSafeAreaInsets();
  const fg = dark ? colors.textOnDark : colors.textPrimary;

  return (
    <View style={[styles.container, { paddingTop: insets.top + spacing.sm }, dark && styles.dark]}>
      <View style={styles.row}>
        {onBack && (
          <Pressable
            onPress={onBack}
            style={({ pressed }) => [styles.iconBtn, pressed && { opacity: 0.6 }]}
            accessibilityRole="button"
            accessibilityLabel="Voltar"
          >
            <MaterialCommunityIcons name="arrow-left" size={24} color={fg} />
          </Pressable>
        )}
        <View style={{ flex: 1, marginLeft: onBack ? spacing.xs : 0 }}>
          <Text style={[typography.h1, { color: fg }]} accessibilityRole="header" numberOfLines={2} allowFontScaling>
            {title}
          </Text>
          {!!subtitle && (
            <Text
              style={[typography.body, { color: dark ? colors.textOnDarkMuted : colors.textSecondary }]}
              allowFontScaling
            >
              {subtitle}
            </Text>
          )}
        </View>
        {right}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { paddingHorizontal: spacing.lg, paddingBottom: spacing.md, backgroundColor: colors.background },
  dark: { backgroundColor: colors.surfaceDark },
  row: { flexDirection: "row", alignItems: "center" },
  iconBtn: {
    width: minTouchTarget,
    height: minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: -spacing.sm,
  },
});
