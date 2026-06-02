import { ClienteComCartao, LocacaoComDetalhes } from "@/types";

import * as clienteService from "./clienteService";
import * as funcionarioService from "./funcionarioService";
import * as veiculoService from "./veiculoService";
import * as locacaoService from "./locacaoService";
import * as ocorrenciaService from "./ocorrenciaService";

export type DashboardResumo = {
  totalClientes: number;
  totalFuncionarios: number;
  totalVeiculos: number;
  totalLocacoes: number;
  totalOcorrencias: number;
  veiculosDisponiveis: number;
  veiculosAlugados: number;
  veiculosManutencao: number;
  locacoesAtivas: number;
  locacoesFinalizadas: number;
};

export type RelatorioLocacao = {
  numeroLocacao: string;
  cliente: string;
  veiculo: string;
  funcionario: string;
  dataLocacao: string;
  dataDevolucao: string;
  status: string;
  quantidadeOcorrencias: number;
};

export async function obterDashboardResumo(): Promise<DashboardResumo> {
  const [
    clientes,
    funcionarios,
    veiculos,
    locacoes,
    ocorrencias,
  ] = await Promise.all([
    clienteService.obterTodosClientes(),
    funcionarioService.obterTodosFuncionarios(),
    veiculoService.obterTodosVeiculos(),
    locacaoService.obterTodasLocacoes(),
    ocorrenciaService.obterTodasOcorrencias(),
  ]);

  return {
    totalClientes: clientes.length,
    totalFuncionarios: funcionarios.length,
    totalVeiculos: veiculos.length,
    totalLocacoes: locacoes.length,
    totalOcorrencias: ocorrencias.length,

    veiculosDisponiveis: veiculos.filter(
      (v) => v.status === "Disponível"
    ).length,

    veiculosAlugados: veiculos.filter(
      (v) => v.status === "Alugado"
    ).length,

    veiculosManutencao: veiculos.filter(
      (v) => v.status === "Manutenção"
    ).length,

    locacoesAtivas: locacoes.filter(
      (l) => l.status === "Ativa"
    ).length,

    locacoesFinalizadas: locacoes.filter(
      (l) => l.status === "Finalizada"
    ).length,
  };
}

export async function obterRelatorioVeiculosDisponiveis() {
  const veiculos =
    await veiculoService.obterTodosVeiculos();

  return veiculos.filter(
    (v) => v.status === "Disponível"
  );
}

export async function obterRelatorioVeiculosAlugados() {
  const veiculos =
    await veiculoService.obterTodosVeiculos();

  return veiculos.filter(
    (v) => v.status === "Alugado"
  );
}

export async function obterRelatorioVeiculosEmManutencao() {
  const veiculos =
    await veiculoService.obterTodosVeiculos();

  return veiculos.filter(
    (v) => v.status === "Manutenção"
  );
}

export async function obterRelatorioLocacoesAtivas() {
  const locacoes =
    await locacaoService.obterTodasLocacoes();

  return locacoes.filter(
    (l) => l.status === "Ativa"
  );
}

export async function obterRelatorioLocacoesFinalizadas() {
  const locacoes =
    await locacaoService.obterTodasLocacoes();

  return locacoes.filter(
    (l) => l.status === "Finalizada"
  );
}

export async function obterRelatorioLocacoesPorCliente(
  clienteId: string
) {
  const locacoes =
    await locacaoService.obterTodasLocacoes();

  return locacoes.filter(
    (l) => l.clienteId === clienteId
  );
}

export async function obterRelatorioOcorrenciasPorLocacao(
  locacaoId: string
) {
  return ocorrenciaService.obterOcorrenciasPorLocacao(
    locacaoId
  );
}

export async function obterRelatorioClientesFidelizados(): Promise<
  ClienteComCartao[]
> {
  const clientes =
    await clienteService.obterTodosClientesComCartao();

  return clientes.filter(
    (c) => !!c.cartao
  );
}

export async function obterRelatorioFuncionariosComDependentes() {
  const funcionarios =
    await funcionarioService.obterTodosFuncionariosComDependentes();

  return funcionarios.filter(
    (f) =>
      f.dependentes &&
      f.dependentes.length > 0
  );
}

export async function obterRelatorioGerentes() {
  const funcionarios =
    await funcionarioService.obterTodosFuncionarios();

  return funcionarios.filter(
    (f) => !f.gerenteId
  );
}

export async function obterRelatorioOcorrenciasPorIntensidade() {
  const ocorrencias =
    await ocorrenciaService.obterTodasOcorrencias();

  return {
    intensidade0: ocorrencias.filter(
      (o) => o.intensidade === 0
    ).length,

    intensidade1: ocorrencias.filter(
      (o) => o.intensidade === 1
    ).length,

    intensidade2: ocorrencias.filter(
      (o) => o.intensidade === 2
    ).length,

    intensidade3: ocorrencias.filter(
      (o) => o.intensidade === 3
    ).length,

    intensidade4: ocorrencias.filter(
      (o) => o.intensidade === 4
    ).length,

    intensidade5: ocorrencias.filter(
      (o) => o.intensidade === 5
    ).length,
  };
}

export async function obterRelatorioLocacoesCompletas(): Promise<
  RelatorioLocacao[]
> {
  const locacoes =
    await locacaoService.obterTodasLocacoes();

  const resultado = await Promise.all(
    locacoes.map(async (locacao) => {
      const detalhes: LocacaoComDetalhes | null =
        await locacaoService.obterLocacaoComDetalhes(
          locacao.id
        );

      return {
        numeroLocacao: locacao.numero,
        cliente:
          detalhes?.cliente?.nome ?? "-",

        veiculo:
          detalhes?.veiculo?.nome ?? "-",

        funcionario:
          detalhes?.funcionario?.nome ?? "-",

        dataLocacao:
          locacao.dataLocacao,

        dataDevolucao:
          locacao.dataDevolucao,

        status:
          locacao.status,

        quantidadeOcorrencias:
          detalhes?.ocorrencias?.length ?? 0,
      };
    })
  );

  return resultado;
}

