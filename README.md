# Online Order System (POC)

Portuguese documentation after the English one

## Project Overview
This project is a Proof of Concept (POC) for a simple online order system.

It includes the following features:
- Product listing
- Adding products to a cart
- Simulated order checkout

The main goal is to demonstrate a complete frontend–backend setup, allowing both quick evaluation and independent execution of each service.

---

## Tech Stack
- TypeScript
- React 19
- Vite 7.2.4

---

## Dependencies & Requirements
- npm >= 11.6.2
- Docker >= 28.4.0
- Docker Compose v2

Docker is recommended to avoid local dependency issues during evaluation.

---

## How to Run the Project

There are two ways to run this project, depending on the evaluation goal.

---

### Option 1 — Quick Evaluation (Recommended)

This option was designed to reduce setup effort and avoid problems related to local dependency versions.

Steps:

```bash
cd POC
docker-compose build --no-cache
docker-compose up
```

Description:
- A single Docker setup runs both frontend and backend
- Services operate independently, each on its own port
- No local Node.js or npm installation is required

Once the containers are running, access the application at:

http://localhost:5173/

The same URL will also appear in Docker logs, for example:

poc-frontend | ➜ Local: http://localhost:5173/

---

### Option 2 — Independent Frontend and Backend Execution

This option allows deeper evaluation, including scenarios such as backend downtime, but also requires 2 terminals running.

Backend:

```bash
cd POC/backend
npm install
npm run dev
```

Frontend:

```bash
cd POC/frontend
npm install
npm run dev
```

Then access:

http://localhost:5173/

---

## Notes
- The project structure allows frontend and backend to be evaluated independently.
- Docker support exists to ensure a smooth and predictable evaluation experience.
- Also check the others README.md files at POC/backend/README.md and POC/frontend/README.md for further information
  
---

# Sistema de Pedidos Online (POC)

## Visão Geral do Projeto
Este projeto é um Proof of Concept (POC) de um sistema simples de pedidos online.

Ele inclui as seguintes funcionalidades:
- Listagem de produtos
- Adição de produtos ao carrinho
- Simulação de checkout de pedido

O objetivo principal é demonstrar uma arquitetura completa frontend–backend, permitindo tanto uma avaliação rápida quanto a execução independente de cada serviço.

---

## Stack Tecnológica
- TypeScript
- React 19
- Vite 7.2.4

---

## Dependências e Requisitos
- npm >= 11.6.2
- Docker >= 28.4.0
- Docker Compose v2

O uso do Docker é recomendado para evitar problemas com dependências locais durante a avaliação.

---

## Como Executar o Projeto

Existem duas formas de rodar o projeto, dependendo do objetivo da avaliação.

---

### Opção 1 — Avaliação Rápida (Recomendada)

Esta opção foi criada para reduzir o esforço do avaliador e evitar problemas relacionados a versões locais de dependências.

Passos:

```bash
cd POC
docker-compose build --no-cache
docker-compose up
```

Descrição:
- Um único setup Docker executa frontend e backend
- Os serviços operam de forma independente, cada um em sua própria porta
- Não é necessário instalar Node.js ou npm localmente

Após subir os containers, acesse:

http://localhost:5173/

Esse mesmo link também aparecerá nos logs do Docker, por exemplo:

poc-frontend | ➜ Local: http://localhost:5173/

---

### Opção 2 — Execução Independente de Frontend e Backend

Esta opção permite uma avaliação mais aprofundada, incluindo testes de falha do servidor backend, mas também exige 2 terminais operando.

Backend:

```bash
cd POC/backend
npm install
npm run dev
```

Frontend:

```bash
cd POC/frontend
npm install
npm run dev
```

Depois acesse:

http://localhost:5173/

---

## Observações
- O projeto foi estruturado para facilitar a análise separada do frontend e do backend.
- O suporte via Docker garante previsibilidade e praticidade durante a avaliação.
- Também leia os outros arquivos README.md em POC/backend/README.md e POC/frontend/README.md para mais informações