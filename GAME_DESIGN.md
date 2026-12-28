# Ace of the Front

**There are plenty of good pilots. Then you meet an ace.**

A brisk, browser-based side-scroller with four fictional campaigns.
You fly a British biplane in 1917, a Spitfire in WWII, an American F-86
Sabre in Korea or an American F/A-18 Hornet in Desert Storm. Surviving the patrol
earns you a duel with someone who flies very differently.

## The promise

Regular pilots test your reactions. Aces test your nerve and your ability to
read an opponent. Every ace must feel formidable, but fair: a visible wind-up,
a recognizable attack, and a chance to dodge and return fire. No unavoidable
hits, surprise instant kills, or historical knowledge required.

## Moment to moment

- The world scrolls left; your plane stays toward the left of the screen.
  Up/down or W/S change altitude. Space fires forward; use short bursts.
- Fight ordinary aircraft while choosing a safe corridor between balloons
  above and hills and trees below. Balloon cables are decorative in this
  prototype; only balloon bodies collide.
- Ammunition is unlimited, but gun heat is not. Eight continuous rounds jam
  the gun. Normal cooling is twice as fast as clearing a jam; easing off
  before overheating sustains more fire than holding the trigger. A visible
  heat gauge and distinct overheat/ready sounds make the tradeoff legible.
  Staying lined up scores hits, but staying still makes
  you an easy target. Your aircraft has five hull points, a short grace
  period after damage, and a clear damage flash.
- Patrols last roughly 40–50 seconds. A warning introduces the ace; escorts,
  bullets, and balloons clear so the duel is about the rival, not clutter.
- Beat the ace to bank your score, repair up to two hull points, and choose to
  launch the next mission. On defeat, immediately retry the same mission
  with full hull and your previously banked score.

## WWI: Western Front

| Mission | Patrol lesson | Fictional ace | Signature |
| --- | --- | --- | --- |
| 1. First light | Altitude, gunnery, and generous gaps | Otto “Needle” Weiss | A deliberate, telegraphed aimed shot |
| 2. Balloon alley | Tighter gaps and tougher patrols | Emil “Rook” Adler | Three-shot fan; move through the openings |
| 3. Low country | Faster escorts and more terrain pressure | Kurt “Viper” Falk | A locked-direction burst; dodge once, hold your nerve |
| 4. The red horizon | Combine everything learned | The Crimson Baron | Alternates aimed volleys and broad fans |
| 5. Ghost patrol | Knowing when to hold and when to break | Lukas “Wraith” Nebel | Brackets leave a central gap, then an aimed shot punishes camping |
| 6. Iron thunder | Holding a safe opening | Bruno “Hammer” Stein | Two slower three-shot fans on the same locked lines |
| 7. On a wing | Reading attack order | Felix “Lark” Vogel | A five-lane sweep fires sequentially |
| 8. Eye of the storm | Cool guns and careful positioning | Ada “Tempest” Sturm | Cycles brackets, bursts, and wide fans |

## WWII: European skies

Choose 1 (WWI), 2 (WWII), 3 (Korea) or 4 (Desert Storm) at briefing, or use the posters.
WWII uses original single-wing Spitfire and Messerschmitt Bf 109 silhouettes.
Climb, scrolling, patrol speed and base projectile speed rise by 10%.
The engine pitch rises, but the gun, recovery windows, warning times and
attack sequences carry over from the corresponding WWI sorties.

| Sortie | Landscape | Fictional rival |
| --- | --- | --- |
| Channel watch | Channel cliffs and shipping | Erik “Kestrel” Lind |
| Scramble | Farmland and airfields | Ansel “Bishop” Keller |
| Chalk and spray | Channel cliffs and shipping | Rudi “Mako” Brandt |
| Silver pass | Mountain valleys and lakes | Greta “Frost” Winter |
| Orchard run | Farmland and airfields | Hans “Mirage” Auer |
| Convoy dusk | Channel cliffs and shipping | Anton “Anvil” Kraus |
| Glacier lake | Mountain valleys and lakes | Karl “Swift” Berg |
| Last summit | Mountain valleys and lakes | Ilse “Eclipse” Kern |

Only the foreground terrain, its trees and the foaming waterline collide.
Distant ships, buildings and peaks have no hitboxes. The renderer and
simulation sample the same terrain profile.

## Korean War: Korean skies, 1950–53

The US Air Force F-86 Sabre faces North Korean MiG-15s over snowy ridges,
valleys and coasts. Flight and projectile speeds are 13% higher than WWI;
the gun and ace warning times remain unchanged. No balloons or cooling
rings appear. The foreground ridge, waterline and trees collide, while the
distant mountains are scenery.

| Sortie | Landscape | Fictional rival |
| --- | --- | --- |
| Morning patrol | Ridge | Min “Falcon” Kang |
| Frozen river | Valley | Jin “Frost” Han |
| Coastal sweep | Coast | Sung “Gull” Pak |
| Mountain pass | Ridge | Tae “Shadow” Ri |
| Northern watch | Valley | Jun “Vigil” Kim |
| Silver wings | Coast | Hyun “Comet” Choe |
| Winter crossing | Ridge | Chol “Northwind” O |
| Last contrail | Valley | Yong “Thunder” Nam |

## Desert Storm: Gulf skies, 1991

The US Navy F/A-18 faces Iraqi MiG-21s. Scrolling is 55% faster than WWI,
but climb, patrol and base projectile speeds increase by just 16%. The
same eight attack patterns retain their full warning time. The illuminated
foreground ridge and Gulf waterline collide; distant mesas, ships, smoke
and oil derricks are scenery.

| Sortie | Landscape | Fictional rival |
| --- | --- | --- |
| Dune patrol | Dunes | Sami “Sirocco” Hadi |
| Salt horizon | Gulf coast | Nabil “Osprey” Karim |
| Red canyon | Wadi | Faris “Scorpion” Nuri |
| Burning sky | Oilfields | Zaid “Ember” Salim |
| Shifting sands | Dunes | Rami “Phantom” Aziz |
| Gulf thunder | Gulf coast | Adil “Breaker” Jasim |
| Razor ridge | Wadi | Khalil “Harrier” Zaki |
| Black sunrise | Oilfields | Tariq “Jackal” Mazin |

Instead of balloons, optional cyan rings reward breaking pursuit. Cross
the opening for 150 points and a full heat reset unless already jammed.
Missing has no penalty. Rings clear before the duel, and their points
follow the usual banking and retry rules.

## Veteran progression

After mission eight in any campaign, repeat its roster as veteran sorties with higher pressure.
Spawn rates, shot speed, enemy durability, and ace health scale with mission,
but speed and density are capped to retain readable, survivable play. Ace
health has a second-half enrage: shorter recovery, not an unannounced new rule.
Hull is tuned for the lower sustained fire rate rather than prolonged
bullet-sponge encounters. Wraith climbs sharply, Hammer flies deliberately,
Lark swoops rapidly, and Tempest covers a broad altitude range. Each sortie
has its own sky palette; the artwork never changes terrain hitboxes.

## Ace encounter grammar

1. **Arrival:** a short introduction, name, and tell. Time to reposition.
2. **Read:** amber aiming lines lock the intended firing direction.
3. **React:** a bright muzzle flash releases the advertised pattern.
4. **Punish:** the ace recovers while you seek a firing line.
5. **Adapt:** below half hull, the same patterns come faster.

Movement profiles differ as well as weapon patterns. Higher-tier aces move
farther and faster vertically. There is always room above the terrain and
below the balloon belt to evade. Hitboxes are intentionally smaller than
the plane illustrations.
Movement phase freezes with each tell and burst, so the ace resumes its
flight path continuously rather than jumping past the return-fire window.

## Rewards and difficulty

Ordinary aircraft: 100 points, armored aircraft: 175. An ace earns 1,000 plus
250 per mission. On victory, Clean flight adds 300 for no damage taken
this sortie, even if you launched with a damaged plane. Sharpshooter adds
500 for at least 40% hits without a jam. Every round fired counts, including
shots stopped by balloons. Retry resets both challenges. A separate
browser-local best score for each campaign supplies a replay target without
accounts, leaderboards, or network dependencies.

The opening mission is an onboarding flight, not a tutorial wall. Early
enemies wait before shooting. Retry is unlimited; there are no lives to buy,
grinding, or progress penalties beyond unbanked points. A new campaign
starts from mission one on page reload. The browser remembers the last
campaign, all four records and audio preferences, not mission progress.

## Prototype boundary

Included: keyboard play, layered synthesized gunfire, impacts and explosions,
a quiet pitch-responsive engine, original arcade music with bass and drums,
32 aces, heat-limited gunnery, detailed vector aircraft, parallax villages
and fields, exhaust and damage smoke, endless capped progression, scoring, hull, repairs,
retry, pause, automatic pause on focus loss, and local best score.
Music defaults on after launch; N toggles music and M toggles effects/engine
independently. Both settings persist locally. Flight audio stops on pause,
focus loss, and debrief; victory/defeat cues can finish. No audio context is
created before interaction, and unavailable audio never blocks gameplay.
Reduced-motion preferences limit particles; no camera shake is required.

Not yet: touch controls, authentic aircraft art or audio, historical aces,
campaign saves, gamepad support, upgrades, cloud services, or multiplayer.
This is an arcade interpretation, not a flight or historical simulation.
There are no ground targets or depictions of casualties.

## Technical shape

Python serves packaged static assets with its standard-library HTTP server,
launched and managed through `uv`. The browser runs the frame-by-frame game
using Canvas and native ES modules; sending gameplay frames through Python
would add latency without helping this single-player game.

The simulation is independent of drawing and audio, accepts a seeded random
source for tests, and emits events for presentation. Rendering uses a fixed
logical 1100×620 playfield, scaled to the viewport. No external art, fonts,
CDNs, runtime libraries, or internet connection are required after setup.

## Playtest questions

Can a new pilot understand the first ace's tell after one attempt? Does
moving for a firing line feel worth the risk? Are deaths attributable to a
visible threat? Tune patrol length, warning time, and ace recovery before
investing in final assets. Automated pilots exercise the eight-mission
campaign with bounded retries, and a stationary held trigger loses the
opening patrol across the regression seeds. Human playtesting should focus
on whether heat management feels rewarding, whether the later sweeps are
readable, and whether music leaves enough room for warning sounds.
