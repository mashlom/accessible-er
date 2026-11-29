# Procedure picture: weighing (brief for the image generator)

The nurse station (triage) now also weighs the child. Weighing gets its own button, like temperature, oxygen and
blood pressure. It needs **one new picture**, in the same set as the other 18 procedure pictures
(see [README.md](README.md)). The same picture is used in all seven worlds; nothing per world.

## What to deliver

| | |
| --- | --- |
| File | `procedure-weight.png` |
| Size | **512 × 512 px**, square |
| Format | PNG, **RGBA with real transparency** (corners fully transparent, alpha 0) |
| Object placement | one object, centred, fully inside the central 80% of the square (between about 56 px and 455 px on both axes); nothing touches the edges |
| Colours | neutral: soft white, light grey, pale blue, a little mint or peach. No strong world colour (the world's colour is the circle behind the picture) |
| Text | **none**: no numbers, letters or logo, also not on the scale's display |
| Plus | a filled `manifest.json` entry (example below) |

Background tip: generate on a flat **light** background (pale green or pale grey chroma key), not on black. The
previous set was keyed from black and left a dark rim that had to be trimmed by hand.

## How it is shown (so it must read at small size)

- On a procedure button in the station sheet and in the parent's sheet: about **26–40 px**.
- In the books' circles: about **64 px**.
- At the top of the weighing sheet: up to about **250 px**.

The app converts the PNG to a 256 × 256 WebP (`public/procedures/weight.webp`); no need to deliver WebP.

## Prompt

Shared style prompt (identical to the rest of the set), then the object:

> Soft 3D clay-and-felt miniature, cute and calm, for a children's hospital app. Rounded chunky shapes, matte felt
> and plasticine textures, warm soft light from the top left, gentle shadow under the object, pastel colours (soft
> white, light grey, pale blue, mint, peach), no outlines. A single object, centred, three-quarter front view,
> fully inside the central 80% of a square frame. Transparent background. No text, no numbers, no people, no
> faces, no body parts, nothing sharp or scary: no needles, no blood, no wounds.
>
> The object: a small friendly bathroom scale for children, seen from the front and a little above. A low,
> rounded square platform in soft white felt with a pale blue rim, two soft mint footprint shapes on top, and a
> small round blank display at the front edge with a gentle glow and no digits.

Avoid: a balance scale with two pans (⚖️), a scale with numbers on it, feet or legs, a person standing on it, a
tape measure, a ruler.

## Example manifest entry

Add to `files` in [manifest.json](manifest.json):

```json
{
  "file": "procedure-weight.png",
  "kind": "procedure",
  "id": "weight",
  "width": 512,
  "height": 512,
  "transparent": true,
  "description": "Weighing - a small rounded bathroom scale with two footprints and a blank display",
  "url": "<download link of the PNG>"
}
```

If the tool is not the one already in the manifest's `tool` field, write the tool and its licence terms in
`notes` (the project only takes media whose licence allows commercial use).

## Before sending

- Put it next to `public/procedures/blood-pressure.webp` and `temperature.webp`: same light, softness and scale
  of detail.
- Look at it at 32 px and 64 px on white and on a pastel circle: it should still read as a scale.
- No digits anywhere on the display.
- The MLR team looks at the picture before it goes in, as with the texts.
