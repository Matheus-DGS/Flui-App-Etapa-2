import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { colors } from "../theme/colors";
import { type as typography } from "../theme/typography";
import { spacing } from "../theme/spacing";
import BottomSheet from "./BottomSheet";
import MarkerPin from "./MarkerPin";

const ITEMS = [
  {
    key: "available",
    pin: { status: "available" },
    title: "Disponível",
    text: "Miolo verde com raio: há conector livre agora.",
  },
  {
    key: "busy",
    pin: { status: "busy" },
    title: "Ocupado",
    text: "Miolo laranja com relógio: todos os conectores em uso ou quase.",
  },
  {
    key: "maintenance",
    pin: { status: "maintenance" },
    title: "Em manutenção",
    text: "Miolo cinza com chave: ponto fora de operação.",
  },
  {
    key: "fast",
    pin: { status: "available", isFastCharge: true },
    title: "Carga rápida",
    text: "Anel âmbar: pelo menos um conector com 50 kW ou mais.",
  },
  {
    key: "fav",
    pin: { status: "available", favorite: true },
    title: "Favorito",
    text: "Selo com coração: ponto salvo nos seus favoritos.",
  },
  {
    key: "incompatible",
    pin: { status: "available", incompatible: true },
    title: "Incompatível",
    text: "Marcador esmaecido com ✕: nenhum conector serve para o carro do seu perfil.",
  },
];

// Legenda dos marcadores — torna explícito o código visual do mapa
// (importante para a primeira vez e para quem não percebe bem as cores).
export default function MapLegendSheet({ visible, onClose }) {
  return (
    <BottomSheet
      visible={visible}
      onClose={onClose}
      title="Legenda do mapa"
      subtitle="Cada marcador combina cor, ícone e selos"
    >
      <ScrollView contentContainerStyle={{ paddingBottom: spacing.md }}>
        {ITEMS.map((item) => (
          <View key={item.key} style={styles.row} accessible accessibilityLabel={`${item.title}. ${item.text}`}>
            <View style={styles.pin} importantForAccessibility="no-hide-descendants">
              <MarkerPin {...item.pin} />
            </View>
            <View style={{ flex: 1, marginLeft: spacing.md }}>
              <Text style={[typography.bodyStrong, { color: colors.textPrimary }]} allowFontScaling>
                {item.title}
              </Text>
              <Text style={[typography.body, { color: colors.textSecondary }]} allowFontScaling>
                {item.text}
              </Text>
            </View>
          </View>
        ))}
        <Text style={[typography.caption, { color: colors.textSecondary, marginTop: spacing.sm }]} allowFontScaling>
          Dica: usando leitor de tela, prefira a busca em lista — ela traz as mesmas informações dos marcadores, em
          ordem.
        </Text>
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", paddingVertical: spacing.sm },
  pin: { width: 56, alignItems: "center" },
});
