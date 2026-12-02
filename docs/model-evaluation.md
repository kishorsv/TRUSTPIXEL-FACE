# TRUSTPIXEL Model Evaluation Framework

## Overview

This document defines the evaluation methodology for all AI models used in TRUSTPIXEL. Models must pass rigorous testing before deployment to ensure reliability, fairness, and transparency.

## Evaluation Principles

1. **Independent Test Sets** - No overlap with training data
2. **Multiple Datasets** - Generalization across sources
3. **Realistic Conditions** - Compression, resizing, noise
4. **Unseen Generators** - Test on held-out generation methods
5. **Calibration** - Confidence scores match true probabilities
5. **Robustness** - Performance under adversarial conditions
6. **Fairness** - Consistent performance across demographics
7. **Transparency** - Full documentation of limitations

## Datasets

### Image Models

| Dataset | Description | Size | Generators | Use |
|---------|-------------|------|------------|-----|
| **GenImage** | Diverse AI-generated images | 1M+ | Stable Diffusion, Midjourney, DALL-E, etc. | Primary test |
| **Forensics** | Real vs manipulated photos | 50K | Photoshop, GIMP, Inpainting | Manipulation |
| **RAISE** | High-quality natural images | 8K | - | Authentic baseline |
| **COCO** | Natural images with annotations | 330K | - | Authentic baseline |
| **Held-out** | Unseen generators | Variable | New models | Generalization |

### Video Models

| Dataset | Description | Size | Generators | Use |
|---------|-------------|------|------------|-----|
| **FaceForensics++** | Face manipulations | 1K videos | DeepFaceLab, FaceSwap, etc. | Face manipulation |
| **DFDC** | Deepfake Detection Challenge | 100K+ clips | Various | General deepfakes |
| **Celeb-DF** | High-quality celebrity deepfakes | 5K videos | Improved methods | Quality test |
| **Held-out** | New video generators | Variable | Sora, Veo, etc. | Generalization |

### Audio Models

| Dataset | Description | Size | Generators | Use |
|---------|-------------|------|------------|-----|
| **ASVspoof 2019/2021** | Spoofed speech | 50K+ | TTS, VC, Replay | Synthetic speech |
| **WaveFake** | Audio deepfakes | 20K | WaveGlow, MelGAN, etc. | Neural vocoders |
| **LibriSeVoc** | TTS vs real speech | 10K | Various TTS | TTS detection |
| **Held-out** | New TTS/VC systems | Variable | VALL-E, VoiceBox, etc. | Generalization |

## Evaluation Metrics

### Classification Metrics

| Metric | Formula | Target |
|--------|---------|--------|
| **Accuracy** | (TP + TN) / (TP + TN + FP + FN) | > 0.90 |
| **Precision** | TP / (TP + FP) | > 0.85 |
| **Recall** | TP / (TP + FN) | > 0.85 |
| **F1 Score** | 2 * P * R / (P + R) | > 0.85 |
| **ROC-AUC** | Area under ROC curve | > 0.95 |
| **EER** | FPR = FNR point | < 0.05 |
| **FPR@95%TPR** | FPR at 95% recall | < 0.05 |

### Calibration Metrics

| Metric | Description | Target |
|--------|-------------|--------|
| **ECE** | Expected Calibration Error | < 0.02 |
| **MCE** | Maximum Calibration Error | < 0.05 |
| **Brier Score** | Mean squared probability error | < 0.10 |
| **Reliability Diagram** | Visual calibration check | Diagonal |

### Robustness Metrics

| Condition | Metric | Target |
|-----------|--------|--------|
| **JPEG Compression** | Quality 50-95 | < 5% drop |
| **Resize** | 0.5x - 2x | < 5% drop |
| **Noise** | Gaussian σ=10-25 | < 5% drop |
| **Blur** | Gaussian kernel 3-7 | < 5% drop |
| **Adversarial** | PGD ε=8/255 | < 15% drop |

### Fairness Metrics

| Attribute | Metric | Target |
|-----------|--------|--------|
| **Gender** | Equalized odds | < 0.05 diff |
| **Ethnicity** | Equalized odds | < 0.05 diff |
| **Age Group** | Equalized odds | < 0.05 diff |
| **Lighting** | Performance parity | < 0.05 diff |

## Evaluation Protocol

### 1. Data Splits

```
Dataset
├── Train (60%) - Model training
├── Validation (20%) - Hyperparameter tuning
├── Test (20%) - Final evaluation
│   ├── Clean (50%) - Original quality
│   ├── Compressed (25%) - JPEG Q=75, 50
│   ├── Resized (15%) - 0.5x, 0.75x, 1.5x, 2x
│   └── Noisy (10%) - Gaussian noise
└── Held-out (Separate) - Unseen generators
```

### 2. Cross-Validation

- **5-Fold CV** on train+val for hyperparameters
- **Stratified** by class and generator
- **Group by identity** (no same person in train/test)

### 3. Statistical Significance

- **Bootstrap CI**: 1000 resamples, 95% CI
- **McNemar's Test**: Compare models
- **Paired t-test**: Per-sample comparison

### 4. Reporting Template

```markdown
## Model: [Name] v[Version]

### Dataset Results

| Dataset | Acc | Prec | Rec | F1 | AUC | EER | ECE |
|---------|-----|------|-----|----|-----|-----|-----|
| GenImage (clean) | 0.94 | 0.92 | 0.95 | 0.93 | 0.98 | 0.02 | 0.015 |
| GenImage (Q=75) | 0.92 | 0.90 | 0.93 | 0.91 | 0.97 | 0.03 | 0.018 |
| Forensics | 0.88 | 0.85 | 0.90 | 0.87 | 0.94 | 0.04 | 0.022 |

### Robustness

| Condition | Acc Drop | F1 Drop |
|-----------|----------|---------|
| JPEG Q=50 | -3.2% | -2.8% |
| Resize 0.5x | -2.1% | -1.9% |
| Noise σ=15 | -1.8% | -1.5% |

### Fairness

| Group | Acc | F1 | Diff from Overall |
|-------|-----|----|-------------------|
| Overall | 0.94 | 0.93 | - |
| Male | 0.95 | 0.94 | +0.01 |
| Female | 0.93 | 0.92 | -0.01 |
| Light Skin | 0.94 | 0.93 | 0.00 |
| Dark Skin | 0.93 | 0.92 | -0.01 |

### Limitations

1. Performance drops on heavily compressed images (< Q=50)
2. Lower recall on Stable Diffusion XL vs 1.5
3. Struggles with partial manipulations (< 10% pixels)
4. Not evaluated on medical/satellite imagery
```

## Model Cards

Each deployed model must have a model card:

```yaml
name: smaug_image_detector
version: 1.0.0
type: image_detector
license: Apache-2.0
source: huggingface/smaug-ai-image-detector
training_data: GenImage + synthetic
eval_data: GenImage(test) + Forensics + Held-out
metrics:
  accuracy: 0.94
  f1: 0.93
  auc: 0.98
  eer: 0.021
  ece: 0.015
limitations:
  - "Performance degrades on Q<50 JPEG"
  - "Not tested on diffusion models post-2024"
  - "Partial manipulations <10% may be missed"
intended_use: "Screening tool for AI-generated images"
not_intended: "Legal evidence, medical diagnosis, identity verification"
```

## Continuous Evaluation

### Regression Testing

- **Weekly**: Run full eval on new model versions
- **Pre-deploy**: Must pass all thresholds
- **Canary**: 1% traffic to new version, monitor metrics

### Drift Detection

- **Input Distribution**: Monitor image stats (brightness, entropy)
- **Output Distribution**: Track prediction distributions
- **Performance Proxy**: Human feedback on flagged content

### Alerting

| Condition | Action |
|-----------|--------|
| Accuracy drop > 2% | Auto-rollback, alert team |
| Calibration ECE > 0.05 | Alert, investigate |
| Fairness gap > 0.05 | Alert, investigate |
| New generator < 70% recall | Flag for retraining |

## Model Deployment Checklist

- [ ] Model card complete
- [ ] All eval metrics meet thresholds
- [ ] Robustness tested
- [ ] Fairness assessed
- [ ] Calibration verified
- [ ] License confirmed (Apache-2.0, MIT, etc.)
- [ ] No training data leakage
- [ ] Inference latency < 2s (image), < 5s (video), < 1s (audio)
- [ ] Memory usage < 4GB
- [ ] Container builds successfully
- [ ] Health check endpoint works
- [ ] Rollback procedure tested

## Ethics & Responsible Use

### Prohibited Uses

- Law enforcement sole evidence
- Medical diagnosis
- Identity verification
- Hiring/employment decisions
- Content moderation without human review

### Required Disclosures

- "Detector results are probabilistic"
- "May not detect all manipulations"
- "Not tested on [specific generator]"
- "Confidence is not probability of truth"

### Human-in-the-Loop

- All high-stakes decisions require human review
- Evidence presented with limitations
- Confidence thresholds configurable per use case

## Future Work

1. **Active Learning** - Human feedback for retraining
2. **Ensemble Methods** - Multiple models per task
3. **Adversarial Training** - Robustness improvement
4. **Federated Evaluation** - Cross-organization benchmarks
5. **Explainability** - Attention maps, feature importance
6. **Uncertainty Quantification** - Better confidence estimates