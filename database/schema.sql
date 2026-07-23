-- =============================================================================
-- OSINT 情報中台 (Intelligence Hub) - PostgreSQL DDL Schema
-- OSINT 2026 Hackathon MVP Database Definition
-- =============================================================================

-- 啟動 UUID 擴充功能
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- -----------------------------------------------------------------------------
-- 1. data_sources (情報來源表)
-- 記錄資料來源類型、TLP 情報評級 (WHITE/GREEN/AMBER/RED) 與上傳者資訊
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS data_sources (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL,
    source_type VARCHAR(50) NOT NULL, -- 'CSV', 'JSON', 'TXT', 'PDF', 'URL', 'IP'
    source_url TEXT,
    tlp_rating VARCHAR(10) NOT NULL DEFAULT 'TLP:GREEN' 
        CHECK (tlp_rating IN ('TLP:WHITE', 'TLP:GREEN', 'TLP:AMBER', 'TLP:RED')),
    uploader VARCHAR(100) NOT NULL DEFAULT 'analyst_system',
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------------------------------
-- 2. raw_records (原始紀錄表)
-- 儲存 ingested 進來的原始文本、JSON 物件或檔案解析文字與相關 Metadata
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS raw_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_id UUID NOT NULL REFERENCES data_sources(id) ON DELETE CASCADE,
    content TEXT NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------------------------------
-- 3. entities (抽取的 OSINT 實體表)
-- 獨立記錄所有標準化的 IP, Email, Domain, BTC 錢包等實體，維護唯一鍵與出現頻率
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS entities (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    value VARCHAR(512) NOT NULL UNIQUE,
    entity_type VARCHAR(50) NOT NULL, -- 'IP', 'EMAIL', 'DOMAIN', 'URL', 'CRYPTO_WALLET', 'PHONE', 'USERNAME'
    confidence_score NUMERIC(3, 2) NOT NULL DEFAULT 1.00 CHECK (confidence_score >= 0 AND confidence_score <= 1.00),
    occurrence_count INT NOT NULL DEFAULT 1,
    first_seen TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    last_seen TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- -----------------------------------------------------------------------------
-- 4. entity_relationships (實體關聯表)
-- 紀錄雙向/單向實體網路圖譜 (Nodes & Edges)，支援 Graph 視覺化匯出
-- -----------------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS entity_relationships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    source_entity_id UUID NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
    target_entity_id UUID NOT NULL REFERENCES entities(id) ON DELETE CASCADE,
    relationship_type VARCHAR(50) NOT NULL DEFAULT 'CO_OCCURRED', -- 'RESOLVES_TO', 'COMMUNICATES_WITH', 'OWNED_BY', 'CO_OCCURRED'
    raw_record_id UUID REFERENCES raw_records(id) ON DELETE SET NULL,
    weight INT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_entity_link UNIQUE (source_entity_id, target_entity_id, relationship_type),
    CONSTRAINT prevent_self_loop CHECK (source_entity_id <> target_entity_id)
);

-- -----------------------------------------------------------------------------
-- 效能優化索引 (Indexes)
-- -----------------------------------------------------------------------------
CREATE INDEX IF NOT EXISTS idx_data_sources_tlp ON data_sources(tlp_rating);
CREATE INDEX IF NOT EXISTS idx_raw_records_source ON raw_records(source_id);
CREATE INDEX IF NOT EXISTS idx_entities_type ON entities(entity_type);
CREATE INDEX IF NOT EXISTS idx_entities_value ON entities(value);
CREATE INDEX IF NOT EXISTS idx_relationships_source ON entity_relationships(source_entity_id);
CREATE INDEX IF NOT EXISTS idx_relationships_target ON entity_relationships(target_entity_id);
CREATE INDEX IF NOT EXISTS idx_raw_records_metadata_gin ON raw_records USING GIN (metadata);

-- -----------------------------------------------------------------------------
-- 自動更新 last_seen 時間戳記之 Trigger
-- -----------------------------------------------------------------------------
CREATE OR REPLACE FUNCTION update_entity_last_seen()
RETURNS TRIGGER AS $$
BEGIN
    NEW.last_seen = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trg_update_entity_last_seen
    BEFORE UPDATE ON entities
    FOR EACH ROW
    EXECUTE FUNCTION update_entity_last_seen();
