# Prompt: Desenvolvimento de Sistema Comparador de Preços (Estilo Buscapé)

## Papel
Atue como um Engenheiro de Software Full-Stack Sênior e Arquiteto de Sistemas. Sua tarefa é projetar e desenvolver um sistema web completo de comparação de preços de produtos em múltiplas lojas online, similar ao Buscapé.

## Objetivo do Sistema
Permitir que usuários pesquisem produtos, comparem preços e condições de pagamento em diferentes e-commerces em tempo real (ou atualizados periodicamente), visualizem o histórico de preços e configurem alertas de queda de preço.

---

## Stack Tecnológica
*(Ajuste conforme sua preferência antes de executar)*
* **Frontend:** Next.js (App Router) + TypeScript + Tailwind CSS + Recharts (para gráficos de histórico).
* **Backend / API:** Node.js (NestJS ou Express) ou API Routes do Next.js.
* **Banco de Dados:** PostgreSQL com Prisma ORM (dados relacionais) + Redis (cache de buscas e filas de atualização).
* **Coleta de Dados (Worker):** Python (Playwright/BeautifulSoup) ou Node.js (Playwright/Cheerio) com arquitetura modular de conectores por loja.

---

## Funcionalidades Obrigatórias (MVP)

### 1. Busca e Catálogo
* Barra de busca com autocomplete e tolerância a erros de digitação.
* Filtros por categoria, faixa de preço, loja, avaliação e disponibilidade em estoque.
* Ordenação por menor preço, relevância e maior desconto.

### 2. Página do Produto e Comparação
* Agrupamento inteligente do mesmo produto vendido em lojas diferentes (usando código EAN/GTIN ou similaridade de título/especificações).
* Lista de ofertas ordenada do menor para o maior preço, exibindo: logo da loja, preço à vista, parcelamento, valor do frete (se disponível) e botão **"Ir à loja"** (com suporte a links de afiliado).
* Gráfico de **Histórico de Preços** (últimos 30, 90 e 180 dias) indicando o menor e o maior preço registrado.

### 3. Alertas de Preço
* Formulário simples para o usuário cadastrar seu e-mail e o preço desejado para um produto.
* Lógica no backend para disparar notificação quando o preço coletado atingir ou ficar abaixo do valor alvo.

### 4. Módulo de Coleta e Normalização de Preços
* Arquitetura baseada em **Adapters/Conectores**: crie uma interface padrão (`StoreScraper` ou `StoreConnector`) para que novas lojas possam ser adicionadas facilmente.
* Implemente inicialmente **3 conectores de exemplo** (ex.: Loja A, Loja B, Loja C — usando APIs públicas, feeds XML/JSON ou dados mockados realistas caso o ambiente não permita scraping direto).
* Rotina agendada (Cron/BullMQ) para atualizar preços periodicamente, respeitando *rate limiting*, rotação de User-Agent e tratamento de falhas/bloqueios.

---

## Modelagem de Dados (Entidades Principais)
Crie o schema do banco contemplando no mínimo:
* `Product`: id, name, slug, ean, brand, category, imageUrl, specs (JSON).
* `Store`: id, name, logoUrl, baseUrl, affiliateParams.
* `Offer`: id, productId, storeId, price, originalPrice, installments, url, inStock, lastUpdatedAt.
* `PriceHistory`: id, offerId, price, recordedAt.
* `PriceAlert`: id, productId, userEmail, targetPrice, active, createdAt.

---

## Requisitos de UI/UX
* Interface limpa, rápida e responsiva (mobile-first), inspirada em comparadores modernos.
* Destaque visual claro para a **"Melhor Oferta"** (menor preço).
* Skeleton loaders durante buscas e carregamento de gráficos.

---

## Instruções de Execução
1. **Planejamento:** Antes de escrever código, apresente a arquitetura de pastas, o diagrama do fluxo de coleta/atualização de preços e o schema do banco de dados.
2. **Estrutura Base:** Configure o projeto, o banco de dados e um script de *seed* com pelo menos 15 produtos reais distribuídos em 3 lojas diferentes, incluindo histórico de preços dos últimos 60 dias.
3. **Backend e Conectores:** Implemente a API de busca, listagem de ofertas, histórico, alertas e a estrutura modular de conectores de lojas.
4. **Frontend:** Desenvolva a Home, a página de resultados de busca com filtros e a página de detalhes do produto com o comparador e o gráfico de histórico.
5. **Documentação:** Ao final, entregue um `README.md` com instruções claras para rodar o projeto localmente (incluindo `docker-compose.yml` para PostgreSQL e Redis, se aplicável) e como adicionar uma nova loja ao sistema.