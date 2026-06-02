export type PerfilCliente = {
  id: string;
  nome: string; 
  descricao: string;
};

export type TipoOcorrencia = {
  id: string;
  nome: string; 
  descricao: string;
};

export type Cliente = {
  id: string;
  rg: string;
  nome: string;
  endereco: {
    rua: string;
    numero: string;
    bairro: string;
  };
  telefone: string;
  perfilId: string;
  criadoEm: string;
  atualizadoEm: string;
};

export type VeiculoPasseio = {
  id: string;
  tipo: "Passeio";
  marca: string;
  nome: string;
  quilometragem: number;
  status: "Disponível" | "Alugado" | "Manutenção";
  numeroOcupantes: number;
  placa: string;
  criadoEm: string;
  atualizadoEm: string;
};

export type VeiculoFrete = {
  id: string;
  tipo: "Frete";
  marca: string;
  nome: string;
  quilometragem: number;
  status: "Disponível" | "Alugado" | "Manutenção";
  capacidadeCargaKg: number;
  placa: string;
  criadoEm: string;
  atualizadoEm: string;
};

export type Veiculo = VeiculoPasseio | VeiculoFrete;

export type Dependente = {
  id: string;
  funcionarioId: string;
  nome: string;
  dataNascimento: string; 
  grauParentesco: string;
  criadoEm: string;
  atualizadoEm: string;
  }

export type Funcionario = {
  id: string;
  matricula: string;
  nome: string;
  telefone: string;
  dataNascimento: string;
  salario: string;
  gerenteId?: string;
  criadoEm: string;
  atualizadoEm: string;
};

export type Cartao = {
  id: string;
  clienteId: string;
  codigo: string;
  dataFidelizacao: string;
  categoria: "White" | "Silver" | "Gold";

};

export type Locacao = {
  id: string;
  numero: string;
  clienteId: string;
  veiculoId: string;
  funcionarioId: string;
  dataLocacao: string;
  dataDevolucao: string;
  status: "Ativa" | "Finalizada" | "Cancelada";
  criadoEm: string;
  atualizadoEm: string;
};

export type OcorrenciaLocacao = {
  id: string;
  locacaoId: string; 
  tipoOcorrenciaId: string;
  intensidade: number;
  descricao?: string;
  funcionarioAtendimentoId?: string; 
  dataRegistro: string;
};

export type LocacaoComDetalhes = Locacao & {
  cliente?: Cliente;
  veiculo?: Veiculo;
  funcionario?: Funcionario;
  ocorrencias?: OcorrenciaLocacao[];
};

export type FuncionarioComDependentes = Funcionario & {
  dependentes?: Dependente[];
  gerente?: Funcionario;
};

export type ClienteComCartao = Cliente & {
  perfil?: PerfilCliente;
  cartao?: Cartao;
};