import { useEffect, useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import CardItem from "../components/CardItem";
import * as veiculoService from "../storage/services/veiculoService";
import { Veiculo } from "../types";

function mascaraPlaca(texto: string): string {
  const raw = texto.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 7);
  if (raw.length <= 3) return raw;
  const letras = raw.slice(0, 3);
  const resto = raw.slice(3);
  const isMercosul = resto.length >= 2 && /[A-Z]/.test(resto[1]);

  if (isMercosul) {
    return `${letras}${resto}`; 
  }
  return `${letras}-${resto}`;
}

function mascaraKm(texto: string): string {
  return texto.replace(/\D/g, "");
}

function mascaraInteiro(texto: string): string {
  return texto.replace(/\D/g, "");
}

function placaValida(valor: string): boolean {
  const antigo = /^[A-Z]{3}-\d{4}$/;
  const mercosul = /^[A-Z]{3}\d[A-Z]\d{2}$/;
  return antigo.test(valor) || mercosul.test(valor);
}

export default function Veiculos() {
  const [veiculos, setVeiculos] = useState<Veiculo[]>([]);

  const [tipo, setTipo] = useState<"Passeio" | "Frete">("Passeio");
  const [marca, setMarca] = useState("");
  const [nome, setNome] = useState("");
  const [placa, setPlaca] = useState("");
  const [quilometragem, setQuilometragem] = useState("");
  const [status, setStatus] = useState<"Disponível" | "Alugado" | "Manutenção">("Disponível");
  const [ocupantes, setOcupantes] = useState("");
  const [capacidadeCarga, setCapacidadeCarga] = useState("");

  const [erros, setErros] = useState<Record<string, string>>({});

  useEffect(() => {
    carregarVeiculos();
  }, []);

  async function carregarVeiculos() {
    try {
      const dados = await veiculoService.obterTodosVeiculos();
      setVeiculos(dados);
    } catch {
      Alert.alert("Erro", "Não foi possível carregar os veículos.");
    }
  }

  function validar(): boolean {
    const novos: Record<string, string> = {};

    if (!marca.trim()) novos.marca = "Informe a marca.";
    if (!nome.trim()) novos.nome = "Informe o nome do veículo.";

    if (!placa) {
      novos.placa = "Informe a placa.";
    } else if (!placaValida(placa)) {
      novos.placa = "Placa inválida. Use ABC-1234 ou ABC1D23.";
    }

    if (!quilometragem) {
      novos.quilometragem = "Informe a quilometragem.";
    } else if (Number(quilometragem) < 0) {
      novos.quilometragem = "Quilometragem não pode ser negativa.";
    }

    if (tipo === "Passeio") {
      if (!ocupantes) {
        novos.ocupantes = "Informe o número máximo de ocupantes.";
      } else if (Number(ocupantes) < 1 || Number(ocupantes) > 99) {
        novos.ocupantes = "Informe um valor entre 1 e 99.";
      }
    } else {
      if (!capacidadeCarga) {
        novos.capacidadeCarga = "Informe a capacidade de carga.";
      } else if (Number(capacidadeCarga) < 1) {
        novos.capacidadeCarga = "Informe um valor válido.";
      }
    }

    setErros(novos);
    return Object.keys(novos).length === 0;
  }

  function limparErro(campo: string) {
    setErros((e) => ({ ...e, [campo]: "" }));
  }

  async function cadastrar() {
    if (!validar()) return;

    try {
      if (tipo === "Passeio") {
        await veiculoService.criarVeiculo({
          tipo: "Passeio",
          marca,
          nome,
          placa,
          quilometragem: Number(quilometragem),
          status,
          numeroOcupantes: Number(ocupantes),
        });
      } else {
        await veiculoService.criarVeiculo({
          tipo: "Frete",
          marca,
          nome,
          placa,
          quilometragem: Number(quilometragem),
          status,
          capacidadeCargaKg: Number(capacidadeCarga),
        });
      }

      await carregarVeiculos();
      limpar();
      Alert.alert("Sucesso", "Veículo cadastrado com sucesso.");
    } catch (erro) {
      Alert.alert(
        "Erro",
        erro instanceof Error ? erro.message : "Não foi possível cadastrar o veículo."
      );
    }
  }

  function limpar() {
    setTipo("Passeio");
    setMarca(""); setNome(""); setPlaca("");
    setQuilometragem(""); setStatus("Disponível");
    setOcupantes(""); setCapacidadeCarga("");
    setErros({});
  }

  async function excluir(id: string) {
    try {
      await veiculoService.deletarVeiculo(id);
      await carregarVeiculos();
      Alert.alert("Sucesso", "Veículo removido com sucesso.");
    } catch {
      Alert.alert("Erro", "Não foi possível excluir o veículo.");
    }
  }

  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Veículos</Text>

      {/* ── Tipo ── */}
      <Text style={styles.label}>Tipo de veículo</Text>
      <View style={styles.row}>
        {(["Passeio", "Frete"] as const).map((item) => (
          <Pressable
            key={item}
            style={({ hovered, pressed }) => [
              styles.option,
              tipo === item && styles.selected,
              hovered && styles.buttonHover,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => {
              setTipo(item);
              setOcupantes("");
              setCapacidadeCarga("");
              setErros((e) => ({ ...e, ocupantes: "", capacidadeCarga: "" }));
            }}
          >
            <Text style={tipo === item ? styles.selectedText : styles.optionText}>
              {item}
            </Text>
          </Pressable>
        ))}
      </View>

      <Text style={styles.label}>Marca</Text>
      <TextInput
        style={[styles.input, erros.marca ? styles.inputErro : null]}
        placeholder="Ex: Toyota, Ford, Volkswagen..."
        placeholderTextColor="#9CA3AF"
        value={marca}
        onChangeText={(t) => { setMarca(t); limparErro("marca"); }}
        autoCapitalize="words"
      />
      {erros.marca ? <Text style={styles.erro}>{erros.marca}</Text> : null}

      <Text style={styles.label}>Nome do veículo</Text>
      <TextInput
        style={[styles.input, erros.nome ? styles.inputErro : null]}
        placeholder="Ex: Corolla, Ka, Gol..."
        placeholderTextColor="#9CA3AF"
        value={nome}
        onChangeText={(t) => { setNome(t); limparErro("nome"); }}
        autoCapitalize="words"
      />
      {erros.nome ? <Text style={styles.erro}>{erros.nome}</Text> : null}

      <Text style={styles.label}>Placa</Text>
      <TextInput
        style={[styles.input, erros.placa ? styles.inputErro : null]}
        placeholder="ABC-1234 ou ABC1D23"
        placeholderTextColor="#9CA3AF"
        value={placa}
        onChangeText={(t) => { setPlaca(mascaraPlaca(t)); limparErro("placa"); }}
        autoCapitalize="characters"
        maxLength={8}
      />
      {erros.placa
        ? <Text style={styles.erro}>{erros.placa}</Text>
        : <Text style={styles.hint}>Padrão antigo (ABC-1234) ou Mercosul (ABC1D23)</Text>
      }

      <Text style={styles.label}>Quilometragem (km)</Text>
      <TextInput
        style={[styles.input, erros.quilometragem ? styles.inputErro : null]}
        placeholder="Ex: 45000"
        placeholderTextColor="#9CA3AF"
        value={quilometragem}
        onChangeText={(t) => { setQuilometragem(mascaraKm(t)); limparErro("quilometragem"); }}
        keyboardType="numeric"
      />
      {erros.quilometragem ? <Text style={styles.erro}>{erros.quilometragem}</Text> : null}

      {tipo === "Passeio" ? (
        <>
          <Text style={styles.label}>Número máximo de ocupantes</Text>
          <TextInput
            style={[styles.input, erros.ocupantes ? styles.inputErro : null]}
            placeholder="Ex: 5"
            placeholderTextColor="#9CA3AF"
            value={ocupantes}
            onChangeText={(t) => { setOcupantes(mascaraInteiro(t)); limparErro("ocupantes"); }}
            keyboardType="numeric"
            maxLength={2}
          />
          {erros.ocupantes ? <Text style={styles.erro}>{erros.ocupantes}</Text> : null}
        </>
      ) : (
        <>
          <Text style={styles.label}>Capacidade máxima de carga (kg)</Text>
          <TextInput
            style={[styles.input, erros.capacidadeCarga ? styles.inputErro : null]}
            placeholder="Ex: 1500"
            placeholderTextColor="#9CA3AF"
            value={capacidadeCarga}
            onChangeText={(t) => { setCapacidadeCarga(mascaraInteiro(t)); limparErro("capacidadeCarga"); }}
            keyboardType="numeric"
          />
          {erros.capacidadeCarga ? <Text style={styles.erro}>{erros.capacidadeCarga}</Text> : null}
        </>
      )}

      <Text style={styles.label}>Status</Text>
      <View style={styles.row}>
        {(["Disponível", "Alugado", "Manutenção"] as const).map((item) => (
          <Pressable
            key={item}
            style={[styles.option, status === item && styles.selected]}
            onPress={() => setStatus(item)}
          >
            <Text style={status === item ? styles.selectedText : styles.optionText}>
              {item}
            </Text>
          </Pressable>
        ))}
      </View>

      <Pressable
        style={({ hovered, pressed }) => [
          styles.button,
          hovered && styles.buttonHover,
          pressed && styles.buttonPressed,
        ]}
        onPress={cadastrar}
      >
        <Text style={styles.buttonText}>Cadastrar Veículo</Text>
      </Pressable>

      <Text style={styles.listTitle}>Veículos cadastrados</Text>

      {veiculos.length === 0 ? (
        <Text style={styles.semDados}>Nenhum veículo cadastrado ainda.</Text>
      ) : (
        veiculos.map((veiculo) => (
          <CardItem
            key={veiculo.id}
            title={`${veiculo.marca} ${veiculo.nome}`}
            subtitle={`Placa: ${veiculo.placa} | Tipo: ${veiculo.tipo} | Status: ${veiculo.status}`}
            details={
              veiculo.tipo === "Passeio"
                ? `Km: ${veiculo.quilometragem.toLocaleString("pt-BR")} | Ocupantes: ${veiculo.numeroOcupantes}`
                : `Km: ${veiculo.quilometragem.toLocaleString("pt-BR")} | Carga: ${veiculo.capacidadeCargaKg} kg`
            }
            onDelete={() => excluir(veiculo.id)}
          />
        ))
      )}

      <View style={{ height: 40 }} />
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
    color: "#FF3D03",
    textAlign: "center",
  },

  label: {
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 8,
    marginTop: 12,
    color: "#4B4B4B",
  },

  hint: {
    fontSize: 12,
    color: "#9CA3AF",
    marginBottom: 4,
    marginTop: -2,
  },

  input: {
    backgroundColor: "rgba(95, 95, 95, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(180, 180, 180, 0.30)",
    borderRadius: 14,
    padding: 14,
    fontSize: 15,
    color: "#2A2A2A",
    marginBottom: 4,
  },

  inputErro: {
    borderColor: "#EF4444",
    backgroundColor: "rgba(239,68,68,0.05)",
  },

  erro: {
    color: "#EF4444",
    fontSize: 12,
    marginBottom: 8,
    marginLeft: 4,
  },

  semDados: {
    color: "#6B7280",
    fontStyle: "italic",
    marginBottom: 12,
  },

  row: {
    flexDirection: "row",
    gap: 8,
    marginBottom: 4,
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
    backgroundColor: "rgba(17, 16, 16, 0.32)",
    borderColor: "rgba(17, 16, 16, 0.50)",
  },

  optionText: {
    textAlign: "center",
    color: "#5A5A5A",
    fontWeight: "500",
  },

  selectedText: {
    textAlign: "center",
    color: "#FFFFFF",
    fontWeight: "700",
  },

  button: {
    backgroundColor: "rgba(95, 95, 95, 0.22)",
    padding: 16,
    borderRadius: 16,
    marginTop: 20,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: "rgba(180, 180, 180, 0.18)",
  },

  buttonHover: {
    transform: [{ translateY: -3 }],
  },

  buttonPressed: {
    backgroundColor: "rgba(95, 95, 95, 0.40)",
    transform: [{ translateY: 0 }],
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
    color: "#FF3D03",
  },
});
