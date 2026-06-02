import { Veiculo } from "@/types";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { v4 as uuidv4 } from "uuid";

const VEICULOS_KEY = "@locacar_veiculos";

const gerarId = () => uuidv4();

const obterDataAtual = () =>
  new Date().toISOString().split("T")[0];

import { VeiculoPasseio, VeiculoFrete } from "@/types";

export async function criarVeiculo(
  dados:
    | Omit<VeiculoPasseio, "id" | "criadoEm" | "atualizadoEm">
    | Omit<VeiculoFrete, "id" | "criadoEm" | "atualizadoEm">
): Promise<Veiculo> {
  const veiculos = await obterTodosVeiculos();

  const novoVeiculo = {
    id: gerarId(),
    ...dados,
    criadoEm: obterDataAtual(),
    atualizadoEm: obterDataAtual(),
  } as Veiculo;

  veiculos.push(novoVeiculo);

  await AsyncStorage.setItem(
    VEICULOS_KEY,
    JSON.stringify(veiculos)
  );

  return novoVeiculo;
}

export async function obterTodosVeiculos(): Promise<Veiculo[]> {
  const dados = await AsyncStorage.getItem(VEICULOS_KEY);

  return dados ? JSON.parse(dados) : [];
}

export async function obterVeiculoPorId(
  id: string
): Promise<Veiculo | null> {
  const veiculos = await obterTodosVeiculos();

  return veiculos.find((v) => v.id === id) || null;
}

export async function obterVeiculoPorPlaca(
  placa: string
): Promise<Veiculo | null> {
  const veiculos = await obterTodosVeiculos();

  return veiculos.find((v) => v.placa === placa) || null;
}

export async function obterVeiculosDisponiveis(): Promise<Veiculo[]> {
  const veiculos = await obterTodosVeiculos();

  return veiculos.filter(
    (v) => v.status === "Disponível"
  );
}

export async function atualizarVeiculo(
  id: string,
  dados: Partial<Omit<Veiculo, "id" | "criadoEm">>
): Promise<Veiculo> {
  const veiculos = await obterTodosVeiculos();

  const indice = veiculos.findIndex(
    (v) => v.id === id
  );

  if (indice === -1) {
    throw new Error("Veículo não encontrado");
  }

  const atualizado = {
    ...veiculos[indice],
    ...dados,
    atualizadoEm: obterDataAtual(),
  } as Veiculo;

  veiculos[indice] = atualizado;

  await AsyncStorage.setItem(
    VEICULOS_KEY,
    JSON.stringify(veiculos)
  );

  return atualizado;
}

export async function alterarStatusVeiculo(
  id: string,
  status: Veiculo["status"]
): Promise<void> {
  await atualizarVeiculo(id, { status });
}

export async function deletarVeiculo(
  id: string
): Promise<void> {
  const veiculos = await obterTodosVeiculos();

  await AsyncStorage.setItem(
    VEICULOS_KEY,
    JSON.stringify(
      veiculos.filter((v) => v.id !== id)
    )
  );
}

