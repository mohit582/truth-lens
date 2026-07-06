# TruthLens AI — Advanced Misinformation Analysis & Fact-Verification System

TruthLens AI is an interactive, browser-based dashboard that scans text, transcripts, and documents to extract claims, check them against trusted sources, identify logical bias, and compute an objective credibility score. 

The highlight of TruthLens AI is the **Truth Replay** engine, which visually replays the AI's 7-step analysis pipeline so users can see exactly how a final score is calculated.

## Project Structure
- `index.html`: Web interface, SEO-optimized tags, structure, and dashboard views.
- `styles.css`: Styling sheet using a premium, dark-themed glassmorphism layout, fluid animations, and custom transitions.
- `app.js`: Application logic containing presets, a heuristic custom text analyzer, the animation scheduler, and dynamic report generators.

## Features
1. **Interactive Entry**: Upload text or choose from preloaded scenarios (Climate, Medical, Political).
2. **Truth Replay Animation**: Step-by-step visual workflow illustrating:
   - Claim Extraction (Major vs. Supporting)
   - Category Classification (Medical, Scientific, etc.)
   - Source Grounding (Search queries to trusted endpoints)
   - Evidence Comparison (Side-by-side matches)
   - Bias & Manipulation Auditing (Clickbait, Fear, cherry-picking)
   - Source Quality Score (Rating badges)
   - Credibility Math (Visual weighted score animation)
3. **Interactive Dashboard**: Explorable results, filters, specific claim breakdown cards, and charts.
4. **Live JSON Engine**: Automatically produces and displays valid, machine-readable JSON matching the requested schema.

## How to Run
Simply open `index.html` in any modern web browser or run a local web server in this directory:
```bash
python -m http.server 8000
```
Then navigate to `http://localhost:8000`.
