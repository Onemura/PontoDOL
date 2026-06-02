# PontoDOL

Plataforma de registro de doações — Next.js 14 + Supabase + TypeScript + Tailwind CSS.

> **Aviso:** Todos os valores monetarios exibidos no sistema sao puramente exemplificativos, sem lastro financeiro real.

## Configuracao

### 1. Clonar e instalar dependencias
```bash
npm install
```

### 2. Configurar variaveis de ambiente
```bash
cp .env.example .env.local
```
Preencha `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_ANON_KEY`
com os dados do seu projeto Supabase.

### 3. Configurar banco de dados
Execute o conteudo de `supabase_schema.sql` no **SQL Editor** do Supabase.

### 4. Rodar o projeto
```bash
npm run dev
```
Acesse: http://localhost:3000

## Estrutura de pastas

```
app/
  (auth)/
    login/page.tsx
    register/page.tsx
    forgot-password/page.tsx
  (dashboard)/
    layout.tsx
    page.tsx
  layout.tsx
  globals.css
  page.tsx
lib/
  supabase.ts
middleware.ts
supabase_schema.sql
.env.example
```

## Funcionalidades

- Autenticacao completa (login, cadastro, recuperacao de senha)
- Dashboard com CRUD de doacoes
- Filtro por tipo de beneficiario
- Resumo do total registrado em tempo real
- Optimistic UI com reversao de estado em caso de falha
- Row Level Security no Supabase
