"""LLM wrappers. A 'llm' is any callable: llm(system: str, user: str) -> str."""
from __future__ import annotations

import json
import os
import re


class BedrockLLM:
    """Amazon Bedrock via the Converse API. Needs AWS credentials and a model ID."""

    def __init__(self, model_id: str | None = None, region: str | None = None, client=None,
                 max_tokens: int = 1000, temperature: float = 0.2):
        self.model_id = model_id or os.environ.get("BEDROCK_MODEL_ID", "")
        if not self.model_id:
            raise RuntimeError("Set BEDROCK_MODEL_ID (use the model ID Teammate 2 confirmed).")
        if client is None:
            import boto3  # lazy import so tests run without AWS

            client = boto3.client("bedrock-runtime", region_name=region or os.environ.get("AWS_REGION", "us-east-1"))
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
