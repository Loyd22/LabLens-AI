import { FileScan, LibraryBig, ListTree, TextSearch } from 'lucide-react';

export const capabilities = [
  { icon: FileScan, title: 'Report extraction', text: 'Read test names, measurements, units, and reference ranges from a laboratory report image.' },
  { icon: ListTree, title: 'Structured biomarkers', text: 'Review measurements by category. Missing values and ranges are marked for verification.' },
  { icon: TextSearch, title: 'Plain-language explanations', text: 'Read an AI-generated explanation alongside the measurements that informed it.' },
  { icon: LibraryBig, title: 'Saved report library', text: 'Open saved reports and see earlier measurements when comparable history is available.' },
];

export const steps = [
  { title: 'Upload your report', text: 'Choose a sharp image with the full laboratory report visible.' },
  { title: 'Extract the measurements', text: 'LabLens reads the image and organizes the results it can identify.' },
  { title: 'Review the findings', text: 'Check the extracted readings against the original and read the AI explanation.' },
];
