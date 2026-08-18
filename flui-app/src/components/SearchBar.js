import React from "react";
import { View, TextInput, Pressable, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius, minTouchTarget } from "../theme/spacing";

export default function SearchBar({
  value,
  onChangeText,
  onSubmitEditing,
  editable = true,
  placeholder = "Buscar por local ou endereço",
  onPressFilter,
  activeFilterCount = 0,
  autoFocus = false,
}) {
  return (
    <View style={styles.row}>
      <View style={styles.inputWrapper}>
        <MaterialCommunityIcons name="magnify" size={20} color={colors.textSecondary} />
        <TextInput
          value={value}
          onChangeText={onChangeText}
          onSubmitEditing={onSubmitEditing}
          editable={editable}
          placeholder={placeholder}
          placeholderTextColor={colors.textMuted}
          style={[typography.bodyLg, styles.input]}
          allowFontScaling
          returnKeyType="search"
          autoFocus={autoFocus}
          accessibilityLabel="Campo de busca de pontos de recarga"
          accessibilityHint="Digite o nome do local ou endereço para buscar"
        />
        {value?.length > 0 && (
          <Pressable
            onPress={() => onChangeText("")}
            hitSlop={10}
            accessibilityRole="button"
            accessibilityLabel="Limpar busca"
          >
            <MaterialCommunityIcons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        )}
      </View>

      {onPressFilter && (
        <Pressable
          onPress={onPressFilter}
          style={styles.filterBtn}
          accessibilityRole="button"
          accessibilityLabel={
            activeFilterCount > 0
              ? `Filtros, ${activeFilterCount} ativos`
              : "Filtros"
          }
          accessibilityHint="Abre as opções de filtro de busca"
        >
          <MaterialCommunityIcons name="tune-variant" size={20} color={colors.white} />
          {activeFilterCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText} allowFontScaling>
                {activeFilterCount}
              </Text>
            </View>
          )}
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
  },
  inputWrapper: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    height: minTouchTarget,
    borderWidth: 1,
    borderColor: colors.border,
    shadowColor: colors.shadow,
    shadowOpacity: 0.5,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 3 },
    elevation: 2,
  },
  input: {
    flex: 1,
    marginLeft: spacing.sm,
    color: colors.textPrimary,
    height: "100%",
  },
  filterBtn: {
    width: minTouchTarget,
    height: minTouchTarget,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: spacing.sm,
  },
  badge: {
    position: "absolute",
    top: -4,
    right: -4,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.spark,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
    borderWidth: 2,
    borderColor: colors.background,
  },
  badgeText: {
    color: colors.surfaceDark,
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
  },
});
