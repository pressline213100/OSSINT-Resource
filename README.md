# OSINT 情報中台 (Intelligence Hub) - Hackathon MVP Guide

歡迎使用 OSINT 2026 黑客松專用的情報中台系統 MVP。本專案包含完整資料進口、自動實體抽取 (IP, Email, Domain, URL, Crypto Wallet)、TLP 評級管理、資料庫 Schema 及前後端關鍵程式碼。

---

## 📁 專案目錄結構

```text
.
├── database/
│   └── schema.sql             # PostgreSQL DDL 資料庫 Schema
├── backend/
│   ├── main.py                # Python FastAPI 單檔極速服務 (實體抽取 & 圖譜 API)
│   └── requirements.txt       # Python 依賴包列表
├── frontend/
│   └── components/
│       └── EntityExtractor.tsx# Next.js / React TSX 暗色 Cyber 實體標籤與編輯組件
└── README.md
```

---

## 🚀 快速啟動指南

### 1. 後端服務啟動 (Backend FastAPI)

```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```
- API 互動測試文件：[http://localhost:8000/docs](http://localhost:8000/docs)

### 2. 資料庫匯入 (PostgreSQL Schema)

將 `database/schema.sql` 匯入您的 PostgreSQL 資料庫：

```bash
psql -U your_user -d your_osint_db -f database/schema.sql
```

### 3. 前端組件整合 (Next.js + Tailwind CSS)

1. 將 `frontend/components/EntityExtractor.tsx` 放入 Next.js 專案。
2. 確保安裝 `lucide-react` 圖示庫：
   ```bash
   npm install lucide-react
   ```
3. 在頁面中引進使用：
   ```tsx
   import EntityExtractor from '@/components/EntityExtractor';
   
   export default function Page() {
     return <EntityExtractor />;
   }
   ```
