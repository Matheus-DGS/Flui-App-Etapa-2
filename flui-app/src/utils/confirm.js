import { Alert, Platform } from "react-native";

// Diálogo de confirmação nativo (Alert) com fallback para a pré-visualização
// web, onde Alert.alert não exibe nada.
export function confirmAction({
  title,
  message,
  confirmLabel = "Confirmar",
  cancelLabel = "Cancelar",
  destructive = false,
}) {
  if (Platform.OS === "web") {
    // eslint-disable-next-line no-alert
    return Promise.resolve(typeof window !== "undefined" ? window.confirm(`${title}\n\n${message}`) : true);
  }
  return new Promise((resolve) => {
    Alert.alert(
      title,
      message,
      [
        { text: cancelLabel, style: "cancel", onPress: () => resolve(false) },
        { text: confirmLabel, style: destructive ? "destructive" : "default", onPress: () => resolve(true) },
      ],
      { cancelable: true, onDismiss: () => resolve(false) },
    );
  });
}
