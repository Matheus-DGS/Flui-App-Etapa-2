import React, { useEffect, useState } from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withSpring, withTiming } from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { colors } from "../theme/colors";
import { fonts } from "../theme/typography";
import { spacing, TAB_BAR_HEIGHT, shadow } from "../theme/spacing";
import { spring } from "../theme/motion";
import haptics from "../utils/haptics";
import { useReduceMotion } from "../utils/accessibility";

const ICONS = {
  MapTab: { active: "map-marker-radius", idle: "map-marker-radius-outline" },
  FavoritesTab: { active: "heart", idle: "heart-outline" },
  HistoryTab: { active: "history", idle: "history" },
  ProfileTab: { active: "car-electric", idle: "car-electric-outline" },
};

// Barra de abas customizada.
// Motion: uma "pílula" verde desliza com mola até a aba ativa e o ícone
// ativo cresce levemente — deixa claro onde o motorista está.
// Acessibilidade: role "tab", estado selecionado, rótulo com contagem de
// favoritos, e o texto da aba sempre visível (não só ícone).
export default function TabBar({ state, descriptors, navigation }) {
  const insets = useSafeAreaInsets();
  const reduceMotion = useReduceMotion();
  const [width, setWidth] = useState(0);
  const tabWidth = width / state.routes.length;
  const x = useSharedValue(0);

  useEffect(() => {
    if (!tabWidth) return;
    const target = state.index * tabWidth;
    x.value = reduceMotion ? target : withSpring(target, spring.snappy);
  }, [state.index, tabWidth, reduceMotion]);

  const indicatorStyle = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View
      style={[styles.bar, { paddingBottom: insets.bottom, height: TAB_BAR_HEIGHT + insets.bottom }]}
      onLayout={(e) => setWidth(e.nativeEvent.layout.width - spacing.sm * 2)}
      accessibilityRole="tablist"
    >
      {width > 0 && (
        <Animated.View pointerEvents="none" style={[styles.indicatorWrap, { width: tabWidth }, indicatorStyle]}>
          <View style={styles.indicator} />
        </Animated.View>
      )}

      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key];
        const focused = state.index === index;
        const label = options.tabBarLabel ?? options.title ?? route.name;
        const badge = options.tabBarBadge;

        const onPress = () => {
          const event = navigation.emit({ type: "tabPress", target: route.key, canPreventDefault: true });
          if (!focused && !event.defaultPrevented) {
            haptics.selection();
            navigation.navigate(route.name);
          }
        };

        return (
          <TabItem
            key={route.key}
            label={label}
            icon={ICONS[route.name]}
            focused={focused}
            badge={badge}
            onPress={onPress}
            reduceMotion={reduceMotion}
            accessibilityLabel={badge ? `${label}, ${badge} ${badge === 1 ? "item" : "itens"}` : label}
          />
        );
      })}
    </View>
  );
}

function TabItem({ label, icon, focused, badge, onPress, reduceMotion, accessibilityLabel }) {
  const scale = useSharedValue(focused ? 1 : 0.92);

  useEffect(() => {
    scale.value = reduceMotion ? (focused ? 1 : 0.92) : withTiming(focused ? 1 : 0.92, { duration: 180 });
  }, [focused, reduceMotion]);

  const iconStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const color = focused ? colors.primaryDark : colors.textSecondary;

  return (
    <Pressable
      onPress={onPress}
      style={styles.tab}
      accessibilityRole="tab"
      accessibilityState={{ selected: focused }}
      accessibilityLabel={accessibilityLabel}
    >
      <Animated.View style={iconStyle}>
        <MaterialCommunityIcons name={focused ? icon.active : icon.idle} size={24} color={color} />
        {!!badge && (
          <View style={styles.badge}>
            <Text style={styles.badgeText} maxFontSizeMultiplier={1.2}>
              {badge > 9 ? "9+" : badge}
            </Text>
          </View>
        )}
      </Animated.View>
      <Text
        style={[styles.label, { color, fontFamily: focused ? fonts.bodySemiBold : fonts.bodyMedium }]}
        numberOfLines={1}
        maxFontSizeMultiplier={1.3}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  bar: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    paddingHorizontal: spacing.sm,
    ...shadow.md,
  },
  indicatorWrap: { position: "absolute", top: 6, left: spacing.sm, height: 32, alignItems: "center" },
  indicator: { width: 60, height: 32, borderRadius: 16, backgroundColor: colors.primaryLight },
  tab: { flex: 1, alignItems: "center", justifyContent: "flex-start", paddingTop: 10, minHeight: 44 },
  label: { fontSize: 12, lineHeight: 16, marginTop: 4 },
  badge: {
    position: "absolute",
    top: -4,
    right: -10,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    paddingHorizontal: 4,
    backgroundColor: colors.surfaceDark,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.surface,
  },
  badgeText: { color: colors.white, fontSize: 10, fontFamily: fonts.bodySemiBold },
});
