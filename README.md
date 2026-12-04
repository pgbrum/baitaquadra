
# 🎾 BaitaQuadra — Sistema de Gestão de Quadras Esportivas

![Angular](https://img.shields.io/badge/Angular-19-DD0031?style=for-the-badge&logo=angular)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Supabase](https://img.shields.io/badge/Supabase-3FCF8E?style=for-the-badge&logo=supabase&logoColor=white)
![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel)
![Render](https://img.shields.io/badge/Render-46E3B7?style=for-the-badge&logo=render&logoColor=black)

## 📖 Sobre o projeto

O **BaitaQuadra** é uma aplicação web Full-Stack desenvolvida para facilitar a gestão de arenas esportivas, com foco em quadras de Beach Tennis.

O sistema foi desenvolvido como projeto acadêmico da disciplina de Frameworks Web do curso de Análise e Desenvolvimento de Sistemas da UniSenac, durante o segundo semestre de 2026.

A aplicação busca centralizar e simplificar os processos administrativos de uma arena esportiva, permitindo o gerenciamento de quadras, clientes, reservas, horários, pagamentos e indicadores de ocupação.

Além do painel administrativo, o sistema conta com um portal exclusivo para clientes, proporcionando maior autonomia na consulta de horários e no gerenciamento de suas reservas.

## 🌐 Aplicação online

O projeto está publicado e pode ser acessado pelo seguinte endereço:

🔗 **[Acessar o BaitaQuadra](https://baitaquadra.vercel.app)**

## 🎯 Objetivos

- Desenvolver uma aplicação web Full-Stack.
- Digitalizar os processos de gestão de arenas esportivas.
- Facilitar o agendamento e gerenciamento de reservas.
- Centralizar informações sobre clientes e quadras.
- Acompanhar indicadores financeiros e de ocupação.
- Proporcionar uma experiência intuitiva para administradores e clientes.
- Aplicar conceitos de arquitetura de software e separação de responsabilidades.
- Integrar Front-End, Back-End e banco de dados.
- Realizar o deploy da aplicação em ambiente de nuvem.

## 🚀 Funcionalidades

### 📊 Dashboard administrativo

- Visualização das reservas do dia.
- Acompanhamento das quadras ocupadas.
- Indicadores de novos clientes.
- Visualização da receita prevista.
- Gráficos de ocupação semanal e mensal.
- Listagem dos próximos jogos e reservas.
- Notificações relacionadas aos próximos agendamentos.

### 📅 Gestão de reservas e agenda

- Visualização da agenda de reservas por data.
- Consulta de horários e quadras.
- Criação e gerenciamento de reservas.
- Associação de reservas a clientes e quadras.
- Controle dos horários de início e término.
- Registro de valores e pagamentos.
- Cancelamento e exclusão de reservas.
- Atualização do status dos agendamentos.

O sistema contempla diferentes tipos de reserva:

- Locação de quadras.
- Aulas.
- Torneios.

As reservas podem apresentar os seguintes status:

- Confirmado.
- Atrasado.
- Em andamento.
- Cancelado.

### 🎾 Gestão de quadras

- Cadastro de novas quadras.
- Edição das informações cadastradas.
- Exclusão de quadras.
- Definição da modalidade esportiva.
- Configuração do valor por hora.
- Registro das dimensões e iluminação.
- Controle de disponibilidade.

Status das quadras:

- Disponível.
- Ocupada.
- Manutenção.

### 👥 Gestão de clientes

- Cadastro e gerenciamento de clientes.
- Armazenamento de informações de contato.
- Classificação por nível de experiência.
- Consulta da última visita.
- Registro da data de associação.
- Acompanhamento do saldo dos clientes.

Os clientes podem ser classificados como iniciantes, intermediários ou avançados.

### 📱 Portal do cliente

O sistema possui uma área exclusiva para clientes, separada do ambiente administrativo.

- Cadastro e autenticação de usuários.
- Consulta de quadras e horários disponíveis.
- Visualização das características e valores das quadras.
- Consulta das próprias reservas.
- Acompanhamento do status dos agendamentos.
- Cancelamento de reservas, conforme disponibilidade da operação.
- Consulta de saldo.
- Histórico de movimentações financeiras.

### 🔐 Autenticação e controle de acesso

- Tela de login e cadastro.
- Separação entre usuários administradores e clientes.
- Proteção de rotas utilizando Angular Guards.
- Controle de acesso conforme o perfil do usuário.
- Autenticação baseada em token.
- Redirecionamento conforme o perfil autenticado.

## 🛠️ Tecnologias utilizadas

### Front-End

| Tecnologia | Finalidade |
|------------|------------|
| Angular 19 | Framework principal da interface |
| TypeScript | Linguagem de desenvolvimento |
| HTML5 | Estrutura das páginas |
| CSS3 | Estilização da aplicação |
| Tailwind CSS | Estilização e construção das interfaces |
| RxJS | Gerenciamento de dados assíncronos |
| Angular Router | Navegação e gerenciamento de rotas |
| Angular HttpClient | Comunicação com a API |
| Angular SSR | Suporte à renderização no servidor |

### Back-End e integração

- API REST.
- Comunicação através do protocolo HTTP.
- Transferência de dados no formato JSON.
- Separação entre interface e regras de negócio.
- Operações de cadastro, consulta, atualização e exclusão de registros.
- Integração com os serviços de persistência de dados.

### Banco de dados

- Supabase.
- PostgreSQL.

### Infraestrutura e deploy

| Plataforma | Finalidade |
|------------|------------|
| Vercel | Hospedagem do Front-End |
| Render | Hospedagem do Back-End |
| Supabase | Plataforma de banco de dados |
| Git | Controle de versionamento |
| GitHub | Hospedagem do código e colaboração |

### Ferramentas de desenvolvimento e testes

- Visual Studio Code.
- Angular CLI.
- Node.js.
- NPM.
- Jasmine.
- Karma.
- Git e GitHub.

## 🏗️ Arquitetura do sistema

O projeto utiliza uma arquitetura desacoplada, mantendo o Front-End separado do Back-End.

A organização da aplicação segue conceitos de separação de responsabilidades, modularização e arquitetura em camadas, tendo como referência os princípios de Clean Architecture propostos pela disciplina.

Essa abordagem facilita a manutenção, a evolução do sistema e a integração entre seus componentes.

```mermaid
flowchart TD
    A[Administrador] --> C
    B[Cliente] --> C
    C[Front-End Angular - Vercel]
    C -->|HTTP / JSON| D[API REST - Render]
    D --> E[Banco de Dados - Supabase]
    E --> D
    D --> C
```

### Camada de apresentação

Responsável pelas interfaces, formulários, componentes visuais, navegação e interação com os usuários.

### Camada de serviços

Responsável pela comunicação entre o Front-End e a API, além do gerenciamento e sincronização dos dados utilizados pelos componentes.

### Camada de Back-End

Responsável pelo processamento das requisições, regras de negócio e integração com a persistência de dados.

### Camada de persistência

Responsável pelo armazenamento e recuperação das informações utilizadas pelo sistema.

## 🗄️ Banco de dados

O Supabase foi escolhido como plataforma de banco de dados por utilizar PostgreSQL, um banco relacional que permite organizar informações estruturadas e estabelecer relacionamentos entre diferentes entidades.

A escolha dessa tecnologia considera as necessidades do projeto, principalmente os relacionamentos entre clientes, quadras e reservas.

Entre suas vantagens estão:

- Banco de dados relacional.
- Integridade e consistência das informações.
- Facilidade de integração com aplicações web.
- Disponibilidade em ambiente de nuvem.
- Escalabilidade.
- Facilidade de manutenção.
- Redução da complexidade de infraestrutura.

### Principais entidades do sistema

| Entidade | Responsabilidade |
|----------|------------------|
| Usuários | Informações de autenticação e perfis |
| Clientes | Dados cadastrais e informações dos clientes |
| Quadras | Características e disponibilidade das quadras |
| Reservas | Agendamentos, horários, valores e status |
| Movimentações | Registros relacionados ao saldo dos clientes |

## 📂 Estrutura do projeto

```text
baitaquadra/
├── backend/
├── public/
├── src/
│   └── app/
│       ├── core/
│       │   ├── auth/
│       │   ├── models/
│       │   └── services/
│       ├── pages/
│       │   ├── agenda/
│       │   ├── clientes/
│       │   ├── dashboard/
│       │   ├── login/
│       │   └── quadras/
│       ├── portal/
│       │   ├── horarios/
│       │   ├── reservas/
│       │   └── saldo/
│       ├── shared/
│       │   └── layout/
│       ├── app.config.ts
│       └── app.routes.ts
├── angular.json
├── package.json
├── package-lock.json
├── tailwind.config.js
├── tsconfig.json
├── vercel.json
└── README.md
```

### Organização dos diretórios

- `backend/`: código responsável pelo Back-End da aplicação.
- `core/auth/`: autenticação e proteção de rotas.
- `core/models/`: interfaces e modelos de dados.
- `core/services/`: comunicação com a API e gerenciamento de dados.
- `pages/`: páginas do painel administrativo.
- `portal/`: funcionalidades destinadas aos clientes.
- `shared/`: componentes e estruturas compartilhadas.
- `public/`: recursos públicos da aplicação.

## 🔗 Comunicação com a API

A comunicação entre o Front-End e o Back-End é realizada por meio de uma API REST, utilizando os métodos HTTP GET, POST, PUT, PATCH e DELETE.

Alguns dos endpoints utilizados pela aplicação:

| Método | Endpoint | Descrição |
|--------|----------|-----------|
| GET | `/dashboard/resumo` | Indicadores do dashboard |
| GET | `/dashboard/ocupacao` | Indicadores de ocupação |
| GET | `/agenda` | Consulta da agenda |
| GET | `/quadras` | Listagem de quadras |
| POST | `/quadras` | Cadastro de quadras |
| PUT | `/quadras/{id}` | Atualização de quadras |
| PATCH | `/quadras/{id}/status` | Alteração de disponibilidade |
| DELETE | `/quadras/{id}` | Exclusão de quadras |
| GET | `/reservas/proximos` | Consulta das próximas reservas |
| POST | `/reservas` | Criação de reservas |
| PUT | `/reservas/{id}` | Atualização de reservas |
| PATCH | `/reservas/{id}/status` | Alteração do status |
| DELETE | `/reservas/{id}` | Exclusão de reservas |

## 💻 Executando o projeto localmente

### Pré-requisitos

- Node.js 20 ou 22 em versão compatível com Angular 19.
- NPM.
- Git.
- Acesso à API e ao banco de dados configurados.

### 1. Clonar o repositório

```bash
git clone https://github.com/pgbrum/baitaquadra.git
```

### 2. Acessar o diretório

```bash
cd baitaquadra
```

### 3. Instalar as dependências

```bash
npm install
```

### 4. Configurar a integração com a API

Verifique a URL da API no arquivo:

```text
src/app/core/api.config.ts
```

Para utilizar um Back-End local, configure o endereço correspondente à API em execução.

Para utilizar o Back-End publicado, mantenha o endereço do ambiente de produção.

### 5. Executar o Front-End

```bash
npm start
```

A aplicação estará disponível em:

```text
http://localhost:4200
```

### Gerar a build de produção

```bash
npm run build
```

Os arquivos compilados serão disponibilizados no diretório `dist/`.

### Executar os testes

```bash
npm test
```

O projeto possui configuração para testes utilizando Jasmine e Karma.

## ☁️ Deploy e computação em nuvem

A aplicação foi disponibilizada em ambiente de nuvem, permitindo seu acesso através de um navegador sem a necessidade de instalação local.

O Front-End e o Back-End são hospedados separadamente, mantendo a independência entre as camadas da aplicação.

- **Vercel:** disponibilização da interface web.
- **Render:** execução da API.
- **Supabase:** infraestrutura de banco de dados.
- **GitHub:** versionamento e gerenciamento do código-fonte.

Essa estrutura permite a atualização e manutenção independente dos componentes do sistema.

## 📚 Contexto acadêmico

O projeto foi desenvolvido a partir da proposta de criação de uma aplicação web Full-Stack para gestão de quadras de Beach Tennis, trabalhando os conhecimentos adquiridos ao longo da disciplina.

Durante o desenvolvimento, foram aplicados conceitos relacionados a:

- Desenvolvimento Front-End e Back-End.
- Frameworks de desenvolvimento web.
- Arquitetura de software.
- Clean Architecture como referência arquitetural.
- Programação orientada a objetos.
- APIs REST.
- Banco de dados relacional.
- Autenticação e autorização.
- Engenharia de software.
- Experiência do usuário.
- Computação em nuvem.
- Versionamento de código.
- Desenvolvimento colaborativo.
- Implantação de aplicações web.

## 🔮 Possíveis melhorias futuras

- Integração com gateways de pagamento.
- Pagamentos online via Pix e cartão.
- Notificações por e-mail e WhatsApp.
- Relatórios financeiros mais detalhados.
- Gerenciamento de múltiplas arenas.
- Sistema de mensalidades e planos.
- Ranking de jogadores.
- Gerenciamento avançado de campeonatos.
- Aplicativo para dispositivos móveis.
- Ampliação da cobertura de testes automatizados.

## 👨‍💻 Desenvolvimento

Projeto desenvolvido em equipe por estudantes do curso de Análise e Desenvolvimento de Sistemas da UniSenac.

- **Instituição:** UniSenac.
- **Curso:** Análise e Desenvolvimento de Sistemas.
- **Disciplina:** Frameworks Web.
- **Período:** 2026/2.
- **Projeto:** BaitaQuadra.

🔗 [Repositório no GitHub](https://github.com/pgbrum/baitaquadra)

---

<p align="center">
  <strong>🎾 BaitaQuadra</strong><br>
  Tecnologia e praticidade para a gestão de arenas esportivas.
</p>

<p align="center">
  Desenvolvido como projeto acadêmico — UniSenac 2026.
</p>
