import { NextRequest, NextResponse } from 'next/server';
import OpenAI from 'openai';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// POST /api/analyze-document - Analyze uploaded document and create report
export async function POST(request: NextRequest) {
  try {
    const { fileName, fileType, patientName, labName, notes } = await request.json();

    if (!fileName) {
      return NextResponse.json(
        { error: 'File name is required' },
        { status: 400 }
      );
    }

    // First, process the document to prepare the image for AI analysis
    const processResponse = await fetch(`${request.nextUrl.origin}/api/process-document`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName, fileType })
    });

    if (!processResponse.ok) {
      const errorData = await processResponse.json();
      return NextResponse.json(
        { error: errorData.error || 'Failed to process document' },
        { status: processResponse.status }
      );
    }

    const { imageBase64 } = await processResponse.json();

    if (!imageBase64) {
      throw new Error('Processed image data is missing');
    }

    // Use AI vision to parse biomarkers directly from the image
    const providedPatientName = patientName || 'Anonymous';
    const providedLabName = labName || 'Unknown Lab';

    const parsePrompt = `
You are a medical data extraction AI. Analyze the uploaded blood chemistry report image and return the results in structured JSON format.

Please extract all blood chemistry test results and return them in this exact JSON format:
{
  "biomarkers": [
    {
      "name": "Test Name (e.g., Total Cholesterol)",
      "value": 195.5,
      "unit": "mg/dL",
      "referenceMin": 0,
      "referenceMax": 200,
      "category": "Category Name (e.g., Lipid Panel, Liver Function, Kidney Function, Complete Blood Count, Metabolic Panel)"
    }
  ],
  "reportDate": "YYYY-MM-DD",
  "labName": "Lab Name if found",
  "patientName": "Patient Name if found",
  "rawText": "Full transcription of the report text"
}

Guidelines:
- Extract ALL test results with numerical values
- Use standard medical terminology for test names
- Include reference ranges when available
- Categorize tests appropriately (Lipid Panel, Liver Function, Kidney Function, Complete Blood Count, Metabolic Panel, etc.)
- If no date is found, use today's date
- If no lab name is found, use "${providedLabName}"
- If no patient name is found, use "${providedPatientName}"
- Only return valid JSON, no additional text
`;

    const parseCompletion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a medical data extraction AI. Extract blood chemistry test results and return them in valid JSON format only."
        },
        {
          role: "user",
          content: [
            {
              type: "text",
              text: parsePrompt
            },
            {
              type: "image_url",
              image_url: {
                url: imageBase64
              }
            }
          ]
        } satisfies OpenAI.Chat.Completions.ChatCompletionMessageParam
      ],
      max_tokens: 2000,
      temperature: 0.1,
    });

    const parseMessageContent = parseCompletion.choices[0]?.message?.content;
    if (!parseMessageContent) {
      throw new Error('Failed to parse document');
    }

    const normalizedContent = Array.isArray(parseMessageContent)
      ? parseMessageContent
          .filter((part): part is { type: 'text'; text: string } => part.type === 'text' && typeof part.text === 'string')
          .map((part) => part.text)
          .join('\n')
          .trim()
      : parseMessageContent.trim();

    if (!normalizedContent) {
      throw new Error('AI response did not contain textual content');
    }

    const cleanedContent = normalizedContent.replace(/```json|```/g, '').trim();

    // Parse the JSON response
    let parsedData;
    try {
      parsedData = JSON.parse(cleanedContent);
    } catch (error) {
      throw new Error('Failed to parse AI response as JSON');
    }

    // Validate the parsed data
    if (!parsedData.biomarkers || !Array.isArray(parsedData.biomarkers)) {
      throw new Error('Invalid biomarker data structure');
    }

    // Determine biomarker status based on reference ranges
    const biomarkersWithStatus = parsedData.biomarkers.map((biomarker: any) => {
      let status = 'NORMAL';
      
      if (biomarker.referenceMin !== undefined && biomarker.referenceMax !== undefined) {
        if (biomarker.value < biomarker.referenceMin) {
          status = biomarker.value < biomarker.referenceMin * 0.5 ? 'CRITICAL_LOW' : 'LOW';
        } else if (biomarker.value > biomarker.referenceMax) {
          status = biomarker.value > biomarker.referenceMax * 1.5 ? 'CRITICAL_HIGH' : 'HIGH';
        }
      }

      return {
        ...biomarker,
        status,
        trend: 'STABLE', // No historical data without database
        changePercent: null,
        previousValue: null
      };
    });

    const extractedText = (parsedData.rawText || '').trim();

    // Create a mock report object (not saved to database)
    const report = {
      id: `temp-${Date.now()}`,
      reportDate: parsedData.reportDate || new Date().toISOString(),
      patientName: parsedData.patientName || patientName || 'Anonymous',
      labName: parsedData.labName || labName || 'Unknown Lab',
      notes: notes || `Document uploaded: ${fileName}`,
      biomarkers: biomarkersWithStatus,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    const transcriptionSnippet = extractedText
      ? `\n## Document Transcription (for reference):\n${extractedText.substring(0, 1500)}`
      : '';

    // Generate AI analysis
    const analysisPrompt = `
Analyze this blood chemistry report and generate a comprehensive health interpretation with the following features:

## Current Test Results:
${biomarkersWithStatus.map((b: any) => 
  `${b.name}: ${b.value} ${b.unit} (Reference: ${b.referenceMin || 'N/A'}-${b.referenceMax || 'N/A'}) - Status: ${b.status}`
).join('\n')}

${transcriptionSnippet}

## Required Output Format:

### 1. Results Summary
For each biomarker category, provide:
- Test name, current result, reference range, interpretation (✅ Normal / 🔺 High / 🔻 Low)
- Trend indicator (↗️ Improving / ↘️ Declining / → Stable) if historical data exists

### 2. What It Means
Clear explanation of the results for each category

### 3. Summary Section
- 🚩 Critical concerns (if any)
- ✅ Normal/stable values  
- 📈 Improving trends
- 📉 Declining trends

### 4. Personalized Action Plan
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

    const analysisCompletion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a health analysis AI that provides comprehensive blood chemistry report interpretations with personalized lifestyle recommendations. Always emphasize consulting healthcare professionals for medical advice."
        },
        {
          role: "user",
          content: analysisPrompt
        }
      ],
      max_tokens: 2000,
      temperature: 0.7,
    });

    const aiAnalysis = analysisCompletion.choices[0]?.message?.content;

    // Add AI analysis to the report object
    const reportWithAnalysis = {
      ...report,
      aiAnalysis
    };

    return NextResponse.json({
      success: true,
      report: reportWithAnalysis,
      analysis: aiAnalysis,
      extractedText
    });

  } catch (error) {
    console.error('Error analyzing document:', error);

    const status =
      typeof (error as any)?.status === 'number'
        ? (error as any).status
        : typeof (error as any)?.statusCode === 'number'
          ? (error as any).statusCode
          : undefined;

    const message =
      (error as any)?.message && typeof (error as any).message === 'string'
        ? (error as any).message
        : 'Failed to analyze document';

    return NextResponse.json(
      { error: message },
      { status: status && status >= 400 && status < 600 ? status : 500 }
    );
  }
}
