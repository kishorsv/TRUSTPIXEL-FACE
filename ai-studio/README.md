# TRUSTPIXEL AI Studio

Google AI Studio prompt engineering and evaluation workspace for the TRUSTPIXEL investigation assistant.

## Structure

```
ai-studio/
├── prompts/
│   └── system_prompt.txt          # Main system prompt for Gemini
├── schemas/
│   └── response_schema.json       # JSON schema for structured output
└── evaluations/
    └── test_cases.json            # Evaluation test cases
```

## System Prompt

The system prompt (`prompts/system_prompt.txt`) defines the behavior of the TRUSTPIXEL Evidence Intelligence Assistant. Key principles:

- Never invent detector outputs
- Never claim certainty without evidence
- Distinguish synthetic detection from provenance
- Explain every detector limitation
- Identify contradictory findings
- Separate observations from interpretations
- Never treat missing metadata as proof of forgery
- Never claim C2PA proves content truthfulness
- Never alter original detector scores
- Return valid structured JSON

## Response Schema

The response schema (`schemas/response_schema.json`) defines the structured JSON output format:

```json
{
  "asset_type": "image|video|audio|multimodal",
  "investigation_status": "completed|partial|failed",
  "findings": [
    {
      "category": "synthetic_media|manipulation|metadata_anomaly|provenance|temporal_inconsistency|audio_anomaly|sync_anomaly|cross_media",
      "observation": "Human-readable description",
      "source": "Detector identifier",
      "confidence": 0.0-1.0,
      "limitations": ["Known limitation 1", "..."],
      "evidence_ids": ["uuid"]
    }
  ],
  "overall_assessment": "verified_provenance|manipulation_indicators|inconclusive|no_credential_found",
  "recommendations": ["Actionable recommendation 1", "..."],
  "contradictory_findings": [...],
  "generated_at": "ISO 8601 timestamp",
  "model_version": "gemini-1.5-pro"
}
```

## Evaluation Test Cases

The test cases (`evaluations/test_cases.json`) cover:

1. **Clear Synthetic Image** - High-confidence AI detection
2. **Valid C2PA Provenance** - Verified credentials
3. **Contradictory Detectors** - Disagreement between models
4. **Insufficient Evidence** - Failed/no detectors
5. **Multimodal Video** - Frame + audio + sync analysis
6. **Metadata Anomalies Only** - EXIF without manipulation

## Usage in Google AI Studio

1. Open Google AI Studio (https://aistudio.google.com/)
2. Create a new prompt
3. Copy `prompts/system_prompt.txt` as the system instruction
4. Set response schema to `schemas/response_schema.json`
5. Test with evidence from `evaluations/test_cases.json`

## Model Selection

Recommended models:
- **gemini-1.5-pro** - Primary (best reasoning)
- **gemini-1.5-flash** - Faster, lower cost
- **gemini-1.0-pro** - Legacy fallback

## Configuration

Set in backend `.env`:
```bash
GEMINI_API_KEY=your-api-key
GEMINI_MODEL=gemini-1.5-pro
```

## Prompt Engineering Guidelines

### Do:
- Provide complete evidence context
- Ask specific, answerable questions
- Request structured output
- Include detector limitations in context

### Don't:
- Ask for legal determinations
- Request certainty without evidence
- Ask to override detector scores
- Request findings not in evidence

## Evaluation Criteria

When testing prompts, verify:
- [ ] Overall assessment matches expected
- [ ] Findings count matches expected
- [ ] Contradictions identified
- [ ] Limitations included per finding
- [ ] No hallucinated detector outputs
- [ ] Provenance vs synthetic distinguished
- [ ] Original confidences preserved
- [ ] Valid JSON matching schema