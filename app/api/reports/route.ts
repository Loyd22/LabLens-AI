import { NextRequest, NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';

const prisma = new PrismaClient();

const BiomarkerSchema = z.object({
  name: z.string(),
  value: z.number(),
  unit: z.string(),
  referenceMin: z.number().optional(),
  referenceMax: z.number().optional(),
  category: z.string(),
});

const ReportSchema = z.object({
  reportDate: z.string().transform((str) => new Date(str)),
  patientName: z.string().optional(),
  labName: z.string().optional(),
  notes: z.string().optional(),
  biomarkers: z.array(BiomarkerSchema),
});

// GET /api/reports - Get all reports with biomarkers
export async function GET() {
  try {
    const reports = await prisma.bloodReport.findMany({
      include: {
        biomarkers: {
          orderBy: { category: 'asc' }
        }
      },
      orderBy: { reportDate: 'desc' }
    });

    return NextResponse.json(reports);
  } catch (error) {
    console.error('Error fetching reports:', error);
    return NextResponse.json(
      { error: 'Failed to fetch reports' },
      { status: 500 }
    );
  }
}

// POST /api/reports - Create a new blood report
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const validatedData = ReportSchema.parse(body);

    // Determine biomarker status based on reference ranges
    const biomarkersWithStatus = validatedData.biomarkers.map(biomarker => {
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
      };
    });

    // Get previous report for trend analysis
    const previousReport = await prisma.bloodReport.findFirst({
      include: { biomarkers: true },
      orderBy: { reportDate: 'desc' }
    });

    // Calculate trends for biomarkers
    const biomarkersWithTrends = biomarkersWithStatus.map(biomarker => {
      let previousValue = null;
      let changePercent = null;
      let trend = 'STABLE';

      if (previousReport) {
        const prevBiomarker = previousReport.biomarkers.find(
          (b: any) => b.name === biomarker.name
        );
        
        if (prevBiomarker) {
          previousValue = prevBiomarker.value;
          changePercent = ((biomarker.value - prevBiomarker.value) / prevBiomarker.value) * 100;
          
          if (changePercent > 5) {
            trend = 'IMPROVING';
          } else if (changePercent < -5) {
            trend = 'DECLINING';
          }
        }
      }

      return {
        ...biomarker,
        previousValue,
        changePercent,
        trend,
      };
    });

    const report = await prisma.bloodReport.create({
      data: {
        reportDate: validatedData.reportDate,
        patientName: validatedData.patientName,
        labName: validatedData.labName,
        notes: validatedData.notes,
        biomarkers: {
          create: biomarkersWithTrends
        }
      },
      include: {
        biomarkers: true
      }
    });

    return NextResponse.json(report, { status: 201 });
  } catch (error) {
    console.error('Error creating report:', error);
    
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: 'Invalid data format', details: error.issues },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: 'Failed to create report' },
      { status: 500 }
    );
  }
}
