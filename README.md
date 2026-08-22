# StudIFF

Protótipo de sistema de agendamento de monitorias para o curso de Sistemas de Informação.

## Tecnologias

- Frontend: React + TypeScript + Vite + React Router
- Backend: Node.js + TypeScript + Express
- Persistência: arquivos JSON
- Autenticação: JWT + bcryptjs

## Requisitos

- Node.js 20 ou superior
- npm

## Como executar

Na raiz do projeto:

```bash
npm install
```

Em um terminal, rode o backend:

```bash
npm run dev:backend
```

Em outro terminal, rode o frontend:

```bash
npm run dev:frontend
```

Abra no navegador:

```text
http://localhost:5173
```

A API roda em:

```text
http://localhost:3333/api
```

## Usuários de demonstração

O backend cria estes usuários automaticamente na primeira execução:

| Perfil | E-mail | Senha |
| --- | --- | --- |
| Administrador | admin@studiff.com | Admin123! |
| Professor | professor@studiff.com | Professor123! |
| Monitor | monitor@studiff.com | Monitor123! |
| Aluno | aluno@studiff.com | Aluno123! |

Também é possível criar novos alunos pela tela de cadastro.

## Regras principais

- Cadastro público sempre cria um ALUNO.
- Somente ADMIN cadastra PROFESSOR.
- ADMIN e PROFESSOR podem cadastrar MONITOR.
- Aluno consulta disciplinas, monitores e horários e envia uma solicitação.
- Monitor aceita ou recusa a solicitação.
- Ao aceitar, o monitor informa o link externo da chamada.
- Ao recusar, o monitor informa o motivo.
- Alunos podem criar dúvidas nas disciplinas.
- Monitores vinculados à disciplina podem responder.

## Dados

Os arquivos ficam em `backend/data/`. Eles são criados automaticamente na primeira execução do backend.

Este armazenamento é propositalmente simples para o protótipo. Em uma versão futura, a camada de persistência pode ser substituída por PostgreSQL/MySQL.
