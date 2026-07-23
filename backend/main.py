"""
OSINT 情報中台 (Intelligence Hub) - Backend Core Service
OSINT 2026 Hackathon MVP - Python FastAPI Single-File Backend Execution

此程式碼可直接執行：
    uvicorn main:app --reload --port 8000
"""

import re
import uuid
import datetime
from typing import List, Dict, Any, Optional
from pydantic import BaseModel, Field
from fastapi import FastAPI, UploadFile, File, Form, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware

# =============================================================================
# FastAPI 應用程式初始化與 CORS 配置
# =============================================================================
app = FastAPI(
    title="OSINT 2026 Intelligence Hub API",
    description="情報中台核心 API：支援多格式資料進口、自動實體抽取、TLP 評級與圖譜關聯輸出",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # 黑客松極速開發配置
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# =============================================================================
# 高效能正則表達式引擎 (OSINT 核心特徵標籤)
# =============================================================================
REGEX_PATTERNS = {
    "IP": re.compile(
        r'\b(?:(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\.){3}(?:25[0-5]|2[0-4][0-9]|[01]?[0-9][0-9]?)\b'
    ),
    "EMAIL": re.compile(
        r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b'
    ),
    "URL": re.compile(
        r'https?://(?:www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b(?:[-a-zA-Z0-9()@:%_\+.~#?&//=]*)'
    ),
    "DOMAIN": re.compile(
        r'\b(?:[a-zA-Z0-9](?:[a-zA-Z0-9-]{0,61}[a-zA-Z0-9])?\.)+(?:com|org|net|gov|edu|io|co|cc|info|biz|me|tw|cn|ru|uk|de|jp|us|xyz|tech)\b'
    ),
    "CRYPTO_WALLET": re.compile(
        r'\b(?:[13][a-km-zA-HJ-NP-Z1-9]{25,34}|bc1[qpzry9x8gf25el34a23hk5j4ndlu706d45w6s2e]{38,59})\b'
    ),
}

# =============================================================================
# Pydantic 資料模型定義 (Data Transfer Objects)
# =============================================================================
class EntityItem(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    value: str
    entity_type: str
    confidence: float = 1.0
    count: int = 1

class RelationshipItem(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    source: str
    target: str
    relationship_type: str = "CO_OCCURRED"
    weight: int = 1

class UploadRequest(BaseModel):
    text_content: Optional[str] = None
    source_name: str = "Manual Upload"
    source_type: str = "TXT"
    tlp_rating: str = "TLP:GREEN"
    uploader: str = "analyst_alpha"

class UploadResponse(BaseModel):
    status: str
    source_id: str
    record_id: str
    extracted_entities: List[EntityItem]
    relationships: List[RelationshipItem]
    processed_at: str

class GraphNode(BaseModel):
    id: str
    label: str
    type: str
    count: int

class GraphEdge(BaseModel):
    id: str
    source: str
    target: str
    label: str
    weight: int

class GraphResponse(BaseModel):
    nodes: List[GraphNode]
    edges: List[GraphEdge]

# =============================================================================
# 記憶體資料庫快取 (Hackathon In-Memory Storage & Demo Sandbox)
# =============================================================================
DB_DATA_SOURCES: Dict[str, Dict] = {}
DB_RAW_RECORDS: Dict[str, Dict] = {}
DB_ENTITIES: Dict[str, EntityItem] = {}  # key: entity value
DB_RELATIONSHIPS: Dict[str, RelationshipItem] = {}

# =============================================================================
# 核心解析邏輯函式
# =============================================================================
def extract_osint_entities(text: str) -> List[EntityItem]:
    """從原始文字中解析所有 OSINT 核心實體並去重計數"""
    found_entities: Dict[str, EntityItem] = {}

    for ent_type, pattern in REGEX_PATTERNS.items():
        matches = pattern.findall(text)
        for match in matches:
            val = match.strip()
            # 排除以 URL 開頭抽出的 Domain 重複狀況
            if ent_type == "DOMAIN" and any(val in e.value for e in found_entities.values() if e.entity_type == "URL"):
                continue

            if val in found_entities:
                found_entities[val].count += 1
            else:
                found_entities[val] = EntityItem(
                    value=val,
                    entity_type=ent_type,
                    confidence=0.98 if ent_type == "CRYPTO_WALLET" else 1.0,
                    count=1
                )

    return list(found_entities.values())

def generate_co_occurrence_relationships(entities: List[EntityItem]) -> List[RelationshipItem]:
    """若實體出現在同一份文本中，建立共現 (Co-occurrence) 關聯圖譜」"""
    relationships: List[RelationshipItem] = []
    n = len(entities)
    for i in range(n):
        for j in range(i + 1, n):
            e1, e2 = entities[i], entities[j]
            rel = RelationshipItem(
                source=e1.value,
                target=e2.value,
                relationship_type="CO_OCCURRED",
                weight=min(e1.count, e2.count)
            )
            relationships.append(rel)
    return relationships

# =============================================================================
# API Endpoints
# =============================================================================
@app.get("/")
def read_root():
    return {
        "system": "OSINT 2026 Intelligence Hub Service",
        "status": "online",
        "docs": "/docs"
    }

@app.post("/api/v1/upload", response_model=UploadResponse)
async def upload_and_process(
    source_name: str = Form("Text Snippet"),
    source_type: str = Form("TXT"),
    tlp_rating: str = Form("TLP:GREEN"),
    uploader: str = Form("analyst_alpha"),
    text_content: Optional[str] = Form(None),
    file: Optional[UploadFile] = File(None)
):
    """
    [模組 3 Endpoint] 資料進口與實體自動抽取 API
    支援文字貼上與檔案上傳 (TXT, CSV, JSON 等)
    """
    content_to_parse = ""

    if file:
        file_bytes = await file.read()
        content_to_parse = file_bytes.decode("utf-8", errors="ignore")
        source_name = file.filename
    elif text_content:
        content_to_parse = text_content
    else:
        raise HTTPException(status_code=400, detail="請提供 text_content 或檔案上傳")

    # 1. 建立資料來源與原始記錄
    source_id = str(uuid.uuid4())
    record_id = str(uuid.uuid4())

    DB_DATA_SOURCES[source_id] = {
        "id": source_id,
        "name": source_name,
        "source_type": source_type,
        "tlp_rating": tlp_rating,
        "uploader": uploader,
        "created_at": datetime.datetime.utcnow().isoformat()
    }

    DB_RAW_RECORDS[record_id] = {
        "id": record_id,
        "source_id": source_id,
        "content": content_to_parse
    }

    # 2. 自動實體抽取
    extracted = extract_osint_entities(content_to_parse)

    # 3. 儲存至全域記憶體圖譜
    for entity in extracted:
        if entity.value in DB_ENTITIES:
            DB_ENTITIES[entity.value].count += entity.count
        else:
            DB_ENTITIES[entity.value] = entity

    # 4. 產生關聯
    rels = generate_co_occurrence_relationships(extracted)
    for rel in rels:
        rel_key = f"{rel.source}->{rel.target}"
        if rel_key in DB_RELATIONSHIPS:
            DB_RELATIONSHIPS[rel_key].weight += rel.weight
        else:
            DB_RELATIONSHIPS[rel_key] = rel

    return UploadResponse(
        status="success",
        source_id=source_id,
        record_id=record_id,
        extracted_entities=extracted,
        relationships=rels,
        processed_at=datetime.datetime.utcnow().isoformat()
    )

@app.get("/api/v1/graph", response_model=GraphResponse)
def get_entity_graph(min_weight: int = Query(1, ge=1)):
    """
    [模組 3 Endpoint] 回傳 Cytoscape.js / Vis.js 可直接使用的圖譜 JSON 數據
    """
    nodes: List[GraphNode] = []
    edges: List[GraphEdge] = []

    # 建立 Nodes
    for val, entity in DB_ENTITIES.items():
        nodes.append(GraphNode(
            id=val,
            label=val,
            type=entity.entity_type,
            count=entity.count
        ))

    # 建立 Edges
    for key, rel in DB_RELATIONSHIPS.items():
        if rel.weight >= min_weight:
            edges.append(GraphEdge(
                id=rel.id,
                source=rel.source,
                target=rel.target,
                label=rel.relationship_type,
                weight=rel.weight
            ))

    return GraphResponse(nodes=nodes, edges=edges)

# Demo 測試資料初始化預填
@app.on_event("startup")
def seed_demo_data():
    sample_text = """
    [OSINT Threat Report]
    Suspicious activity detected from IP 192.168.1.105 connecting to malware domain malicious-command.xyz.
    Attacker email contact: threat_actor@darknet-group.org.
    Associated BTC wallet for ransom payment: 1A1zP1eP5QGefi2DMPTfTL5SLmv7DivfNa.
    C2 Server fallback domain: exfil-node9.tech with URL http://exfil-node9.tech/gate.php.
    """
    extracted = extract_osint_entities(sample_text)
    for e in extracted:
        DB_ENTITIES[e.value] = e
    rels = generate_co_occurrence_relationships(extracted)
    for r in rels:
        DB_RELATIONSHIPS[f"{r.source}->{r.target}"] = r
