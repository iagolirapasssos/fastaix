# FastAIX Local Build Server

Servidor de compilação local Node.js para o **FastAIX Studio** integrado com o compilador **FAST-CLI** do Jewel ([github.com/jewelshkjony/fast-cli](https://github.com/jewelshkjony/fast-cli/)).

## Requisitos
- **Node.js** v16 ou superior ([nodejs.org](https://nodejs.org/))
- **JDK 8, 11 ou 17+**
- **Fast-CLI** instalado e acessível no PATH ([Instruções do Fast-CLI](https://github.com/jewelshkjony/fast-cli))

## Como Executar

### No Windows:
1. Dê um duplo clique no arquivo `run.bat`.
2. O script verificará o Node.js, instalará as dependências e iniciará o servidor na porta `3000`.
3. Abra o **FastAIX Studio** no navegador e conecte em `http://localhost:3000`.

### No Linux / macOS:
1. Abra o terminal nesta pasta.
2. Dê permissão e execute:
   ```bash
   chmod +x run.sh
   ./run.sh
   ```
3. O servidor estará rodando em `http://localhost:3000`.

## Endpoints da API
- `GET /health`: Verifica o status do servidor e a presença do FAST-CLI.
- `POST /api/compile`: Recebe os arquivos do projeto e executa `fast build`.
- `POST /api/clean`: Executa `fast clean`.
