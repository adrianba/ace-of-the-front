import pytest
from playwright.sync_api import expect

pytestmark = pytest.mark.browser


def test_best_score_does_not_regress_between_tabs(page, game_url):
    context = page.context.browser.new_context()
    page = context.new_page()
    other = context.new_page()
    page.goto(game_url)
    other.goto(game_url)
    for tab, score in [(page, 9100), (other, 100)]:
        tab.keyboard.press("Enter")
        tab.evaluate(
            """async score => {
                const {game} = await import('/game.mjs');
                game.score = score;
                game.health = 1;
                game.player.invulnerable = 0;
                game.damage('gunfire');
            }""",
            score,
        )
        expect(tab.locator("#overlay")).to_be_visible()
        tab.evaluate("navigator.locks.request('ace-record:ace-best', () => {})")
    page.wait_for_function("localStorage.getItem('ace-best') === '9100'")
    context.close()


def test_best_score_survives_storage_failure_and_campaign_switch(page, game_url):
    page.add_init_script(
        """Storage.prototype.getItem = () => { throw Error('blocked'); };
        Storage.prototype.setItem = () => { throw Error('blocked'); };"""
    )
    page.goto(game_url)
    page.keyboard.press("Enter")
    page.evaluate(
        """async () => {
            const {game} = await import('/game.mjs');
            game.score = 2200;
            game.health = 1;
            game.player.invulnerable = 0;
            game.damage('gunfire');
        }"""
    )
    expect(page.locator("#best")).to_have_text("002200")
    page.locator("#hangar").click()
    page.keyboard.press("2")
    expect(page.locator("#best")).to_have_text("000000")
    page.keyboard.press("1")
    expect(page.locator("#best")).to_have_text("002200")
    expect(page.locator("#storage-status")).to_be_visible()


def test_partial_audio_initialization_does_not_stop_flight(page, game_url):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.add_init_script(
        """window.AudioContext = class {
            constructor() { this.state = 'running'; }
            createDynamicsCompressor() { throw Error('audio unavailable'); }
            close() { return Promise.resolve(); }
        };"""
    )
    page.goto(game_url)
    page.keyboard.press("Enter")
    page.evaluate("async () => { window.testGame = (await import('/game.mjs')).game; }")
    page.wait_for_function("window.testGame.time > 0.1", timeout=2000)
    assert errors == []


def test_short_fire_tap_is_delivered(page, game_url):
    page.goto(game_url)
    page.keyboard.press("Enter")
    page.evaluate("async () => { window.testGame = (await import('/game.mjs')).game; }")
    page.wait_for_function("window.testGame.time > 0")
    page.evaluate(
        """() => {
            document.dispatchEvent(new KeyboardEvent('keydown', {code: 'Space', bubbles: true}));
            document.dispatchEvent(new KeyboardEvent('keyup', {code: 'Space', bubbles: true}));
        }"""
    )
    page.wait_for_function("window.testGame.stats.shots > 0", timeout=1000)


def test_enter_preserves_held_controls(page, game_url):
    page.goto(game_url)
    page.keyboard.press("Enter")
    page.evaluate("async () => { window.testGame = (await import('/game.mjs')).game; }")
    page.keyboard.down("ArrowUp")
    page.keyboard.press("Enter")
    before = page.evaluate("window.testGame.player.y")
    page.wait_for_function(
        "before => window.testGame.player.y < before - 5", arg=before, timeout=1000
    )
    page.keyboard.up("ArrowUp")


def test_paused_game_does_not_redraw_each_frame(page, game_url):
    page.goto(game_url)
    page.keyboard.press("Enter")
    page.keyboard.press("p")
    page.evaluate(
        """() => {
            const ctx = document.querySelector('#sky').getContext('2d');
            const original = ctx.fillRect.bind(ctx);
            window.pausedDraws = 0;
            ctx.fillRect = (...args) => { window.pausedDraws++; original(...args); };
        }"""
    )
    page.wait_for_timeout(250)
    assert page.evaluate("window.pausedDraws") == 0


def test_launch_fullscreen_and_return_to_poster(page, game_url):
    page.goto(game_url)
    page.keyboard.press("Enter")
    page.wait_for_function("document.fullscreenElement?.matches('.flight-deck')")
    expect(page.locator("#sky")).to_be_in_viewport(ratio=1)
    expect(page.locator("#pause")).to_be_in_viewport(ratio=1)
    bounds = page.locator("#sky").bounding_box()
    assert bounds["width"] / bounds["height"] == pytest.approx(1100 / 620, abs=0.01)
    page.keyboard.press("p")
    page.locator("#hangar").click()
    page.wait_for_function("!document.fullscreenElement")
    expect(page.locator("#campaigns")).to_be_visible()


def test_launch_preserves_existing_fullscreen_and_handles_denial(page, game_url):
    page.goto(game_url)
    page.evaluate(
        """() => {
            document.querySelector('[data-era=wwii]').addEventListener('click',
                () => document.documentElement.requestFullscreen(), {once: true});
        }"""
    )
    page.locator("[data-era=wwii]").click()
    page.wait_for_function("document.fullscreenElement === document.documentElement")
    page.evaluate(
        """() => {
            window.requests = 0;
            Element.prototype.requestFullscreen = async () => {
                window.requests++;
                throw new TypeError('denied');
            };
        }"""
    )
    page.locator("#launch").click()
    page.keyboard.press("p")
    page.locator("#hangar").click()
    assert page.evaluate("document.fullscreenElement === document.documentElement")
    assert page.evaluate("window.requests") == 0
    page.evaluate("document.exitFullscreen()")
    page.wait_for_function("!matchMedia('(display-mode: fullscreen)').matches")
    page.locator("#launch").click()
    assert page.evaluate("window.requests") == 1
    expect(page.locator("#overlay")).to_be_hidden()
    expect(page.locator("#sky")).to_be_visible()


@pytest.mark.parametrize("width,height", [(1280, 720), (390, 844)])
def test_title_posters_fit_and_launch_without_motion(page, game_url, width, height):
    page.set_viewport_size({"width": width, "height": height})
    page.emulate_media(reduced_motion="reduce")
    page.goto(game_url)
    expect(page.locator("#sky")).to_be_hidden()
    expect(page.locator("#campaigns")).to_have_css("animation-name", "none")
    for era in ["wwi", "wwii", "korea", "desert"]:
        poster = page.locator(f"[data-era={era}]")
        expect(poster).to_be_in_viewport(ratio=1)
        assert poster.locator("img").evaluate("img => img.naturalWidth > 0")
        poster.click()
        expect(poster).to_have_attribute("aria-pressed", "true")
    expect(page.locator("#launch")).to_be_in_viewport(ratio=1)
    page.keyboard.press("Enter")
    expect(page.locator("#campaigns")).to_be_hidden()
    expect(page.locator("#sky")).to_be_visible()
    expect(page.locator("#mission")).to_have_text("Dune patrol")


def test_desert_sorties_rings_and_record(page, game_url):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(game_url)
    page.keyboard.press("4")
    expect(page.locator("#overlay-body")).to_contain_text("Iraqi MiG-21s")
    page.reload()
    expect(page.locator("[data-era=desert]")).to_have_attribute("aria-pressed", "true")
    page.keyboard.press("Enter")
    expect(page.locator("#squadron")).to_contain_text("F/A-18")
    page.evaluate(
        """async () => {
            const {game} = await import('/game.mjs');
            game.gates.push({x: 182, y: game.player.y});
        }"""
    )
    expect(page.locator("#score")).to_have_text("000150")
    for level, call in [(1, "SIROCCO"), (2, "OSPREY"), (3, "SCORPION"), (8, "JACKAL")]:
        page.evaluate(
            """async level => {
                const {game} = await import('/game.mjs');
                game.level = level;
                game.beginAce();
                game.state = 'boss';
                game.boss.x = 865;
                game.prepareAttack();
            }""",
            level,
        )
        expect(page.locator("#boss-label")).to_have_text(f"{call} / ENEMY ACE")
    page.keyboard.press("p")
    expect(page.locator("#report")).to_contain_text("Rings: 1")
    page.locator("#hangar").click()
    for key, score in [
        ("1", "000000"),
        ("2", "000000"),
        ("3", "000000"),
        ("4", "000150"),
    ]:
        page.keyboard.press(key)
        expect(page.locator("#best")).to_have_text(score)
    assert errors == []


def test_korean_campaign_selection_gameplay_and_separate_record(page, game_url):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(game_url)
    page.keyboard.press("3")
    expect(page.locator("[data-era=korea]")).to_have_attribute("aria-pressed", "true")
    expect(page.locator("#overlay-body")).to_contain_text("F-86 Sabre")
    expect(page.locator("#overlay-body")).to_contain_text("MiG-15")
    page.reload()
    expect(page.locator("[data-era=korea]")).to_have_attribute("aria-pressed", "true")
    page.keyboard.press("Enter")
    expect(page.locator("#mission")).to_have_text("Morning patrol")
    expect(page.locator("#squadron")).to_contain_text("F-86 SABRE")
    for level, call in [(1, "FALCON"), (2, "FROST"), (3, "GULL"), (8, "THUNDER")]:
        page.evaluate(
            """async level => {
                const {game} = await import('/game.mjs');
                game.level = level;
                game.beginAce();
                game.state = 'boss';
                game.boss.x = 865;
                game.prepareAttack();
            }""",
            level,
        )
        expect(page.locator("#boss-label")).to_have_text(f"{call} / ENEMY ACE")
    page.evaluate(
        """async () => {
            const {game} = await import('/game.mjs');
            game.score = 860;
            game.health = 1;
            game.player.invulnerable = 0;
            game.damage('gunfire');
        }"""
    )
    expect(page.locator("#best")).to_have_text("000860")
    page.locator("#hangar").click()
    page.keyboard.press("4")
    expect(page.locator("#best")).to_have_text("000000")
    page.keyboard.press("3")
    expect(page.locator("#best")).to_have_text("000860")
    page.reload()
    expect(page.locator("#best")).to_have_text("000860")
    assert errors == []


def test_campaign_selection_terrain_and_separate_records(page, game_url, tmp_path):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(game_url)
    page.evaluate("localStorage.setItem('ace-best', '7300')")
    page.reload()
    expect(page.locator("#best")).to_have_text("007300")
    page.get_by_role("button", name="2 · WWII / Spitfire").click()
    expect(page.locator("#best")).to_have_text("000000")
    expect(page.locator("#overlay-body")).to_contain_text("Messerschmitt Bf 109")
    page.reload()
    expect(page.locator("[data-era=wwii]")).to_have_attribute("aria-pressed", "true")
    page.screenshot(path=str(tmp_path / "selection.png"))
    page.keyboard.press("Enter")
    page.keyboard.press("1")
    expect(page.locator("#mission")).to_have_text("Channel watch")
    for level, terrain in [(1, "coast"), (2, "airfield"), (4, "alpine")]:
        page.evaluate(
            """async level => {
                const {game} = await import('/game.mjs');
                game.level = level;
                game.scroll = 350;
                game.enemies = [];
                game.spawnEnemy();
                game.enemies[0].x = 760;
            }""",
            level,
        )
        page.wait_for_timeout(150)
        page.screenshot(path=str(tmp_path / f"{terrain}.png"))
    page.evaluate(
        """async () => {
            const {game} = await import('/game.mjs');
            game.level = 1;
            game.beginAce();
        }"""
    )
    expect(page.locator("#ace-name")).to_have_text('Erik "Kestrel" Lind')
    page.evaluate(
        """async () => {
            const {game} = await import('/game.mjs');
            game.score = 850;
            game.health = 1;
            game.player.invulnerable = 0;
            game.damage('gunfire');
        }"""
    )
    expect(page.locator("#best")).to_have_text("000850")
    page.locator("#hangar").click()
    page.keyboard.press("1")
    expect(page.locator("#best")).to_have_text("007300")
    expect(page.locator("#score")).to_have_text("000000")
    page.keyboard.press("2")
    expect(page.locator("#best")).to_have_text("000850")
    page.keyboard.press("Enter")
    page.keyboard.press("p")
    page.locator("#hangar").click()
    expect(page.locator("#campaigns")).to_be_visible()
    assert errors == []


def test_keyboard_flight_pause_and_focus_loss(page, game_url, tmp_path):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(game_url)
    expect(page.get_by_role("heading", name="Ace of the Front")).to_be_visible()
    page.screenshot(path=str(tmp_path / "briefing.png"))
    page.keyboard.press("Enter")
    expect(page.locator("#overlay")).to_be_hidden()
    page.wait_for_function(
        "document.getElementById('flight-status').textContent.includes('ALT')"
    )
    initial = page.locator("#flight-status").inner_text()
    page.keyboard.down("ArrowUp")
    page.wait_for_timeout(250)
    page.keyboard.up("ArrowUp")
    assert page.locator("#flight-status").inner_text() != initial
    page.keyboard.down("Space")
    page.wait_for_function(
        "() => import('/game.mjs').then(({game}) => game.bullets.some(b => b.friendly))"
    )
    page.keyboard.up("Space")
    page.keyboard.press("p")
    expect(page.get_by_role("heading", name="Take a breath, pilot.")).to_be_visible()
    before = page.evaluate("() => import('/game.mjs').then(({game}) => game.time)")
    page.wait_for_timeout(200)
    after = page.evaluate("() => import('/game.mjs').then(({game}) => game.time)")
    assert before == after
    page.keyboard.press("p")
    expect(page.locator("#overlay")).to_be_hidden()
    page.evaluate("window.dispatchEvent(new Event('blur'))")
    expect(page.locator("#overlay")).to_be_visible()
    page.get_by_role("button", name="Resume flight").click()
    expect(page.locator("#overlay")).to_be_hidden()
    page.get_by_role("button", name="SOUND ON").click()
    expect(page.get_by_role("button", name="SOUND OFF")).to_have_attribute(
        "aria-pressed", "false"
    )
    page.screenshot(path=str(tmp_path / "flight.png"))
    assert errors == []


def test_ace_arrival_victory_retry_and_best_score(page, game_url, tmp_path):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(game_url)
    page.get_by_role("button", name="Take to the skies").click()
    page.evaluate(
        """async () => {
            const {game} = await import('/game.mjs');
            game.time = game.config.duration - 0.02;
        }"""
    )
    expect(page.locator("#ace-banner")).to_be_visible()
    expect(page.locator("#ace-name")).to_have_text('Otto "Needle" Weiss')
    expect(page.locator("#boss-meter")).to_be_visible(timeout=5000)
    page.wait_for_function(
        "() => import('/game.mjs').then(({game}) => Boolean(game.boss?.warning))"
    )
    page.screenshot(path=str(tmp_path / "ace-duel.png"))
    page.evaluate(
        """async () => {
            const {game} = await import('/game.mjs');
            game.boss.hp = 1;
            game.stats.shots = 1;
            game.bullets.push({
                x: game.boss.x - 20, y: game.boss.y,
                vx: 740, vy: 0, friendly: true,
            });
        }"""
    )
    expect(page.get_by_role("heading", name="Good flying. Stay sharp.")).to_be_visible()
    expect(page.locator("#overlay-body")).to_contain_text("no repairs needed")
    expect(page.locator("#report")).to_contain_text("Sharpshooter +500")
    expect(page.locator("#best")).to_have_text("002050")
    page.keyboard.press("Enter")
    expect(page.locator("#level")).to_have_text("02")
    page.evaluate(
        """async () => {
            const {game} = await import('/game.mjs');
            game.health = 1;
            game.player.invulnerable = 0;
            game.damage('gunfire');
        }"""
    )
    expect(page.get_by_role("heading", name="The sky teaches quickly.")).to_be_visible()
    page.keyboard.press("Enter")
    expect(page.locator("#overlay")).to_be_hidden()
    expect(page.locator("#level")).to_have_text("02")
    expect(page.locator("#hull")).to_have_attribute("aria-label", "Hull: 5 of 5")
    expect(page.locator("#score")).to_have_text("002050")
    page.reload()
    expect(page.locator("#best")).to_have_text("002050")
    expect(page.locator("#level")).to_have_text("01")
    assert errors == []


def test_music_effects_heat_and_pause_lifecycle(page, game_url):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(game_url)
    assert page.evaluate("() => import('/game.mjs').then(({mixer}) => !mixer.context)")
    page.keyboard.press("Enter")
    page.wait_for_function(
        """() => import('/game.mjs').then(({mixer}) =>
            mixer.context?.state === 'running' && mixer.musicNodes.size > 0
            && Boolean(mixer.engine))"""
    )
    page.get_by_role("button", name="SOUND ON", exact=True).click()
    page.wait_for_function(
        """() => import('/game.mjs').then(({mixer}) =>
            !mixer.engine && mixer.musicNodes.size > 0 && !mixer.sound)"""
    )
    peak = page.evaluate(
        """async () => {
            const {mixer} = await import('/game.mjs');
            const analyser = mixer.context.createAnalyser();
            mixer.musicBus.connect(analyser);
            const samples = new Float32Array(analyser.fftSize);
            let peak = 0;
            for (let i = 0; i < 12; i++) {
                await new Promise(resolve => setTimeout(resolve, 25));
                analyser.getFloatTimeDomainData(samples);
                for (const sample of samples) peak = Math.max(peak, Math.abs(sample));
            }
            mixer.musicBus.disconnect(analyser);
            analyser.disconnect();
            return peak;
        }"""
    )
    assert 0.001 < peak < 0.9
    page.keyboard.down("Space")
    expect(page.locator("#gun-status")).to_have_text("JAMMED / COOLING")
    page.keyboard.up("Space")
    expect(page.locator("#gun-instrument")).to_have_class("gun-instrument hot jammed")
    page.keyboard.press("p")
    heat = page.locator("#gun-heat").get_attribute("value")
    assert page.evaluate(
        """() => import('/game.mjs').then(({mixer}) =>
            !mixer.engine && mixer.musicNodes.size === 0 && mixer.nodes.size === 0)"""
    )
    page.wait_for_timeout(250)
    expect(page.locator("#gun-heat")).to_have_attribute("value", heat)
    page.keyboard.press("p")
    page.wait_for_function(
        "() => import('/game.mjs').then(({mixer}) => mixer.musicNodes.size > 0)"
    )
    page.keyboard.press("n")
    expect(page.get_by_role("button", name="MUSIC OFF")).to_have_attribute(
        "aria-pressed", "false"
    )
    page.keyboard.press("m")
    page.wait_for_function(
        """() => import('/game.mjs').then(({mixer}) =>
            Boolean(mixer.engine) && mixer.musicNodes.size === 0)"""
    )
    page.keyboard.press("m")
    page.reload()
    expect(page.get_by_role("button", name="SOUND OFF")).to_be_visible()
    expect(page.get_by_role("button", name="MUSIC OFF")).to_be_visible()
    page.keyboard.press("Enter")
    assert page.evaluate("() => import('/game.mjs').then(({mixer}) => !mixer.context)")
    assert errors == []


def test_optional_audio_and_reduced_motion_on_narrow_screen(page, game_url):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.add_init_script(
        "window.AudioContext = undefined; window.webkitAudioContext = undefined;"
    )
    page.emulate_media(reduced_motion="reduce")
    page.set_viewport_size({"width": 500, "height": 850})
    page.goto(game_url)
    expect(page.get_by_role("button", name="SOUND ON", exact=True)).to_be_visible()
    expect(page.get_by_role("button", name="MUSIC ON", exact=True)).to_be_visible()
    page.get_by_role("button", name="Take to the skies").click()
    page.keyboard.down("Space")
    page.wait_for_timeout(300)
    page.keyboard.up("Space")
    expect(page.locator("#overlay")).to_be_hidden()
    assert errors == []


def test_new_aces_render_and_effects_finish_without_leaking_nodes(
    page, game_url, tmp_path
):
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.goto(game_url)
    page.keyboard.press("Enter")
    for level, name in [(5, "WRAITH"), (6, "HAMMER"), (7, "LARK"), (8, "TEMPEST")]:
        page.evaluate(
            """async level => {
                const {game} = await import('/game.mjs');
                const {difficulty} = await import('/engine.mjs');
                game.level = level;
                game.config = difficulty(level);
                game.beginAce();
                game.state = 'boss';
                game.boss.x = 865;
                game.prepareAttack();
            }""",
            level,
        )
        expect(page.locator("#boss-label")).to_have_text(f"{name} / ENEMY ACE")
        page.screenshot(path=str(tmp_path / f"{name.lower()}.png"))
    page.keyboard.press("p")
    page.evaluate(
        """async () => {
            const {mixer} = await import('/game.mjs');
            for (const kind of ['shot', 'enemyShot', 'hit', 'kill', 'victory',
                'damage', 'defeat', 'ace', 'warning', 'overheat', 'gunReady']) {
                mixer.effect(kind);
            }
        }"""
    )
    page.wait_for_function(
        """() => import('/game.mjs').then(({mixer}) =>
            mixer.nodes.size === 0 && mixer.musicNodes.size === 0 && !mixer.engine)"""
    )
    assert errors == []
