import { Stack } from "expo-router";

export default function Layout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: "#FFFFFF",
        },
        headerTintColor: "#000000",
        headerTitleStyle: {
          fontWeight: "bold",
        },
      }}
    >
      <Stack.Screen name="index" options={{ title: "", headerShown: false }} />
      <Stack.Screen name="clientes" options={{ title: "Clientes" }} />
      <Stack.Screen name="veiculos" options={{ title: "Veículos" }} />
      <Stack.Screen name="funcionarios" options={{ title: "Funcionários" }} />
      <Stack.Screen name="locacoes" options={{ title: "Locações" }} />
      <Stack.Screen name="ocorrencias" options={{ title: "Ocorrências" }} />
      <Stack.Screen name="relatorios" options={{ title: "Relatórios" }} />
    </Stack>
  );
}
