import { StyleSheet, Text, View } from "react-native";

export default function Relatorios() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tela de Relatórios</Text>
      <Text>Cadastro e listagem de relatórios será implementado aqui.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: "center", alignItems: "center" },
  title: { fontSize: 22, fontWeight: "bold", color: "#FF3D03", marginBottom: 12 },
});
