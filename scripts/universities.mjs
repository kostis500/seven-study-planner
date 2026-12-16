/* Writes public/universities.json, the list behind "Dream university", from the Hipo university-domains-list
   (https://github.com/Hipo/university-domains-list, MIT License). Run it again to pick up their changes:

     node scripts/universities.mjs

   Only the name and country of each place are kept. How selective a place is lives in public/universities.js. */
import { writeFile } from 'node:fs/promises';

const SOURCE = 'https://raw.githubusercontent.com/Hipo/university-domains-list/master/world_universities_and_domains.json';

// the names people know them by, where the list has another; two spellings of one place become one
const RENAME = {
  'ETHZ - ETH Zurich': 'ETH Zurich',
  'EPFL - EPF Lausanne': 'EPFL, École Polytechnique Fédérale de Lausanne',
  'University of Athens': 'National and Kapodistrian University of Athens',
  'Dimocritus University of Thrace': 'Democritus University of Thrace',
  'Aegean University': 'University of the Aegean',
  "King's College London, University of London": "King's College London",
  'London School of Economics and Political Science, University of London': 'London School of Economics and Political Science',
  'University College London, University of London': 'University College London',
  'London School of Hygiene & Tropical Medicine, University of London': 'London School of Hygiene & Tropical Medicine',
  'University of Dublin, Trinity College': 'Trinity College Dublin',
  'Washington University, Saint Louis': 'Washington University in St. Louis',
  'Korea Advanced Institute of Science & Technology': 'KAIST, Korea Advanced Institute of Science and Technology',
  'Polytechnic Institute of Milan': 'Politecnico di Milano',
  'University of Roma "La Sapienza"': 'Sapienza University of Rome',
  'Rheinisch Westfälische Technische Hochschule Aachen': 'RWTH Aachen University',
  'Ruprecht-Karls-Universität Heidelberg': 'Heidelberg University',
  'Universität Vienna': 'University of Vienna',
  'Universität Zürich': 'University of Zurich',
  'Universiteit Leiden': 'Leiden University',
  'Karolinska Institute Stockholm': 'Karolinska Institutet',
  'Charles University Prague': 'Charles University',
  'University of Durham': 'Durham University',
  'University of St. Andrews': 'University of St Andrews',
  'University of Witwatersrand': 'University of the Witwatersrand',
  'Shanghai Jiaotong University': 'Shanghai Jiao Tong University',
  'University of Barcelona': 'Universitat de Barcelona',
  'Katholieke Universiteit Leuven': 'KU Leuven',
  "Institut d'Etudes Politiques de Paris (Sciences Po)": 'Sciences Po',
  'Ecole Normale Supérieure de Paris': 'École Normale Supérieure (ENS Paris)',
  'Humboldt Universität Berlin': 'Humboldt-Universität zu Berlin',
  'University of Wisconsin - Madison': 'University of Wisconsin-Madison',
  'Queen Mary, University of London': 'Queen Mary University of London',
};

const response = await fetch(SOURCE);
if (!response.ok) throw new Error(`Couldn't download the list: ${response.status}`);
const rows = await response.json();
const seen = new Set(), list = [];
for (const row of rows) {
  const raw = String(row.name ?? '').replace(/\s+/g, ' ').trim(), country = String(row.alpha_two_code ?? '');
  const name = RENAME[raw] ?? raw, key = `${name.toLowerCase()}|${country}`;
  if (!name || name.length > 160 || !/^[A-Z]{2}$/.test(country) || seen.has(key)) continue;
  seen.add(key);
  list.push([name, country]);
}
list.sort(([a], [b]) => a.localeCompare(b, 'en'));
await writeFile(new URL('../public/universities.json', import.meta.url), JSON.stringify({
  source: 'Hipo university-domains-list, https://github.com/Hipo/university-domains-list, MIT License',
  list,
}) + '\n');
console.log(`${list.length} universities written to public/universities.json`);
