import React, { useEffect, useRef } from "react";
import { Pressable, StyleSheet, View } from "react-native";
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
} from "react-native-reanimated";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { minTouchTarget } from "../theme/spacing";
import { spring } from "../theme/motion";
import haptics from "../utils/haptics";
import { useReduceMotion } from "../utils/accessibility";
import { useFavorites } from "../context/FavoritesContext";
import { useToast } from "../context/ToastContext";

const BURST_COUNT = 6;

// Botão de favoritar com animação de "pop": o coração encolhe, estoura
// com mola e solta pequenas faíscas ao redor — celebra a ação sem
// atrapalhar. Sempre confirma com toast (com "Desfazer") e anúncio de voz.
export default function FavoriteButton({ point, variant = "light", size = 22, showToast = true, style }) {
  const { isFavorite, toggleFavorite, addFavorite } = useFavorites();
  const { showToast: toast } = useToast();
  const reduceMotion = useReduceMotion();
  const active = isFavorite(point.id);

  const scale = useSharedValue(1);
  const burst = useSharedValue(0);
  const firstRender = useRef(true);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    if (reduceMotion) return;
    scale.value = withSequence(withTiming(0.7, { duration: 90 }), withSpring(1, spring.bouncy));
    if (active) {
      burst.value = 0;
      burst.value = withTiming(1, { duration: 520 });
    }
  }, [active]);

  const heartStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const handlePress = () => {
    const nowFavorite = toggleFavorite(point.id);
    if (nowFavorite) haptics.success();
    else haptics.light();
    if (!showToast) return;
    toast(
      nowFavorite
        ? { message: "Adicionado aos favoritos", icon: "heart" }
        : {
            message: "Removido dos favoritos",
            icon: "heart-off-outline",
            actionLabel: "Desfazer",
            onAction: () => addFavorite(point.id),
          },
    );
  };

  const idleColor = variant === "dark" ? colors.textOnDark : colors.textSecondary;

  return (
    <Pressable
      onPress={handlePress}
      style={[styles.button, variant === "floating" && styles.floating, style]}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
      accessibilityLabel={active ? `Remover ${point.name} dos favoritos` : `Adicionar ${point.name} aos favoritos`}
      hitSlop={4}
    >
      <View>
        {!reduceMotion &&
          Array.from({ length: BURST_COUNT }).map((_, i) => <BurstDot key={i} index={i} progress={burst} />)}
        <Animated.View style={heartStyle}>
          <MaterialCommunityIcons
            name={active ? "heart" : "heart-outline"}
            size={size}
            color={active ? "#E5484D" : idleColor}
          />
        </Animated.View>
      </View>
    </Pressable>
  );
}

function BurstDot({ index, progress }) {
  const angle = (index / BURST_COUNT) * Math.PI * 2;
  const style = useAnimatedStyle(() => {
    const distance = 6 + progress.value * 14;
    return {
      opacity: progress.value > 0 && progress.value < 1 ? 1 - progress.value : 0,
      transform: [
        { translateX: Math.cos(angle) * distance },
        { translateY: Math.sin(angle) * distance },
        { scale: 1 - progress.value * 0.6 },
      ],
    };
  });
  return <Animated.View pointerEvents="none" style={[styles.dot, index % 2 ? styles.dotAlt : null, style]} />;
}

const styles = StyleSheet.create({
  button: {
    width: minTouchTarget,
    height: minTouchTarget,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: minTouchTarget / 2,
  },
  floating: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  dot: {
    position: "absolute",
    top: "50%",
    left: "50%",
    marginTop: -3,
    marginLeft: -3,
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#E5484D",
  },
  dotAlt: { backgroundColor: colors.spark },
});
