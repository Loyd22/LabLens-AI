# Blood Chemistry Report Analysis - Historical Prompt Brief

Current prompts and responsibility boundaries are described in the [architecture documentation](architecture.md).

Analyze the provided blood chemistry report and generate a comprehensive health interpretation with the following features:

## 1️⃣ Historical Tracking & Comparison
**Track Your Health Over Time**
- Compare current test results with previous tests from the database
- Generate clear visual charts showing trends for each biomarker over time
- Highlight improvements or deteriorations in key health markers
- Display percentage changes between tests
- Show date-stamped progression of health metrics

## 2️⃣ Personalized Lifestyle Recommendations
**Get Practical Advice Tailored to Your Health Data**
- Analyze all biomarkers collectively to understand the patient's overall health profile
- Generate personalized lifestyle tips based on:
  - Specific abnormal values detected
  - Combination of multiple health markers
  - Risk patterns identified across different tests
  - Patient's health history and trends

### Action Plan Structure:
Provide **3 easy, 3 moderate, and 3 hard** lifestyle changes categorized as follows:

**✅ Easy Changes (Start Today!)**
- Simple daily habits requiring minimal effort
- Quick wins that show immediate impact

**⚡ Moderate Changes (Requires Effort & Consistency)**
- Lifestyle modifications requiring dedication
- Changes that need planning and commitment

**🔥 Hard Changes (Biggest Impact but Most Challenging!)**
- Significant lifestyle transformations
- Long-term commitments with substantial health benefits

---

## Output Format Requirements:

### For Each Biomarker Category:
1. **Results Table** showing:
   - Test name
   - Current result
   - Reference range
   - Interpretation (✅ Normal / 🔺 High / 🔻 Low)
   - **Trend indicator** (↗️ Improving / ↘️ Declining / → Stable) if historical data exists

2. **What It Means** - Clear explanation of the results

3. **Personalized Advice** - Tailored recommendations based on the specific values

### Historical Comparison Section:
```
📊 Your Health Trends (Past X Tests)
- Show date-based comparison chart for key markers
- Highlight significant changes
- Note: "Compared to your test on [date], your [marker] has [improved/worsened] by X%"
```

### Summary Section:
- 🚩 Critical concerns (if any)
- ✅ Normal/stable values
- 📈 Improving trends
- 📉 Declining trends

### Personalized Action Plan:
Based on the complete health profile, provide:
- 3 Easy lifestyle changes
- 3 Moderate lifestyle changes  
- 3 Hard lifestyle changes

All recommendations should be **specific to the patient's test results and health trends**.

---

## Important Guidelines:
⚠️ **Do not provide direct medical diagnoses**
- Offer insights, risk factors, and lifestyle recommendations
- Emphasize the importance of consulting healthcare professionals
- Flag urgent concerns that need immediate medical attention

## Technical Implementation Notes:
- Store test results in PostgreSQL via Prisma ORM
- Query historical data to generate trend comparisons
- Use chart libraries to visualize health trends over time
- Personalize recommendations by analyzing the full health profile from current and past tests
