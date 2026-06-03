# LOCACAR Mobile

Projeto da disciplina de Dispositivos Móveis, ministrada pela professora Nicoly Almeida.

## Descrição

O LOCACAR Mobile é um aplicativo desenvolvido em React Native com Expo para controlar locações de veículos da empresa fictícia LOCACAR.

O sistema permite cadastrar clientes, veículos, funcionários, locações e ocorrências, utilizando conceitos aprendidos durante a disciplina.

Nesta primeira versão, os dados são armazenados temporariamente em memória usando `useState`.

## Funcionalidades

- Cadastro de clientes
- Cadastro de cartão de fidelidade
- Cadastro de veículos de passeio
- Cadastro de veículos de frete
- Cadastro de funcionários
- Cadastro de dependentes
- Registro de locações
- Registro de ocorrências
- Validação de campos obrigatórios
- Exclusão de registros
- Tela de relatórios informativos

## Tecnologias utilizadas

- React Native
- Expo
- Expo Router
- TypeScript
- useState
- Componentização
- StyleSheet
- AsyncStorage

## Estrutura do projeto

```txt
locacar-mobile
├── app
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── clientes.tsx
│   ├── veiculos.tsx
│   ├── funcionarios.tsx
│   ├── locacoes.tsx
│   ├── ocorrencias.tsx
│   └── relatorios.tsx
│
├── components
│   ├── MenuButton.tsx
│   ├── FormInput.tsx
│   └── CardItem.tsx
│   └── SearchableDropdown.tsx
├── storage
│   └── services
│     ├── clientService.ts
│     ├── funcionarioService.ts
│     ├── ocorrenciaService.ts
│     ├── relatorioService.ts
│     └── veiculoService.ts
│   ├──perfilContantes.ts
│   
├── types
│   └── index.ts
```

## Relação com o minimundo

O projeto representa o sistema da LOCACAR, contemplando os principais requisitos do minimundo apresentado:

- Cliente com RG, nome, endereço, telefone e perfil
- Cartão de fidelidade vinculado ao cliente
- Veículos classificados em passeio e frete
- Veículos de passeio com número máximo de ocupantes
- Veículos de frete com capacidade máxima de carga
- Funcionários com matrícula, nome, telefone, nascimento e salário
- Dependentes vinculados aos funcionários
- Locações relacionadas a cliente, veículo e funcionário responsável
- Ocorrências vinculadas às locações
- Grau de intensidade da ocorrência entre 0 e 5
- Funcionário responsável pelo atendimento da ocorrência
- Funcionário podendo ter gerente

## Conceitos aplicados

- Criação de projeto com Expo
- Navegação com Expo Router
- Criação de telas
- Criação de componentes reutilizáveis
- Uso de estados com `useState`
- Validação de formulários
- Renderização de listas
- Exclusão de registros
- Organização de pastas
- Tipagem com TypeScript

## Como executar o projeto

Clone o repositório:

```bash
git clone https://github.com/erikaveloso/locacar-mobile.git
```

Acesse a pasta do projeto:

```bash
cd locacar-mobile
```

Instale as dependências:

```bash
npm install
```

Execute o projeto:

```bash
npx expo start
```

## Equipe

- Érika Veloso
- Júlia Matos
- Richelle Monteiro
