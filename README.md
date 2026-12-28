# Ace of the Front

**There are plenty of good pilots. Then you meet an ace.**

Four arcade campaigns, 32 fictional aces. Fly a British biplane over
the Western Front in WWI, a Spitfire against Messerschmitt Bf 109s in
WWII, a US Air Force F-86 Sabre against North Korean MiG-15s in the
Korean War, or a US Navy F/A-18 Hornet against Iraqi MiG-21s in Desert Storm.
Each campaign has eight sorties followed by veteran rematches.

## Fly

Install [uv](https://docs.astral.sh/uv/), then run:

```sh
uv run ace-of-the-front
```

Open **http://127.0.0.1:8000** in a modern desktop browser. Stop the server
with Ctrl+C. To use another port: `uv run ace-of-the-front --port 8080`.
The development server binds to loopback by default; it is not intended for
public production hosting.

| Key | Action |
| --- | --- |
| 1 / 2 / 3 / 4 | Choose WWI / WWII / Korea / Desert Storm at the briefing |
| Up / Down or W / S | Change altitude |
| Space | Fire in short bursts (holding overheats the gun) |
| Enter | Launch / next mission / retry |
| P or Escape | Pause / resume |
| M | Toggle sound effects and engine |
| N | Toggle arcade music |

Five hull points, unlimited ammunition and retries. Your gun fires eight
rounds before overheating; a jam takes roughly three seconds to clear.
Release Space between bursts to cool faster and keep the gun available.
The heat instrument turns amber, then red when jammed. Ace aiming lines show
where shots **will** go: move off the line, then line up your return fire.
Clearing a mission repairs up to two hull points. Defeat retries the current
mission with full hull; only score from completed missions is kept.
Launching a campaign requests fullscreen if your browser allows it. Press
Escape to leave fullscreen or P to pause. The briefing remembers your last
choice. Pause or finish a sortie and
select **End run & choose campaign** to start over in any era. Each has
its own browser-local best score; existing records stay with WWI. Reloading
starts a new run.

**Optional challenges:** Finish a sortie without taking damage for +300
(Clean flight). Land at least 40% of your shots without jamming for +500
(Sharpshooter). Earn both for +800. Check the live strip or pause for your
shot count, accuracy, jams and damage. Bonuses are banked on victory only.

WWII increases flight and projectile speeds while keeping the same gun heat
and warning times. Watch the foreground ridges, trees and bright waterline.
Ships, distant cliffs, villages, hangars and mountains are scenery.

**Korean War:** Fly the Sabre over snowy ridges, valleys and coasts against
MiG-15 patrols. There are no balloons or rings: the foreground terrain and
trees remain hazards, and each sortie ends with an ace duel.

**Desert Storm:** Fly above dunes, Gulf waters, canyon ridges and burning
oilfields. Cyan rings replace barrage balloons. Fly through one for 150
points and a cool gun, or skip it to stay on a MiG's tail. A ring won't
clear an existing jam. Rings disappear when the ace arrives.

Python handles local serving; native JavaScript/Canvas handles real-time
gameplay. Detailed vector aircraft, layered scenery, smoke, and synthesized
audio need no downloaded assets or external services. An original chiptune
score starts on launch and intensifies for ace duels; music and sound effects
have independent switches, remembered in this browser. Pausing or leaving the
tab silences flight audio. See [the game outline](GAME_DESIGN.md) for mechanics,
ace personalities, progression, scope, and next playtest goals.

## Development

Use `uv` for all Python environment, dependency, execution, and validation
commands:

```sh
uv sync --dev
uv run ruff check .
uv run ruff format --check .
uv run pytest
node --test tests/engine.test.mjs
```

The default Python tests cover HTTP serving and packaged assets. For the
real-browser smoke tests (installs a local Chromium browser):

```sh
uv run playwright install chromium
uv run pytest --browser-tests
```
## Container

Pushes to `main` that pass CI publish an image to
`ghcr.io/adrianba/ace-of-the-front` (tags `latest` and `sha-<commit>`).
It serves the game over plain HTTP on port 8080 with unprivileged nginx;
put it behind a reverse proxy that terminates HTTPS. `/healthz` returns `ok`.

```sh
docker run --rm -p 8080:8080 ghcr.io/adrianba/ace-of-the-front:latest
# or build locally
docker build -t ace-of-the-front . && docker run --rm -p 8080:8080 ace-of-the-front
```

CI runs lint, engine tests, Python and Chromium browser tests, and an image
smoke test on every push and pull request.
