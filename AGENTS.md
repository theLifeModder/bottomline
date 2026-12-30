# Bottomline project instructions

These instructions apply only to Bottomline. Add the owner's new design goals and requirements here as they arrive. Preserve the reasoning behind deliberate details. Record unresolved product decisions for the owner instead of inventing missing commands or changing behavior to simplify implementation.

## Experience first

- Start by asking what will make a driver's work easier, safer and less frustrating. Choose a design only after considering that experience. Aim for a calm, welcoming app that can improve someone's mood during a difficult shift.
- Keep the immediate offer comparison simple. The primary action is time plus pay for a clear hourly result. Keep secondary tools discoverable without crowding it. Keep touch, speech, tablets, split windows, accessibility and editable local records in mind.
- Never interrupt ordinary conversation with errors. Require intentional command phrases outside explicit contexts. Within a command, use the recognized part to explain the specific mistake and demonstrate the correction. Protect drafts, avoid accidental submissions and preserve local data.
- Give every function searchable, precise instructions. Treat help for beginners as a first-class feature. Keep examples, aliases, short summaries, long explanations and tests current when behavior changes.
- Design for many more versions. Use shared boundaries for maps, voice, data and help. Keep the Android speech transport separate from contextual grammar, intent parsing, dialogs and UI actions. Do not give a word like “end” the same meaning in every context.

## Voice controls

- The goal of v-0.3.0.0-voice-update is to make Bottomline usable without looking at the screen. Throughout the entire 3.x.x release cycle, extend voice control until every action in the app can be completed with eyes closed.

- Use configurable multiword triggers. Include Bottomline add, enter, navigate, use and select, plus the separately specified settings and help commands. Recognize “bottom line” as well. Default end-of-speech silence is 1.5 seconds, configurable. Bottomline end always ends capture. Only navigate should request foreground by default, with a setting to disable that request.
- Model the spoken CLI as command, subcommands, type descriptor, optional further subcommands and field designators with arguments. Add dash accepts pay, time, data in either order, details with next and end or enter, and bonus. Stage without enter. Distinguish pending bonus from pending data. Provide a compact bonus control beside each dash name and recalculate after changes.
- Settings reading is interactive for five seconds after playback. Read menu titles in screen order and label submenus. Help uses ten seconds, repeat, explain, quick or quickly, topic selection, search and “that one”. Include CLI as a top-level topic. Split the tree into specific leaves, explain each level and include at least 200 keyword topics with five to ten alternate forms each. Short answers have at most three sentences.
- Keep unspecified features and usage open for the owner. Report CLI gaps and supply a separate file of suggested UX improvements for review. Hold version changes until the owner has reviewed proposals and approved work is complete, unless the owner explicitly requests a version change.
- Commit and push each coherent change promptly to preserve handoff points. Keep signing keys, credentials, build products and real customer records out of Git. Preserve both shell and Gradle build paths. Verify behavior with automated tests and identify anything that still needs a real Android device.

## Commit messages

- Start every commit with `MMDDYYYY--0.X.Y.Z--scope--short-hyphenated-summary`. Leave line two blank. Begin the ordinary title or opening paragraph on line three.
- Use the commit date, the applicable numeric version and a summary specific to the change. Use four numeric components for versions beginning with 0.3, where the initial zero marks a development build. Preserve older release numbering. Follow any exact header supplied by the owner, even if its version differs from the Android version.
- Derive the scope from the files in the commit. Use the deepest directory that contains every changed path, relative to the repository root. For a single file, use its containing directory. Use `project-wide` when the common directory is the repository root.

## Themes and list layout

- Choose evocative theme names that bring a pleasant memory or place to mind. Match each name to its colors, artwork and logo. Preserve existing choices, readable results and easy-to-reach touch targets across phone, tablet and split-screen layouts.
- Use the tall logo until the list including its input line occupies two thirds of the app window. Then use the compact wordmark. Both are hands-free buttons. Keep the entire logo and entry controls in view while just the saved rows scroll. After a data change return to the newest row directly above the entry.
- Starting with v-0.3.0.0-voice-update, a development version uses a leading zero before the three release components. Use all four numbers in commit headers, the Android manifest, version.properties and tags.
