/** Rotem's station types (issue #250), shown as the colour of a station's icon circle; a wait takes the type of what it waits for */
export const stationType: Record<string, string> = {
  reception: 'admin',
  'wait-before-triage': 'assess',
  triage: 'assess',
  'wait-doctor': 'doctor',
  doctor: 'doctor',
  consult: 'doctor',
  treatment: 'doctor',
  tests: 'tests',
  'wait-results': 'tests',
}
