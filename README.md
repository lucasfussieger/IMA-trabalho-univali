# Parques Florestais — Unidades de Conservação

Este é um projeto acadêmico desenvolvido para a **UNIVALI**, no curso de **Análise e
Desenvolvimento de Sistemas (2026)**.

A ideia central do trabalho é **aplicar conceitos de persistência de dados** na prática:
modelar informações no banco, criar os relacionamentos entre as tabelas e fazer a
aplicação ler e gravar esses dados de verdade, em vez de usar informações "de mentira"
fixas no código.

## Sobre o que é o projeto

A aplicação mostra **unidades de conservação** (parques, reservas, estações
ecológicas, etc.). Para cada unidade dá pra ver:

- nome, imagem, data de criação e descrição;
- a **instituição** responsável por ela;
- os **municípios** onde ela está localizada;
- os **comentários/comunicações** que as pessoas enviaram sobre aquela unidade.

Qualquer pessoa pode também **enviar um novo comentário** para uma unidade, e ele é
guardado no banco de dados.

## Persistência de dados

O coração do trabalho é a parte de dados. Usamos o banco **PostgreSQL** para guardar
tudo. As tabelas e seus relacionamentos são:

- **instituicao** — uma instituição tem várias unidades (relação 1:N).
- **municipio** — uma unidade pode estar em vários municípios e um município pode ter
  várias unidades (relação N:M, resolvida pela tabela associativa **unidade_municipio**).
- **unidade_conservacao** — a unidade em si, ligada a uma instituição.
- **comunicacao** — os comentários enviados, cada um ligado a uma unidade (relação 1:N).

O arquivo [`schema.txt`](schema.txt) contém a estrutura completa dessas tabelas em SQL.

## Tecnologias usadas

- **Next.js** (React) para a interface e para as rotas de API.
- **PostgreSQL** como banco de dados (hospedado na Neon).
- **Tailwind CSS** para o estilo.
- **lucide-react** para os ícones.

## Como rodar

1. Instale as dependências:

   ```bash
   npm install
   ```

2. Crie um arquivo `.env` na raiz com a string de conexão do PostgreSQL:

   ```
   DATABASE_URL='postgresql://usuario:senha@host/banco?sslmode=require'
   ```

3. Crie as tabelas no banco usando o conteúdo de [`schema.txt`](schema.txt).

4. Suba o projeto em modo de desenvolvimento:

   ```bash
   npm run dev
   ```

5. Acesse [http://localhost:3000](http://localhost:3000).

## Autores

- André da Cunha Barbosa
- Lucas Fernandes Fussieger
- Carlos Eduardo Oliveira Rosa da Silva
