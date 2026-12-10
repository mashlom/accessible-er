# Sea adventure — who stands for whom, and the scenes to fix

Agreed with Maria on 2026-12-09, following Rotem's feedback (#250: one fixed role per character, the picture matches the text). The texts were adjusted to the pictures: the bosun is the red-haired woman (ru «морячка», he «הימאית»), the engineer is a woman in Hebrew too (המהנדסת).

**Keep the look.** We like the existing pictures very much and don't want anything different or in another manner: what is needed is something very close to what there is. Only some of the pictures change, so the new ones must sit next to the old ones unnoticed: the same style, characters, colours, light and framing.

## The cast

| ER role | Sea character | Stations |
|---|---|---|
| Child | the curly-haired diver in yellow | all 10 |
| Parent | the mother with the long braid, coral jumper | all 10 |
| Reception and triage nurse | the red-haired woman in white and teal (the bosun) | 1, 2, 3 |
| Doctor | the captain | 5, 7, 10 |
| Specialist | the man on the video screen | 7 |
| Treatment nurse | the engineer, the girl in overalls | 9 |

Tests: the sub's sonar, no person.

Station numbers: 1 reception · 2 wait-before-triage · 3 triage · 4 wait-doctor · 5 doctor · 6 tests · 7 consult · 8 wait-results · 9 treatment · 10 decision.

## Scene by scene (`public/worlds/ocean/art/scene-*.webp`)

| # | Scene | Who besides the child and the mother | Change |
|---|---|---|---|
| 1 | reception | the red-haired woman (the bracelet) | none |
| 2 | wait-before-triage | the red-haired woman calling | add her at the hatch |
| 3 | triage | the red-haired woman | remove the captain and the engineer, add the mother |
| 4 | wait-doctor | nobody | none |
| 5 | doctor | the captain | remove the man on the screen, add the mother |
| 6 | tests | nobody | the red-haired woman becomes the mother |
| 7 | consult | the captain, the man on the screen | keep one screen (there are two) |
| 8 | wait-results | nobody | none |
| 9 | treatment ("Gear repair") | the engineer | redraw: she patches the diver's sleeve, not the sub; add the mother |
| 10 | decision | the captain | remove the red-haired woman |

## Prompts

Common to all (put before each):

```text
Edit this existing underwater-adventure illustration. Keep exactly the same soft 3D cartoon style,
room, lighting, colours, framing and size. Characters keep their existing look. The child is the
curly-haired diver in the yellow and teal suit with a clear helmet. The mother has a long dark braid
and a coral jumper, and stays close to the child. Calm and warm, nothing frightening: no needles,
no blood. No text.
```

2. wait-before-triage: `Add the red-haired woman in white and teal at the round hatch, smiling and waving the child in. Keep the child and the mother on the sofa.`
3. triage: `The red-haired woman checks the child with the small finger clip and the monitor; the mother sits beside them. Remove the captain and the girl in overalls.`
5. doctor: `The captain listens to the child with a stethoscope; the mother sits beside them. Remove the man on the video screen (the screen may stay dark or show the sea).`
6. tests: `Replace the red-haired woman with the mother: she points at the sonar screen with the child. Nobody else.`
7. consult: `Keep the captain, the child, the mother and the specialist on the big video screen. Remove the second, smaller screen with a person.`
9. treatment (new picture): `The gear repair corner in the same workshop: the engineer, the girl in overalls, gently sticks a soft patch on a small tear in the sleeve of the diver's suit, like a plaster. The child sits calmly; the mother sits beside them. A toolbox nearby. No sub parts being repaired, nobody else.`
10. decision: `Remove the red-haired woman. Keep the child, the mother and the captain waving goodbye at the pier.`

## Map buttons

- 3 (triage): now the button that was on 8 (the diver and the red-haired woman at the screens): it fits the bosun's check (Maria, 2026-12-10).
- 9 (treatment): now the old `station-pod.png` (a bed and a monitor under a dome): it fits treatment. It is in an older, flatter style than the other buttons; if it stands out, redraw it in their style:

```text
A map button in the exact style of the other underwater-adventure station buttons (soft 3D, round
sandy base with blue rocks, seaweed and corals, transparent background, same size): a glass dome with
a small bed and a monitor with a heart line inside. No characters, no text.
```

- 6 (tests): `Edit this map button: replace the red-haired woman with the curly-haired diver, looking at the sonar. Nothing else changes.`
- 8 (wait-results): for now the same button as 3. A new one: `Edit the triage button (station-wait-results.webp): the red-haired woman sitting by the diver becomes the mother (long dark braid, coral jumper); the diver watches the sonar screen. Nothing else changes.` Save it as a new file, the triage one stays.
- 1 and 10 both show Shevi's dock house on purpose (#159). The unused `station-decision.webp` (the sub surfacing in a round bowl of water) was tried on 10 and rejected: on the sea map it looks like a floating aquarium, not an island.

Whatever is generated: record its source and licence (CLAUDE.md, media).
