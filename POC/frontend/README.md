# Frontend Application Logic (App.tsx)

Portuguese documentation after the English one

## Overview
This file contains the main frontend application logic for the Online Order System POC.

It is responsible for:
- Fetching and displaying products
- Managing the shopping cart
- Handling checkout flow
- Providing offline resilience
- Supporting multilingual UI (PT / EN)
- Managing user feedback through notifications

All core frontend behavior is centralized in this component.

---

## API Integration

The frontend communicates with the backend through a REST API under the `/api` namespace.

### Product Catalog
- GET /api/products  
  Fetches paginated product data.
  - Supports cursor-based pagination
  - Supports server-side search via query parameter `q`
  - Falls back to cached data when offline

Pagination behavior:
- Initial fetch loads the first page
- Additional products are fetched automatically using an `IntersectionObserver` (infinite scroll)

---

### Shopping Cart
Cart operations are synchronized between:
- Local storage (for offline-first behavior)
- Backend API (for persistence and checkout)

Endpoints used:
- GET /api/cart?clientId=...
- POST /api/cart
- PATCH /api/cart/:productId
- DELETE /api/cart
- DELETE /api/cart/:productId
- POST /api/cart/checkout

A unique `clientId` is generated and stored locally to associate cart data across sessions.

---

## Offline and Resilience Strategy

This application follows an **offline-first approach**.

### Product Catalog
- Successfully fetched products are cached in localStorage
- If the backend becomes unavailable:
  - Cached products are displayed
  - A notification informs the user that offline data is being used
  - Search falls back to local filtering

### Shopping Cart
- Cart operations always update local storage first
- Backend synchronization happens opportunistically
- If the backend is unavailable:
  - The cart remains fully usable
  - Synchronization is retried automatically when possible

Checkout requires backend connectivity. If unavailable, the user is notified.

---

## Search System

The search system combines **server-side and client-side strategies**.

### Behavior
- User input is debounced (400ms) to reduce API calls
- When online:
  - Search queries are sent to the backend
- When offline:
  - Search is performed locally on already loaded products

This ensures consistent behavior regardless of connectivity.

---

## Notification System (Toasts)

The application includes a lightweight notification (toast) system.

### Supported Types
- Success
- Error
- Info

### Features
- Automatic dismissal after a short duration
- Error cooldown to avoid notification spam
- Contextual messages for:
  - Cart actions
  - Network issues
  - Offline mode
  - Checkout status

Notifications provide continuous feedback without blocking user interaction.

---

## Multilingual Support (i18n)

The application supports two languages:
- Portuguese (pt)
- English (en)

### Implementation
- Translations are defined in a centralized `translations` object
- Language preference is stored in localStorage
- The UI can be switched dynamically without reload

This design keeps the implementation simple while remaining scalable.

---

## UI and Interaction Highlights

- Infinite scrolling using IntersectionObserver
- Cart animations for better user feedback
- Quantity limits enforced on the frontend
- Visual indicators for loading, errors, and empty states

---

## Purpose
This file demonstrates how a modern React application can:
- Remain usable offline
- Degrade gracefully on network failures
- Maintain a clean and predictable user experience
- Integrate frontend and backend without tight coupling

---

# Lógica da Aplicação Frontend (App.tsx)

## Visão Geral
Este arquivo contém a lógica principal da aplicação frontend do POC de Sistema de Pedidos Online.

Ele é responsável por:
- Buscar e exibir produtos
- Gerenciar o carrinho de compras
- Controlar o fluxo de checkout
- Garantir resiliência em cenários offline
- Oferecer suporte multilíngue (PT / EN)
- Fornecer feedback ao usuário por meio de notificações

Todo o comportamento central do frontend está concentrado neste componente.

---

## Integração com a API

O frontend se comunica com o backend por meio de uma API REST sob o namespace `/api`.

### Catálogo de Produtos
- GET /api/products  
  Responsável por buscar os produtos de forma paginada.
  - Paginação baseada em cursor
  - Suporte à pesquisa via parâmetro `q`
  - Uso de cache local quando offline

Comportamento da paginação:
- A primeira carga busca o primeiro conjunto de produtos
- Novos produtos são carregados automaticamente via `IntersectionObserver` (scroll infinito)

---

### Carrinho de Compras
As operações do carrinho são sincronizadas entre:
- Armazenamento local (localStorage), para funcionamento offline
- API backend, para persistência e checkout

Endpoints utilizados:
- GET /api/cart?clientId=...
- POST /api/cart
- PATCH /api/cart/:productId
- DELETE /api/cart
- DELETE /api/cart/:productId
- POST /api/cart/checkout

Um identificador único (`clientId`) é gerado e salvo localmente para manter a associação do carrinho entre sessões.

---

## Estratégia Offline e Resiliência

A aplicação segue uma abordagem **offline-first**.

### Catálogo de Produtos
- Produtos carregados com sucesso são armazenados em cache no localStorage
- Caso o backend fique indisponível:
  - Os produtos em cache continuam sendo exibidos
  - O usuário é informado sobre o uso de dados offline
  - A pesquisa passa a ser realizada localmente

### Carrinho de Compras
- As ações do carrinho sempre atualizam primeiro o armazenamento local
- A sincronização com o backend ocorre de forma oportunista
- Se o backend estiver indisponível:
  - O carrinho continua totalmente funcional
  - A sincronização é realizada assim que possível

O checkout exige conectividade com o backend. Em caso de falha, o usuário é notificado.

---

## Sistema de Pesquisa

O sistema de pesquisa combina estratégias **server-side** e **client-side**.

### Funcionamento
- A entrada do usuário é tratada com debounce (400ms)
- Quando online:
  - As buscas são enviadas para a API
- Quando offline:
  - A filtragem é realizada localmente nos produtos já carregados

Esse comportamento garante consistência e boa experiência mesmo sem conexão.

---

## Sistema de Notificações (Toasts)

A aplicação possui um sistema leve de notificações visuais (toasts).

### Tipos Suportados
- Sucesso
- Erro
- Informação

### Características
- Fechamento automático após curto período
- Cooldown para mensagens de erro, evitando spam
- Mensagens contextuais para:
  - Ações no carrinho
  - Problemas de conexão
  - Modo offline
  - Status do checkout

As notificações fornecem feedback contínuo sem interromper a navegação.

---

## Suporte a Múltiplos Idiomas (i18n)

A aplicação oferece suporte a dois idiomas:
- Português (pt)
- Inglês (en)

### Implementação
- As traduções são centralizadas em um objeto `translations`
- A preferência de idioma é persistida no localStorage
- A troca de idioma ocorre dinamicamente, sem recarregar a página

A solução é simples, mas facilmente extensível para novos idiomas.

---

## Destaques de UI e Interação

- Scroll infinito com `IntersectionObserver`
- Animações no carrinho para melhor feedback visual
- Limites de quantidade aplicados no frontend
- Estados visuais claros para carregamento, erro e listas vazias

---

## Considerações de Design

- Centralização da lógica em um único arquivo por simplicidade do POC
- Separação clara entre estado de UI e estado da aplicação
- Ênfase em resiliência e experiência do usuário
- Falhas no backend não quebram funcionalidades principais

---

## Objetivo
Este arquivo demonstra como uma aplicação React moderna pode:
- Continuar funcional em modo offline
- Degradar de forma controlada em falhas de rede
- Manter uma experiência de usuário previsível
- Integrar frontend e backend sem acoplamento rígido
