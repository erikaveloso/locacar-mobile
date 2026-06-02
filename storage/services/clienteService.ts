import AsyncStorage from "@react-native-async-storage/async-storage";
import { Cliente, ClienteComCartao, Cartao } from "@/types";
import { v4 as uuidv4 } from "uuid";

const CLIENTES_KEY = "@locacar_clientes";
const CARTOES_KEY = "@locacar_cartoes";

const gerarId = () => uuidv4();

const obterDataAtual = () => new Date().toISOString().split("T")[0];

export async function criarCliente(
  dados: Omit<Cliente, "id" | "criadoEm" | "atualizadoEm">
): Promise<Cliente> {
  try {
    const clientes = await obterTodosClientes();

    const novoCliente: Cliente = {
      id: gerarId(),
      ...dados,
      criadoEm: obterDataAtual(),
      atualizadoEm: obterDataAtual(),
    };

    clientes.push(novoCliente);
    await AsyncStorage.setItem(CLIENTES_KEY, JSON.stringify(clientes));

    return novoCliente;
  } catch (erro) {
    console.error("Erro ao criar cliente:", erro);
    throw erro;
  }
}

export async function obterClientePorId(
  id: string
): Promise<ClienteComCartao | null> {
  try {
    const clientes = await obterTodosClientes();
    const cliente = clientes.find((c) => c.id === id);

    if (!cliente) return null;

    const cartao = await obterCartaoPorClienteId(id);

    return {
      ...cliente,
      cartao: cartao || undefined,
    };
  } catch (erro) {
    console.error("Erro ao obter cliente:", erro);
    throw erro;
  }
}

export async function obterTodosClientes(): Promise<Cliente[]> {
  try {
    const dados = await AsyncStorage.getItem(CLIENTES_KEY);
    return dados ? JSON.parse(dados) : [];
  } catch (erro) {
    console.error("Erro ao obter clientes:", erro);
    throw erro;
  }
}

export async function obterTodosClientesComCartao(): Promise<
  ClienteComCartao[]
> {
  try {
    const clientes = await obterTodosClientes();
    const cartoes = await obterTodosCartoes();

    return clientes.map((cliente) => ({
      ...cliente,
      cartao: cartoes.find((c) => c.clienteId === cliente.id),
    }));
  } catch (erro) {
    console.error("Erro ao obter clientes com cartão:", erro);
    throw erro;
  }
}

export async function atualizarCliente(
  id: string,
  dados: Partial<Omit<Cliente, "id" | "criadoEm">>
): Promise<Cliente> {
  try {
    const clientes = await obterTodosClientes();
    const indice = clientes.findIndex((c) => c.id === id);

    if (indice === -1) {
      throw new Error(`Cliente com ID ${id} não encontrado`);
    }

    const clienteAtualizado: Cliente = {
      ...clientes[indice],
      ...dados,
      atualizadoEm: obterDataAtual(),
    };

    clientes[indice] = clienteAtualizado;
    await AsyncStorage.setItem(CLIENTES_KEY, JSON.stringify(clientes));

    return clienteAtualizado;
  } catch (erro) {
    console.error("Erro ao atualizar cliente:", erro);
    throw erro;
  }
}

export async function deletarCliente(id: string): Promise<void> {
  try {
    const clientes = await obterTodosClientes();
    const clientesFiltrados = clientes.filter((c) => c.id !== id);
    await AsyncStorage.setItem(CLIENTES_KEY, JSON.stringify(clientesFiltrados));

    await deletarCartaoPorClienteId(id);
  } catch (erro) {
    console.error("Erro ao deletar cliente:", erro);
    throw erro;
  }
}

export async function buscarClientesPorNome(
  nome: string
): Promise<Cliente[]> {
  try {
    const clientes = await obterTodosClientes();
    return clientes.filter((c) =>
      c.nome.toLowerCase().includes(nome.toLowerCase())
    );
  } catch (erro) {
    console.error("Erro ao buscar clientes por nome:", erro);
    throw erro;
  }
}

export async function obterClientePorRg(rg: string): Promise<Cliente | null> {
  try {
    const clientes = await obterTodosClientes();
    return clientes.find((c) => c.rg === rg) || null;
  } catch (erro) {
    console.error("Erro ao obter cliente por RG:", erro);
    throw erro;
  }
}

export async function criarOuAtualizarCartao(
  clienteId: string,
  dados: Omit<Cartao, "id" | "clienteId">
): Promise<Cartao> {
  try {
    const cartoes = await obterTodosCartoes();
    const indiceExistente = cartoes.findIndex((c) => c.clienteId === clienteId);

    if (indiceExistente !== -1) {
      const cartaoAtualizado: Cartao = {
        ...cartoes[indiceExistente],
        ...dados,
      };

      cartoes[indiceExistente] = cartaoAtualizado;
      await AsyncStorage.setItem(CARTOES_KEY, JSON.stringify(cartoes));

      return cartaoAtualizado;
    }

    const novoCartao: Cartao = {
      id: gerarId(),
      clienteId,
      ...dados,
    };

    cartoes.push(novoCartao);
    await AsyncStorage.setItem(CARTOES_KEY, JSON.stringify(cartoes));

    return novoCartao;
  } catch (erro) {
    console.error("Erro ao criar/atualizar cartão:", erro);
    throw erro;
  }
}

export async function obterCartaoPorClienteId(
  clienteId: string
): Promise<Cartao | null> {
  try {
    const cartoes = await obterTodosCartoes();
    return cartoes.find((c) => c.clienteId === clienteId) || null;
  } catch (erro) {
    console.error("Erro ao obter cartão:", erro);
    throw erro;
  }
}

export async function obterTodosCartoes(): Promise<Cartao[]> {
  try {
    const dados = await AsyncStorage.getItem(CARTOES_KEY);
    return dados ? JSON.parse(dados) : [];
  } catch (erro) {
    console.error("Erro ao obter cartões:", erro);
    throw erro;
  }
}

export async function deletarCartaoPorClienteId(
  clienteId: string
): Promise<void> {
  try {
    const cartoes = await obterTodosCartoes();
    const cartoesFiltrados = cartoes.filter((c) => c.clienteId !== clienteId);

    await AsyncStorage.setItem(
      CARTOES_KEY,
      JSON.stringify(cartoesFiltrados)
    );
  } catch (erro) {
    console.error("Erro ao deletar cartão:", erro);
    throw erro;
  }
}

export async function limparTodosClientes(): Promise<void> {
  try {
    await AsyncStorage.removeItem(CLIENTES_KEY);
  } catch (erro) {
    console.error("Erro ao limpar clientes:", erro);
    throw erro;
  }
}