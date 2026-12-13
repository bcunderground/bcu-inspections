// Standard wording, copied from BC Underground Inc sample reports.
// **double stars** = bold in the PDF.  {placeholders} are filled in automatically.
const TEXT = {
  objective: {
    crd: 'On {inspDate}, and at your request, BC Underground Inc (BCUI), conducted a CRD Assessment septic system assessment of the onsite sewage system servicing {address}. The purpose of this inspection was to determine the current condition, performance and location of the septic system and its components. **Your CRD Confirmation number is {conf}**',
    re: 'On {inspDate}, and at your request, BC Underground Inc (BCUI), conducted a septic system assessment of the onsite sewage system servicing {address}. The purpose of this inspection was to determine the current condition, performance and location of the septic system and its components for a real-estate transaction.',
    gen_interest: 'On {inspDate}, and at your request, BC Underground Inc (BCUI), conducted a septic system assessment of the onsite sewage system servicing {address}. The purpose of this inspection was to determine the current condition, performance and location of the septic system and its components.',
    gen_failure: 'On {inspDate}, and at your request, BC Underground Inc (BCUI), conducted a septic system assessment of the onsite sewage system servicing {address}, following a reported system failure. The purpose of this inspection was to determine the current condition, performance and location of the septic system and its components, and to identify the likely cause of the failure.',
    gen_backup: 'On {inspDate}, and at your request, BC Underground Inc (BCUI), conducted a septic system assessment of the onsite sewage system servicing {address}, following a reported backup. The purpose of this inspection was to determine the current condition, performance and location of the septic system and its components, and to identify the likely cause of the backup.',
  },
  limitations111: 'Please note that this document provides a summary based solely on observations made on {inspDate}. BC Underground Inc and Marek Gomolka ROWP PL/IN cannot be held responsible for ensuring the quality of the original installation, materials, or system design.  Additionally, it is not practical to inspect all components, identify their exact location, function, or life expectancy.  Is the systems owner’s responsibility to comply with the **Sewer System Regulations** and all local bylaws when operating and maintaining the system throughout its lifespan. The assessment of the system was conducted with the primary objective of prioritizing the safety, health, and welfare of the public, as well as protecting the environment and promoting health and safety in the workplace.',
  limitations112: '**Conflict of Interest.** BC Underground Inc. represents that it presently has no interest, which would conflict in any manner with the system inspection and or reporting in this document.',
  recordsIntro: 'As part of the assessment, BC Underground Inc contacted Vancouver Island Health Authority (VIHA) and requested a copy of the Septic System Record (commonly referred to as a “filing”).  Summary of documents reviewed or requested as part of the assessment',
  scumIntro: 'At the time of the site assessment the approx. scum and sludge levels were as follow:',
  pumpRule: 'In general, a pump-out is recommended when the combined scum and sludge layers exceed 30% of the tank’s working volume.',
  maintainTitle: 'MAINTAIN',
  maintainSub: 'Regular maintenance of your septic System is Critical to its lifespan.',
  maintainIntro: 'A well-maintained system can last a long time, estimated at 40 years before significant repair or replacement is needed.  Unmaintained systems commonly malfunction within 15 years or less.',
  maintainObjLead: 'The objective of your ROWP maintenance provided is to:',
  maintainObj: ['Confirm the safety of the sewerage system.', 'Confirm that the system is performing as intended.', 'Write a brief report on each maintenance visit.'],
  maintainReg: 'The Sewerage System Regulation stipulates that maintenance must only be performed by Authorized Persons (ROWP) or Professional (P. Eng_. Refer to the Applied Science Technologist’s and Technicians of BC (ASTTBC) website for a current listing of Authorized Persons (ROWP’s) in your area.',
  maintainRegLink: 'https://asttbc.org/registrants/registrant-directory/#',
  maintainB1: 'Well maintained septic systems can last a long time.  There are a number of differing opinions but in general, a system should last 25-40 years if operated and maintained correctly.  (refer to links below)',
  maintainLinks: ['https://www.epa.gov/septic/why-maintain-your-septic-system', 'https://www.crd.ca/media/file/4-panel-brochure-septic-savvy-april2020?sfvrsn=3e0c1ecc'],
  maintainB2: 'The operating life cycle of a system varies greatly depending on usage, lifestyle, design, materials and other factors.  According to the US Environmental Protection Agency, “If your septic system is more than 25 to 30 years old, start planning for an upgrade before you are in an emergency situation. It is likely your system is close to the end of its useful lifespan.’',
  summaryIntro: 'Without Prejudice and as per the SSR, SPMV3, ASTTB and ROWP Practice Guidelines 8.0 Annex 1 – Guidelines for Providing Inspection Service and with the primary objective of prioritizing the safety, health, and welfare of the public, as well as protecting the environment and promoting health and safety in the workplace.',
  summaryLead: 'Generally, and at the time of the site visit:',
  regulation: 'As per Public Health Act - Sewerage System Regulations BC. Reg. 76/2022 Only a person registered as a ROWP is authorized to carry out the work associated with design, installation, repair or maintenance of septic systems',
  closing: 'We trust that you will find the information in this document useful. Should you have any further questions or require clarification on any of its content, please contact us at any time.',
  disclaimerTitle: 'DISCLAIMER: BC UNDERGROUND INC DOCUMENTS AND REPORTS',
  disclaimerIntro: 'All documents and reports ("Documents") prepared by BC Underground Inc, a Septic System Planner and Installer located in Victoria, BC, are the exclusive property of BC Underground Inc and are protected by intellectual property laws and regulations. These Documents include but are not limited to, Septic System Inspection Reports, Planning and Installation Reports, and any other materials generated by BC Underground Inc for its clients.',
  disclaimerItems: [
    ['Non-Disclosure:', ' Recipients of any BC Underground Inc Document shall maintain strict confidentiality and shall not disclose, share, or otherwise make available any part of these Documents to any third party without the prior written consent of the President of BC Underground Inc, unless required by law or a governing body or other applicable regulatory authorities. In such cases where disclosure is legally mandated, the recipient shall notify BC Underground Inc promptly and take reasonable steps to limit the extent of disclosure to the minimum required by law or regulatory obligation.'],
    ['Non-Commercial Use', ': BC Underground Inc Documents are intended solely for the use of the recipient and may not be used for any commercial purposes, including but not limited to selling, licensing, or offering them as part of a service without the express written consent of BC Underground Inc.'],
    ['No Reproduction or Modification', ': Recipients shall not reproduce, modify, or create derivative works based on the content of any BC Underground Inc Document without obtaining the prior written permission of BC Underground Inc.'],
    ['No Representation or Warranty', ': BC Underground Inc makes no representation or warranty, either express or implied, regarding the accuracy, completeness, or fitness for a particular purpose of the information contained in its Documents. Recipients shall use these Documents at their own risk and shall not hold BC Underground Inc liable for any consequences arising from their use.'],
    ['Ownership and Attribution', ': All copies of BC Underground Inc Documents made by the recipient must include the original copyright and ownership notice, clearly indicating " BC Underground Inc. All rights reserved."'],
    ['Return or Destruction of Documents', ': In the event that the recipient is not authorized to possess or retain any BC Underground Inc Document or if requested by BC Underground Inc, the recipient shall promptly return the Document(s) or, at BC Underground Inc\'s discretion, destroy all copies in their possession.'],
  ],
  disclaimerEnd: 'By accepting or accessing any BC Underground Inc Document, the recipient agrees to be bound by the terms and conditions stated above. Failure to comply with these terms may result in legal action and liability for damages.',
  disclaimerContact: 'For any inquiries regarding the use or distribution of BC Underground Inc Documents, please contact:',
};

// Component sections of the report (in PDF order).
const SECTIONS = [
  { key: 'septic', title: 'Septic Tank(s)', group: 'eval', on: true },
  { key: 'lift', title: 'Lift Station / Pump Chamber', group: 'eval', on: false },
  { key: 'atu', title: 'Treatment Plant', group: 'eval', on: false },
  { key: 'scum', title: 'Scum & Sludge', group: 'e14', on: true, special: 'scum' },
  { key: 'dbox', title: 'D- Box', group: 'e14', on: true },
  { key: 'manifold', title: 'Manifold / Cleanouts', group: 'e14', on: true },
  { key: 'field', title: 'Field and laterals', group: 'e14', on: true },
];

// Owner maintenance master sheet library (from Master Maintenance Plan xlsx).
const MEASURE = [
  'Approx total depth of effluent Chamber 1', 'Approx total depth of sludge level Chamber 1', 'Approx total depth of scum level Chamber 1',
  'Approx total depth of effluent Chamber 2', 'Approx total depth of sludge level Chamber 2', 'Approx total depth of scum level Chamber 2',
];
const PUMP_NOTE = 'NOTE:  Pump out frequency to be determined by scum and sludge levels in the septic tank.  Typical time between tank pump outs is 3 to 5 years.';
const MASTER = [
  { key: 'septic', name: 'Septic Tank', vol: true, on: true, measure: true, note: PUMP_NOTE, tasks: [
    'Check tank lid and risers for signs of leaking or cracks', 'Inspect and clean effluent filter(s).  Replace if necessary', 'Note amount of growth on effluent filter',
    'Confirm fluid levels are not below or above the inlet or outlet pipe', 'Inspect all tank baffles including inlet and outlet baffles (if so equipped)', 'Check and record sludge and scum levels in both chambers'] },
  { key: 'lift', name: 'Lift Station Tank', vol: true, on: false, measure: true, note: PUMP_NOTE, tasks: [
    'Check tank lid and risers for signs of leaking or cracks', 'Check and Trigger Alarm on Panel. Record visual and audible alarm is operational', 'Manually trigger all floats and confirm working condition',
    'Confirm fluid levels are not below the inlet pipe', 'Inspect all tank baffles including inlet and outlet baffles (if so equipped)', 'Check and record sludge and scum levels in both chambers'] },
  { key: 'pump', name: 'Pump Chamber', vol: true, on: false, measure: false, tasks: [
    'Check tank lid and risers for signs of leaking or cracks', 'Check and Trigger Alarm on Panel. Record visual and audible alarm is operational', 'Manually trigger all floats and confirm working condition',
    'Record pump run time / cycle counter readings (if so equipped)', 'Inspect pump, discharge assembly and check valve for leaks or wear'] },
  { key: 'atu', name: 'Treatment Plant', vol: true, model: true, on: false, measure: true, note: PUMP_NOTE, tasks: [
    'Check tank lid and risers for signs of leaking or cracks', 'Check Air Pump and Clean Air Filter', 'Refer to Manufactures maintenance Plan and From 7-2 ATU Checklist',
    'Confirm fluid levels are not below or above the inlet or outlet pipe', 'Inspect all tank baffles including inlet and outlet baffles (if so equipped)', 'Check and record sludge and scum levels in both chambers'] },
  { key: 'dbox', name: 'D- Box', vol: false, on: true, tasks: [
    'Check D- Box for watertightness', 'Confirm equal distibution of effluent through each lateral', 'Measure biomat build up if any', 'Clean / dispose of biomat of solid build up in D-Box'] },
  { key: 'field', name: 'Dispersal Field', vol: false, on: true, tasks: [
    'Inspect dispersal field for signs of leaks, effluent breakout and strong odors', 'Inspect laterals, noting any blockages, biomat buildup or root ingress',
    'Record and confirm squirt heigh as per design and SPMV3 guidelines in pressure systems', 'Vacuum / cleanout any solid and or Biomat buildup accumulating inside laterals',
    'Confirm protection of the dispersal field w/ no structures, heavy traffic, erosion or surface water flows present',
    'Maintain the dispersal filed by ensuring tall weeds, brush and tress do not establish roots that could damage the laterals.'] },
];

const DEFAULT_SETTINGS = {
  inspector: 'Marek Gomolka, ROWP PL IN',
  reg: 'Reg.# OW0948',
  phone: '250 814 7945',
  email: 'info@bcunderground.ca',
  crdName: 'Tara Stott',
  crdEmail: 'tstott@crd.bc.ca',
  startNumber: { '2026': 8 },
  crdSubject: 'CRD Conf No. {conf}',
  crdBody: 'Good morning, {crdFirst}\n\nAttached the Backup and Report for the CRD assessment c/o Conf No. is {conf}',
  clientSubject: 'Septic Inspection Report {projectNo} - {address}',
  clientBody: 'Hello {first},\n\nPlease find attached the septic system inspection report for {address}.\n\nThank you,',
};
