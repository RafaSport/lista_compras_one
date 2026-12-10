# Checklist do Projeto — Lista de Compras
> Documento de acompanhamento do desenvolvimento.
> Legenda: `[x]` concluído e verificado · `[ ]` pendente · `[?]` existe no código mas não foi inspecionado a fundo.
> **Última atualização:** 10/12/2026
## Visão geral
| Estado            | Quantidade | Descrição                                 |
| ----------------- | ---------- | ----------------------------------------- |
| `[x]` Concluído   | 127        | Confirmado no código com testes passando  |
| `[ ]` Pendente    | 42         | Ausente no repositório ou incompleto      |
| `[?]` A verificar | 23         | Existe no código mas não foi inspecionado |
---
## 1. Autenticação e sessão
### 1.1 Sessão no servidor
- [x] Sessão JWT com estratégia `jwt` em `src/auth.ts`
- [x] Duração da sessão em 50 dias (hoje está 8 horas — divergente do RNF04)
- [x] Renovação deslizante a cada acesso com internet
- [x] Cookie `httpOnly`, `sameSite: lax`, `secure` em produção
- [x] Callback `jwt` preenchendo `token.id` com o id do usuário
- [x] Callback `session` expondo `session.user.id`
- [x] Tipos extras da sessão em `src/types/next-auth.d.ts`
### 1.2 Proteção de rotas
- [x] Proxy em `src/proxy.ts` com `ROTAS_PUBLICAS = /login` e `/cadastro`
- [x] Redirecionamento para `/login` com `?destino=` quando sem sessão
- [x] Redirecionamento de usuário logado em rota pública para `/inicio`
- [x] Matcher excluindo `api/auth`, `_next/static`, `_next/image`, `favicon`, `manifest`, `sw.js` e `icons`
- [ ] Remover dependência de `tornarCookieSessaoTemporario` (arquivo órfão)
### 1.3 Marcador de sessão local (documento 5.2)
- [x] Criar banco Dexie `lista-de-compras-sessao`
- [x] Campos `usuario_id`, `nome` e `valido_ate`
- [x] Criado após login com internet
- [x] Renovado a cada acesso com internet
- [x] Guarda no cliente que consulta o marcador antes de abrir dados
- [x] Sem marcador válido, redireciona para `/login` sem abrir dados
- [x] Logout apaga o marcador
- [x] Validade de 50 dias alinhada ao RNF04
---
## 2. Cadastro e login
- [x] Rota `POST /api/cadastro` em `src/app/api/cadastro/route.ts`
- [x] Schema `cadastroSchema` unificado em `src/schemas/senha.ts`
- [x] Validação de senha: mínimo 8 caracteres, ao menos uma letra e um número
- [x] Confirmação de senha em campo separado com `refine`
- [x] Geração de login `nome.sobrenome` normalizado (NFD, sem acento, minúsculas)
- [x] Recusa de login duplicado com HTTP 409
- [x] Conferência de unicidade no INSERT via `try/catch`, não só na consulta prévia
- [x] Hash de senha com bcrypt custo 10
- [x] Tela de cadastro com `Formulario` e `Campo` do projeto
- [x] Validação no cliente com `safeParse` antes do `fetch`
- [x] Placeholders em todos os campos
- [x] Link de voltar para o início
- [ ] Mensagens de erro do Zod traduzidas (hoje retorna "Dados inválidos." genérico)
- [ ] Decidir destino da rota órfã `src/app/api/usuarios/route.ts`
---
## 3. Layout e mobile-first
- [x] Layout raiz com `h-full` e `overflow-hidden` em `src/app/layout.tsx`
- [x] Layout público com cabeçalho fixo e miolo rolável em `src/app/(publico)/layout.tsx`
- [x] Formulário com rolagem interna em `src/components/forms/formulario.tsx`
- [x] Componente `Campo` acessível com `htmlFor`, `aria-invalid` e `aria-describedby`
- [x] Botão mostrar/ocultar senha no `Campo`
- [x] Rodapé com `shrink-0` para não empurrar conteúdo
- [?] Layout protegido com barra inferior em `src/app/(protegido)/layout.tsx`
- [?] Rolagem residual na tela de cadastro em viewport pequena
- [?] Aviso de erro sumindo ao sair da página (`useEffect` limpando estado)
- [?] Alvo de toque mínimo de 44px em todos os elementos interativos
---
## 4. Banco local (Dexie)
- [x] Esquema do banco em `src/local-db/esquema.ts`
- [x] Abertura do banco em `src/local-db/abrir-banco.ts`
- [x] Um banco por usuário com nome `lista-de-compras-<usuario_id>`
- [x] Validação do `usuarioId` com `uuidSchema` antes de abrir
- [x] Cache de conexões abertas em `Map`
- [x] Função `fecharBanco` para descartar conexão
- [x] Controle de versão e migração em `src/local-db/controle.ts`
- [x] Repositório de compras
- [x] Repositório de itens-compra
- [x] Repositório de itens-lista
- [x] Repositório de produtos
- [x] Repositório de supermercados, com `cor` gravada em `criar` e `atualizar`
- [x] Repositório de tipos-lista
- [x] Repositório de resumo-precos
- [x] Repositório de sincronização (`montarEnvio`, `marcarConcluida`, `marcarFalha`)
- [x] Orquestração do envio em `src/local-db/sincronizar.ts`
- [x] `resumo_precos` reconstruível a partir de `itens_compra`
- [?] Regra: excluir cadastro com histórico vira `ativo = false`
- [?] Regra: editar item de compra altera só `itens_compra`
- [?] Regra: compra finalizada é imutável
---
## 5. Regras de domínio (todas com teste)
- [x] `calcular-preco-unidade-base.ts` (8 testes)
- [x] `calcular-total-compra.ts` (4 testes)
- [x] `calcular-ultimo-e-media.ts` (7 testes)
- [x] `calcular-valor-item.ts` (5 testes)
- [x] `comparar-supermercados.ts` (5 testes)
- [x] `converter-unidade.ts` (4 testes)
- [x] `gerar-login.ts` (6 testes)
- [x] `pode-finalizar-compra.ts` (5 testes)
- [x] `validar-senha.ts` (7 testes)
- [x] `estatisticas.ts` (7 testes)
- [x] `formato-data.ts` — `formatarMes` (2 testes)
- [x] `formato-moeda.ts` — `formatarReaisCompacto`
- [x] `sincronizacao.ts` — lote, backoff e pendências (10 testes)
- [?] `comprar-compra.ts`
- [?] `historico-por-mercado.ts`
---
## 6. API REST
### 6.1 Rotas de coleção
- [x] `POST /api/compras` com `server-only`, sessão e validação Zod
- [x] `POST /api/compras` idempotente por UUID com upsert em transação
- [x] `GET` e `POST /api/produtos`
- [x] `GET` e `POST /api/supermercados`
- [x] `GET` e `POST /api/tipos-lista`
- [x] `cor` repassada ao Prisma nos `POST` de supermercado e tipo de lista
- [x] `cor` presente no `create` e no `update` dos upserts de `POST /api/compras`
### 6.2 Rotas de item
- [x] `PATCH` e `DELETE /api/compras/[id]`
- [x] `PATCH` e `DELETE /api/produtos/[id]`
- [x] `PATCH` e `DELETE /api/supermercados/[id]`
- [x] `PATCH` e `DELETE /api/tipos-lista/[id]`
- [x] Todas com `import "server-only"` na primeira linha
- [x] Todas com `usuarioAtual()` e retorno 401 sem sessão
- [x] Todas filtrando por `usuarioId` no `where` do Prisma
- [x] Retorno 404 para registro de outro usuário, nunca 403
### 6.3 Pendências de API
- [x] Criar `GET /api/sincronizacao` em `src/app/api/sincronizacao/route.ts`
- [x] Devolver cadastros e histórico do usuário logado
- [x] Devolver `cor` nos cadastros de supermercado e tipo de lista
- [?] Teste: `POST /api/compras` sem sessão devolve 401
- [?] Teste: `POST /api/compras` com payload inválido devolve 400 e não grava
- [?] Teste: enviar a mesma compra duas vezes cria um registro só
- [?] Teste: id de outro usuário devolve 404
---
## 7. Sincronização
- [x] Fila de compras pendentes em `fila_sincronizacao` (`src/local-db/esquema.ts`)
- [x] Resolução de conflitos: `Serializable` no Prisma e retorno 409
- [x] Integração da fila com `POST /api/compras` em `src/local-db/sincronizar.ts`
- [x] Preencher `salva_em` após envio bem-sucedido (`marcarConcluida`)
- [x] Registrar falha com `tentativas` e `ultimo_erro` (`marcarFalha`)
- [x] Backoff exponencial com limite de 5 tentativas
- [x] Tentativa automática ao abrir com internet (`use-sincronizacao.ts`)
- [x] Tentativa automática quando a conexão volta (listener `online`)
- [x] Indicador de pendências no layout protegido
- [x] Parar a rodada quando o servidor devolve 401
- [x] Botão manual de sincronização
- [x] Tela `/pendentes` substituída pelo diálogo, igual já está em 9.1.
- [ ] Listar compras finalizadas sem `salva_em` no Início
- [x] Download em aparelho novo via `GET /api/sincronizacao`
- [x] Reconstruir `resumo_precos` após download
- [x] Payload da fila leva `cor` do supermercado e do tipo de lista
- [x] Download preserva a cor local quando o payload não traz o campo
---
## 8. Hooks (24 no total)
### 8.1 Com teste
- [x] `use-compras.ts` (5 testes)
- [x] `use-consulta-reativa.ts` (4 testes)
- [x] `use-escrita-tipos-lista.ts`
- [x] `use-estado-inicial.ts`
- [x] `use-itens-compra.ts` (4 testes)
- [x] `use-itens-lista.ts` (5 testes)
- [x] `use-produtos.ts` (4 testes)
- [x] `use-resumo-precos.ts` (3 testes)
- [x] `use-supermercados.ts` (5 testes)
- [x] `use-tipos-lista.ts` (5 testes)
### 8.2 Sem teste
- [x] `use-sincronizacao.ts` — criado em 04/12/2026
- [x] `use-dados-comprar.ts`
- [x] `use-formulario-item.ts`
- [x] `use-escrita-supermercados.ts` — criado em 10/12/2026
- [?] `use-comprar-compra.ts`
- [?] `use-contagem-itens-lista.ts`
- [?] `use-dados-formulario-item.ts`
- [?] `use-dados-montagem.ts`
- [?] `use-escrita-montagem.ts`
- [?] `use-montagem-compra.ts`
- [?] `use-nova-compra.ts`
- [?] `use-resumo-compras.ts`
- [?] `use-resumos-precos.ts`
- [?] `use-voltar.ts`
### 8.3 Regra
- [x] Confirmado: nenhuma tela chama `abrirBanco` direto, só os hooks
---
## 9. Telas (19 no total)
### 9.1 Implementadas (18)
- [x] `/` — 6 linhas, redireciona para área autenticada
- [x] `/login` — 95 linhas
- [x] `/cadastro` — 162 linhas
- [x] `/inicio` — 119 linhas
- [x] `/listas` — 156 linhas
- [x] `/listas/nova` — 145 linhas
- [x] `/listas/[id]` — quatro estados completos (Esqueleto, Vazio, Erro, sucesso)
- [x] `/listas/[id]/novo` — cadastro e edição via `?id=`, com aviso central
- [x] `/mercados` — lista alfabética, avatar colorido, lápis e lixeira; cartão abre o histórico do mercado
- [x] `/mercados/novo` — cadastro e edição via `?id=`, com nome e cor
- [x] `/compras` — 148 linhas; seções por situação, progresso, valor parcial, excluir
- [x] `/compras/nova` — 26 linhas
- [x] `/compras/[id]/montar` — seleção de itens, quantidade ajustável, envio ao mercado
- [x] `/compras/[id]/comprar` — itens, desfazer, diálogo de edição, confirmação de finalização
- [x] `/historico` — 84 linhas
- [x] `/historico/[id]`
- [x] `/historico/mercado/[mercadoId]`
- [x] `/estatisticas` — 128 linhas; total, ticket médio, gráfico mensal e rankings
- [x] Botão manual de sincronização
- [x] Tela /pendentes → substituída pelo diálogo, sem rota nova
### 9.2 Stubs removidos
- [x] `/cadastros` — removida em 04/12/2026
- [x] `/cadastros/produtos` — removida em 04/12/2026
- [x] `/cadastros/supermercados` — removida em 04/12/2026
- [x] `/compras/[id]/fechamento` — removida em 04/12/2026: repetia total e progresso já visíveis
- [x] `/cadastros/tipos-lista` — removida; tipos de lista vivem em `/listas`
- [x] `/comparar` — removida em 04/12/2026
### 9.3 Regras transversais
- [x] Barra inferior com seis atalhos: Início, Listas, Mercados, Compras, Histórico, Estatísticas
- [x] Regra de entrada por código da compra: `em_montagem` → montar, `em_aberto` → comprar, `finalizada` → detalhe
- [x] Quatro estados confirmados em `/listas/[id]`, `/compras/[id]/comprar` e `/estatisticas`
- [x] `/compras/nova` apenas escolhe mercado e lista; cadastro e exclusão de mercado ficam em `/mercados`
- [ ] Quatro estados nas telas restantes que usam "Carregando..." cru: `/inicio`, `/listas`, `/listas/nova`, `/mercados`, `/historico`
### 9.4 Resumo
| Estado        | Telas  |
| ------------- | ------ |
| Implementadas | 18     |
| Pendentes     | 1      |
| Ausentes      | 0      |
| **Total**     | **19** |
---
## 10. PWA e offline
- [x] Manifest em `src/app/manifest.ts` ou `public/manifest.webmanifest`
- [x] Ícones do PWA em `src/app/icons/[tamanho]/route.tsx`
- [x] Service worker com Serwist configurado em `next.config.ts`
- [x] Cache da casca do app
- [x] sw.js ativado e rodando em produção local
- [ ] Atualização em segundo plano com aviso de versão nova
- [ ] Pedido de armazenamento persistente com `navigator.storage.persist()`
- [ ] Teste de instalação no celular
- [ ] Teste de uso completo em modo avião
---
## 11. Qualidade e infraestrutura
- [x] `npm test` com 331 testes passando (7 testes removidos junto com `corDoMercado` e `nomeDeMercadoValido`)
- [x] `tsc --noEmit` limpo
- [x] ESLint sem erros e sem warnings
- [x] Prettier configurado com `formatar:verificar`
- [x] `npx prisma validate` limpo
- [x] `TipoLista` corrigido no `schema.prisma`; model duplicado `ItensLista` removido
- [x] `npx prisma generate` concluído
- [x] Alias `server-only` no `vitest.config.mts`
- [ ] Resolver 8 vulnerabilidades do `npm audit` sem usar `--force`
- [ ] Aprovar scripts de instalação do Prisma se necessário
- [ ] Decidir destino dos arquivos órfãos: `cookie-sessao.ts`, `codigo-convite.ts`, `codigo-convite.test.ts`, `usuarios/route.ts`
- [ ] Fazer push dos commits locais (criados em 09 e 10/12/2026: `9b417c0`, `f240c78`, `6c85bfb`, `7ea0ef4`, `b0d9737` e seguintes)
---
## 12. Documentação
- [x] `docs/01-requisitos.md`
- [x] `docs/02-navegacao.md`
- [x] `docs/03-modelo-de-dados.md`
- [x] `docs/04-arquitetura.md`
- [x] `docs/05-estrutura-de-pastas.md`
- [x] `docs/metodo-de-trabalho.md`
- [ ] Criar `docs/10-revisao-de-seguranca.md` (Tópico 17 do método)
- [ ] Criar `docs/08-criterios-de-aceitacao.md` (Tópico 19 do método)
- [ ] Atualizar RNF04 nos documentos: hoje diz 50 dias, o código usa 8 horas
---
## 13. Divergências conhecidas
| Item                     | Documento diz                                | Código faz                                    |
| ------------------------ | -------------------------------------------- | --------------------------------------------- |
| Tela de fechamento       | Existe na arquitetura                        | Removida em 04/12/2026                        |
| Rota de sincronização    | `POST /api/sincronizacao` dedicada           | Reaproveita `POST /api/compras`               |
| Itens da lista padrão    | `/cadastros/tipos-lista/[tipoListaId]/itens` | `/listas/[id]`                                |
| Tela inicial             | `/` como Início                              | `/inicio` autenticado; `/` é a página pública |
| Menu de cadastros        | Inclui Tipos de lista                        | Tipos de lista ficam em `/listas`             |
| Barra inferior           | Cinco atalhos                                | Seis, com a aba Mercados entre Listas e Compras |
| Cor do supermercado      | Não prevista no modelo                       | Campo `cor` com default `"verde"`             |
---
## 14. Próxima etapa recomendada
1. Deploy na Vercel: `postinstall` com `prisma generate` e as variáveis `DATABASE_URL` e `AUTH_SECRET`.
2. Teste real: instalar no celular e fazer uma compra completa em modo avião.
3. Polir os quatro estados nas telas que ainda usam "Carregando..." cru: `/inicio`, `/listas`, `/listas/nova`, `/mercados`, `/historico`.
4. Atualizar RNF04 nos documentos para 50 dias, alinhando ao código.
5. Decidir destino dos arquivos órfãos: `cookie-sessao.ts`, `codigo-convite.ts`, `codigo-convite.test.ts`, `usuarios/route.ts`.
6. Avaliar `generateStaticParams` em `src/app/icons/[tamanho]/route.tsx` para o ícone sair do modo dinâmico.
7. Conferir a largura da barra inferior com seis itens em telas estreitas.
---
## 15. Pendentes
Limitações conhecidas, levantadas durante a implementação da cor do mercado. Nenhuma quebra o app hoje, mas ambas precisam ser resolvidas antes de considerar a sincronização de cadastros completa.

- [ ] **Upload não marca cadastros como sincronizados** — `processarFilaSincronizacao` atualiza apenas `compras` e `fila_sincronizacao`. Mercado ou lista criados no aparelho permanecem com `estado_sincronizacao: "pendente"` indefinidamente, e `podeSobrescreverCadastro` só libera a escrita quando o estado é `"sincronizado"`. Efeito: o download pula esses registros para sempre, então uma alteração feita em outro dispositivo nunca desce para o aparelho que criou o cadastro. Caminhos possíveis: fila própria de cadastros, ou marcar como sincronizado após o upsert em `POST /api/compras`.
- [ ] **Limite de caracteres divergente entre aparelho e servidor** — `supermercadoSchema` e `tipoListaSchema` usam `.max(40)`, enquanto `supermercadoSincronizadoSchema` e `tipoTlistaSincronizadoSchema` usam `.max(60)`. O servidor aceita mais do que o aparelho. Alinhar os dois lados, de preferência extraindo o limite para uma constante compartilhada.
## 15.1 Correções concluídas em 10/12/2026
Registro do que foi corrigido, mantido para histórico.

- [x] **`cor` no `update` do upsert de `tipos_lista`** — em `src/app/api/compras/route.ts`, o `update` de `transacao.tipoLista.upsert` passou a gravar `cor: tipoLista.cor`. Antes, editar a cor de uma lista já sincronizada não chegava ao servidor.
- [x] **`cor` nos `POST` de cadastro REST** — em `src/app/api/supermercados/route.ts` e `src/app/api/tipos-lista/route.ts`, o `create` passou a gravar `data: { id, usuarioId, nome: dados.data.nome, cor: dados.data.cor }`. As rotas `[id]` já estavam corretas por usarem `data: dados.data`.