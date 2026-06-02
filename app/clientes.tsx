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
import MenuButton from "../components/MenuButton";
import { PERFIS_PADRAO, obterPerfilPorId } from "../storage/perfilConstantes";
import * as clienteService from "../storage/services/clienteService";
import { Cliente } from "../types";


function mascaraRG(texto: string): string {
  const d = texto.replace(/\D/g, "").slice(0, 9);
  if (d.length <= 2) return d;
  if (d.length <= 5) return `${d.slice(0, 2)}.${d.slice(2)}`;
  if (d.length <= 8) return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5)}`;
  return `${d.slice(0, 2)}.${d.slice(2, 5)}.${d.slice(5, 8)}-${d.slice(8)}`;
}

function mascaraTelefone(texto: string): string {
  const d = texto.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : "";
  if (d.length <= 7) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 11)
    return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  return texto;
}

function mascaraData(texto: string): string {
  const d = texto.replace(/\D/g, "").slice(0, 8);
  if (d.length <= 2) return d;
  if (d.length <= 4) return `${d.slice(0, 2)}/${d.slice(2)}`;
  return `${d.slice(0, 2)}/${d.slice(2, 4)}/${d.slice(4)}`;
}

function mascaraCartao(texto: string): string {
  const semPrefixo = texto.replace(/^CARD-?/i, "");
  const digits = semPrefixo.replace(/\D/g, "").slice(0, 5);
  return digits.length > 0 ? `CARD-${digits}` : "";
}

function dataValida(valor: string): boolean {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(valor)) return false;
  const [dia, mes, ano] = valor.split("/").map(Number);
  const d = new Date(ano, mes - 1, dia);
  return (
    d.getFullYear() === ano &&
    d.getMonth() === mes - 1 &&
    d.getDate() === dia
  );
}

function rgValido(valor: string): boolean {
  return /^\d{2}\.\d{3}\.\d{3}-\d$/.test(valor);
}

function telefoneValido(valor: string): boolean {
  return /^\(\d{2}\) \d{5}-\d{4}$/.test(valor);
}

function cartaoValido(valor: string): boolean {
  return /^CARD-\d{5}$/.test(valor);
}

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
  const [categoria, setCategoria] = useState<"White" | "Silver" | "Gold">("White");
  const [erros, setErros] = useState<Record<string, string>>({});

  useEffect(() => {
    carregarClientes();
  }, []);

  async function carregarClientes() {
    try {
      const dados = await clienteService.obterTodosClientes();
      setClientes(dados);
    } catch {
      Alert.alert("Erro", "Não foi possível carregar a lista de clientes.");
    }
  }

  function validar(): boolean {
    const novos: Record<string, string> = {};

    if (!rg) {
      novos.rg = "Informe o RG.";
    } else if (!rgValido(rg)) {
      novos.rg = "RG inválido. Use XX.XXX.XXX-X.";
    }

    if (!nome.trim()) novos.nome = "Informe o nome do cliente.";
    if (!rua.trim()) novos.rua = "Informe a rua.";
    if (!numero.trim()) novos.numero = "Informe o número.";
    if (!bairro.trim()) novos.bairro = "Informe o bairro.";

    if (!telefone) {
      novos.telefone = "Informe o telefone.";
    } else if (!telefoneValido(telefone)) {
      novos.telefone = "Telefone inválido. Use (XX) XXXXX-XXXX.";
    }

    if (!perfil) novos.perfil = "Selecione um perfil.";

    if (codigoCartao && !cartaoValido(codigoCartao)) {
      novos.codigoCartao = "Código inválido. Use CARD-XXXXX (5 dígitos).";
    }
    if (dataFidelizacao && !dataValida(dataFidelizacao)) {
      novos.dataFidelizacao = "Data inválida. Use DD/MM/AAAA.";
    }
    // Se um dos campos do cartão foi preenchido, o outro é obrigatório
    if (codigoCartao && !dataFidelizacao) {
      novos.dataFidelizacao = "Informe a data de fidelização.";
    }
    if (dataFidelizacao && !codigoCartao) {
      novos.codigoCartao = "Informe o código do cartão.";
    }

    setErros(novos);
    return Object.keys(novos).length === 0;
  }


  async function cadastrar() {
    if (!validar()) return;

    try {
      const clienteCriado = await clienteService.criarCliente({
        rg,
        nome,
        endereco: { rua, numero, bairro },
        telefone,
        perfilId: perfil,
      });

      if (codigoCartao && dataFidelizacao) {
        await clienteService.criarOuAtualizarCartao(clienteCriado.id, {
          codigo: codigoCartao,
          dataFidelizacao,
          categoria,
        });
      }

      await carregarClientes();
      limpar();
      Alert.alert("Sucesso", "Cliente cadastrado com sucesso.");
    } catch {
      Alert.alert("Erro", "Não foi possível cadastrar o cliente.");
    }
  }

  function limpar() {
    setRg(""); setNome(""); setRua(""); setNumero(""); setBairro("");
    setTelefone(""); setPerfil(""); setCodigoCartao("");
    setDataFidelizacao(""); setCategoria("White"); setErros({});
  }

  function limparErro(campo: string) {
    setErros((e) => ({ ...e, [campo]: "" }));
  }

  async function excluir(id: string) {
    try {
      await clienteService.deletarCliente(id);
      await carregarClientes();
    } catch {
      Alert.alert("Erro", "Não foi possível excluir o cliente.");
    }
  }


  return (
    <ScrollView style={styles.container} keyboardShouldPersistTaps="handled">
      <Text style={styles.title}>Clientes</Text>

      <Text style={styles.label}>RG</Text>
      <TextInput
        style={[styles.input, erros.rg ? styles.inputErro : null]}
        placeholder="XX.XXX.XXX-X"
        placeholderTextColor="#9CA3AF"
        value={rg}
        onChangeText={(t) => { setRg(mascaraRG(t)); limparErro("rg"); }}
        keyboardType="numeric"
        maxLength={12}
      />
      {erros.rg ? <Text style={styles.erro}>{erros.rg}</Text> : null}

      <Text style={styles.label}>Nome completo</Text>
      <TextInput
        style={[styles.input, erros.nome ? styles.inputErro : null]}
        placeholder="Nome do cliente"
        placeholderTextColor="#9CA3AF"
        value={nome}
        onChangeText={(t) => { setNome(t); limparErro("nome"); }}
        autoCapitalize="words"
      />
      {erros.nome ? <Text style={styles.erro}>{erros.nome}</Text> : null}

      <Text style={styles.label}>Endereço</Text>
      <TextInput
        style={[styles.input, erros.rua ? styles.inputErro : null]}
        placeholder="Rua"
        placeholderTextColor="#9CA3AF"
        value={rua}
        onChangeText={(t) => { setRua(t); limparErro("rua"); }}
        autoCapitalize="words"
      />
      {erros.rua ? <Text style={styles.erro}>{erros.rua}</Text> : null}

      <View style={styles.row}>
        <View style={{ flex: 1 }}>
          <TextInput
            style={[styles.input, erros.numero ? styles.inputErro : null]}
            placeholder="Número"
            placeholderTextColor="#9CA3AF"
            value={numero}
            onChangeText={(t) => { setNumero(t); limparErro("numero"); }}
            keyboardType="numeric"
          />
          {erros.numero ? <Text style={styles.erro}>{erros.numero}</Text> : null}
        </View>
        <View style={{ flex: 2 }}>
          <TextInput
            style={[styles.input, erros.bairro ? styles.inputErro : null]}
            placeholder="Bairro"
            placeholderTextColor="#9CA3AF"
            value={bairro}
            onChangeText={(t) => { setBairro(t); limparErro("bairro"); }}
            autoCapitalize="words"
          />
          {erros.bairro ? <Text style={styles.erro}>{erros.bairro}</Text> : null}
        </View>
      </View>


      <Text style={styles.label}>Telefone</Text>
      <TextInput
        style={[styles.input, erros.telefone ? styles.inputErro : null]}
        placeholder="(XX) XXXXX-XXXX"
        placeholderTextColor="#9CA3AF"
        value={telefone}
        onChangeText={(t) => { setTelefone(mascaraTelefone(t)); limparErro("telefone"); }}
        keyboardType="phone-pad"
        maxLength={16}
      />
      {erros.telefone ? <Text style={styles.erro}>{erros.telefone}</Text> : null}

      <Text style={styles.label}>Perfil do Cliente</Text>
      <View style={styles.perfilRow}>
        {PERFIS_PADRAO.map((p) => (
          <Pressable
            key={p.id}
            style={({ hovered, pressed }) => [
              styles.perfilOption,
              perfil === p.id && styles.perfilSelected,
              hovered && styles.buttonHover,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => { setPerfil(p.id); limparErro("perfil"); }}
          >
            <Text style={[styles.perfilOptionText, perfil === p.id && styles.perfilSelectedText]}>
              {p.nome}
            </Text>
          </Pressable>
        ))}
      </View>
      {erros.perfil ? <Text style={[styles.erro, { marginTop: -8 }]}>{erros.perfil}</Text> : null}

  
      <Text style={styles.label}>Cartão de Fidelidade <Text style={styles.opcional}>(opcional)</Text></Text>

      <Text style={styles.subLabel}>Código do cartão</Text>
      <TextInput
        style={[styles.input, erros.codigoCartao ? styles.inputErro : null]}
        placeholder="CARD-00000"
        placeholderTextColor="#9CA3AF"
        value={codigoCartao}
        onChangeText={(t) => { setCodigoCartao(mascaraCartao(t)); limparErro("codigoCartao"); }}
        autoCapitalize="characters"
        maxLength={10}
      />
      {erros.codigoCartao
        ? <Text style={styles.erro}>{erros.codigoCartao}</Text>
        : <Text style={styles.hint}>Formato: CARD-XXXXX (5 dígitos)</Text>
      }

      <Text style={styles.subLabel}>Data de fidelização</Text>
      <TextInput
        style={[styles.input, erros.dataFidelizacao ? styles.inputErro : null]}
        placeholder="DD/MM/AAAA"
        placeholderTextColor="#9CA3AF"
        value={dataFidelizacao}
        onChangeText={(t) => { setDataFidelizacao(mascaraData(t)); limparErro("dataFidelizacao"); }}
        keyboardType="numeric"
        maxLength={10}
      />
      {erros.dataFidelizacao ? <Text style={styles.erro}>{erros.dataFidelizacao}</Text> : null}

      <Text style={styles.subLabel}>Categoria</Text>
      <View style={styles.row}>
        {(["White", "Silver", "Gold"] as const).map((item) => (
          <Pressable
            key={item}
            style={({ hovered, pressed }) => [
              styles.option,
              categoria === item && styles.selected,
              hovered && styles.buttonHover,
              pressed && styles.buttonPressed,
            ]}
            onPress={() => setCategoria(item)}
          >
            <Text style={categoria === item ? styles.selectedText : styles.optionText}>
              {item}
            </Text>
          </Pressable>
        ))}
      </View>

      <MenuButton title="Cadastrar Cliente" onPress={cadastrar} color="rgba(95, 95, 95, 0.22)" />

      <Text style={styles.listTitle}>Clientes cadastrados</Text>

      {clientes.length === 0 ? (
        <Text style={styles.semDados}>Nenhum cliente cadastrado ainda.</Text>
      ) : (
        clientes.map((cliente) => {
          const perfilNome = obterPerfilPorId(cliente.perfilId)?.nome || cliente.perfilId;
          return (
            <CardItem
              key={cliente.id}
              title={cliente.nome}
              subtitle={`RG: ${cliente.rg} | Tel: ${cliente.telefone}`}
              details={`${cliente.endereco.rua}, ${cliente.endereco.numero} - ${cliente.endereco.bairro} | Perfil: ${perfilNome}`}
              onDelete={() => excluir(cliente.id)}
            />
          );
        })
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
    color: "#2D2D2D",
    textAlign: "center",
  },

  label: {
    fontWeight: "600",
    marginBottom: 8,
    marginTop: 12,
    color: "#4B4B4B",
    fontSize: 15,
  },

  subLabel: {
    fontWeight: "500",
    marginBottom: 6,
    marginTop: 8,
    color: "#6B7280",
    fontSize: 13,
  },

  opcional: {
    fontWeight: "400",
    color: "#9CA3AF",
    fontSize: 13,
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
    backgroundColor: "rgba(17, 16, 16, 0.28)",
    borderColor: "rgba(17, 16, 16, 0.40)",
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

  perfilRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 8,
  },

  perfilOption: {
    flex: 1,
    minWidth: "45%",
    padding: 10,
    borderRadius: 12,
    backgroundColor: "rgba(95, 95, 95, 0.10)",
    borderWidth: 1,
    borderColor: "rgba(180, 180, 180, 0.18)",
  },

  perfilSelected: {
    backgroundColor: "rgba(17, 16, 16, 0.28)",
    borderColor: "rgba(17, 16, 16, 0.40)",
  },

  perfilOptionText: {
    textAlign: "center",
    color: "#5A5A5A",
    fontWeight: "500",
    fontSize: 13,
  },

  perfilSelectedText: {
    color: "#FFFFFF",
    fontWeight: "700",
  },

  buttonHover: {
    transform: [{ translateY: -3 }],
  },

  buttonPressed: {
    backgroundColor: "rgba(95, 95, 95, 0.40)",
    transform: [{ translateY: 0 }],
  },

  listTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 12,
    marginTop: 6,
    color: "#2D2D2D",
  },
});
