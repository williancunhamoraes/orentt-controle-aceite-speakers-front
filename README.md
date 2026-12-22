# Orentt | Controle de Aceite Speakers — Tela (front)

Tela do sistema **Controle de Aceite Speakers** (Angular 17.3, standalone components e signals).
A API fica no repositório `orentt-controle-aceite-speakers-back`.

## Rodar localmente

Pré-requisito: Node 20+ e a API rodando em http://localhost:8080 (veja o README do back).

```bash
npm install
npm start        # http://localhost:4200
```

A URL da API fica em `src/environments/environment.ts` (local) e `environment.prod.ts` (produção).

Build de produção: `npm run build` (saída em `dist/orentt-controle-aceite-speakers-front/browser`).

## Telas e perfis

| Tela                  | Quem acessa  | O que faz                                                                  |
|-----------------------|--------------|----------------------------------------------------------------------------|
| Login                 | todos        | e-mail e senha                                                             |
| Eventos / Participantes | todos      | viewer vê só os eventos liberados e em modo somente leitura               |
| Cadastro / Importação | admin        | cadastrar participante, importar planilha (.xlsx/.csv)                     |
| Liberação de acesso   | admin        | cria viewers com 1+ eventos, adiciona/revoga eventos, reenvia senha        |
| Usuários admin        | super admin  | cria e exclui administradores                                              |
| Minha conta           | todos        | pelo nome no cabeçalho: troca de senha                                     |

O token de sessão fica no `sessionStorage` (some ao fechar a aba). Os guards de rota só melhoram a navegação; quem
garante a segurança é a API.

## Publicar (GitHub Pages)

1. Em **Settings → Pages**, em *Source*, escolha **GitHub Actions**. (Em repositório privado, o Pages exige plano pago.)
2. Coloque a URL da API (Render) em `src/environments/environment.prod.ts` e faça push na `main`.
3. O workflow `frontend.yml` compila com o `base-href` igual ao nome do repositório e publica em
   `https://<usuario>.github.io/orentt-controle-aceite-speakers-front/`.

No back, `CORS_ORIGINS` deve ser `https://<usuario>.github.io` e `FRONTEND_URL` a URL completa acima.

## Versionamento

Branch → PR para a `main` → merge (publica sozinho). Releases por tag: `git tag v1.0.0 && git push origin v1.0.0`.
