# Dollhouse — who stands for whom, and the scenes to fix

Agreed with Maria on 2026-12-09, following Rotem's feedback (#250: one fixed role per character, the picture matches the text). The world's texts stay as they are; only the pictures change.

**Keep the look.** We like the existing pictures very much and don't want anything different or in another manner: what is needed is something very close to what there is. Only some of the pictures change, so the new ones must sit next to the old ones unnoticed: the same style, characters, colours, light and framing.

## The cast

| ER role | Dollhouse character | Stations |
|---|---|---|
| Child | the doll with brown pigtails | all 10 |
| Parent | **the mother doll** (new: the blonde doll in green, redrawn as a grown-up: taller, adult hair and face) | all 10 |
| Reception and triage nurse | the toy soldier (he: השומר) | 1, 2, 3, 7 (brings the letter) |
| Treatment nurse | the bunny | 6, 9 |
| Specialist | the owl | 7 |
| Doctor | the bear doctor | 5, 10 |

Nobody else: the robot and the small extra dolls leave every scene. The ER technician has no character: the texts say only "the camera takes a picture", and the bunny wraps the cast.

Station numbers: 1 reception · 2 wait-before-triage · 3 triage · 4 wait-doctor · 5 doctor · 6 tests · 7 consult · 8 wait-results · 9 treatment · 10 decision.

## Scene by scene (`public/worlds/dollhouse/art/scene-*.webp`)

In every scene: the pigtail doll and the mother doll. Besides them:

| # | Scene | Who else | Change |
|---|---|---|---|
| 1 | reception | the soldier at the desk | add the mother |
| 2 | wait-before-triage | the soldier calling from the door | remove the bear, owl, bunny, robot, extra dolls |
| 3 | triage | the soldier with the scales | remove the bear, owl, bunny, robot |
| 4 | wait-doctor | nobody | remove everyone else, the bear too (he is the one awaited) |
| 5 | doctor | the bear | remove the owl, bunny, robot, soldier |
| 6 | tests | the bunny, by the magic machine | remove the bear, owl, soldier, robot, extra dolls |
| 7 | consult | the owl, the soldier with the letter | add the child and the mother |
| 8 | wait-results | nobody | remove everyone else |
| 9 | treatment | the bunny treating | redraw |
| 10 | decision | the bear | remove the farewell crowd |

## Prompts

Common to all (put before each):

```text
Edit this existing dollhouse-world illustration. Keep exactly the same 3D felt-toy style, room,
lighting, colours, framing and size. Characters keep their existing look. The child is the doll with
brown pigtails in a pink dress. Her mother is a grown-up doll: taller, adult face and hair, the soft
green dress of the blonde doll, standing or sitting close to the child. Calm and warm, nothing
frightening: no needles, no blood. No text.
```

1. reception: `Add the mother doll beside the child at the desk. The toy soldier at the desk with the open name book hands the child a name badge; a bracelet on her wrist.`
2. wait-before-triage: `The child and the mother sit on the bench. The toy soldier stands at the doorway, waving them in. Remove the bear, the owl, the bunny, the robot and all other dolls.`
3. triage: `The toy soldier weighs the child on the little scales, the mother beside her. Remove the bear, the owl, the bunny, the robot and all other dolls.`
4. wait-doctor: `Only the child and the mother on the sofa with tea, waiting quietly. Remove the bear, the owl, the bunny, the robot, the soldier and all other dolls.`
5. doctor: `The bear doctor gently listens to the child with a stethoscope, the mother beside her. Remove the owl, the bunny, the robot, the soldier and all other dolls.`
6. tests: `The child looks into the round window of the magic machine; the bunny stands by her with a small cotton pad and a plaster. The mother holds the child's hand. Remove the bear, the owl, the soldier, the robot and all other dolls.`
7. consult: `Add the child and the mother, sitting and listening to the owl. Keep the owl and the toy soldier handing her the letter.`
8. wait-results: `Only the child and the mother on the sofa, reading a book among toys. Remove the bear, the owl, the bunny, the robot, the soldier and all other dolls.`
9. treatment (new picture): `The treatment corner: the bunny gently puts a soft bandage on the child's arm as she sits on a little bed; the mother sits beside her. Nobody else: no bear, no robot.`
10. decision: `At the front door the bear doctor waves goodbye; the child and the mother walk out holding hands. Remove the bunny, the owl, the robot, the soldier and all other dolls.`

## Map buttons

- 4 (wait-doctor): the open book with the bear and the house. Fine as it is (its file is named `station-wait-results.webp`).
- 8 (wait-results): today the bear reading in an armchair (file `station-wait-doctor.webp`). The bear is the doctor, and he isn't at station 8, so it needs a new button:

```text
Edit this existing dollhouse map button. Keep exactly the same 3D felt-toy style, round wooden base,
pink armchair, lamp, cushion, blanket, size and transparent background. Remove the bear. On the empty
armchair: a small open picture book; beside it on the base, a little basket of soft toys and blocks.
No characters, no text.
```

- 6 (tests, `station-tests.webp`): the doll beside the magic machine wears teal with a bag and a stethoscope, so she reads as a doll doctor, a role the world doesn't have. Make her our child:

```text
Edit this existing dollhouse map button. Keep exactly the same 3D felt-toy style, magic machine with
its round window, wooden base, size and transparent background. The doll beside the machine becomes
the child of the other scenes: brown pigtails, pink dress, no stethoscope, no bag. She leans to the
round window and looks in with curiosity. No other characters, no text.
```

When the new picture comes in, give both files their right names (`station-wait-doctor.webp` = the book, `station-wait-results.webp` = the armchair) and fix the paths in `world.json`.

Whatever is generated: record its source and licence (CLAUDE.md, media).
