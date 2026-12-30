const chapters=[
['Why use Bottomline',`This app is designed to make you money quickly using DoorDash. It’s all about which dashes you choose to accept. When you’re offered a ride they will give you information about it, including how long it will take you and how much money it will pay. All you need to do is enter these two values on the line available, and the app will tell you how much money you will be making per hour. The higher that number, the better of a deal you’ll be getting. As long as you take only the rides with the highest dollars per hour values, you’ll be making the big bucks!`],
['Quick start and safe use',`Set up and test everything while parked. Tap Dash-01 beside the pencil to give your first dash a name, or skip this step to use the numbered name. Enter the duration in HH:MM and the offered amount in the pay box, then tap Enter. The new result appears above the next empty row. Entries stay in the order you added them.
Try 30 and 12.50. Half an hour at $12.50 gives $25.00/hr. This is an estimate before expenses. A higher hourly rate does not guarantee more take-home pay.
Never type or review a screen while moving. Speech recognition can miss a command or confuse amounts. Stop safely before correcting an unexpected result. Bottomline never accepts or declines an offer for you.`],
['Time, compensation and hourly rate',`One or two digits mean minutes. Type 5 for five minutes, 75 for an hour and 15 minutes, 130 for an hour and 30 minutes, or 0205 for two hours and five minutes. In longer entries the last two digits are minutes and must be 00–59. Zero duration is invalid. HH:MM and HH:MM:SS also work when pasted.
Enter dollars with up to two decimal places. 8 means $8.00. For 85 cents use 0.85. Zero pay is allowed. Negative pay is invalid.
Bottomline multiplies dollars by 60 and divides by minutes. A spoken duration can include seconds. The displayed rate rounds to cents. Targets compare the underlying rate before rounding.`],
['Rename, edit or delete a dash',`For a new dash, tap the numbered name next to the pencil and type a name before tapping Enter. For a saved dash, tap its name or hourly rate to expand its details. Replace the name, time or pay and tap Save. A blank name restores its numbered label. Tap the result again without saving to discard edits. Editing preserves its original entry date.
Tap Delete in the expanded row or hold the result until it highlights, drag to the bottom trash target, and release when it changes color. Release elsewhere to cancel. Settings → Hold to drag changes the delay. The default is 0.75 seconds.
Undo immediately restores the deleted row at its original position. It disappears after five seconds or a list change. Deleting an entry removes it from totals. Identical names can refer to separate records.`],
['Run daily totals and rerun daily totals',`Open the three dots and choose Run daily totals. Confirm the count, combined duration and gross pay. Type the total gas expense in dollars, not the price per gallon. Leave the box empty for zero gas. Tap Calculate. The summary shows net dollars per hour and total pay after gas.
For $10 in 30 minutes plus $30 in 90 minutes, with $4 gas, the result is ($40 − $4) ÷ 2 hours = $18/hr. Rates are weighted by duration. Costs greater than pay produce a negative result.
Any daily or subset calculation changes the menu label to Rerun daily totals. Rerunning always starts with the current full list. Gas applies only to that calculation. Enter it again each time. The list stays active until you clear it, even across midnight.`],
['Run totals for subset',`Choose Run totals for subset and tick the boxes to the left of the desired rows. Check names, duration and pay to distinguish similar offers. Select at least one and tap Run totals. Enter only gas attributable to this selection, or leave it blank, then tap Calculate.
The original list remains intact. Selections are temporary. If you compare several offers but only take one, remove the declined ones before archiving so they do not inflate your history.`],
['Clear day, archive and long-running totals',`Use Clear day → Archive and start fresh to keep completed entries and make room for a new day. Delete current list permanently removes those rows instead. Neither action can be undone.
Long-running totals includes both archived and active entries. This week starts Monday at local midnight and uses the device date when each dash was created. Older v0.1 entries have no timestamps, so they receive the upgrade date. All time includes every remaining record.
Enter the combined gas cost for the chosen period. Prior gas estimates are never carried forward. View archive lists saved entries. Expand one to inspect the time and pay or confirm permanent deletion. Archived records can also receive imports.`],
['Light, dark and custom themes',`Open the three dots. Tap Light or Dark for a standard mode. Set custom theme opens the palette directly underneath. Choose Midnight Run, Plum Rush, Evergreen, Golden Hour or Cherry Soda. The check and highlight show your active choice. The muted standard buttons still work and deselect the custom palette.
The current palette persists when you reopen the app. Logging in applies your account preference. Changing the menu palette does not rewrite that preference. The bottom logo shrinks when the entry list fills two thirds of the window, including in split screen. Both sizes support voice activation.`],
['Success limits and result display',`Open Settings with the gear. Success limits has three hourly thresholds. Successful dash limit applies to each offer. Daily success limit applies to the full list and subsets after gas. Weekly success limit applies to This week. Each starts at $20/hr. Equality counts as success. All time has no target.
Result display changes success and below-target colors, typeface, weight and size. Inspect the preview, then Save. Select high contrast colors for your preferred theme. Available font weights depend on your Android fonts. Large sizes or long names may wrap. These settings are shared on this device.`],
['Activate hands-free mode and wake keyword',`Double tap the logo at the bottom center within about half a second. Allow microphone access when Android asks. Wait for the listening banner. Say “record” and wait for the spoken response. Speak after each prompt finishes. Start listening with Bottomline visible and close any menus. Once listening, switch to DoorDash. Say “record”, your time and pay, then “enter”. Bottomline saves and reads the result without coming to the front. Return to see your new rows. Stop from the notification, tap the listening banner or say “stop listening”. Closing Bottomline ends listening.
For automatic activation, open Settings → Hands-free mode, enter a distinctive English keyword, and save. When the listening banner shows your keyword, say it, wait for “Ready,” then say “record.” Leave the keyword blank and save to disable this feature. Tap the banner to stop listening now. Allow notifications to see the Stop control outside Bottomline.
Wake listening uses repeated Android speech sessions even when another app is in front. There can be gaps. It consumes battery and may use data. The device speech provider can process audio online. Avoid enabling it around private conversations. Disable it before handing your device to someone else.`],
['Record, enter and spoken errors',`Say “record” to clear the input boxes and start a new voice entry. Say “twenty-six dollars and seventy-five cents” and “thirty-five minutes and three seconds” in either order. You can also say both in a single phrase. Use units so the app knows where to put each value.
Say “enter” when the values are correct. A saved row appears and the rate and target status are read aloud. Say “record” to begin another. If the app reports missing time or compensation, supply just the missing value, then say “enter” again.
If the wrong number was recognized, speak the correct amount with its unit before saying “enter.” Giving the same type of value again replaces it. Verify results before relying on them.`],
['Five additional voice commands',`“Repeat” reads the most recent prompt or result again.
“Cancel” clears both draft fields and returns to waiting for “record.” It never removes a saved dash.
“Clear time” removes just the duration during recording.
“Clear pay” removes just the compensation during recording.
“Stop listening” switches the microphone off for this session. Double tap the logo to start again. Remove the saved keyword in settings to prevent automatic listening on the next launch.`],
['Volume and microphone troubleshooting',`Settings → Hands-free mode → Prompt volume adjusts speech from 0 to 100 percent of device media volume. Zero silences prompts. A muted device stays muted. Check Bluetooth routing if you cannot hear a response.
If the microphone stops, park first. Check Android app permissions, your speech recognition provider, US English voice data, media volume and network. Enable a text-to-speech engine. Try double tapping again. Speech requires a compatible Android recognizer and can fail on some devices.`],
['Sign up, login and account preferences',`No login is needed for ordinary calculations. Choose Sign up in the three-dot menu. Use a unique 3–32 character username with letters, digits, dots or underscores. Enter at least eight password characters, an email, first and last names, address and preferred theme. Save to sign in.
Login uses your username and password. Only one account is active. Log out before switching people. A closed app session may require another login. Account-only tools show a warning if opened as a guest.
Settings → Account preferences changes the saved theme and applies it immediately. The same preference is restored each login. Accounts are local only. The dash list and display settings remain shared. This development build uses app-private local storage, not an encrypted vault. Use test data and a unique password. Clearing Android app data erases local records.`],
['Reset password and password history',`While signed in, select Reset password. Enter your registered email and current password, then Prepare email. Send the prepared message to yourself in the mail app. Return here and enter its code and your new password twice. If you closed the form, choose Reset password → Use existing code.
A code expires after 24 hours. Generating another replaces it. Using a code invalidates it. A current or previously used password is rejected. There is no remote recovery service or independent mailbox verification. This local flow cannot recover a forgotten password when signed out.`],
['Vehicles, visibility and copying',`Choose Vehicles to read unhidden records on this device. Expand a nickname to inspect its year, make, model, efficiency and ID. Log in and tap Add vehicle. Enter a nickname unique to your account and the required details, then Save vehicle.
Hide from others makes the record visible only to its logged-in owner. An owner can edit the vehicle to change this later. Another signed-in user can copy an unhidden vehicle under a new nickname and ID. Edits to a copy never change the original. Guests cannot create or change records. Vehicles do not sync and do not automatically calculate gas.`],
['Add app data to dash',`Log in and choose Add app data to dash. Pick a current or archived row by name, date and pay. Overwrite opens a preview workflow. No values change until you confirm.
For manual import, paste a single dollar amount and duration, for example “$12.50 35 min.” Tap Preview pasted data. For optional screen reading, enable Bottomline in Android Accessibility after reviewing the permission. Return to the import panel, tap Read visible Dasher screen, and show the offer within 30 seconds. Split screen can keep both visible.
The reader checks accessible text from the Dasher app only on request. Some screens hide values or contain multiple amounts. No personal DoorDash history API is connected. If reading fails, paste only the relevant pair. Check the time and pay carefully and tap Save time and pay or Close to discard. The name and original entry date stay the same. Disable the accessibility service in Android settings when no longer needed.`]
]
function help(quick=false){
 show(`<h2>Instructions</h2><input id="guideSearch" aria-label="Search instructions" placeholder="Search tools or commands"><button id="expand">Read all</button><div id="guide"></div><p>Bottomline · v-0.2.2-devonly<br>Independent calculator. Unaffiliated with DoorDash.</p>`)
 let all=false
 function filter(){
  const words=$('guideSearch').value.toLowerCase().trim().split(/\s+/)
  $('guide').innerHTML=chapters.filter(c=>words.every(w=>c.join(' ').toLowerCase().includes(w))).map(([name,text])=>
   `<details ${all||words[0]?'open':''}><summary>${esc(name)}</summary><p>${esc(text)}</p></details>`).join('')||'<p>No match. Try “gas” or “voice”.</p>'
 }
 $('guideSearch').oninput=filter
 $('expand').onclick=()=>{all=!all;$('expand').textContent=all?'Collapse all':'Read all';filter()}
 filter()
 if(quick){
  const section=$('guide').children[1]
  section.open=true
  section.querySelector('summary').focus({preventScroll:true})
  panel.scrollTop=section.offsetTop-$('guideSearch').offsetHeight
 }
}
function welcome(){
 if(localStorage.welcomeSeen)return
 const [heading,copy]=chapters[0]
 show(`<h2>${heading}</h2><p class="intro">${copy}</p>
 <button id="quick" class="primary">Quick Start</button>
 <button id="full">Full Instructions</button>`)
 const done=panel.lastElementChild
 done.textContent='Got it!'
 done.className='done'
 $('quick').onclick=()=>help(true)
 $('full').onclick=()=>help()
 localStorage.welcomeSeen='1'
}
