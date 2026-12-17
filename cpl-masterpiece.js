/* ==========================================================================
   CPL MASTERPIECE ENGINE (JS)
   - UNO Mobile Landscape 3D Online Arena HUD, Opponent Card Fans & Orb
   - Mobile Landscape Auto-Rotate + Portrait Guard Overlay
   - All 20 High-Craft Transitions across BOTH Online & Offline CPL Modes
========================================================================== */

(function () {
    "use strict";

    let arenaTimerSec = 0;
    let arenaTimerId = null;
    let portraitBypass = false;
    let lastTriggerPos = { x: window.innerWidth / 2, y: window.innerHeight / 2 };

    // Track last click coordinates for Origin-Aware Menus (#7) & Theme Ink Wipe (#11)
    document.addEventListener("pointerdown", (e) => {
        lastTriggerPos = { x: e.clientX, y: e.clientY };
    }, { passive: true });

    // ======================================================================
    // 1. BOOTSTRAP OVERLAYS & UNO ARENA SHELL
    // ======================================================================
    function initMasterpieceDOM() {
        // Ink Wipe Layer (#11)
        if (!document.getElementById("cpl-ink-wipe")) {
            const wipe = document.createElement("div");
            wipe.id = "cpl-ink-wipe";
            document.body.appendChild(wipe);
        }

        // Mobile Landscape Rotate Overlay
        if (!document.getElementById("cpl-rotate-overlay")) {
            const rot = document.createElement("div");
            rot.id = "cpl-rotate-overlay";
            rot.innerHTML = `
                <div class="rotate-phone-icon"></div>
                <div class="rotate-title">ROTATE TO LANDSCAPE</div>
                <p class="rotate-sub">CPL Online Trump Arena is built for widescreen landscape gameplay—just like UNO Mobile.</p>
                <button type="button" class="btn-primary" id="cpl-try-lock-landscape" style="width:auto; padding:12px 24px;">🔄 Auto-Rotate Fullscreen</button>
                <button type="button" class="btn-skip mt-10" id="cpl-bypass-portrait" style="width:auto; padding:8px 18px; font-size:0.75rem;">Continue in Portrait</button>
            `;
            document.body.appendChild(rot);

            document.getElementById("cpl-try-lock-landscape")?.addEventListener("click", attemptLandscapeLock);
            document.getElementById("cpl-bypass-portrait")?.addEventListener("click", () => {
                portraitBypass = true;
                document.body.classList.remove("cpl-portrait-block");
            });
        }

        // Inject UNO Mobile HUD elements inside #online-view-arena
        const arena = document.getElementById("online-view-arena");
        const felt = document.getElementById("trump-table-felt");
        if (felt && !felt.querySelector(".uno-turn-ring")) {
            const ring = document.createElement("div");
            ring.className = "uno-turn-ring";
            felt.appendChild(ring);
        }

        if (arena && !document.getElementById("uno-hud-tl")) {
            // Top-Left HUD: Timer + Stakes + Rules + Leave
            const tl = document.createElement("div");
            tl.id = "uno-hud-tl";
            tl.className = "uno-hud-tl";
            tl.innerHTML = `
                <div class="uno-pill">⏱️ <span id="uno-match-timer">00:00</span></div>
                <div class="uno-pill" id="uno-arena-pill" onclick="cycleTableArenaTheme()" style="cursor:pointer;">🎰 VIP</div>
                <button class="uno-icon-btn" onclick="openOnlineRulesModal()" title="Trump Rules">i</button>
                <button class="uno-icon-btn mp-hold-confirm" id="uno-leave-btn" title="Hold to Leave Room">🚪</button>
            `;
            arena.appendChild(tl);

            // Top-Right Angled Jumbotron Scoreboard + Liquid KOT Meter (#10)
            const jumbo = document.createElement("div");
            jumbo.id = "uno-jumbotron";
            jumbo.className = "uno-jumbotron";
            jumbo.innerHTML = `
                <div class="uno-jumbo-top">
                    <span id="uno-jumbo-hand">HAND 1/13</span>
                    <span class="uno-jumbo-trump" id="uno-jumbo-trump" onclick="openWonHandsModal('A')">TRUMP: ❓</span>
                </div>
                <div class="uno-jumbo-scores">
                    <span class="uno-jumbo-teamA" id="uno-score-A">0</span>
                    <span style="font-size:0.7rem; color:var(--text-gray);">VS</span>
                    <span class="uno-jumbo-teamB" id="uno-score-B">0</span>
                </div>
                <div class="uno-liquid-kot">
                    <div class="liquid-vessel" id="uno-liquid-vessel">
                        <div class="liquid-fill" id="uno-liquid-fill"></div>
                    </div>
                    <span id="uno-kot-label">KOT STREAK: 0/7</span>
                </div>
            `;
            arena.appendChild(jumbo);

            // Bottom-Left Floating Chat FAB (#7 Origin-Aware Drawer)
            const chatFab = document.createElement("button");
            chatFab.id = "uno-chat-fab";
            chatFab.className = "uno-chat-fab mp-magnetic";
            chatFab.innerHTML = `<span class="mp-magnetic-label">💬<br><span>CHAT</span></span>`;
            chatFab.addEventListener("click", () => {
                const drawer = document.querySelector(".trump-chat-sidebar");
                if (drawer) drawer.classList.toggle("uno-drawer-open");
            });
            arena.appendChild(chatFab);

            // Bottom-Right UNO-Style Contextual Action Orb (#3 Magnetic)
            const orb = document.createElement("button");
            orb.id = "uno-action-orb";
            orb.className = "uno-action-orb mp-magnetic";
            orb.innerHTML = `<span class="mp-magnetic-label" id="uno-orb-label">CPL<br>TRUMP</span>`;
            orb.addEventListener("click", handleUnoOrbClick);
            arena.appendChild(orb);

            // Bind Hold-to-Confirm on Leave Room button
            bindHoldToConfirm(document.getElementById("uno-leave-btn"), () => {
                if (typeof window.leaveOnlineRoom === "function") window.leaveOnlineRoom();
            });
        }

        // Inject Opponent Card Fans on North, West, East seats
        ["north", "west", "east"].forEach((pos) => {
            const seat = document.getElementById(`table-seat-${pos}`);
            if (seat && !seat.querySelector(".uno-opp-fan")) {
                const fan = document.createElement("div");
                fan.className = "uno-opp-fan";
                fan.id = `uno-fan-${pos}`;
                seat.appendChild(fan);
            }
        });

        // Inject Search Expand (#8) into Offline Archives & Online Lobby
        injectSearchExpandControls();
    }

    async function attemptLandscapeLock() {
        try {
            if (document.documentElement.requestFullscreen && !document.fullscreenElement) {
                await document.documentElement.requestFullscreen().catch(() => {});
            }
            if (screen.orientation && screen.orientation.lock) {
                await screen.orientation.lock("landscape").catch(() => {});
            }
        } catch (e) {}
        checkOrientationGuard();
    }

    function checkOrientationGuard() {
        const isArenaVisible = document.body.classList.contains("cpl-arena-active");
        const isMobilePortrait = window.innerWidth <= 900 && window.innerHeight > window.innerWidth;
        if (isArenaVisible && isMobilePortrait && !portraitBypass) {
            document.body.classList.add("cpl-portrait-block");
        } else {
            document.body.classList.remove("cpl-portrait-block");
        }
    }

    window.addEventListener("resize", checkOrientationGuard, { passive: true });
    window.addEventListener("orientationchange", checkOrientationGuard, { passive: true });

    // ======================================================================
    // 2. SYNC UNO ARENA HUD, OPPONENT FANS, ODOMETER & LIQUID KOT METER
    // ======================================================================
    function syncUnoArenaState() {
        const arena = document.getElementById("online-view-arena");
        const onSec = document.getElementById("section-online-trump");
        const isActive = arena && onSec &&
            !arena.classList.contains("hidden-view") &&
            !onSec.classList.contains("hidden-view");

        const wasActive = document.body.classList.contains("cpl-arena-active");
        document.body.classList.toggle("cpl-arena-active", Boolean(isActive));

        if (isActive && !wasActive) {
            portraitBypass = false;
            startArenaTimer();
            attemptLandscapeLock();
            checkOrientationGuard();
        } else if (!isActive && wasActive) {
            stopArenaTimer();
            document.body.classList.remove("cpl-portrait-block");
            if (screen.orientation && screen.orientation.unlock) {
                try { screen.orientation.unlock(); } catch (e) {}
            }
        }

        if (!isActive) return;

        // Sync Jumbotron Scores with Number Odometer (#12)
        const rawA = (document.getElementById("hud-teamA-tricks")?.innerText || "0").split("/")[0].trim();
        const rawB = (document.getElementById("hud-teamB-tricks")?.innerText || "0").split("/")[0].trim();
        updateOdometer("uno-score-A", rawA);
        updateOdometer("uno-score-B", rawB);

        const arenaBadge = document.getElementById("hud-arena-badge")?.innerText || "🎰 VIP";
        const pill = document.getElementById("uno-arena-pill");
        if (pill && pill.innerText !== arenaBadge) pill.innerText = arenaBadge;

        const trumpHtml = document.getElementById("hud-trump-suit")?.innerHTML || "❓";
        const jTrump = document.getElementById("uno-jumbo-trump");
        if (jTrump) jTrump.innerHTML = trumpHtml;

        const handTxt = document.getElementById("trick-hand-counter")?.innerText || "HAND 1 / 13";
        const jHand = document.getElementById("uno-jumbo-hand");
        if (jHand) jHand.innerText = handTxt;

        // Sync Liquid KOT Meter (#10)
        const sA = parseInt(document.getElementById("hud-teamA-streak")?.innerText || "0", 10) || 0;
        const sB = parseInt(document.getElementById("hud-teamB-streak")?.innerText || "0", 10) || 0;
        const maxStreak = Math.max(sA, sB);
        const pct = Math.min(100, Math.round((maxStreak / 7) * 100));
        const fill = document.getElementById("uno-liquid-fill");
        const vessel = document.getElementById("uno-liquid-vessel");
        const kotLbl = document.getElementById("uno-kot-label");
        if (fill) {
            const prevPct = fill.getAttribute("data-pct");
            if (prevPct !== String(pct)) {
                fill.setAttribute("data-pct", String(pct));
                fill.style.setProperty("--kot-pct", pct + "%");
                if (vessel) {
                    vessel.classList.remove("sloshing");
                    void vessel.offsetWidth;
                    vessel.classList.add("sloshing");
                }
            }
        }
        if (kotLbl) kotLbl.innerText = maxStreak >= 7 ? "🔥 KOT ACHIEVED!" : `KOT STREAK: ${maxStreak}/7`;

        // Sync Angled Opponent Card Fans
        ["north", "west", "east"].forEach((pos) => {
            const countTxt = document.getElementById(`seat-${pos}-cards-count`)?.innerText || "0";
            const count = Math.min(13, parseInt(countTxt, 10) || 0);
            const fan = document.getElementById(`uno-fan-${pos}`);
            if (!fan || fan.getAttribute("data-count") === String(count)) return;
            fan.setAttribute("data-count", String(count));
            const visualCount = Math.min(7, count);
            let html = "";
            const mid = (visualCount - 1) / 2;
            for (let i = 0; i < visualCount; i++) {
                const angle = ((i - mid) * 7).toFixed(1);
                html += `<div class="opp-mini-back" style="--fan-a:${angle}deg;"></div>`;
            }
            fan.innerHTML = html;
        });

        // Sync Bottom-Right Contextual UNO Orb
        updateUnoActionOrb();
    }

    function updateUnoActionOrb() {
        const orb = document.getElementById("uno-action-orb");
        const lbl = document.getElementById("uno-orb-label");
        if (!orb || !lbl) return;

        const selBar = document.getElementById("selected-card-action-bar");
        const kholBtn = document.getElementById("btn-khol-do");
        const trumpStage = document.getElementById("stage-trump-selection");
        const endStage = document.getElementById("stage-game-over");

        orb.classList.remove("orb-green", "orb-gold");

        if (selBar && !selBar.classList.contains("hidden-view")) {
            orb.classList.add("orb-green");
            orb.dataset.mode = "throw";
            lbl.innerHTML = "⚡<br>THROW";
        } else if (trumpStage && !trumpStage.classList.contains("hidden-view") && kholBtn && !kholBtn.disabled) {
            orb.classList.add("orb-gold");
            orb.dataset.mode = "kholdo";
            lbl.innerHTML = "🔓<br>KHOL DO";
        } else if (endStage && !endStage.classList.contains("hidden-view")) {
            orb.classList.add("orb-green");
            orb.dataset.mode = "next";
            lbl.innerHTML = "🔁<br>REMATCH";
        } else {
            orb.dataset.mode = "won";
            lbl.innerHTML = "🃏<br>TRICKS";
        }
    }

    function handleUnoOrbClick() {
        const mode = document.getElementById("uno-action-orb")?.dataset.mode;
        if (mode === "throw" && typeof window.confirmThrowSelectedCard === "function") {
            window.confirmThrowSelectedCard();
        } else if (mode === "kholdo" && typeof window.triggerKholDo === "function") {
            window.triggerKholDo();
        } else if (mode === "next" && typeof window.startNextOnlineTrumpGame === "function") {
            window.startNextOnlineTrumpGame();
        } else if (typeof window.openWonHandsModal === "function") {
            window.openWonHandsModal("A");
        }
    }

    function startArenaTimer() {
        stopArenaTimer();
        arenaTimerSec = 0;
        arenaTimerId = setInterval(() => {
            arenaTimerSec++;
            const m = String(Math.floor(arenaTimerSec / 60)).padStart(2, "0");
            const s = String(arenaTimerSec % 60).padStart(2, "0");
            const el = document.getElementById("uno-match-timer");
            if (el) el.innerText = `${m}:${s}`;
        }, 1000);
    }

    function stopArenaTimer() {
        if (arenaTimerId) clearInterval(arenaTimerId);
        arenaTimerId = null;
    }

    // ======================================================================
    // 3. ALL 20 HIGH-CRAFT TRANSITIONS (GLOBAL ENGINE)
    // ======================================================================

    // #12 Number Odometer
    function updateOdometer(elId, newVal) {
        const el = document.getElementById(elId);
        if (!el || el.innerText === String(newVal)) return;
        el.innerText = String(newVal);
        el.classList.remove("mp-odo-roll");
        void el.offsetWidth;
        el.classList.add("mp-odo-roll");
    }

    // #13 Text Decode — scrambles letters briefly before resolving into headline
    const DECODE_CHARS = "♠♥♣♦ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
    function runTextDecode(el) {
        if (!el || el.dataset.decoding === "1") return;
        const target = el.innerText;
        if (!target || target.length > 60) return;
        el.dataset.decoding = "1";
        let frame = 0;
        const total = 10;
        const timer = setInterval(() => {
            frame++;
            const revealCount = Math.floor((frame / total) * target.length);
            let out = "";
            for (let i = 0; i < target.length; i++) {
                if (i < revealCount || target[i] === " ") out += target[i];
                else out += DECODE_CHARS[Math.floor(Math.random() * DECODE_CHARS.length)];
            }
            el.innerText = out;
            if (frame >= total) {
                clearInterval(timer);
                el.innerText = target;
                el.dataset.decoding = "0";
            }
        }, 28);
    }

    // #11 Dark-Mode / Theme Ink Wipe
    function triggerInkWipe() {
        const wipe = document.getElementById("cpl-ink-wipe");
        if (!wipe) return;
        wipe.style.setProperty("--wipe-x", `${lastTriggerPos.x}px`);
        wipe.style.setProperty("--wipe-y", `${lastTriggerPos.y}px`);
        wipe.classList.remove("wiping");
        void wipe.offsetWidth;
        wipe.classList.add("wiping");
    }

    // #18 Checkmark Draw SVG Helper
    function flashCheckmarkOn(el) {
        if (!el) return;
        const existing = el.querySelector(".mp-check-svg");
        if (existing) existing.remove();
        const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
        svg.setAttribute("viewBox", "0 0 24 24");
        svg.setAttribute("class", "mp-check-svg");
        svg.innerHTML = `<circle class="mp-check-circle" cx="12" cy="12" r="10"/><path class="mp-check-tick" d="M7.5 12.5 L10.5 15.5 L16.5 9"/>`;
        el.appendChild(svg);
        setTimeout(() => svg.remove(), 1800);
    }

    // #2 Hold to Confirm
    function bindHoldToConfirm(btn, onConfirm) {
        if (!btn || btn.dataset.holdBound) return;
        btn.dataset.holdBound = "1";
        btn.classList.add("mp-hold-confirm");
        let holdTimer = null;

        const startHold = (e) => {
            e.preventDefault();
            btn.classList.add("holding");
            holdTimer = setTimeout(() => {
                btn.classList.remove("holding");
                flashCheckmarkOn(btn);
                onConfirm();
            }, 1150);
        };
        const cancelHold = () => {
            clearTimeout(holdTimer);
            btn.classList.remove("holding");
        };

        btn.addEventListener("pointerdown", startHold);
        btn.addEventListener("pointerup", cancelHold);
        btn.addEventListener("pointerleave", cancelHold);
        btn.addEventListener("pointercancel", cancelHold);
    }

    // #3 Magnetic Buttons (Desktop Pointer)
    function initMagneticButtons() {
        const selectors = ".qp-btn, .uno-action-orb, .uno-chat-fab, #btn-force-start-room";
        document.querySelectorAll(selectors).forEach((btn) => {
            if (btn.dataset.magBound) return;
            btn.dataset.magBound = "1";
            btn.classList.add("mp-magnetic");

            btn.addEventListener("pointermove", (e) => {
                const r = btn.getBoundingClientRect();
                const dx = (e.clientX - (r.left + r.width / 2)) * 0.18;
                const dy = (e.clientY - (r.top + r.height / 2)) * 0.18;
                btn.style.transform = `translate(${dx}px, ${dy}px)`;
                const lbl = btn.querySelector(".mp-magnetic-label");
                if (lbl) lbl.style.transform = `translate(${dx * 0.45}px, ${dy * 0.45}px)`;
            });
            btn.addEventListener("pointerleave", () => {
                btn.style.transform = "";
                const lbl = btn.querySelector(".mp-magnetic-label");
                if (lbl) lbl.style.transform = "";
            });
        });
    }

    // #4 Tab Pill Glide (Offline/Online Switcher & Nav Bars)
    function initTabPillGlide(containerSelector) {
        const container = document.querySelector(containerSelector);
        if (!container || container.dataset.glideBound) return;
        container.dataset.glideBound = "1";
        container.classList.add("mp-glide-container");

        const pill = document.createElement("div");
        pill.className = "mp-glide-pill";
        container.insertBefore(pill, container.firstChild);

        const updatePill = () => {
            const active = container.querySelector("button.active");
            if (!active) { pill.style.opacity = "0"; return; }
            pill.style.opacity = "1";
            pill.style.left = `${active.offsetLeft}px`;
            pill.style.width = `${active.offsetWidth}px`;
        };

        container.addEventListener("click", () => setTimeout(updatePill, 20));
        window.addEventListener("resize", updatePill, { passive: true });
        setTimeout(updatePill, 120);
    }

    // #8 Search Expand (Offline Archives & Online Rooms)
    function injectSearchExpandControls() {
        const archivePanel = document.querySelector("#view-champions .card-panel");
        if (archivePanel && !document.getElementById("mp-archive-search")) {
            const wrap = document.createElement("div");
            wrap.style.cssText = "display:flex; justify-content:center; margin-bottom:12px;";
            wrap.innerHTML = `
                <div class="mp-search-expand" id="mp-archive-search">
                    <span class="mp-search-icon">🔍</span>
                    <input type="text" placeholder="Filter seasons..." aria-label="Filter seasons">
                </div>
            `;
            const title = archivePanel.querySelector(".panel-title");
            if (title) title.insertAdjacentElement("afterend", wrap);

            const box = document.getElementById("mp-archive-search");
            const inp = box.querySelector("input");
            box.addEventListener("click", () => { box.classList.add("expanded"); inp.focus(); });
            inp.addEventListener("blur", () => { if (!inp.value.trim()) box.classList.remove("expanded"); });
            inp.addEventListener("input", () => {
                const q = inp.value.trim().toLowerCase();
                document.querySelectorAll("#season-btn-list .season-btn").forEach((b) => {
                    b.style.display = b.innerText.toLowerCase().includes(q) ? "" : "none";
                });
            });
        }
    }

    // #9 Velocity Tilt & #14 Drag Lift on Local Hand Cards
    function initHandDragLift() {
        const hand = document.getElementById("my-hand-cards");
        if (!hand || hand.dataset.dragBound) return;
        hand.dataset.dragBound = "1";

        let lastX = 0;
        hand.addEventListener("pointermove", (e) => {
            const card = e.target.closest(".playing-card.playable-card");
            const cards = Array.from(hand.querySelectorAll(".playing-card"));
            cards.forEach((c) => c.classList.remove("mp-drag-lifted", "mp-part-left", "mp-part-right"));
            if (!card) return;

            const vx = Math.max(-14, Math.min(14, (e.clientX - lastX) * 0.65));
            lastX = e.clientX;
            card.style.setProperty("--vel-tilt", `${vx.toFixed(1)}deg`);
            card.classList.add("mp-drag-lifted");

            const idx = cards.indexOf(card);
            if (cards[idx - 1]) cards[idx - 1].classList.add("mp-part-left");
            if (cards[idx + 1]) cards[idx + 1].classList.add("mp-part-right");
        });

        hand.addEventListener("pointerleave", () => {
            hand.querySelectorAll(".playing-card").forEach((c) => {
                c.classList.remove("mp-drag-lifted", "mp-part-left", "mp-part-right");
            });
        });
    }

    // #6 Button-to-Progress & #11 Ink Wipe & #13 Text Decode Hooks
    function hookGlobalFunctions() {
        const wrapWithInkWipe = (fnName) => {
            const orig = window[fnName];
            if (typeof orig !== "function" || orig.__mpWrapped) return;
            const wrapped = function (...args) {
                triggerInkWipe();
                return orig.apply(this, args);
            };
            wrapped.__mpWrapped = true;
            window[fnName] = wrapped;
        };

        wrapWithInkWipe("switchArenaMode");
        wrapWithInkWipe("selectArenaTheme");
        wrapWithInkWipe("cycleTableArenaTheme");

        // Skeleton Handoff (#5) when switching views
        const origMainView = window.switchMainView;
        if (typeof origMainView === "function" && !origMainView.__mpWrapped) {
            window.switchMainView = function (viewName) {
                const res = origMainView.apply(this, arguments);
                const el = document.getElementById(`view-${viewName}`);
                if (el) {
                    el.classList.remove("mp-skeleton-handoff");
                    void el.offsetWidth;
                    el.classList.add("mp-skeleton-handoff");
                }
                return res;
            };
            window.switchMainView.__mpWrapped = true;
        }

        // Delete Collapse (#20) on Room Delete
        const origDelRoom = window.deleteSpecificOnlineRoom;
        if (typeof origDelRoom === "function" && !origDelRoom.__mpWrapped) {
            window.deleteSpecificOnlineRoom = function (code, evt) {
                const row = evt?.target?.closest(".active-room-item");
                if (row) row.classList.add("mp-delete-collapse");
                return origDelRoom.apply(this, arguments);
            };
            window.deleteSpecificOnlineRoom.__mpWrapped = true;
        }

        // Origin-Aware Modal Pop (#7)
        document.querySelectorAll(".modal-overlay").forEach((overlay) => {
            const obs = new MutationObserver(() => {
                if (!overlay.classList.contains("hidden-view")) {
                    const content = overlay.querySelector(".modal-content");
                    if (content) {
                        content.classList.remove("mp-origin-pop");
                        void content.offsetWidth;
                        content.classList.add("mp-origin-pop");
                    }
                }
            });
            obs.observe(overlay, { attributes: true, attributeFilter: ["class"] });
        });
    }

    // Boot everything cleanly after app.js initializes
    window.addEventListener("load", () => {
        setTimeout(() => {
            initMasterpieceDOM();
            initMagneticButtons();
            initTabPillGlide(".arena-mode-switcher");
            initHandDragLift();
            hookGlobalFunctions();

            // Decode main title on load (#13)
            runTextDecode(document.querySelector(".royal-title"));

            // Continuous lightweight observer to keep UNO HUD synced with Firebase renders
            const observer = new MutationObserver(() => {
                syncUnoArenaState();
                initMagneticButtons();
            });
            const onlineSec = document.getElementById("section-online-trump");
            if (onlineSec) {
                observer.observe(onlineSec, { childList: true, subtree: true, attributes: true, attributeFilter: ["class"] });
            }
            syncUnoArenaState();
        }, 250);
    });
})();