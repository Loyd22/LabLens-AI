import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const sampleBiomarkers = [
  // Lipid Panel
  { name: 'Total Cholesterol', value: 195, unit: 'mg/dL', referenceMin: 0, referenceMax: 200, category: 'Lipid Panel' },
  { name: 'LDL Cholesterol', value: 120, unit: 'mg/dL', referenceMin: 0, referenceMax: 100, category: 'Lipid Panel' },
  { name: 'HDL Cholesterol', value: 45, unit: 'mg/dL', referenceMin: 40, referenceMax: 999, category: 'Lipid Panel' },
  { name: 'Triglycerides', value: 150, unit: 'mg/dL', referenceMin: 0, referenceMax: 150, category: 'Lipid Panel' },
  
  // Liver Function
  { name: 'ALT', value: 35, unit: 'U/L', referenceMin: 7, referenceMax: 56, category: 'Liver Function' },
  { name: 'AST', value: 28, unit: 'U/L', referenceMin: 10, referenceMax: 40, category: 'Liver Function' },
  { name: 'Bilirubin Total', value: 1.2, unit: 'mg/dL', referenceMin: 0.3, referenceMax: 1.2, category: 'Liver Function' },
  { name: 'Alkaline Phosphatase', value: 85, unit: 'U/L', referenceMin: 44, referenceMax: 147, category: 'Liver Function' },
  
  // Kidney Function
  { name: 'Creatinine', value: 1.1, unit: 'mg/dL', referenceMin: 0.6, referenceMax: 1.2, category: 'Kidney Function' },
  { name: 'BUN', value: 18, unit: 'mg/dL', referenceMin: 6, referenceMax: 24, category: 'Kidney Function' },
  { name: 'eGFR', value: 75, unit: 'mL/min/1.73m²', referenceMin: 60, referenceMax: 999, category: 'Kidney Function' },
  
  // Complete Blood Count
  { name: 'Hemoglobin', value: 14.2, unit: 'g/dL', referenceMin: 12.0, referenceMax: 16.0, category: 'Complete Blood Count' },
  { name: 'Hematocrit', value: 42, unit: '%', referenceMin: 36, referenceMax: 46, category: 'Complete Blood Count' },
  { name: 'White Blood Cells', value: 7.5, unit: 'K/μL', referenceMin: 4.5, referenceMax: 11.0, category: 'Complete Blood Count' },
  { name: 'Platelets', value: 280, unit: 'K/μL', referenceMin: 150, referenceMax: 450, category: 'Complete Blood Count' },
  
  // Metabolic Panel
  { name: 'Glucose', value: 95, unit: 'mg/dL', referenceMin: 70, referenceMax: 100, category: 'Metabolic Panel' },
  { name: 'Sodium', value: 140, unit: 'mEq/L', referenceMin: 136, referenceMax: 145, category: 'Metabolic Panel' },
  { name: 'Potassium', value: 4.2, unit: 'mEq/L', referenceMin: 3.5, referenceMax: 5.0, category: 'Metabolic Panel' },
  { name: 'Chloride', value: 102, unit: 'mEq/L', referenceMin: 98, referenceMax: 107, category: 'Metabolic Panel' },
];

const previousBiomarkers = [
  // Previous values for trend analysis
  { name: 'Total Cholesterol', value: 220, unit: 'mg/dL', referenceMin: 0, referenceMax: 200, category: 'Lipid Panel' },
  { name: 'LDL Cholesterol', value: 140, unit: 'mg/dL', referenceMin: 0, referenceMax: 100, category: 'Lipid Panel' },
  { name: 'HDL Cholesterol', value: 40, unit: 'mg/dL', referenceMin: 40, referenceMax: 999, category: 'Lipid Panel' },
  { name: 'Triglycerides', value: 180, unit: 'mg/dL', referenceMin: 0, referenceMax: 150, category: 'Lipid Panel' },
  
  { name: 'ALT', value: 45, unit: 'U/L', referenceMin: 7, referenceMax: 56, category: 'Liver Function' },
  { name: 'AST', value: 35, unit: 'U/L', referenceMin: 10, referenceMax: 40, category: 'Liver Function' },
  { name: 'Bilirubin Total', value: 1.0, unit: 'mg/dL', referenceMin: 0.3, referenceMax: 1.2, category: 'Liver Function' },
  { name: 'Alkaline Phosphatase', value: 90, unit: 'U/L', referenceMin: 44, referenceMax: 147, category: 'Liver Function' },
  
  { name: 'Creatinine', value: 1.0, unit: 'mg/dL', referenceMin: 0.6, referenceMax: 1.2, category: 'Kidney Function' },
  { name: 'BUN', value: 16, unit: 'mg/dL', referenceMin: 6, referenceMax: 24, category: 'Kidney Function' },
  { name: 'eGFR', value: 80, unit: 'mL/min/1.73m²', referenceMin: 60, referenceMax: 999, category: 'Kidney Function' },
  
  { name: 'Hemoglobin', value: 13.8, unit: 'g/dL', referenceMin: 12.0, referenceMax: 16.0, category: 'Complete Blood Count' },
  { name: 'Hematocrit', value: 41, unit: '%', referenceMin: 36, referenceMax: 46, category: 'Complete Blood Count' },
  { name: 'White Blood Cells', value: 8.2, unit: 'K/μL', referenceMin: 4.5, referenceMax: 11.0, category: 'Complete Blood Count' },
  { name: 'Platelets', value: 320, unit: 'K/μL', referenceMin: 150, referenceMax: 450, category: 'Complete Blood Count' },
  
  { name: 'Glucose', value: 98, unit: 'mg/dL', referenceMin: 70, referenceMax: 100, category: 'Metabolic Panel' },
  { name: 'Sodium', value: 138, unit: 'mEq/L', referenceMin: 136, referenceMax: 145, category: 'Metabolic Panel' },
  { name: 'Potassium', value: 4.0, unit: 'mEq/L', referenceMin: 3.5, referenceMax: 5.0, category: 'Metabolic Panel' },
  { name: 'Chloride', value: 100, unit: 'mEq/L', referenceMin: 98, referenceMax: 107, category: 'Metabolic Panel' },
];

function determineStatus(value: number, min?: number, max?: number) {
  if (min === undefined || max === undefined) return 'NORMAL';
  
  if (value < min) {
    return value < min * 0.5 ? 'CRITICAL_LOW' : 'LOW';
  } else if (value > max) {
    return value > max * 1.5 ? 'CRITICAL_HIGH' : 'HIGH';
  }
  return 'NORMAL';
}

function calculateTrend(current: number, previous: number) {
  const changePercent = ((current - previous) / previous) * 100;
  
  if (changePercent > 5) return 'IMPROVING';
  if (changePercent < -5) return 'DECLINING';
  return 'STABLE';
}

async function seed() {
  console.log('🌱 Starting database seed...');

  // Create previous report (3 months ago)
  const previousReport = await prisma.bloodReport.create({
    data: {
      reportDate: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000), // 3 months ago
      patientName: 'John Doe',
      labName: 'LabCorp',
      notes: 'Routine checkup - previous results',
      biomarkers: {
        create: previousBiomarkers.map(biomarker => ({
          ...biomarker,
          status: determineStatus(biomarker.value, biomarker.referenceMin, biomarker.referenceMax),
          trend: 'STABLE',
        }))
      }
    }
  });

  console.log('✅ Created previous report:', previousReport.id);

  // Create current report with trend analysis
  const currentReport = await prisma.bloodReport.create({
    data: {
      reportDate: new Date(),
      patientName: 'John Doe',
      labName: 'LabCorp',
      notes: 'Follow-up blood work - showing improvements in lipid panel',
      biomarkers: {
        create: sampleBiomarkers.map(biomarker => {
          const previousBiomarker = previousBiomarkers.find(p => p.name === biomarker.name);
          const status = determineStatus(biomarker.value, biomarker.referenceMin, biomarker.referenceMax);
          
          let previousValue = null;
          let changePercent = null;
          let trend = 'STABLE';
          
          if (previousBiomarker) {
            previousValue = previousBiomarker.value;
            changePercent = ((biomarker.value - previousBiomarker.value) / previousBiomarker.value) * 100;
            trend = calculateTrend(biomarker.value, previousBiomarker.value);
          }

          return {
            ...biomarker,
            status,
            previousValue,
            changePercent,
            trend,
          };
        })
      }
    }
  });

  console.log('✅ Created current report:', currentReport.id);

  // Create another report (6 months ago) for more trend data
  const olderReport = await prisma.bloodReport.create({
    data: {
      reportDate: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000), // 6 months ago
      patientName: 'John Doe',
      labName: 'LabCorp',
      notes: 'Initial baseline blood work',
      biomarkers: {
        create: previousBiomarkers.map(biomarker => ({
          ...biomarker,
          value: biomarker.value * 1.1, // Slightly higher values
          status: determineStatus(biomarker.value * 1.1, biomarker.referenceMin, biomarker.referenceMax),
          trend: 'STABLE',
        }))
      }
    }
  });

  console.log('✅ Created older report:', olderReport.id);

  console.log('🎉 Database seeded successfully!');
  console.log('📊 Created 3 sample reports with trend analysis');
  console.log('🔬 Sample biomarkers include: Lipid Panel, Liver Function, Kidney Function, CBC, and Metabolic Panel');
}

seed()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
