const chapters=[
['Why use Bottomline',`This app is designed to make you money quickly using DoorDash. It’s all about which dashes you choose to accept. When you’re offered a ride they will give you information about it, including how long it will take you and how much money it will pay. All you need to do is enter these two values on the line available, and the app will tell you how much money you will be making per hour. The higher that number, the better of a deal you’ll be getting. As long as you take only the rides with the highest dollars per hour values, you’ll be making the big bucks!`],
['Quick start and safe use',`Set up and test everything while parked. Tap Dash 1 to give your first dash a name, or skip this step to use the numbered name. Type the offered amount in the $ box and the duration in the min box. Use minutes or HH:MM, then tap Enter Data. The new result appears above the next empty row. Entries stay in the order you added them.
Try 12.50 in the $ box and 30 in the min box. Half an hour at $12.50 gives $25.00/hr. This is an estimate before expenses. A higher hourly rate does not guarantee more take-home pay.
Never type or review a screen while moving. Speech recognition can miss a command or confuse amounts. Stop safely before correcting an unexpected result. Bottomline never accepts or declines an offer for you.`],
['Time, compensation and hourly rate',`One or two digits mean minutes. Type 5 for five minutes, 75 for an hour and 15 minutes, 130 for an hour and 30 minutes, or 0205 for two hours and five minutes. In longer entries the last two digits are minutes and must be 00–59. Zero duration is invalid. HH:MM and HH:MM:SS also work when pasted.
Enter dollars with up to two decimal places. 8 means $8.00. For 85 cents use 0.85. Zero pay is allowed. Negative pay is invalid.
Bottomline subtracts the applicable gas cost, multiplies the net dollars by 60 and divides by minutes. A spoken duration can include seconds. The displayed rate rounds to cents. Targets compare the underlying rate before rounding.`],
['Rename, edit or delete a dash',`For a new dash, tap the numbered name and type a name. Done folds the details away without saving the dash. Tap Enter Data when the offer is ready. For a saved dash, tap its name or hourly rate to expand its details. Replace the name, time or pay and tap Save. A blank name restores its numbered label. Tap the result again without saving to discard edits. Editing preserves its original entry date.
Tap Delete in the expanded row or hold the result until it highlights, drag to the bottom trash target, and release when it changes color. Release elsewhere to cancel. Settings → Hold to drag changes the delay. The default is 0.75 seconds.
Undo immediately restores the deleted row at its original position. It disappears after five seconds or a list change. Deleting an entry removes it from totals. Identical names can refer to separate records.`],
['Delivery details and times',`Tap the new dash name or a saved rate. Scroll inside the details to see every field. Enter the customer name only if needed. Vehicle & locations has acceptance, pickup and delivery locations. Store & order includes IDs, the store, status, due times, items and instructions. Notes holds other details. Avoid private codes and unnecessary personal data. Anyone using this app on this device can read saved dashes, even after logout. Clear identifying fields and save to remove them.
Open Acceptance, pickup & delivery. Choose the local date and time for each event or tap Now while parked. For a trip across midnight select the next day for delivery. Pickup must fall between acceptance and delivery if both are supplied. Scheduled times never count toward duration.
Acceptance and delivery together replace the estimated time for hourly rates and totals. Keep an estimate to compare later, or leave the time box empty when both timestamps are present. The main pay box is the original offer including tips and bonuses already quoted. Tap the small plus on the mark to the left of a name for an extra bonus above that offer. Entering a new extra replaces the old extra. Zero removes it. Pay breakdown is informational. Press Enter Data for a new dash or Save for an existing one.`],
['Miles driven and gas cost',`Type Miles driven on the main row or tap the calculator. Select a Vehicle ID by its nickname and ID to load the saved miles per gallon. Select No vehicle to enter MPG yourself. Enter the pump price per US gallon, for example 3.699. Apply to dash copies these fields to the entry. Enter Data or Save commits the dash. The next entry reuses the last saved pump price until Clear day.
15 miles ÷ 30 MPG × $4 per gallon = $2 in gas. A $15 half-hour delivery then pays $26/hr after gas. Manual mileage works offline. Saving a dash keeps its own MPG so vehicle edits do not rewrite previous results.
Tap Gas cost → Enter data to replace the estimate for just this dash. Enter 0 for zero cost. Apply an empty amount to restore automatic calculation. No thanks leaves the existing cost alone. Without all three inputs, automatic uses the dash’s share of session gas if available.`],
['Calculate a route and open Google Maps',`Tap the calculator beside Miles driven. Enter the acceptance location, pickup address, then delivery address in that order. Include city and state or use latitude, longitude pairs. Tap Calculate route and check that the resolved stops are correct. Apply to dash transfers the estimated road distance. Replace with actual odometer mileage if needed.
Calculation sends address text to the Android geocoding provider and coordinates to the public OSRM service. The suggested route can differ from the one you drive. Do not send locations without permission. When offline, missing a stop or unable to get a route, use manual mileage.
Open in Google Maps shares the entered stops with Google. One stop opens search, two or three open driving directions in the app or browser. Google Maps does not send miles back. Return to Bottomline and use Calculate route or type the mileage.`],
['Run daily totals and rerun daily totals',`Open the three dots and choose Run daily totals. Confirm the count, combined duration and gross pay. Type the total gas expense in dollars, not the price per gallon. Leave the box empty to remove session gas. Individual dash costs still apply. Tap Calculate. The summary shows net dollars per hour and total pay after gas.
For $10 in 30 minutes plus $30 in 90 minutes, with $4 gas, the result is ($40 − $4) ÷ 2 hours = $18/hr. Rates are weighted by duration. Costs greater than pay produce a negative result.
Any daily or subset calculation changes the menu label to Rerun daily totals. Rerunning always starts with the current full list. Session gas is saved on Calculate. Gas by dash shows each charge. If every dash has miles and MPG, the split uses estimated gallons. With miles only it uses distance. Otherwise it uses duration. A manual cost or complete fuel estimate replaces only its own share. Other shares stay unchanged, so final gas can differ from the session input. Updating dashes recalculates shares. The list stays active until you clear it, even across midnight.`],
['Run totals for subset',`Choose Run totals for subset and tick the boxes to the left of the desired rows. Check names, duration and pay to distinguish similar offers. Select at least one and tap Run totals. Enter gas for this selection or leave it blank to use saved charges. Tap Calculate. This does not change session gas.
The original list remains intact. Selections are temporary. If you compare several offers but only take one, remove the declined ones before archiving so they do not inflate your history.`],
['Clear day, archive and long-running totals',`Use Clear day → Archive and start fresh to keep completed entries and make room for a new day. Delete current list permanently removes those rows instead. Neither action can be undone.
Long-running totals includes both archived and active entries. This week starts Monday at local midnight and uses acceptance time when available, otherwise the creation date. Older v0.1 entries have no timestamps, so they receive the upgrade date. All time includes every remaining record.
Enter the combined gas cost for the chosen period. Leave it blank for saved charges. Archiving freezes session shares. View archive lists saved entries. Expand one to edit details or confirm permanent deletion. Archived records can also receive imports.`],
['Light, dark and custom themes',`Open Settings → Change theme. Sunday Drive is the light theme and Midnight Diner is dark. Try Victory Lap for racing stripes, Sunday Paper for grayscale, Arcade Nights for a neon road, Moonlit Pass for blue mountains, Peach Skies for sunset or Velvet Crown for purple waves. The five classic palettes follow these eight choices. Tap a row to apply it. The filled circle and highlight mark your choice. You can also use the three dots to choose Light, Dark or Set custom theme. The muted standard buttons still work and deselect the custom palette.
The current palette persists when you reopen the app. Logging in applies your account preference. Changing the menu palette does not rewrite that preference. The tall logo switches to a short wordmark when the list and input fill two thirds of the current window, including in split screen. Double tap either logo for hands-free mode. Once the rows fill the space above the entry, swipe down on the saved list to see older offers or up to see newer ones. The list stops at each end. The input and logo stay in place. Saving a change returns you to the newest result.`],
['Success limits and result display',`Open Settings with the gear. Success limits has three hourly thresholds. Successful dash limit applies to each offer. Daily success limit applies to the full list and subsets after gas. Weekly success limit applies to This week. Each starts at $20/hr. Equality counts as success. All time has no target.
The small arrow beside each result uses the success color or the below-target color. New themes use their own colors for amounts until you save a success limit or result style. Result display changes success and below-target colors, typeface, weight and size. Inspect the preview, then Save. Select high contrast colors for your preferred theme. Available font weights depend on your Android fonts. Large sizes or long names may wrap. These settings are shared on this device.`],
['Hands-free mode and command keywords',`Double tap the logo while parked and allow microphone access. In Settings → Hands-free mode, choose whether to listen on opening. Edit a phrase and its action, remove it with × or add another. Save to apply your choices. Choose phrases you would never use casually. The default pause is 1.5 seconds.
Try “Bottomline add dash data twelve dollars thirty minutes enter”. Omit enter to prepare a draft. Say “Bottomline enter” later. For all commands say “Bottomline help CLI” or browse CLI below. Say “Bottomline end” to finish a command. Stop the microphone with the banner or notification.
Android speech recognition can use the network and has gaps between sessions. While enabled, the microphone works across apps. Navigation may require tapping the notification. Check sensitive information before speaking or saving it.`],
['Record, enter and spoken errors',`Say “record” to clear the input boxes and start a new voice entry. Say “twenty-six dollars and seventy-five cents” and “thirty-five minutes and three seconds” in either order. You can also say both in a single phrase. Use units so the app knows where to put each value.
Say “enter” when the values are correct. A saved row appears and the rate and target status are read aloud. Say “record” to begin another. If the app reports missing time or compensation, supply just the missing value, then say “enter” again.
If the wrong number was recognized, speak the correct amount with its unit before saying “enter.” Giving the same type of value again replaces it. Verify results before relying on them.`],
['Five additional voice commands',`“Repeat” reads the most recent prompt or result again.
“Cancel” clears both draft fields and returns to waiting for “record.” It never removes a saved dash.
“Clear time” removes just the duration during recording.
“Clear pay” removes just the compensation during recording.
“Stop listening” switches the microphone off for this session. Double tap the logo to start again. Turn off Listen when Bottomline opens to prevent automatic listening at launch.`],
['Volume and microphone troubleshooting',`Settings → Hands-free mode → Prompt volume adjusts speech from 0 to 100 percent of device media volume. Zero silences prompts. A muted device stays muted. Check Bluetooth routing if you cannot hear a response.
If the microphone stops, park first. Check Android app permissions, your speech recognition provider, US English voice data, media volume and network. Enable a text-to-speech engine. Try double tapping again. Speech requires a compatible Android recognizer and can fail on some devices.`],
['Sign up, login and account preferences',`No login is needed for ordinary calculations. Choose Sign up in the three-dot menu. Use a unique 3–32 character username with letters, digits, dots or underscores. Enter at least eight password characters, an email, first and last names, address and preferred theme. Save to sign in.
Login uses your username and password. Only one account is active. Log out before switching people. A closed app session may require another login. Account-only tools show a warning if opened as a guest.
Settings → Account preferences changes the saved theme and applies it immediately. The same preference is restored each login. Accounts are local only. The dash list and display settings remain shared. This development build uses app-private local storage, not an encrypted vault. Use test data and a unique password. Clearing Android app data erases local records.`],
['Reset password and password history',`While signed in, select Reset password. Enter your registered email and current password, then Prepare email. Send the prepared message to yourself in the mail app. Return here and enter its code and your new password twice. If you closed the form, choose Reset password → Use existing code.
A code expires after 24 hours. Generating another replaces it. Using a code invalidates it. A current or previously used password is rejected. There is no remote recovery service or independent mailbox verification. This local flow cannot recover a forgotten password when signed out.`],
['Vehicles, visibility and copying',`Choose Vehicles to read unhidden records on this device. Expand a nickname to inspect its year, make, model, efficiency and ID. Log in and tap Add vehicle. Enter a nickname unique to your account and the required details, then Save vehicle.
Hide from others makes the record visible only to its logged-in owner. An owner can edit the vehicle to change this later. Another signed-in user can copy an unhidden vehicle under a new nickname and ID. Edits to a copy never change the original. Guests cannot create or change records. Vehicles stay on this device. Pick a vehicle in the mileage calculator to use its MPG.`],
['Add app data to dash',`Log in and choose Add app data to dash. Pick a current or archived row by name, date and pay. Overwrite opens a preview workflow. No values change until you confirm.
For manual import, paste a single dollar amount and duration, for example “$12.50 35 min.” Tap Preview pasted data. For optional screen reading, enable Bottomline in Android Accessibility after reviewing the permission. Return to the import panel, tap Read visible Dasher screen, and show the offer within 30 seconds. Split screen can keep both visible.
The reader checks accessible text from the Dasher app only on request. Some screens hide values or contain multiple amounts. No personal DoorDash history API is connected. If reading fails, paste one field per line, for example Customer: Sam, Total pay: $15, Miles driven: 10 and Accepted at: 2026-12-29T14:30. Include dates with timestamps. Uncheck any fields you do not want. Missing fields are preserved. Use the Save button or Close to discard.
You can paste a Drive delivery, a Drive status event or Argyle Gigs JSON. For a list, match suggestions use IDs, acceptance date and time or a unique matching name or address. Confirm the right record. Payment totals must be in USD. Never use the merchant fee or order price as driver pay.
Authorized businesses can use DoorDash Drive with the external ID of a delivery their integration created and a temporary Drive JWT. This performs a single lookup. Never enter Dasher credentials or a signing secret. The name and original entry date stay the same. Disable the accessibility service in Android settings when no longer needed.`]
]
function help(quick=false){
 show(`<h2>Instructions</h2><input id="guideSearch" aria-label="Search instructions" placeholder="Search tools or commands"><button id="expand">Read all</button><div id="guide"></div><p>Bottomline · v-0.3.0.0-voice-update<br>Independent calculator. Unaffiliated with DoorDash.</p>`)
 const tree=document.createElement('section')
 tree.id='topics'
 $('guide').after(tree)
 let all=false
 function topic(item){
  const body=esc(item.short+' '+item.body)
  return '<details '+(all?'open':'')+'><summary>'+esc(item.title)+'</summary><p>'+body+'</p>'+item.children.map(topic).join('')+'</details>'
 }
 function filter(){
  const words=$('guideSearch').value.toLowerCase().trim().split(/\s+/)
  $('guide').innerHTML=chapters.filter(c=>words.every(w=>c.join(' ').toLowerCase().includes(w))).map(([name,text])=>
   `<details ${all||words[0]?'open':''}><summary>${esc(name)}</summary><p>${esc(text)}</p></details>`).join('')
  if(!words[0])tree.innerHTML=HelpBook.root.children.map(topic).join('')
  else{
   const query=words.join(' '),exact=HelpBook.lookup(query)
   const matches=exact?[exact]:HelpBook.search(query)
   tree.innerHTML=matches.map(t=>'<details open><summary>'+esc(t.title)+'</summary><p>'+esc(HelpBook.explain(t))+'</p>'+t.children.map(topic).join('')+'</details>').join('')
   if(!tree.innerHTML&&!$('guide').innerHTML)tree.innerHTML='<p>Try a shorter phrase such as gas or voice.</p>'
  }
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
