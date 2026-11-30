export const LAB_UNIT_CONVERTER_REFERENCE = {
  title: 'Laboratory unit conversion factors',
  accessed: '2026-11-30',
  sources: [
    {
      title: 'Mayo Clinic Laboratories — International System of Units (SI) Conversion',
      url: 'https://www.mayocliniclabs.com/order-tests/si-unit-conversion.html',
      supports: 'Albumin g/dL × 10 = g/L; general direction of conventional/SI conversion.',
    },
    {
      title: 'CDC/NHANES — Standard Biochemistry Profile Data Documentation',
      url: 'https://wwwn.cdc.gov/Nchs/Data/Nhanes/Public/2021/DataFiles/BIOPRO_L.htm',
      supports: 'Creatinine mg/dL × 88.4 = µmol/L; glucose mg/dL × 0.0555 = mmol/L; total bilirubin mg/dL × 17.1 = µmol/L; albumin g/dL × 10 = g/L; BUN mg/dL × 0.357 = mmol/L.',
    },
    {
      title: 'UK Kidney Registry — Laboratory Conversion Factors, Appendix J',
      url: 'https://www.ukkidney.org/sites/renal.org/files/App%20J_2.pdf',
      supports: 'Urea mmol/L × 6.0 = mg/dL; urea nitrogen mmol/L × 2.8 = BUN mg/dL; albumin g/L × 0.1 = g/dL; glucose mmol/L × 18.02 = mg/dL.',
    },
    {
      title: 'IFCC — A Protocol for the Conversion of Clinical Laboratory Data',
      url: 'https://pmc.ncbi.nlm.nih.gov/articles/PMC2562818/',
      supports: 'International recommendations for clinical laboratory unit conversion, including creatinine, glucose, bilirubin and albumin.',
    },
  ],
  factors: [
    'Creatinine: µmol/L ÷ 88.4 = mg/dL.',
    'Urea: mmol/L × 6.0 = mg/dL urea.',
    'BUN: mmol/L urea × 2.8 = mg/dL BUN. BUN is nitrogen mass, not total urea mass.',
    'Glucose: mmol/L × 18.02 = mg/dL.',
    'Total bilirubin: µmol/L ÷ 17.1 = mg/dL.',
    'Albumin: g/L × 0.1 = g/dL.',
    'CRP: mg/L × 0.1 = mg/dL (mass concentration unit scaling).',
  ],
  limitations: [
    'These are unit conversions only. The tool does not provide reference intervals, diagnose disease or harmonize analytical methods.',
    'Conversion factors may be rounded conventions; the original laboratory report, assay method and local laboratory units take precedence.',
    'Results are displayed to four significant digits; the internal calculation retains full JavaScript numeric precision.',
  ],
} as const
