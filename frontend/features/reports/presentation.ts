import type { Biomarker } from '@/contracts/reports';

export function groupBiomarkers<T extends Biomarker>(biomarkers: T[]) {
  const groups = new Map<string, T[]>();
  for (const biomarker of biomarkers) {
    const category = biomarker.category || 'Other';
    const group = groups.get(category) ?? [];
    group.push(biomarker);
    groups.set(category, group);
  }
  return Array.from(groups.entries());
}

export function summarizeStatus(biomarkers: Biomarker[]) {
  return biomarkers.reduce((summary, { status }) => {
    switch (status) {
      case 'NORMAL': summary.normal++; break;
      case 'HIGH':
      case 'LOW': summary.abnormal++; break;
      case 'UNKNOWN': summary.unknown++; break;
    }
    return summary;
  }, { normal: 0, abnormal: 0, unknown: 0 });
}
