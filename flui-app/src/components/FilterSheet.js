import React from "react";
import { View, Text, StyleSheet, ScrollView, Switch } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing, radius, minTouchTarget } from "../theme/spacing";
import FilterChip from "./FilterChip";
import PrimaryButton from "./PrimaryButton";
import BottomSheet from "./BottomSheet";
import QuickModes from "./QuickModes";
import {
  CONNECTOR_TYPES,
  POWER_BANDS,
  AMENITIES,
  HOURS_FILTERS,
  SORT_OPTIONS,
  MIN_RATING_OPTIONS,
  MAX_PRICE_OPTIONS,
} from "../data/mockData";
import { toggleQuickMode } from "../utils/filterPoints";
import haptics from "../utils/haptics";

function toggleInArray(array, id) {
  return array.includes(id) ? array.filter((v) => v !== id) : [...array, id];
}

// Painel de filtros, organizado da decisão mais "pessoal" para a mais técnica:
// 1. Modos rápidos (intenção) → 2. Para o seu carro → 3. Ordenar
// 4. Conector/potência → 5. Nota/preço → 6. Horário → 7. Comodidades.
// O botão principal mostra, ao vivo, quantos pontos o filtro vai retornar.
export default function FilterSheet({
  visible,
  filters,
  onChange,
  onClose,
  onClear,
  resultCount,
  vehicle,
  onConfigureVehicle,
}) {
  const update = (patch) => onChange({ ...filters, ...patch });

  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Filtrar e ordenar"
      subtitle="Os filtros valem para o mapa e para a busca"
      footer={
        <View style={styles.footerRow}>
          <PrimaryButton
            label="Limpar"
            variant="ghost"
            onPress={onClear}
            style={{ flex: 1, marginRight: spacing.sm }}
            accessibilityLabel="Limpar todos os filtros"
          />
          <PrimaryButton
            label={resultCount === 0 ? "Nenhum ponto" : `Ver ${resultCount} ${resultCount === 1 ? "ponto" : "pontos"}`}
            onPress={onClose}
            style={{ flex: 2 }}
            accessibilityHint="Fecha os filtros e mostra os resultados"
          />
        </View>
      }
    >
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: spacing.md }}>
        <Section title="Modos rápidos" first>
          <QuickModes filters={filters} onToggle={(id) => onChange(toggleQuickMode(filters, id))} />
        </Section>

        <Section title="Para você">
          <ToggleRow
            icon="car-electric"
            label={vehicle ? `Compatível com meu ${vehicle.model}` : "Compatível com meu carro"}
            description={
              vehicle ? "Esconde pontos sem conector para o seu carro" : "Cadastre seu carro no Perfil para usar"
            }
            value={filters.compatibleOnly}
            disabled={!vehicle}
            onChange={(v) => update({ compatibleOnly: v })}
            onDisabledPress={onConfigureVehicle}
          />
          <ToggleRow
            icon="check-circle-outline"
            label="Só disponíveis agora"
            description="Esconde pontos ocupados ou em manutenção"
            value={filters.onlyAvailable}
            onChange={(v) => update({ onlyAvailable: v })}
          />
        </Section>

        <Section title="Ordenar por">
          <View style={styles.chipsRow} accessibilityRole="radiogroup">
            {SORT_OPTIONS.map((o) => (
              <FilterChip
                key={o.id}
                label={o.label}
                icon={o.icon}
                selected={filters.sortBy === o.id}
                onToggle={() => update({ sortBy: o.id })}
                accessibilityHint="Toque para ordenar os resultados assim"
              />
            ))}
          </View>
        </Section>

        <Section title="Tipo de conector">
          <View style={styles.chipsRow}>
            {CONNECTOR_TYPES.map((c) => (
              <FilterChip
                key={c.id}
                label={c.label}
                selected={filters.connectorTypes.includes(c.id)}
                onToggle={() => update({ connectorTypes: toggleInArray(filters.connectorTypes, c.id) })}
              />
            ))}
          </View>
        </Section>

        <Section title="Potência">
          <View style={styles.chipsRow}>
            {POWER_BANDS.map((b) => (
              <FilterChip
                key={b.id}
                label={b.label}
                selected={filters.powerBands.includes(b.id)}
                onToggle={() => update({ powerBands: toggleInArray(filters.powerBands, b.id) })}
              />
            ))}
          </View>
        </Section>

        <Section title="Avaliação da comunidade">
          <View style={styles.chipsRow}>
            {MIN_RATING_OPTIONS.map((o) => (
              <FilterChip
                key={o.id}
                label={o.label}
                icon={o.id ? "star" : undefined}
                selected={filters.minRating === o.id}
                onToggle={() => update({ minRating: o.id })}
              />
            ))}
          </View>
        </Section>

        <Section title="Preço por kWh">
          <View style={styles.chipsRow}>
            {MAX_PRICE_OPTIONS.map((o) => (
              <FilterChip
                key={String(o.id)}
                label={o.label}
                selected={filters.maxPrice === o.id}
                onToggle={() => update({ maxPrice: o.id })}
              />
            ))}
          </View>
        </Section>

        <Section title="Horário de funcionamento">
          <View style={styles.chipsRow}>
            {HOURS_FILTERS.map((h) => (
              <FilterChip
                key={h.id}
                label={h.label}
                selected={filters.hours === h.id}
                onToggle={() => update({ hours: h.id })}
              />
            ))}
          </View>
        </Section>

        <Section title="Comodidades próximas">
          <View style={styles.chipsRow}>
            {AMENITIES.map((a) => (
              <FilterChip
                key={a.id}
                label={a.label}
                icon={a.icon}
                selected={filters.amenities.includes(a.id)}
                onToggle={() => update({ amenities: toggleInArray(filters.amenities, a.id) })}
              />
            ))}
          </View>
        </Section>
      </ScrollView>
    </BottomSheet>
  );
}

function Section({ title, children, first }) {
  return (
    <View style={{ marginTop: first ? 0 : spacing.lg }}>
      <Text style={[typography.bodyStrong, styles.sectionTitle]} accessibilityRole="header" allowFontScaling>
        {title}
      </Text>
      {children}
    </View>
  );
}

function ToggleRow({ icon, label, description, value, onChange, disabled, onDisabledPress }) {
  return (
    <View style={[styles.toggleRow, disabled && { opacity: 0.7 }]}>
      <MaterialCommunityIcons name={icon} size={22} color={colors.primaryDark} />
      <View style={{ flex: 1, marginHorizontal: spacing.md }}>
        <Text style={[typography.bodyStrong, { color: colors.textPrimary }]} allowFontScaling>
          {label}
        </Text>
        <Text
          style={[typography.caption, { color: disabled ? colors.secondary : colors.textSecondary }]}
          onPress={disabled ? onDisabledPress : undefined}
          accessibilityRole={disabled ? "link" : undefined}
          allowFontScaling
        >
          {description}
        </Text>
      </View>
      <Switch
        value={value}
        disabled={disabled}
        onValueChange={(v) => {
          haptics.selection();
          onChange(v);
        }}
        trackColor={{ false: colors.borderStrong, true: colors.primaryDark }}
        thumbColor={colors.white}
        accessibilityLabel={label}
        accessibilityHint={description}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  sectionTitle: { color: colors.textPrimary, marginBottom: spacing.sm },
  chipsRow: { flexDirection: "row", flexWrap: "wrap" },
  toggleRow: {
    flexDirection: "row",
    alignItems: "center",
    minHeight: minTouchTarget + 12,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    marginBottom: spacing.sm,
  },
  footerRow: { flexDirection: "row" },
});
