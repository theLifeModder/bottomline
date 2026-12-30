# Bottomline spoken CLI decisions for the owner

This is a review build at v-0.2.3-devonly, version code 5. The five add types are accounted for. Pay, time, data, details and bonus all work. The descriptions below distinguish intentionally unimplemented command families from the provisional behavior needed to test the rest.

## Commands lacking a definition

| Area | Decision still needed | Review build behavior |
| --- | --- | --- |
| Bottomline use | Which objects can be used, how does a driver name one, and how long should it remain active? | The trigger is editable. No action is assigned. |
| Bottomline select | Which objects can be selected? How should a driver select several items, inspect the selection or clear it? | The trigger is editable. It does not select or change a record. |
| Bottomline settings set | Which settings may change by voice, what are their exact argument names and units, and when is confirmation required? | No settings are written by voice. The touch editor remains available. |
| Bottomline settings adjust | Which settings are adjustable, how should direction and step size be spoken, and what happens at a limit? | No adjustment syntax has been assigned. |
| Bottomline settings read | You defined read menu all and read sub menu X. What is the syntax for reading exactly one value, if desired? | Submenus read their current values. There is no separate single-value command. |

## Ambiguities in the examples

1. **Trigger list.** The opening list contained five phrases. Settings and help were defined later. The review build includes all seven as editable actions, plus the reserved Bottomline end. Custom phrases are mapped to a known action. Listening starts by double tap or by opting into automatic listening.
2. **Target for a bonus.** The command contains no dash name or number. Spoken add stages an increase on the current input line. Each saved result has its own touch button. A pending bonus follows its row if data is submitted first. How should a new voice bonus identify an already saved offer?
3. **A second increase.** Entering another extra amount replaces the previous extra for that dash. That permits correction without double counting. Should repeated bonus commands accumulate instead? The older peak-pay breakdown stays informational because a quoted amount may already include it.
4. **Two pending items.** The spoken prompt retains “Play data” from the request. It recognizes “data” and “bonus” as replies. Was “Say data” intended? A ten-second reply window currently leaves both items pending on silence. More than one pending saved-row bonus requires choosing a row by touch. No multi-row voice grammar was specified.
5. **End and enter.** Bottomline end abandons the current utterance or interaction and returns to waiting for intentional phrases. It leaves the microphone service active. “Stop listening” or the notification stops the service. Plain end on bonus or details stages the values. Enter submits. Should the global phrase also switch off the service?
6. **Field boundaries.** The example uses placeholder fields. Only real editor fields are recognized. There is no defined escape for literal next, end or enter in dictated notes, or an instruction to clear an individual value. How should the driver dictate those words as text? What spoken format should cover scheduled dates, times and time zones beyond now or a full local timestamp?
7. **Help and settings timing.** A settings reply window lasts five seconds after playback. Help waits ten seconds. Search titles are announced individually with a three-second listening interval after each, then ten seconds after the final prompt. Android playback and recognition alternate. Interrupting the middle of an utterance is not supported. Should the search result pause have a separate setting?
8. **Navigation.** Android may refuse to raise a background activity. When that happens the requested screen is prepared and the listening notification opens it. The foreground preference only affects navigation. Names and current list positions are supported. What should happen when multiple saved rows share a name? Currently a name opens the first match for inspection. There is no spoken deletion or automatic confirmation.

## Verification to do on a real Android device

- While parked, double tap the logo and grant microphone and notification permissions. Check the selected recognition and speech engines. Say the same offer with a short pause and a long pause. Repeat after changing the silence interval.
- Switch to Dasher and test a staged offer followed by Bottomline enter. Verify the spoken result and the saved row without a foreground switch. Try navigate with both foreground settings.
- Try search, that one and repeat in a noisy vehicle while parked. Wait five and ten seconds after playback to verify the two interaction windows. Test notification Stop during a long reply, a denied microphone permission, Bluetooth audio and returning after a phone call.
- Check a phone and a tablet in both orientations. Confirm that an existing 0.2.3 installation retains its history and that a bonus changes pay only once, including in totals.
