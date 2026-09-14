import React from "react";
import { View, Text } from "react-native";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing } from "../theme/spacing";
import BottomSheet from "./BottomSheet";
import BatteryControl from "./BatteryControl";
import PrimaryButton from "./PrimaryButton";

// Ajuste rápido de bateria direto do mapa: o motorista atualiza o nível
// sem sair da tela e todas as estimativas (cards, prévia, ordenação por
// tempo de recarga) são recalculadas na hora.
export default function BatterySheet({ visible, onClose, vehicle, batteryPct, targetPct, onChange, onChangeVehicle }) {
  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Bateria agora"
      subtitle={
        vehicle ? `${vehicle.brand} ${vehicle.model} · ${String(vehicle.batteryKwh).replace(".", ",")} kWh` : undefined
      }
      footer={
        <PrimaryButton
          label="Pronto"
          onPress={onClose}
          accessibilityHint="Fecha e atualiza as estimativas de recarga"
        />
      }
    >
      <View style={{ paddingBottom: spacing.sm }}>
        <BatteryControl batteryPct={batteryPct} targetPct={targetPct} onChange={onChange} />
        <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.lg }]} allowFontScaling>
          Tempo e custo são estimativas, calculados com a potência do carregador, o limite de recarga do seu carro e a
          curva de carga (mais lenta acima de 80%).
        </Text>
        <PrimaryButton
          label="Trocar de carro"
          variant="ghost"
          onPress={onChangeVehicle}
          style={{ marginTop: spacing.sm, alignSelf: "flex-start", paddingHorizontal: 0 }}
        />
      </View>
    </BottomSheet>
  );
}
