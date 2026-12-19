"""LLM wrappers. A 'llm' is any callable: llm(system: str, user: str) -> str."""
from __future__ import annotations

import json
import os
import re

from dotenv import load_dotenv

DEFAULT_BEDROCK_MODEL_ID = "global.amazon.nova-2-lite-v1:0"
DEFAULT_AWS_REGION = "ap-south-1"


class BedrockLLM:
    """Amazon Bedrock via the Converse API. Uses standard AWS credential chain (never hardcoded)."""

    def __init__(self, model_id: str | None = None, region: str | None = None, client=None,
                 max_tokens: int = 2048, temperature: float = 0.1):
        load_dotenv()
        self.model_id = model_id or os.environ.get("BEDROCK_MODEL_ID") or DEFAULT_BEDROCK_MODEL_ID
        if client is None:
            import boto3  # lazy import so tests run without AWS
            from botocore.config import Config

            resolved_region = (
                region
                or os.environ.get("AWS_REGION")
                or os.environ.get("AWS_DEFAULT_REGION")
                or DEFAULT_AWS_REGION
            )
            client = boto3.client(
                "bedrock-runtime",
                region_name=resolved_region,
                config=Config(retries={"max_attempts": 5, "mode": "adaptive"}),
            )
        self.client = client
        self.max_tokens, self.temperature = max_tokens, temperature

    def __call__(self, system: str, user: str) -> str:
        resp = self.client.converse(
            modelId=self.model_id,
            system=[{"text": system}],
            messages=[{"role": "user", "content": [{"text": user}]}],
            inferenceConfig={"maxTokens": self.max_tokens, "temperature": self.temperature},
        )
        return "".join(b.get("text", "") for b in resp["output"]["message"]["content"])


class OfflineDemoLLM:
    """NOT A REAL MODEL. Builds a valid reply straight from the first retrieved card.
    Used for tests and for running the demo without AWS. Never use it for evaluation numbers."""

    def __call__(self, system: str, user: str) -> str:
        m = re.search(r'<card id="([^"]+)">(\{.*?\})</card>', user)
        if not m:
            return json.dumps({"actions": [{"action": "Check with your local KVK or PAU extension for frost advice.",
                                            "why": "No card was retrieved.", "source_ids": ["UNKNOWN"]}],
                               "uncertainty": "No guidance retrieved."})
        cid, body = m.group(1), json.loads(m.group(2))
        return json.dumps({
            "actions": [{"action": body["recommended_action"][:200], "why": (body.get("documented_observation") or "")[:200] or "Per the cited advisory.",
                         "source_ids": [cid]}],
            "uncertainty": "Offline demo model; guidance copied from the cited card and not expert validated.",
        })
