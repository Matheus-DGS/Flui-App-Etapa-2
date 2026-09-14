import React from "react";
import { View, Text, StyleSheet, Pressable } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius, minTouchTarget } from "../theme/spacing";
import { REVIEW_TAGS, WAIT_OPTIONS, getVehicleById } from "../data/mockData";
import { relativeDate } from "../utils/ratings";
import haptics from "../utils/haptics";
import { StarRatingDisplay } from "./StarRating";

export default function ReviewCard({ review, onToggleHelpful, onEdit }) {
  const vehicle = getVehicleById(review.vehicleId);
  const wait = WAIT_OPTIONS.find((w) => w.id === review.waitMinutes);
  const tags = (review.tags || []).map((id) => REVIEW_TAGS.find((t) => t.id === id)).filter(Boolean);
  const initials = review.author
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <View style={[styles.card, review.mine && styles.cardMine]}>
      <View style={styles.header}>
        <View
          style={[styles.avatar, review.mine && { backgroundColor: colors.primaryDark }]}
          importantForAccessibility="no"
        >
          <Text
            style={[typography.bodyStrong, { color: review.mine ? colors.white : colors.primaryDark }]}
            allowFontScaling
          >
            {review.mine ? "EU" : initials}
          </Text>
        </View>
        <View style={{ flex: 1, marginLeft: spacing.md }}>
          <Text style={[typography.bodyStrong, { color: colors.textPrimary }]} allowFontScaling>
            {review.author}
            {vehicle ? (
              <Text style={{ color: colors.textMuted, fontFamily: typography.body.fontFamily }}>
                {" "}
                · {vehicle.brand} {vehicle.model}
              </Text>
            ) : null}
          </Text>
          <Text style={[typography.caption, { color: colors.textMuted }]} allowFontScaling>
            {relativeDate(review.createdAt)}
          </Text>
        </View>
        <StarRatingDisplay value={review.overall} size={13} showValue={false} />
      </View>

      <View style={styles.badges}>
        <View
          style={[styles.badge, review.charged ? styles.badgeOk : styles.badgeFail]}
          accessible
          accessibilityLabel={review.charged ? "Conseguiu carregar" : "Não conseguiu carregar"}
        >
          <MaterialCommunityIcons
            name={review.charged ? "battery-charging" : "battery-alert-variant-outline"}
            size={14}
            color={review.charged ? colors.primaryDark : colors.danger}
          />
          <Text
            style={[typography.label, { color: review.charged ? colors.primaryDark : colors.danger, marginLeft: 4 }]}
            allowFontScaling
          >
            {review.charged ? "Carregou" : "Não carregou"}
          </Text>
        </View>
        {wait && (
          <View style={[styles.badge, styles.badgeNeutral]} accessible accessibilityLabel={`Espera: ${wait.label}`}>
            <MaterialCommunityIcons name="timer-sand" size={14} color={colors.secondary} />
            <Text style={[typography.label, { color: colors.secondary, marginLeft: 4 }]} allowFontScaling>
              {wait.label}
            </Text>
          </View>
        )}
      </View>

      {!!review.text && (
        <Text style={[typography.bodyLg, { color: colors.textPrimary, marginTop: spacing.sm }]} allowFontScaling>
          {review.text}
        </Text>
      )}

      {tags.length > 0 && (
        <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.sm }]} allowFontScaling>
          {tags.map((t) => t.label).join(" · ")}
        </Text>
      )}

      <View style={styles.footer}>
        {review.mine ? (
          <Pressable
            onPress={onEdit}
            style={({ pressed }) => [styles.footerBtn, pressed && { opacity: 0.6 }]}
            accessibilityRole="button"
            accessibilityLabel="Editar minha avaliação"
          >
            <MaterialCommunityIcons name="pencil-outline" size={16} color={colors.secondary} />
            <Text style={[typography.bodyStrong, { color: colors.secondary, marginLeft: 6 }]} allowFontScaling>
              Editar
            </Text>
          </Pressable>
        ) : (
          <Pressable
            onPress={() => {
              haptics.selection();
              onToggleHelpful?.(review.id);
            }}
            style={({ pressed }) => [styles.footerBtn, pressed && { opacity: 0.6 }]}
            accessibilityRole="button"
            accessibilityState={{ selected: review.votedHelpful }}
            accessibilityLabel={`Avaliação útil, ${review.helpful} ${review.helpful === 1 ? "voto" : "votos"}`}
            accessibilityHint={review.votedHelpful ? "Toque para retirar seu voto" : "Toque para marcar como útil"}
          >
            <MaterialCommunityIcons
              name={review.votedHelpful ? "thumb-up" : "thumb-up-outline"}
              size={16}
              color={review.votedHelpful ? colors.primaryDark : colors.textSecondary}
            />
            <Text
              style={[
                typography.label,
                { color: review.votedHelpful ? colors.primaryDark : colors.textSecondary, marginLeft: 6 },
              ]}
              allowFontScaling
            >
              Útil ({review.helpful})
            </Text>
          </Pressable>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  cardMine: { borderColor: colors.primary, borderWidth: 1.5 },
  header: { flexDirection: "row", alignItems: "center" },
  avatar: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: spacing.sm, marginTop: spacing.md },
  badge: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeOk: { backgroundColor: colors.primaryLight },
  badgeFail: { backgroundColor: colors.dangerLight },
  badgeNeutral: { backgroundColor: colors.secondaryLight },
  footer: { flexDirection: "row", marginTop: spacing.xs, marginBottom: -spacing.sm },
  footerBtn: { flexDirection: "row", alignItems: "center", minHeight: minTouchTarget, paddingRight: spacing.md },
});
