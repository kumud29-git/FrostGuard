from unittest.mock import patch

from brain.llm import BedrockLLM, DEFAULT_AWS_REGION, DEFAULT_BEDROCK_MODEL_ID


class _FakeClient:
    def __init__(self, reply_text: str):
        self.reply_text = reply_text
        self.calls = []

    def converse(self, **kwargs):
        self.calls.append(kwargs)
        return {"output": {"message": {"content": [{"text": self.reply_text}]}}}


def test_bedrock_llm_defaults_and_converse_payload(monkeypatch, tmp_path):
    monkeypatch.chdir(tmp_path)
    monkeypatch.delenv("BEDROCK_MODEL_ID", raising=False)
    fake = _FakeClient('```json\n{"ok": true}\n```')
    llm = BedrockLLM(client=fake)
    assert llm.model_id == DEFAULT_BEDROCK_MODEL_ID
    assert llm.temperature == 0.1
    assert llm.max_tokens == 2048

    out = llm("sys", "usr")
    assert out == '```json\n{"ok": true}\n```'
    assert fake.calls[0]["modelId"] == "global.amazon.nova-2-lite-v1:0"
    assert fake.calls[0]["inferenceConfig"] == {"maxTokens": 2048, "temperature": 0.1}
    assert fake.calls[0]["system"] == [{"text": "sys"}]
    assert fake.calls[0]["messages"] == [{"role": "user", "content": [{"text": "usr"}]}]


def test_bedrock_llm_env_override_and_region_default(monkeypatch, tmp_path):
    monkeypatch.chdir(tmp_path)
    monkeypatch.setenv("BEDROCK_MODEL_ID", "custom.model-id")
    monkeypatch.delenv("AWS_REGION", raising=False)
    monkeypatch.delenv("AWS_DEFAULT_REGION", raising=False)

    with patch("boto3.client") as mock_boto_client:
        llm = BedrockLLM()
        assert llm.model_id == "custom.model-id"
        mock_boto_client.assert_called_once()
        args, kwargs = mock_boto_client.call_args
        assert args == ("bedrock-runtime",)
        assert kwargs["region_name"] == DEFAULT_AWS_REGION
        assert kwargs["config"].retries == {"max_attempts": 5, "mode": "adaptive"}
