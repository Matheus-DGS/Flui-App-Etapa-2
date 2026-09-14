import React, { forwardRef } from "react";
import { View, TextInput, Pressable, Text, StyleSheet } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { type as typography, fonts } from "../theme/typography";
import { spacing, radius, minTouchTarget, shadow } from "../theme/spacing";
import haptics from "../utils/haptics";

const SearchBar = forwardRef(function SearchBar(
  {
    value,
    onChangeText,
    onSubmitEditing,
    editable = true,
    placeholder = "Buscar por local, endereço ou operador",
    onPressFilter,
    onBack,
    activeFilterCount = 0,
    autoFocus = false,
  },
  ref,
) {
  return (
    <View style={styles.row}>
      <View style={styles.inputWrapper}>
        {onBack ? (
          <Pressable onPress={onBack} style={styles.backBtn} accessibilityRole="button" accessibilityLabel="Voltar">
            <MaterialCommunityIcons name="arrow-left" size={22} color={colors.textPrimary} />
          </Pressable>
        ) : (
          <MaterialCommunityIcons name="magnify" size={20} color={colors.textSecondary} />
        )}
        <TextInput
          ref={ref}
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
          autoCorrect={false}
          accessibilityLabel="Campo de busca de pontos de recarga"
          accessibilityHint="Digite o nome do local, endereço ou operador"
        />
        {value?.length > 0 && (
          <Pressable
            onPress={() => onChangeText("")}
            style={styles.clearBtn}
            accessibilityRole="button"
            accessibilityLabel="Limpar busca"
          >
            <MaterialCommunityIcons name="close-circle" size={18} color={colors.textMuted} />
          </Pressable>
        )}
      </View>

      {onPressFilter && (
        <Pressable
          onPress={() => {
            haptics.light();
            onPressFilter();
          }}
          style={({ pressed }) => [styles.filterBtn, pressed && { opacity: 0.85 }]}
          accessibilityRole="button"
          accessibilityLabel={activeFilterCount > 0 ? `Filtros, ${activeFilterCount} ativos` : "Filtros"}
          accessibilityHint="Abre as opções de filtro e ordenação"
        >
          <MaterialCommunityIcons name="tune-variant" size={20} color={colors.white} />
          {activeFilterCount > 0 && (
            <View style={styles.badge}>
              <Text style={styles.badgeText} maxFontSizeMultiplier={1.2}>
                {activeFilterCount}
              </Text>
            </View>
          )}
        </Pressable>
      )}
    </View>
  );
});

export default SearchBar;

export function FilterCountBadge({ count }) {
  if (!count) return null;
  return (
    <View style={styles.badge}>
      <Text style={styles.badgeText} maxFontSizeMultiplier={1.2}>
        {count}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  inputWrapper: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    minHeight: minTouchTarget + 4,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.sm,
  },
  backBtn: { width: minTouchTarget - 8, height: minTouchTarget, justifyContent: "center", marginLeft: -spacing.xs },
  clearBtn: {
    width: minTouchTarget,
    height: minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
    marginRight: -spacing.md,
  },
  input: { flex: 1, marginLeft: spacing.sm, color: colors.textPrimary, minHeight: minTouchTarget, paddingVertical: 0 },
  filterBtn: {
    width: minTouchTarget + 4,
    height: minTouchTarget + 4,
    borderRadius: radius.md,
    backgroundColor: colors.primaryDark,
    alignItems: "center",
    justifyContent: "center",
    marginLeft: spacing.sm,
    ...shadow.sm,
  },
  badge: {
    position: "absolute",
    top: -5,
    right: -5,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.spark,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
    borderWidth: 2,
    borderColor: colors.background,
  },
  badgeText: { color: colors.surfaceDark, fontSize: 11, fontFamily: fonts.bodySemiBold },
});
