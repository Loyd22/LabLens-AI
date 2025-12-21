import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import OpenAI from 'openai';

const prisma = new PrismaClient();
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// POST /api/analyze - Generate AI analysis for a report
export async function POST(request: NextRequest) {
  try {
    const { reportId } = await request.json();

    if (!reportId) {
      return NextResponse.json(
        { error: 'Report ID is required' },
        { status: 400 }
      );
    }

    // Get the report with biomarkers
    const report = await prisma.bloodReport.findUnique({
      where: { id: reportId },
      include: {
        biomarkers: {
          orderBy: { category: 'asc' }
        }
      }
    });

    if (!report) {
      return NextResponse.json(
        { error: 'Report not found' },
        { status: 404 }
      );
    }

    // Get historical data for trend analysis
    const historicalReports = await prisma.bloodReport.findMany({
      where: {
        id: { not: reportId },
        reportDate: { lt: report.reportDate }
      },
      include: {
        biomarkers: true
      },
      orderBy: { reportDate: 'desc' },
      take: 5
    });

    // Prepare data for AI analysis
    const currentBiomarkers = report.biomarkers.map((b: any) => ({
      name: b.name,
      value: b.value,
      unit: b.unit,
      referenceMin: b.referenceMin,
      referenceMax: b.referenceMax,
      status: b.status,
      category: b.category,
      changePercent: b.changePercent,
      trend: b.trend
    }));

    const historicalData = historicalReports.map((r: any) => ({
      date: r.reportDate.toISOString().split('T')[0],
      biomarkers: r.biomarkers.map((b: any) => ({
        name: b.name,
        value: b.value,
        status: b.status
      }))
    }));

    // Create AI prompt based on the documentation
    const prompt = `
Analyze this blood chemistry report and generate a comprehensive health interpretation with the following features:

## Current Test Results:
${currentBiomarkers.map((b: any) => 
  `${b.name}: ${b.value} ${b.unit} (Reference: ${b.referenceMin || 'N/A'}-${b.referenceMax || 'N/A'}) - Status: ${b.status}${b.changePercent ? ` (${b.changePercent > 0 ? '+' : ''}${b.changePercent.toFixed(1)}%)` : ''}`
).join('\n')}

## Historical Data (if available):
${historicalData.length > 0 ? historicalData.map((h: any) => 
  `Date: ${h.date}\n${h.biomarkers.map((b: any) => `  ${b.name}: ${b.value} (${b.status})`).join('\n')}`
).join('\n\n') : 'No historical data available'}

## Required Output Format:

### 1. Results Summary
For each biomarker category, provide:
- Test name, current result, reference range, interpretation (✅ Normal / 🔺 High / 🔻 Low)
- Trend indicator (↗️ Improving / ↘️ Declining / → Stable) if historical data exists

### 2. What It Means
Clear explanation of the results for each category

### 3. Historical Comparison (if data available)
📊 Health Trends Analysis
- Show significant changes from previous tests
- Highlight improvements or deteriorations

### 4. Summary Section
- 🚩 Critical concerns (if any)
- ✅ Normal/stable values  
- 📈 Improving trends
- 📉 Declining trends

### 5. Personalized Action Plan
Based on the complete health profile, provide:
**✅ Easy Changes (Start Today!)**
- 3 simple daily habits requiring minimal effort

**⚡ Moderate Changes (Requires Effort & Consistency)**  
- 3 lifestyle modifications requiring dedication

**🔥 Hard Changes (Biggest Impact but Most Challenging!)**
- 3 significant lifestyle transformations

## Important Guidelines:
⚠️ Do not provide direct medical diagnoses
- Offer insights, risk factors, and lifestyle recommendations
- Emphasize the importance of consulting healthcare professionals
- Flag urgent concerns that need immediate medical attention

All recommendations should be specific to the patient's test results and health trends.
`;

    const completion = await openai.chat.completions.create({
      model: "gpt-4",
      messages: [
        {
          role: "system",
          content: "You are a health analysis AI that provides comprehensive blood chemistry report interpretations with personalized lifestyle recommendations. Always emphasize consulting healthcare professionals for medical advice."
        },
        {
          role: "user",
          content: prompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.7,
    });

    const aiAnalysis = completion.choices[0]?.message?.content;

    if (!aiAnalysis) {
      throw new Error('Failed to generate AI analysis');
    }

    // Update the report with AI analysis
    const updatedReport = await prisma.bloodReport.update({
      where: { id: reportId },
      data: { aiAnalysis }
    });

    return NextResponse.json({
      analysis: aiAnalysis,
      report: updatedReport
    });

  } catch (error) {
    console.error('Error generating AI analysis:', error);
    return NextResponse.json(
      { error: 'Failed to generate analysis' },
      { status: 500 }
    );
  }
}
