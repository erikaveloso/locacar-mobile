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
import { Cliente } from "../types";

export default function Clientes() {
  const [clientes, setClientes] = useState<Cliente[]>([]);

  const [rg, setRg] = useState("");
  const [nome, setNome] = useState("");
  const [rua, setRua] = useState("");
  const [numero, setNumero] = useState("");
  const [bairro, setBairro] = useState("");
  const [telefone, setTelefone] = useState("");
  const [perfil, setPerfil] = useState("");
  const [codigoCartao, setCodigoCartao] = useState("");
  const [dataFidelizacao, setDataFidelizacao] = useState("");
  const [categoria, setCategoria] = useState<"White" | "Silver" | "Gold">(
    "White",
  );

  function cadastrar() {
    if (!rg || !nome || !telefone || !perfil) {
      Alert.alert("Atenção", "Preencha RG, nome, telefone e perfil.");
      return;
    }

    const novoCliente: Cliente = {
      id: Date.now().toString(),
      rg,
      nome,
      rua,
      numero,
      bairro,
      telefone,
      perfil,
      codigoCartao,
      dataFidelizacao,
      categoria,
    };

    setClientes([...clientes, novoCliente]);

    setRg("");
    setNome("");
    setRua("");
    setNumero("");
    setBairro("");
    setTelefone("");
    setPerfil("");
    setCodigoCartao("");
    setDataFidelizacao("");
    setCategoria("White");

    Alert.alert("Sucesso", "Cliente cadastrado com sucesso.");
  }

  function excluir(id: string) {
    setClientes(clientes.filter((cliente) => cliente.id !== id));
  }

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Clientes</Text>

      <FormInput placeholder="RG" value={rg} onChangeText={setRg} />
      <FormInput placeholder="Nome" value={nome} onChangeText={setNome} />
      <FormInput placeholder="Rua" value={rua} onChangeText={setRua} />
      <FormInput placeholder="Número" value={numero} onChangeText={setNumero} />
      <FormInput placeholder="Bairro" value={bairro} onChangeText={setBairro} />
      <FormInput
        placeholder="Telefone"
        value={telefone}
        onChangeText={setTelefone}
        keyboardType="phone-pad"
      />
      <FormInput
        placeholder="Perfil do cliente"
        value={perfil}
        onChangeText={setPerfil}
      />
      <FormInput
        placeholder="Código do cartão"
        value={codigoCartao}
        onChangeText={setCodigoCartao}
      />
      <FormInput
        placeholder="Data de fidelização"
        value={dataFidelizacao}
        onChangeText={setDataFidelizacao}
      />

      <Text style={styles.label}>Categoria do Cliente</Text>

      <View style={styles.row}>
        {["White", "Silver", "Gold"].map((item) => (
          <Pressable
            key={item}
            style={[styles.option, categoria === item && styles.selected]}
            onPress={() => setCategoria(item as "White" | "Silver" | "Gold")}
          >
            <Text
              style={
                categoria === item ? styles.selectedText : styles.optionText
              }
            >
              {item}
            </Text>
          </Pressable>
        ))}
      </View>

      <Pressable style={styles.button} onPress={cadastrar}>
        <Text style={styles.buttonText}>Cadastrar Cliente</Text>
      </Pressable>

      <Text style={styles.listTitle}>Clientes cadastrados</Text>

      {clientes.map((cliente) => (
        <CardItem
          key={cliente.id}
          title={cliente.nome}
          subtitle={`RG: ${cliente.rg} | Telefone: ${cliente.telefone}`}
          details={`Perfil: ${cliente.perfil} | Cartão: ${cliente.codigoCartao || "Não informado"} | Categoria: ${cliente.categoria}`}
          onDelete={() => excluir(cliente.id)}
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
    fontWeight: "600",
    marginBottom: 8,
    color: "#5A5A5A",
    fontSize: 15,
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
