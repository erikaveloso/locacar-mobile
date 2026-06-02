import AsyncStorage from "@react-native-async-storage/async-storage";
import { Locacao, LocacaoComDetalhes } from "@/types";
import { v4 as uuidv4 } from "uuid";

import * as clienteService from "./clienteService";
import * as funcionarioService from "./funcionarioService";
import * as veiculoService from "./veiculoService";
import * as ocorrenciaService from "./ocorrenciaService";

const LOCACOES_KEY = "@locacar_locacoes";

const gerarId = () => uuidv4();

const obterDataAtual = () =>
  new Date().toISOString().split("T")[0];

export async function criarLocacao(
  dados: Omit<
    Locacao,
    "id" | "status" | "criadoEm" | "atualizadoEm"
  >
): Promise<Locacao> {
  const cliente =
    await clienteService.obterClientePorId(
      dados.clienteId
    );

  if (!cliente) {
    throw new Error("Cliente não encontrado");
  }

  const funcionario =
    await funcionarioService.obterFuncionarioPorId(
      dados.funcionarioId
    );

  if (!funcionario) {
    throw new Error("Funcionário não encontrado");
  }

  const veiculo =
    await veiculoService.obterVeiculoPorId(
      dados.veiculoId
    );

  if (!veiculo) {
    throw new Error("Veículo não encontrado");
  }

  if (veiculo.status !== "Disponível") {
    throw new Error(
      "Veículo indisponível para locação"
    );
  }

  const locacoes = await obterTodasLocacoes();

  const novaLocacao: Locacao = {
    id: gerarId(),
    ...dados,
    status: "Ativa",
    criadoEm: obterDataAtual(),
    atualizadoEm: obterDataAtual(),
  };

  locacoes.push(novaLocacao);

  await AsyncStorage.setItem(
    LOCACOES_KEY,
    JSON.stringify(locacoes)
  );

  await veiculoService.alterarStatusVeiculo(
    dados.veiculoId,
    "Alugado"
  );

  return novaLocacao;
}

export async function obterTodasLocacoes(): Promise<Locacao[]> {
  const dados = await AsyncStorage.getItem(
    LOCACOES_KEY
  );

  return dados ? JSON.parse(dados) : [];
}

export async function obterLocacaoPorId(
  id: string
): Promise<Locacao | null> {
  const locacoes = await obterTodasLocacoes();

  return locacoes.find((l) => l.id === id) || null;
}

export async function obterLocacaoComDetalhes(
  id: string
): Promise<LocacaoComDetalhes | null> {
  const locacao = await obterLocacaoPorId(id);

  if (!locacao) return null;

  const [cliente, veiculo, funcionario, ocorrencias] =
    await Promise.all([
      clienteService.obterClientePorId(
        locacao.clienteId
      ),
      veiculoService.obterVeiculoPorId(
        locacao.veiculoId
      ),
      funcionarioService.obterFuncionarioPorId(
        locacao.funcionarioId
      ),
      ocorrenciaService.obterOcorrenciasPorLocacao(
        locacao.id
      ),
    ]);

  return {
    ...locacao,
    cliente: cliente || undefined,
    veiculo: veiculo || undefined,
    funcionario: funcionario || undefined,
    ocorrencias,
  };
}

export async function obterLocacoesAtivas() {
  const locacoes = await obterTodasLocacoes();

  return locacoes.filter(
    (l) => l.status === "Ativa"
  );
}

export async function finalizarLocacao(
  id: string
): Promise<void> {
  const locacoes = await obterTodasLocacoes();

  const indice = locacoes.findIndex(
    (l) => l.id === id
  );

  if (indice === -1) {
    throw new Error("Locação não encontrada");
  }

  const locacao = locacoes[indice];

  locacoes[indice] = {
    ...locacao,
    status: "Finalizada",
    atualizadoEm: obterDataAtual(),
  };

  await AsyncStorage.setItem(
    LOCACOES_KEY,
    JSON.stringify(locacoes)
  );

  await veiculoService.alterarStatusVeiculo(
    locacao.veiculoId,
    "Disponível"
  );
}

export async function deletarLocacao(
  id: string
): Promise<void> {
  const locacoes = await obterTodasLocacoes();

  await AsyncStorage.setItem(
    LOCACOES_KEY,
    JSON.stringify(
      locacoes.filter((l) => l.id !== id)
    )
  );
}

