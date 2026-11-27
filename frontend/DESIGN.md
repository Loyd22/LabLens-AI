# LabLens AI design

## Clinical Modernism

**Idea**  
Bring the useful details of a laboratory report into focus.

**Visual reference**  
The field of view of an optical instrument. Focus brackets connect the hero photograph to the upload target. Hovering or focusing the hero action draws the brackets inward. The drop zone responds with the same movement.

**First impression**  
A quiet clinical editorial with generous spacing, short descriptions, and recognizable laboratory equipment. The split hero pairs oversized Manrope type with a square microscope photograph.

**Alternatives considered**  
A microscopy-led visual was too abstract for a utility centered on documents. A report-first layout made the workflow immediate but offered little room for context. The chosen layout uses an editorial introduction and takes visitors directly to the working upload via the primary action.

The cleanliness and navigational clarity of Studio Brusco informed the brief. Integrated Biosciences informed the restraint around scientific imagery. [Studio Brusco project](https://www.e-t.studio/works/studio-brusco) · [Integrated Biosciences design review](https://codewebbarcelona.com/en/featured-web-design-integrated-biosciences-elliott-mangham/)

## Design system

- The ground is `#F5F7F4`, the ink is `#142B27`, and primary actions use `#123D38`. Sage `#DCEBE5` identifies the analysis workspace, and pale green `#DFEDCE` highlights the hero action.
- Manrope sets display type and headings. Inter sets body and interface text. Measurements, dates, and trends use tabular numerals.
- An elastic content grid widens photographs and the hero on large screens. Report text and explanations use shorter line lengths. Hairline dividers and one border-radius scale carry across surfaces.
- Motion is limited to brief focus, hover, and drag feedback. The page stays still at rest, with an indeterminate spinner only during active requests. Reduced-motion settings stop CSS animation and smooth scrolling.

```text
Home
  Wordmark                 Navigation                 Analyze
  Display and actions    | Framed laboratory photography
  Capabilities heading
  Specimen photograph    | Four divided capability rows
  Workflow heading                                   Link
  Upload                 | Extract                   | Review
  Analysis workspace and synthetic-data notice
  Upload controls        | Results, metadata and explanation
  Saved report heading
  Report metadata                                    Actions
  Brand and description  | Footer navigation and disclaimer

Saved report
  Return to my reports
  Title and metadata     | Generate or read AI explanation
  Four-part summary
  Measurements by category
  Comparable history charts
  AI explanation

Error and unavailable pages
  Main header, clear error and one recovery action, footer
```

## Photography

Original photographs made with the built-in imagegen tool. The workspace copies are optimized WebP files, and the source renders are kept outside the repository.

**[Microscope hero](public/images/lab-microscope.webp)** · 1254 × 1254

> Use case: photorealistic-natural. Produce an original square-format editorial photograph for the right half of the LabLens AI healthcare website hero. At a clean, modern clinical laboratory bench, a premium unbranded off-white binocular optical microscope is the single subject. Tight three-quarter view at bench height, with both eyepieces, objective barrels and glass slide stage clearly recognizable. Put the microscope slightly right of center with its full silhouette largely within the middle 70 percent for mobile cropping. Morning light through a tall frosted laboratory window creates softly defined linear reflections, sage-tinted shadows and a bright, softly out-of-focus clinical interior. Restrained palette of bone white, smoked dark teal, subdued silver and pale sage. Authentic material detail, tactile photographic grain, natural depth of field, premium medical editorial campaign photographed on a 50mm lens. Give the microscope believable proportions. No people, text, logos, data overlays, watermarks, labels, or fictional institution branding.

**[Specimen vials](public/images/lab-vials.webp)** · 1240 × 620

> Use case: photorealistic-natural. Original premium scientific editorial macro photograph for a landscape panel on the LabLens AI website. Show a tidy rhythm of unlabeled clean transparent glass specimen vials upright in a brushed steel rack on a pale sage worktop, photographed at a low 3/4 angle with a close focus on glass rims and subtle reflections. A few plain muted jade caps behind the open glass silhouettes are out of focus. Cool side-light and shaded background give strong dimensional depth, with enough contrast to read the glass. A sophisticated editorial composition with the key detail near the center and room for wide cropping. Sage, soft stainless steel, restrained dark clinical teal, off-white highlights. Crisp optical detail, soft grain, credible modern laboratory atmosphere. No body fluids, people, labels, lettering, text, logos, overlays, watermarks, or fictional institution branding.

## Application details

The website uses the existing Next.js App Router and FastAPI contracts. Saved report deletion uses the existing API and waits for a successful response before removing the entry. Uploads remain in browser memory for the page session. Laboratory measurements and textual classifications appear separately from AI explanations. The local-only rule and synthetic-data guidance apply on every page.

The file picker offers local previews for PNG and JPEG files. GIF and TIFF uploads use a file icon with the filename and size.

## Verification

- The production browser suite exercised keyboard navigation, the mobile menu, file validation, drag and drop, preview, replacement, removal, analysis, report charts, saving an explanation, and confirmed deletion. It used FastAPI and a disposable PostgreSQL database with synthetic records. The OpenAI calls used a local test double.
- A separate FastAPI instance with unavailable storage returned HTTP 503. The browser showed the storage error and recovered when the retry could reach the healthy instance.
- Screenshots cover widths from 320 to 2560 pixels. Tested layouts showed no horizontal overflow. Axe reported zero violations on the tested home, workflow, report, confirmation, storage, and 404 states.
- The Awwwards tooling recorded 1.24 seconds for mobile LCP and 0 for CLS on a throttled local landing-page run. The HTML audit reported zero failures. The canonical and sitemap warnings reflect a local-only site with indexing disabled.

An independent screenshot review rated design 8.3, usability 8.1, creativity 7.7, and content 8.1, for a weighted 8.10 out of 10. The final mobile crop retains more of the microscope eyepieces.
