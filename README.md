# olcar

**2026年12月31日 サービス終了。** 現行のコンテナは終了案内と既存ロゴだけを配信します。旧Nuxtアプリ、APIプロキシ、サイトマップ、画像プロキシ、管理画面は起動も配信もしません。旧ソースは履歴として保存します。

```sh
node --test shutdown/server.test.mjs
node shutdown/server.mjs
```

Cloud Run向けDockerfileは上記の終了専用サーバーだけを含みます。従来のデータやストレージは削除していません。

## 旧サービスの開発資料（履歴）

## Setup

Make sure to install the dependencies:

```bash
bun install
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
bun run dev
```

## Architecture

```mermaid
flowchart TB
    subgraph GCP["☁️ GCP"]
        subgraph App["🚀 Cloud Run"]
            FE["🖥️ Frontend Container<br/>Nuxt 3 / Vue 3 / TypeScript<br/>(Docker on Cloud Run)"]
            BE["🧩 Backend Container<br/>.NET 6 / C#<br/>(Docker on Cloud Run)"]
        end
        GCS["🗂️ Cloud Storage"]
        Scheduler["⏰ Cloud Scheduler"]
        CloudBuild["🏗️ Cloud Build"]
        Docker["🐳 Docker (Image Build)"]
    end

    User["👤 User"] --> FE
    FE --> BE

    subgraph Infra["🛠️ Infrastructure / Middleware"]
        subgraph ConoHa["🖥️ ConoHa VPS"]
            DB["🗄️ MySQL"]
            ES["🔎 Elasticsearch"]
        end
        PW["🤖 Playwright<br/>(SNS automation)"]
        OpenAI["💬 ChatGPT API"]
        GHA["🔁 GitHub Actions"]
    end

    Docker -.build/deploy.-> FE
    Docker -.build/deploy.-> BE
    GHA --> CloudBuild
    CloudBuild --> Docker

    BE --> DB
    BE --> ES
    DB <--> |Always sync| ES
    BE --> GCS
    BE --> OpenAI
    Scheduler --> BE
    PW --> BE
```