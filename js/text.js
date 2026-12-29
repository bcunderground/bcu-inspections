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
  pumpRule: 'In general, a pump-out is recommended when total solids accumulations (scum and sludge) are more than 1/3 of the internal height of the tank (SPM III-7.3.3).',
  // Wording used before version 1.6. Only for reports approved back then, so their PDFs never change.
  pumpRuleOld: 'In general, a pump-out is recommended when the combined scum and sludge layers exceed 30% of the tank’s working volume.',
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
const PUMP_NOTE = 'NOTE:  Pump out frequency to be determined by scum and sludge levels in the septic tank.  See SPM Table III-35 for estimated intervals.';
const PUMP_NOTE_OLD = 'NOTE:  Pump out frequency to be determined by scum and sludge levels in the septic tank.  Typical time between tank pump outs is 3 to 5 years.';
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

// ROWP Practice Guidelines 8.4.2 terminology. "term" prints on the report; "ref" and "detail" are for Marek only (never printed).
const FINDINGS = [
  { code: 'a', term: 'This system is operating in a normal manner as intended by its design', detail: [
    'All wastewater was confirmed to arrive at each component and travel through the system in a normal manner without wastewater backing up or being diverted;',
    'In a gravity distribution system, all dispersal pipes receive approximately equal flows, or, flows with variations not exceeding 10% for any one pipe;',
    'In a pressurized distribution system, all laterals receive approximately equal flows and the squirt height as measured at the ends of all laterals does not vary by more than approximately 10% from the original squirt height recorded at time of commissioning, or as compared to all other laterals;',
    'The effluent sample(s) taken from the treatment plant/process meet the permit/Filing document standards;',
    'For a lagoon, the effluent level is below the design freeboard;',
    'Where a treatment plant or process is installed, the results of laboratory testing will determine whether the effluent quality meets the requirements of the design. Even if all other aspects of the system are or appear in good order, where effluent strength exceeds the requirements, the system is identified to be experiencing a “performance malfunction.”'] },
  { code: 'b', term: 'This system is operating, but a partial restriction or backing up is occurring', detail: [
    'All wastewater was confirmed to arrive at each component but was found to partially back up or was restricted at any component. This can be evident as a fluid level higher than the invert of the outlet pipe but not reaching the mid-point of an inlet or outlet pipe;',
    'In a gravity distribution system, all dispersal pipes receive flows however variations exceeding 10% but less than 25% for any one pipe was observed inside and along the runs of any dispersal pipe;',
    'At the end of a pump cycle or flow test, effluent is observed to flow backward into the distribution box from one or more distribution pipes;',
    'In a pressurized distribution system, flows are visible from all laterals, but one or more laterals had a variation greater than 10% from the original squirt height recorded in the system commissioning or as compared to the other laterals;',
    'For a lagoon, the effluent level is approximately at the designed freeboard.'] },
  { code: 'c', term: 'Performance malfunction', detail: [
    'The dispersal area has less Vertical Separation than required by the standards at the time of construction',
    'The fluid level is at or above the mid-point of any inlet or outlet pipe of any component;',
    'Any backing up is found in a pump chamber, siphon or other dosing device contrary to the normal operating level for that component;',
    'Wastewater is escaping or groundwater is entering from any point in the system contrary to plan/design;',
    'In a gravity distribution system, one or more dispersal pipes have no visible flow or variations of 25% or more are observed inside and along the runs of any dispersal pipe;',
    'In a pressurized distribution system, one or more laterals have no visible flow or variations of 25% or more are observed in any lateral during a squirt test;',
    'Effluent or monitoring port samples do not meet the requirements of the original permit or Filing document;',
    'Intrusion of solids into the dispersal area (high BOD due to inadequate septic tank maintenance) and diminished performance of CTDS, type 2 or type 3 technologies (no longer meeting the SSR performance standards);',
    'For a lagoon, the effluent level is above the design freeboard of the lagoon (normally 0.6 m below the top of berm).'] },
  { code: 'd', term: 'System operation could not be fully determined', detail: [
    'The ROWP could not gain access to the building to confirm where all wastewater flows travel to.',
    'The system has not been in use for several weeks and the ROWP has concerns that observations may not reasonably reflect behaviour and/or performance of the system when in actual use;',
    'The water supply into the building was not functioning;',
    'One or more components could not be accessed, potentially due to:',
    '– Depth of hand digging required is more than 60 cm below the surface resulting in a large excavation not anticipated or normally encountered,',
    '– Soils are very compacted and breaking through this layer could result in damage to a component below,',
    '– Soils contain large rocks, cobble, building debris, that may result in a large excavation not anticipated or normally encountered',
    '– High groundwater conditions over top of a component,',
    '– Landscaped areas where the disturbance required for gaining access to a component may upset the property owner and/or require additional restoration work that would add an unforeseen expense to the client’s budget,',
    '– The component is inaccessible due to asphalt, concrete or other paving materials, a structure or other obstruction',
    'The effluent sample is about to be submitted to the lab. If an effluent sample could not be obtained, the reason should be explained in the report'] },
  { code: 'e', term: 'Illegal or prohibited feature', detail: [
    'It is suspected or confirmed that the system was installed without a permit or completed Filing document. This should be clarified in the report with all details given to substantiate the claim;',
    'There is an intentional or non-intentional diversion that could or is allowing effluent to escape continuously or seasonally from the system;',
    'The number of bedrooms or building floor space exceeds the original design of the system or the permit or Filing document issued;',
    'A second residence or building is connected which exceeds the original design of the system or the permit or Filing document issued;',
    'A sani-dump or other connection is installed that permits wastewater from sources other than this building to enter the system;',
    'A garbourator or other device is installed in the building and connected to the system if the permit or Filing documents state they are not allowed for this system;',
    'Backwash from, or floor drain around, a swimming pool or hot tub is connected to the system;',
    'Backwash or drain from water treatment equipment is connected to the system;',
    'A building, or extension to the building, was made over top a component;',
    'The system is partially/fully within a neighbouring property; Note: Only permitted if both property owners make a legal agreement that is registered on the land titles;',
    'Some or all of the system was modified, reducing horizontal setback standards as required at the time of construction;',
    'One or more components do not meet required setbacks;',
    'A residential system is receiving high strength and/or high volumes of wastewater; and,',
    'The type and/or volume is contrary to the intended design and is not permitted unless prior permission from the Authorized Person/Health Authority was obtained.'] },
  { code: 'f', term: 'Potential health or safety hazard', detail: [
    'A Biological Hazard may be present:',
    '– Effluent is or appears to be escaping the system to the surface;',
    '– Effluent is backing up into the building where the effluent is or could likely overflow at some point within a plumbing fixture or appliance; and,',
    '– Effluent is or has the potential of coming into contact with people in any manner that is or could pose a Health Hazard as defined under the Sewerage System Regulations, provincial Health Act, or any other regulation or act that may be applicable.',
    'An Electrical Hazard may be present:',
    '– An electrical health hazard is suspected or has been identified.',
    'A Physical Hazard may be present:',
    '– A severely broken, damaged, or unsecured lid, or a structurally unsound component that could pose a physical health hazard has been identified.',
    'Where a PI discovers or suspects a health or safety hazard they should report the issue to the landowner immediately. Notification of the location and circumstances needs to be made to the local Health Authority, BC Safety Authority (electrical), local Building Department (electrical), Ministry of Environment, Environment Canada, Department of Fisheries & Oceans, or other appropriate agencies/authorities who will investigate and make a final determination whether such a hazard exists or not. The PI is required to make this notification under the ASTTBC Code of Ethics Principle 1 and 9.'] },
];
// Recommendation labels (ROWP 8.4.2 g-i).
const REC_LABELS = [
  { code: 'g', term: 'Improvement', detail: ['A recommendation that could improve safety or performance, or prevent a malfunction or health hazard if implemented. Often, these are items that were not required at the time the system was installed, such as risers to the surface, an effluent filter, or other features on systems built pre-Sewerage System Regulations. A baffle still in place but showing deterioration (preventative maintenance), or a pump chamber that does not have a high level alarm are two examples of improvements which could prevent serious future problems.'] },
  { code: 'h', term: 'Caution', detail: ['A component, device, or feature that while allowed or legal to use, can be a source of problems or a need for increased maintenance and monitoring of some or all of the system. Continuous flushing urinals, over-sized jet tubs, multi-headed showers and in-sink garbage disposals for example. If any of these items are specifically not allowed according to the information on the permit or Filing, the item also becomes an “Illegal or Prohibited Feature.”'] },
  { code: 'i', term: 'Repair', detail: ['A requirement that affects safety or performance and is necessary regardless of the system’s age. A missing baffle (performance) or a cracked lid (safety) are two examples of repairs.'] },
];

// SPM V3 Table III-35: Estimated Septic Tank Pumping Frequencies in Years (page A27).
// null = blank in the SPM. notRec = how many cells, counted from the right, are above the SPM's thick line (size not recommended).
const PUMP_TABLE = {
  people: [2, 4, 6, 8, 10, 12],
  rows: [
    { L: 2300, gal: 500, years: [8.0, 2.9, 1.6, 1.0, 0.7, 0.6], notRec: 6 },
    { L: 2700, gal: 600, years: [10.5, 3.7, 2.1, 1.3, 1.0, 0.7], notRec: 6 },
    { L: 3405, gal: 750, years: [14.6, 5.2, 2.9, 1.9, 1.3, 1.0], notRec: 4 },
    { L: 4100, gal: 900, years: [null, 6.8, 3.7, 2.4, 1.8, 1.3], notRec: 3 },
    { L: 4500, gal: 1000, years: [null, 8.0, 4.4, 2.9, 2.1, 1.6], notRec: 3 },
    { L: 5000, gal: 1100, years: [null, 9.2, 5.0, 3.3, 2.4, 1.8], notRec: 3 },
    { L: 5900, gal: 1300, years: [null, 11.8, 6.5, 4.2, 3.0, 2.3], notRec: 2 },
    { L: 6800, gal: 1500, years: [null, null, 8.0, 5.2, 3.7, 2.9], notRec: 1 },
    { L: 7300, gal: 1600, years: [null, null, 8.8, 5.7, 4.1, 3.1], notRec: 1 },
  ],
};
// Municipalities covered by CRD Bylaw 3479 (Central Saanich is NOT one of them).
const CRD_MUNIS = ['Colwood', 'Langford', 'North Saanich', 'Saanich', 'View Royal'];

const PumpEst = (() => {
  const num = v => parseFloat(String(v == null ? '' : v).replace(/[,\s]/g, '')) || 0;
  // Only trusts a municipality written on its own after a comma, so "West Saanich Road, Sidney" or "Central Saanich" never match.
  function muni(r, e) {
    if (e.muni) return e.muni;
    const parts = (r.address || '').split(',').slice(1).map(s => s.replace(/\s+(BC|B\.C\.|British Columbia)\b.*$/i, '').trim().toLowerCase());
    return CRD_MUNIS.find(m => parts.includes(m.toLowerCase())) || '';
  }
  // Marek's rules: next smaller tank, next higher occupancy; a blank cell moves on to the next higher occupancy.
  function lookup(size, unit, people) {
    const key = unit === 'L' ? 'L' : 'gal', T = PUMP_TABLE;
    let row = -1;
    T.rows.forEach((x, i) => { if (x[key] <= size) row = i; });
    let col = T.people.findIndex(p => p >= people);
    if (row < 0 || col < 0) return null;
    while (T.rows[row].years[col] == null) col++;
    return { row, col, years: T.rows[row].years[col], size: T.rows[row][key], people: T.people[col],
      exact: T.rows[row][key] === size && T.people[col] === people, notRec: col >= T.people.length - T.rows[row].notRec };
  }
  function evaluate(r) {
    const e = ((r.sections || {}).scum || {}).est || {};
    const size = num(e.size), people = Math.ceil(num(e.people)), m = muni(r, e), missing = [];
    if (!e.vacant) { if (size <= 0) missing.push('tank size'); if (people <= 0) missing.push('number of people'); }
    if (!m && e.sysType !== '2') missing.push('municipality');
    if (!e.sysType && m !== 'other') missing.push('system type');
    const hit = !e.vacant && size > 0 && people > 0 ? lookup(size, e.unit, people) : null;
    const out = { missing, hit, muni: m, auto: '' };
    if (missing.length) return out;
    const crd = m !== 'other' && e.sysType === '1';
    const tail = 'Actual timing is to be determined by regular monitoring of scum and sludge levels' + (crd ? ', or by the 5-year pump-out requirement of CRD Bylaw No. 3479, whichever comes first.' : '.');
    const tank = n => `${/^8/.test(n) ? 'an' : 'a'} ${n.toLocaleString('en-CA')} ${e.unit === 'L' ? 'L' : 'Imp. gal'} tank`;
    const occ = n => `${n} occupant${n === 1 ? '' : 's'}`;
    if (e.vacant) out.auto = `The residence was vacant at the time of the assessment, so a pump-out interval could not be estimated. ${tail}`;
    else if (!hit) out.auto = `The SPM (Table III-35) does not give an estimated pump-out interval for ${tank(size)} and ${occ(people)}. ${tail}`;
    else out.auto = `Based on ${tank(size)} and ${occ(people)}, the SPM (Table III-35) estimates a pump-out interval of approximately ${hit.years} year${hit.years === 1 ? '' : 's'} from the last pump-out, for a year-round residence. `
      + (hit.exact ? '' : `The table has no figure for this exact combination, so its figure for ${tank(hit.size)} and ${occ(hit.people)} was used. `)
      + `This is an estimate only and will change with occupancy. ${tail}`;
    return out;
  }
  // The line that prints ('' = nothing prints).
  function line(r) {
    const e = ((r.sections || {}).scum || {}).est || {};
    return e.omit ? '' : e.custom ? (e.text || '').trim() : evaluate(r).auto;
  }
  const lastPump = r => ((((r.sections || {}).scum || {}).est || {}).last || '').trim() || 'unknown';
  // Reports approved before version 1.6 keep the wording they were approved with.
  const oldWording = r => r.status !== 'draft' && !r.wording;
  return { evaluate, line, lastPump, lookup, oldWording };
})();
