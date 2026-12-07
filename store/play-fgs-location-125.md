# Play Console: Foreground service permissions, Location (needed for build 125)

Build 125 = build 124 (recorder + fingerprint unlock) + **Trips**: record a walk, run or ride with the
phone's GPS, and keep recording with the screen off. Android calls this a "location foreground
service", and Google reviews every app that declares one. Play refuses every upload of a build that
uses a foreground service type the form does not list (the same 403 that build 123 got), so the form
must say **Microphone and Location** before build 125 goes to any track.

Build 125 does **not** ask for background location (`ACCESS_BACKGROUND_LOCATION`), so the separate
"Location permissions" (background location) declaration is not needed. If Play asks for it anyway,
answer that the app does not access location in the background: the trip runs in a foreground
service the user starts.

## Where

Play Console ▸ Daylog ▸ **App content** (left menu, under "Policy") ▸ **Foreground service permissions** ▸
**Manage** (it already has Microphone from build 123).

## What to fill in (copy exactly)

**Which foreground service types does your app use?** Keep **Microphone** ticked and also tick **Location**.

**Use case for Location:** pick the closest one offered, in this order: a fitness / workout / activity
tracking option, then **Navigation**, then **Other** with the description below pasted.

**Describe how your app uses this permission (Location):**

> Daylog is a private journal. Its Trips screen lets the user record a walk, run or bike ride with the
> phone's GPS and see its route shape, distance, time and speed afterwards. The user starts every trip
> by tapping Start inside the app (location is a while-in-use permission; the app does not request
> background location). While a trip records, a notification shows the elapsed time and distance with
> a Stop button, so recording continues when the screen turns off or the phone is in a pocket. It
> stops when the user taps Stop (in the app or the notification), or after 12 hours. The route is
> stored on the phone only and drawn without any map service; it is never uploaded.

**What would happen if the system deferred this task?** (if asked)

> The start of the walk or ride would be missing from the route, and its distance and time would be wrong.

**What would happen if the task were interrupted?** (if asked)

> The route would stop where it was interrupted, so the rest of the walk or ride would be lost.

**Video link:** a 30-60 second screen recording (see below), uploaded to YouTube as **Unlisted**, or to
Google Drive with "Anyone with the link can view". Paste that link. The form may ask for one video per
type: the microphone one from build 123 stays, and this one is for Location.

## The video (30-60 s, on a phone with build 125 installed)

Best recorded outdoors on a short walk, so the route visibly grows. Turn on Android's screen recorder
(quick settings ▸ Screen record), then:

1. Open Daylog ▸ ☰ Menu ▸ **Trips**.
2. Tap **Walk**, then **Start**. Allow location ("While using the app", **Precise**) and notifications
   when asked.
3. Walk a few steps: show the time, distance and the route shape growing.
4. Pull down the notification shade: show the Daylog trip notification with the timer and **Stop**.
5. Press the Home button (the trip keeps going), lock and unlock the screen, then tap **Stop** in the
   notification.
6. Open Daylog again: show the saved trip in the list and open it (route, distance, time).

A demo made on the emulator (simulated GPS) may sit next to the builds as
`builds/Daylog-125-fgs-location-demo.mp4`; a real walk on a phone is clearer for the reviewer.

## Order

1. Web side live with Trips (needs Kishore's "deploy"). Build 125 works without it, but shows no
   Trips screen until the web side has it.
2. Install `builds/Daylog-125.apk` on the test phone. It is signed with the upload key, so (as with 123)
   the Play copy has to be uninstalled first: back up the phone's Daylog data before (Settings ▸ Export,
   or Sync now).
3. Record the video (script above), upload it unlisted, add **Location** to the form, **Save**.
4. Upload 125 instead of 123/124 (125 contains both): internal testing first
   (`node daylog-native-backup/play.mjs upload builds/Daylog-125.aab --track internal`), then production.
   Only with Kishore's OK for this build.

## Data safety form

No change expected. Location is processed on the phone only and never sent off it (no server, no map
tiles, not in the Sheet sync), which Play's Data safety rules do not count as "collected". Re-check
the answers if a future version ever sends trips anywhere.
