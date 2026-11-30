# 💰 ComparaPreço — Comparador de Preços

Sistema web de comparação de preços de produtos em múltiplas lojas online, inspirado no Buscapé. Permite buscar produtos, comparar preços e condições de pagamento, visualizar histórico de preços e configurar alertas de queda de preço.

![Next.js](https://img.shields.io/badge/Next.js-14-black)
![TypeScript](https://img.shields.io/badge/TypeScript-5.5-blue)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-3.4-38bdf8)
![Prisma](https://img.shields.io/badge/Prisma-5.20-2D3748)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-336791)

## 🚀 Funcionalidades

- **Busca com Autocomplete** — barra de busca inteligente com sugestões em tempo real
- **Filtros avançados** — por categoria, marca, loja, faixa de preço e disponibilidade
- **Ordenação** — por menor preço, maior preço, relevância e maior desconto
- **Comparação de ofertas** — mesmo produto em diferentes lojas, lado a lado
- **Histórico de preços** — gráfico interativo com dados dos últimos 30, 90 e 180 dias
- **Alertas de preço** — cadastre seu e-mail e receba notificação quando o preço cair
- **Destaque "Melhor Oferta"** — a melhor oferta é destacada visualmente
- **Links de afiliado** — botão "Ir à loja" com suporte a parâmetros de afiliado
- **Coleta modular** — arquitetura de conectores para adicionar novas lojas facilmente
- **Interface responsiva** — mobile-first com skeleton loaders

## 📋 Pré-requisitos

- [Node.js](https://nodejs.org/) 18+ 
- npm (incluso com Node.js) ou [pnpm](https://pnpm.io/)/yarn
- [Docker](https://www.docker.com/) e Docker Compose (para PostgreSQL e Redis)

## ⚡ Início Rápido

### 1. Clone e instale as dependências

```bash
cd MARKETPLACE
npm install
```

### 2. Suba os serviços (PostgreSQL + Redis)

```bash
docker-compose up -d
```

Isso iniciará:
- **PostgreSQL** na porta `5432` (user: `comparapreco`, password: `comparapreco`)
- **Redis** na porta `6379`

### 3. Configure o banco de dados

```bash
# Gerar o Prisma Client e aplicar o schema
npm run db:generate
npm run db:push

# Popular com dados de exemplo (15 produtos, 3 lojas, 60 dias de histórico)
npm run db:seed
```

### 4. Inicie o servidor de desenvolvimento

```bash
npm run dev
```

Acesse: **http://localhost:3000**

## 🏗️ Arquitetura

```
MARKETPLACE/
├── docker-compose.yml          # PostgreSQL + Redis
├── prisma/
│   ├── schema.prisma           # Modelagem do banco
│   └── seed.ts                 # Dados de exemplo
├── src/
│   ├── app/
│   │   ├── page.tsx            # Home (hero + destaques)
│   │   ├── busca/page.tsx      # Resultados com filtros
│   │   ├── produto/[slug]/     # Detalhes + comparador
│   │   └── api/                # API Routes
│   │       ├── products/       # CRUD produtos + ofertas + histórico
│   │       ├── search/         # Autocomplete
│   │       ├── alerts/         # Alertas de preço
│   │       └── stores/         # Lojas
│   ├── components/             # UI Components
│   ├── lib/                    # Prisma, Redis, utils
│   ├── types/                  # TypeScript types
│   └── workers/
│       ├── connectors/         # Conectores por loja
│       │   ├── base.ts         # Interface StoreConnector
│       │   ├── loja-a.ts       # TechStore (mock)
│       │   ├── loja-b.ts       # MegaShop (mock)
│       │   └── loja-c.ts       # SuperOfertas (mock)
│       ├── collector.ts        # Orquestrador de coleta
│       └── scheduler.ts        # Cron de atualização
```

## 🏪 Como Adicionar uma Nova Loja

A arquitetura usa o padrão **Adapter/Connector**. Para adicionar uma nova loja:

### 1. Crie o conector

Crie um novo arquivo em `src/workers/connectors/nova-loja.ts`:

```typescript
import type { StoreConnector, ScrapedProduct } from './base';

export class NovaLojaConnector implements StoreConnector {
  storeId = 'nova-loja';
  storeName = 'Nova Loja';

  async fetchProducts(options?: { query?: string; category?: string }): Promise<ScrapedProduct[]> {
    // Implemente a lógica de scraping ou chamada de API aqui
    // Retorne os produtos normalizados no formato ScrapedProduct
    return [];
  }

  async fetchProduct(identifier: string): Promise<ScrapedProduct | null> {
    // Busca de um produto específico por EAN ou URL
    return null;
  }

  async healthCheck(): Promise<boolean> {
    // Verifique se o site/API está acessível
    return true;
  }
}
```

### 2. Registre o conector

Em `src/workers/collector.ts`, importe e adicione o conector ao array:

```typescript
import { NovaLojaConnector } from './connectors/nova-loja';

const connectors: StoreConnector[] = [
  new LojaAConnector(),
  new LojaBConnector(),
  new LojaCConnector(),
  new NovaLojaConnector(), // ← adicione aqui
];
```

### 3. Adicione a loja no banco

Insira a nova loja no seed ou diretamente no banco:

```sql
INSERT INTO "Store" (id, name, "logoUrl", "baseUrl", "affiliateParams")
VALUES ('nova-loja-id', 'Nova Loja', 'https://...logo.png', 'https://novaloja.com', '?ref=comparapreco');
```

## 🔧 Scripts Disponíveis

| Script | Descrição |
|---|---|
| `npm run dev` | Inicia o servidor de desenvolvimento |
| `npm run build` | Build de produção |
| `npm start` | Inicia o servidor de produção |
| `npm run db:generate` | Gera o Prisma Client |
| `npm run db:push` | Aplica o schema no banco |
| `npm run db:seed` | Popula o banco com dados de exemplo |
| `npm run db:studio` | Abre o Prisma Studio (UI do banco) |

## 🗄️ Modelagem de Dados

| Entidade | Descrição |
|---|---|
| **Product** | Produto com nome, slug, EAN, marca, categoria, specs |
| **Store** | Loja com nome, logo, URL base, parâmetros de afiliado |
| **Offer** | Oferta: liga um produto a uma loja com preço, estoque, parcelas |
| **PriceHistory** | Registro histórico de preço de uma oferta |
| **PriceAlert** | Alerta: e-mail do usuário + preço alvo para um produto |

## 🔄 Worker de Coleta

Para executar a coleta manual de preços:

```bash
npx tsx src/workers/collector.ts
```

Para iniciar o scheduler (coleta automática a cada 6 horas):

```bash
npx tsx src/workers/scheduler.ts
```

## 📡 API Endpoints

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/products` | Busca/listagem com filtros e paginação |
| GET | `/api/products/[id]` | Detalhes de um produto |
| GET | `/api/products/[id]/offers` | Ofertas de um produto |
| GET | `/api/products/[id]/history` | Histórico de preços |
| GET | `/api/search/autocomplete` | Autocomplete da busca |
| POST | `/api/alerts` | Criar alerta de preço |
| GET | `/api/alerts?email=...` | Listar alertas de um usuário |
| GET | `/api/stores` | Listar lojas |

## 🛠️ Tecnologias

- **Next.js 14** (App Router) — Framework React com SSR
- **TypeScript** — Tipagem estática
- **Tailwind CSS** — Estilização utility-first
- **Recharts** — Gráficos de histórico de preços
- **Prisma** — ORM type-safe para PostgreSQL
- **PostgreSQL** — Banco de dados relacional
- **Redis** — Cache de buscas (graceful fallback se indisponível)
- **Docker Compose** — Orquestração de serviços

## 📄 Licença

Este projeto é de uso educacional/demonstrativo.
