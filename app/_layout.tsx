import { Stack } from "expo-router";

export default function Layout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: {
          backgroundColor: "#FFFEFD",
        },
        headerTintColor: "#ff3d03",
        headerTitleStyle: {
          fontWeight: "bold",
        },
      }}
    >
      <Stack.Screen name="index" options={{ title: "", headerShown: false }} />
      <Stack.Screen name="clientes" options={{ title: "LOCACAR Mobile", }} />
      <Stack.Screen name="veiculos" options={{ title: "LOCACAR Mobile" }} />
      <Stack.Screen name="funcionarios" options={{ title: "LOCACAR Mobile" }} />
      <Stack.Screen name="locacoes" options={{ title: "LOCACAR Mobile" }} />
      <Stack.Screen name="ocorrencias" options={{ title: "LOCACAR Mobile" }} />
      <Stack.Screen name="relatorios" options={{ title: "LOCACAR Mobile" }} />
    </Stack>
  );
}
