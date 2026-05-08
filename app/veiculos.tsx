import { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import CardItem from "../components/CardItem";
import FormInput from "../components/FormInput";
import { Veiculo } from "../types";

export default function Veiculos() {
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);

  const [tipo, setTipo] = useState<"Passeio" | "Frete">("Passeio");
  const [marca, setMarca] = useState("");
  const [nome, setNome] = useState("");
  const [quilometragem, setQuilometragem] = useState("");
  const [status, setStatus] = useState<"Disponível" | "Alugado">("Disponível");
  const [ocupantes, setOcupantes] = useState("");
  const [capacidadeCarga, setCapacidadeCarga] = useState("");

  function cadastrar() {
    if (!marca || !nome || !quilometragem) {
      Alert.alert("Atenção", "Preencha marca, nome e quilometragem.");
      return;
    }

    if (tipo === "Passeio" && !ocupantes) {
      Alert.alert("Atenção", "Informe o número máximo de ocupantes.");
      return;
    }

    if (tipo === "Frete" && !capacidadeCarga) {
      Alert.alert("Atenção", "Informe a capacidade máxima de carga.");
      return;
    }

    const novoVeiculo: Veiculo = {
      id: Date.now().toString(),
      tipo,
      marca,
      nome,
      quilometragem,
      status,
      ocupantes,
      capacidadeCarga,
    };

    setVeiculos([...veiculos, novoVeiculo]);

    setTipo("Passeio");
    setMarca("");
    setNome("");
    setQuilometragem("");
    setStatus("Disponível");
    setOcupantes("");
    setCapacidadeCarga("");

    Alert.alert("Sucesso", "Veículo cadastrado com sucesso.");
  }

  function excluir(id: string) {
    setVeiculos(veiculos.filter((veiculo) => veiculo.id !== id));
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Veículos</Text>

      <Text style={styles.label}>Tipo de veículo</Text>

      <View style={styles.row}>
        {["Passeio", "Frete"].map((item) => (
          <Pressable
            key={item}
            style={[styles.option, tipo === item && styles.selected]}
            onPress={() => setTipo(item as "Passeio" | "Frete")}
          >
            <Text
              style={tipo === item ? styles.selectedText : styles.optionText}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </View>

      <FormInput placeholder="Marca" value={marca} onChangeText={setMarca} />
      <FormInput
        placeholder="Nome do veículo"
        value={nome}
        onChangeText={setNome}
      />
      <FormInput
        placeholder="Quilometragem"
        value={quilometragem}
        onChangeText={setQuilometragem}
        keyboardType="numeric"
      />

      {tipo === "Passeio" ? (
        <FormInput
          placeholder="Número máximo de ocupantes"
          value={ocupantes}
          onChangeText={setOcupantes}
          keyboardType="numeric"
        />
      ) : (
        <FormInput
          placeholder="Capacidade máxima de carga"
          value={capacidadeCarga}
          onChangeText={setCapacidadeCarga}
          keyboardType="numeric"
        />
      )}

      <Text style={styles.label}>Status</Text>

      <View style={styles.row}>
        {["Disponível", "Alugado"].map((item) => (
          <Pressable
            key={item}
            style={[styles.option, status === item && styles.selected]}
            onPress={() => setStatus(item as "Disponível" | "Alugado")}
          >
            <Text
              style={status === item ? styles.selectedText : styles.optionText}
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </View>

      <Pressable style={styles.button} onPress={cadastrar}>
        <Text style={styles.buttonText}>Cadastrar Veículo</Text>
      </Pressable>

      <Text style={styles.listTitle}>Veículos cadastrados</Text>

      {veiculos.map((veiculo) => (
        <CardItem
          key={veiculo.id}
          title={`${veiculo.marca} ${veiculo.nome}`}
          subtitle={`Tipo: ${veiculo.tipo} | Status: ${veiculo.status}`}
          details={
            veiculo.tipo === "Passeio"
              ? `Km: ${veiculo.quilometragem} | Ocupantes: ${veiculo.ocupantes}`
              : `Km: ${veiculo.quilometragem} | Carga: ${veiculo.capacidadeCarga}`
          }
          onDelete={() => excluir(veiculo.id)}
        />
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: "#FFFFFF",
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#2D2D2D",
    textAlign: "center",
  },

  label: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 8,
    color: "#5A5A5A",
  },

  row: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 14,
  },

  option: {
    flex: 1,
    padding: 12,
    borderRadius: 14,

    backgroundColor: "rgba(95, 95, 95, 0.10)",

    borderWidth: 1,
    borderColor: "rgba(180, 180, 180, 0.18)",
  },

  selected: {
    backgroundColor: "rgba(95, 95, 95, 0.25)",
  },

  optionText: {
    textAlign: "center",
    color: "#5A5A5A",
    fontWeight: "500",
  },

  selectedText: {
    textAlign: "center",
    color: "#2D2D2D",
    fontWeight: "700",
  },

  button: {
    backgroundColor: "rgba(95, 95, 95, 0.22)",
    padding: 16,
    borderRadius: 16,
    marginBottom: 20,

    borderWidth: 1,
    borderColor: "rgba(180, 180, 180, 0.18)",
  },

  buttonText: {
    color: "#2A2A2A",
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
    letterSpacing: 0.3,
  },

  listTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 12,
    marginTop: 6,
    color: "#2D2D2D",
  },
});
