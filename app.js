/* FIFA World Cup 26 Predictor — logic & rendering */
(function () {
  "use strict";
  const LS_KEY = "wc26pred:v1";
  const G = WC.GROUPS, LETTERS = WC.GROUP_LETTERS;

  // ---------- state ----------
  const store = load();
  function blankScores() {
    const gs = {};
    LETTERS.forEach((g) => (gs[g] = WC.GROUP_FIXTURES.map(() => [null, null])));
    return gs;
  }
  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(LS_KEY));
      if (s && s.groupScores) return s;
    } catch (e) {}
    return { lang: "en", tab: "groups", groupScores: blankScores(), ko: {} };
  }
  function save() { localStorage.setItem(LS_KEY, JSON.stringify(store)); }
  const t = (k) => (WC.I18N[store.lang] || WC.I18N.en)[k] || k;
  const tname = (tm) => (tm ? (tm[store.lang] || tm.en) : "");
  const flagSrc = (tm) => `flags/${tm.code}.svg`;

  // ---------- computation ----------
  function computeGroup(g) {
    const teams = G[g];
    const st = teams.map((tm, i) => ({ i, team: tm, pld: 0, w: 0, d: 0, l: 0, gf: 0, ga: 0, gd: 0, pts: 0 }));
    const sc = store.groupScores[g];
    WC.GROUP_FIXTURES.forEach((pair, k) => {
      const r = sc[k];
      if (!r) return;
      const h = r[0], a = r[1];
      if (h === null || a === null || h === "" || a === "") return;
      const hg = +h, ag = +a, H = st[pair[0]], A = st[pair[1]];
      H.pld++; A.pld++; H.gf += hg; H.ga += ag; A.gf += ag; A.ga += hg;
      if (hg > ag) { H.w++; H.pts += 3; A.l++; }
      else if (hg < ag) { A.w++; A.pts += 3; H.l++; }
      else { H.d++; A.d++; H.pts++; A.pts++; }
    });
    st.forEach((s) => (s.gd = s.gf - s.ga));
    // FIFA order: points, goal difference, goals scored (then stable seed order)
    st.sort((x, y) => y.pts - x.pts || y.gd - x.gd || y.gf - x.gf || x.i - y.i);
    return st;
  }
  function groupComplete(g) {
    return store.groupScores[g].every((r) => r && r[0] !== null && r[1] !== null && r[0] !== "" && r[1] !== "");
  }
  function allGroupsComplete() { return LETTERS.every(groupComplete); }
  function completedCount() { return LETTERS.filter(groupComplete).length; }

  // 3rd-placed team of each group, ranked by pts, gd, gf (top 8 qualify)
  function thirdRanking() {
    const rows = LETTERS.map((g) => {
      const s = computeGroup(g)[2];
      return { group: g, team: s.team, pts: s.pts, gd: s.gd, gf: s.gf,
               fifaRank: s.team.fifaRank || 999, complete: groupComplete(g) };
    });
    // FIFA rulebook §12.6a-f: pts → GD → GF → fair play → FIFA ranking (lower = better)
    rows.sort((x, y) =>
      y.pts - x.pts || y.gd - x.gd || y.gf - x.gf || x.fifaRank - y.fifaRank
    );
    const qualifiedGroups = new Set(rows.slice(0, 8).map((r) => r.group));
    return { rows, qualifiedGroups, ready: allGroupsComplete() };
  }

  // Resolve every match: teams, winner, loser
  function resolveBracket() {
    const stand = {}; LETTERS.forEach((g) => (stand[g] = computeGroup(g)));
    const tr = thirdRanking();
    let slotMap = null;
    if (tr.ready) {
      const key = [...tr.qualifiedGroups].sort().join("");
      const tbl = WC.THIRD_PLACE_TABLE[key];
      if (tbl) slotMap = tbl; // { "1E": "D", ... }
    }
    const teams = {}, winner = {}, loser = {};

    const resolveSpec = (spec) => {
      if (spec.type === "winner") return groupComplete(spec.group) ? stand[spec.group][0].team : null;
      if (spec.type === "runner") return groupComplete(spec.group) ? stand[spec.group][1].team : null;
      if (spec.type === "third") {
        if (!slotMap) return null;
        const grp = slotMap[spec.slot];
        return grp && groupComplete(grp) ? stand[grp][2].team : null;
      }
      return null;
    };
    const decide = (id, a, b) => {
      if (!a || !b) return { w: null, l: null };
      const sc = store.ko[id];
      if (!sc || sc.a === null || sc.b === null || sc.a === "" || sc.b === "") return { w: null, l: null };
      const x = +sc.a, y = +sc.b;
      if (x > y) return { w: a, l: b };
      if (y > x) return { w: b, l: a };
      if (sc.pens === "a") return { w: a, l: b };
      if (sc.pens === "b") return { w: b, l: a };
      return { w: null, l: null };
    };

    WC.R32.forEach((m) => {
      const a = resolveSpec(m.a), b = resolveSpec(m.b);
      teams[m.id] = [a, b];
      const r = decide(m.id, a, b); winner[m.id] = r.w; loser[m.id] = r.l;
    });
    WC.KO.forEach((m) => {
      const a = m.losers ? loser[m.a] : winner[m.a];
      const b = m.losers ? loser[m.b] : winner[m.b];
      teams[m.id] = [a, b];
      const r = decide(m.id, a, b); winner[m.id] = r.w; loser[m.id] = r.l;
    });
    return { teams, winner, loser, slotMap, tr, champion: winner["m104"] };
  }

  // ---------- placeholders for undecided slots ----------
  function specLabel(spec) {
    if (spec.type === "winner") return "1" + spec.group;
    if (spec.type === "runner") return "2" + spec.group;
    if (spec.type === "third") return t("bestThirdOf") + " " + WC.THIRD_SLOT_SUBSETS[spec.slot];
    return t("tbd");
  }

  // ---------- rendering ----------
  const $ = (sel) => document.querySelector(sel);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  function flagImg(tm, lg) { return `<img class="flag${lg ? " lg" : ""}" src="${flagSrc(tm)}" alt="" loading="lazy">`; }

  function render() {
    const focus = saveFocus();
    $("#title").textContent = t("title");
    $("#subtitle").textContent = t("subtitle");
    const done = completedCount();
    $("#tab-groups").textContent = t("groupStage") + (done > 0 && done < 12 ? ` (${done}/12)` : "");
    $("#tab-bracket").textContent = t("bracket");
    $("#resetBtn").textContent = t("reset");
    $("#tab-groups").classList.toggle("active", store.tab === "groups");
    $("#tab-bracket").classList.toggle("active", store.tab === "bracket");
    $("#view-groups").classList.toggle("active", store.tab === "groups");
    $("#view-bracket").classList.toggle("active", store.tab === "bracket");
    if (store.tab === "groups") renderGroups(); else renderBracket();
    restoreFocus(focus);
  }

  function renderGroups() {
    const root = $("#view-groups");
    root.innerHTML = "";
    const grid = el("div", "groups");
    LETTERS.forEach((g) => grid.appendChild(renderGroup(g)));
    root.appendChild(grid);

    // third place panel — below all groups
    const tr = thirdRanking();
    const panel = el("div", "third-panel");
    panel.appendChild(el("h3", "display", t("thirdRanking")));
    panel.appendChild(el("div", "note", t("rankNote")));
    const list = el("div", "third-list");
    tr.rows.forEach((r, idx) => {
      const inTop = idx < 8;
      const row = el("div", "third-row" + (inTop ? " in" : ""));
      row.innerHTML =
        `<span class="rk">${idx + 1}</span>` + flagImg(r.team) +
        `<span class="name">${tname(r.team)}</span>` +
        `<span class="grp">${r.group}</span>` +
        `<span class="stat">${r.pts}p · ${r.gd >= 0 ? "+" : ""}${r.gd} · ${r.gf}gf</span>` +
        `<span class="fifa-rank" title="FIFA Ranking">#${r.fifaRank}</span>`;
      list.appendChild(row);
    });
    panel.appendChild(list);
    root.appendChild(panel);
  }

  function renderGroup(g) {
    const teams = G[g];
    const st = computeGroup(g);
    const wrap = el("div", "group");
    const head = el("div", "group-head");
    head.innerHTML = `<span class="letter">${g}</span><span class="label">${t("group")} ${g}</span>`;
    wrap.appendChild(head);

    // standings
    const tbl = el("table", "standings");
    tbl.innerHTML =
      `<thead><tr><th></th><th class="tname">${t("team")}</th><th>${t("pld")}</th><th>${t("w")}</th><th>${t("d")}</th><th>${t("l")}</th><th>${t("gf")}</th><th>${t("ga")}</th><th>${t("gd")}</th><th>${t("pts")}</th></tr></thead>`;
    const tb = el("tbody");
    st.forEach((s, i) => {
      const cls = i === 0 ? "q1" : i === 1 ? "q2" : i === 2 ? "q3" : "";
      const trEl = el("tr", cls);
      trEl.innerHTML =
        `<td><span class="posdot"></span></td>` +
        `<td class="tname"><span class="team-cell">${flagImg(s.team)}<span class="name">${tname(s.team)}</span></span></td>` +
        `<td>${s.pld}</td><td>${s.w}</td><td>${s.d}</td><td>${s.l}</td><td>${s.gf}</td><td>${s.ga}</td><td>${s.gd >= 0 ? "+" : ""}${s.gd}</td><td class="pts">${s.pts}</td>`;
      tb.appendChild(trEl);
    });
    tbl.appendChild(tb);
    wrap.appendChild(tbl);

    // fixtures
    const fx = el("div", "fixtures");
    const mdNames = t("matchday");
    WC.GROUP_FIXTURES.forEach((pair, k) => {
      if (k % 2 === 0) {
        const lbl = el("div", "md-label", `${mdNames} ${k / 2 + 1}`);
        fx.appendChild(lbl);
      }
      const home = teams[pair[0]], away = teams[pair[1]];
      const sc = store.groupScores[g][k];
      const row = el("div", "fixture");
      row.innerHTML =
        `<div class="side home"><span class="name">${tname(home)}</span>${flagImg(home)}</div>` +
        `<div class="score-box">` +
          `<input class="score${sc[0] !== null && sc[0] !== "" ? " filled" : ""}" inputmode="numeric" maxlength="2" data-g="${g}" data-k="${k}" data-side="h" value="${sc[0] == null ? "" : sc[0]}">` +
          `<span class="vs">–</span>` +
          `<input class="score${sc[1] !== null && sc[1] !== "" ? " filled" : ""}" inputmode="numeric" maxlength="2" data-g="${g}" data-k="${k}" data-side="a" value="${sc[1] == null ? "" : sc[1]}">` +
        `</div>` +
        `<div class="side away">${flagImg(away)}<span class="name">${tname(away)}</span></div>`;
      fx.appendChild(row);
    });
    wrap.appendChild(fx);
    return wrap;
  }

  // ---------- bracket ----------
  // Left half feeds into SF[m101] → Final. Right half feeds into SF[m102] → Final.
  const L_R32 = ["m74","m77","m73","m75","m83","m84","m81","m82"];
  const L_R16 = ["m89","m90","m91","m92"];
  const L_QF  = ["m97","m98"];
  const L_SF  = ["m101"];
  const R_SF  = ["m102"];
  const R_QF  = ["m99","m100"];
  const R_R16 = ["m93","m94","m95","m96"];
  const R_R32 = ["m76","m78","m79","m80","m86","m88","m85","m87"];

  function renderBracket() {
    const root = $("#view-bracket");
    root.innerHTML = "";
    const done = completedCount();
    if (done < 12) {
      const hint = el("div", "bracket-hint");
      hint.innerHTML = `<b>${done}/12</b> ${t("groupsDone")} — ${t("fillGroups")}`;
      root.appendChild(hint);
    }
    const res = resolveBracket();
    const r32spec = {}; WC.R32.forEach((m) => (r32spec[m.id] = m));
    const koInfo  = {}; WC.KO.forEach((m)  => (koInfo[m.id]  = m));

    const bkWrap = el("div", "bk-wrap");

    // Left half: R32 → R16 → QF → SF (left-to-right, lines go right)
    const bkLeft = el("div", "bk-half bk-left");
    bkLeft.appendChild(roundCol(t("roundOf32"), L_R32, res, r32spec, koInfo, false, false));
    bkLeft.appendChild(roundCol(t("roundOf16"), L_R16, res, r32spec, koInfo, true,  false));
    bkLeft.appendChild(roundCol(t("quarter"),   L_QF,  res, r32spec, koInfo, true,  false));
    bkLeft.appendChild(roundCol(t("semi"),      L_SF,  res, r32spec, koInfo, true,  false));

    // Center column: Final + 3P + Champion
    const bkCenter = el("div", "bk-center");
    const finalTitle = el("div", "round-title", t("final"));
    const m104 = matchCard("m104", res, r32spec, koInfo); m104.classList.add("final-match");
    const tpTitle = el("div", "round-title tp-title", t("thirdPlace"));
    const m103 = matchCard("m103", res, r32spec, koInfo);
    const champ = el("div", "champion-card");
    const c = res.champion;
    champ.innerHTML = `<div class="ttl">${t("champion")}</div><div class="who">${c ? flagImg(c, true) + tname(c) : "—"}</div>`;
    bkCenter.appendChild(finalTitle);
    bkCenter.appendChild(m104);
    bkCenter.appendChild(tpTitle);
    bkCenter.appendChild(m103);
    bkCenter.appendChild(champ);

    // Right half: SF → QF → R16 → R32 (left-to-right from center, lines go left)
    const bkRight = el("div", "bk-half bk-right");
    bkRight.appendChild(roundCol(t("semi"),      R_SF,  res, r32spec, koInfo, false, true));
    bkRight.appendChild(roundCol(t("quarter"),   R_QF,  res, r32spec, koInfo, true,  true));
    bkRight.appendChild(roundCol(t("roundOf16"), R_R16, res, r32spec, koInfo, true,  true));
    bkRight.appendChild(roundCol(t("roundOf32"), R_R32, res, r32spec, koInfo, false, true));

    bkWrap.appendChild(bkLeft);
    bkWrap.appendChild(bkCenter);
    bkWrap.appendChild(bkRight);
    root.appendChild(bkWrap);
  }

  // side: false=left-half (lines go right), true=right-half (lines go left)
  // hasIncoming: whether this round has an incoming arm from the adjacent round
  function roundCol(title, order, res, r32spec, koInfo, hasIncoming, rightSide) {
    const col = el("div", "round");
    col.appendChild(el("div", "round-title", title));
    for (let i = 0; i < order.length; i += 2) {
      const isSingle = (i + 1 >= order.length);
      const cls = ["bracket-pair",
        hasIncoming ? (rightSide ? "has-in-r" : "has-in-l") : "",
        isSingle ? "single" : "",
      ].filter(Boolean).join(" ");
      const pair = el("div", cls);
      pair.appendChild(matchCard(order[i], res, r32spec, koInfo));
      if (!isSingle) pair.appendChild(matchCard(order[i + 1], res, r32spec, koInfo));
      col.appendChild(pair);
    }
    return col;
  }

  function matchCard(id, res, r32spec, koInfo) {
    const [a, b] = res.teams[id] || [null, null];
    const sc = store.ko[id] || { a: null, b: null, pens: null };
    const m = el("div", "match");
    const num = id.slice(1);
    // slot specs for placeholders
    const specA = r32spec[id] ? r32spec[id].a : refLabel(id, "a", koInfo);
    const specB = r32spec[id] ? r32spec[id].b : refLabel(id, "b", koInfo);
    m.appendChild(el("div", "mlabel", `<span>${num}</span><span>${slotSub(id, r32spec)}</span>`));
    m.appendChild(slotRow(id, "a", a, specA, res));
    m.appendChild(slotRow(id, "b", b, specB, res));

    // penalty control: both teams present, both scores entered & equal
    const bothScores = sc.a !== null && sc.a !== "" && sc.b !== null && sc.b !== "";
    if (a && b && bothScores && +sc.a === +sc.b) {
      const pens = el("div", "pens");
      pens.innerHTML =
        `<span>${t("pens")}:</span>` +
        `<button data-mid="${id}" data-pen="a" class="${sc.pens === "a" ? "sel" : ""}">${shortName(a)}</button>` +
        `<button data-mid="${id}" data-pen="b" class="${sc.pens === "b" ? "sel" : ""}">${shortName(b)}</button>`;
      m.appendChild(pens);
    }
    return m;
  }

  function slotRow(id, side, team, spec, res) {
    const sc = store.ko[id] || {};
    const w = res.winner[id];
    const isWin = w && team && sameTeam(w, team);
    const isLose = w && team && !sameTeam(w, team);
    const cls = "slot " + (team ? (isWin ? "win" : isLose ? "lose" : "") : "tbd");
    const row = el("div", cls.trim());
    const displayName = team ? (team.short || tname(team)) : null;
    const pl = posLbl(spec, res.slotMap);
    const badge = (team && pl) ? `<span class="pos-lbl">${pl}</span>` : "";
    const label = team
      ? `${flagImg(team)}${badge}<span class="name" title="${tname(team)}">${displayName}</span>`
      : `<span class="name">${typeof spec === "string" ? spec : specLabel(spec)}</span>`;
    const scoreVal = (sc[side] == null ? "" : sc[side]);
    const dis = team ? "" : "disabled";
    row.innerHTML = `<div class="t">${label}</div>` +
      `<input class="koscore" inputmode="numeric" maxlength="2" data-mid="${id}" data-side="${side}" value="${scoreVal}" ${dis}>`;
    return row;
  }

  function refLabel(id, side, koInfo) {
    const m = koInfo[id];
    if (!m) return t("tbd");
    const ref = side === "a" ? m.a : m.b;
    return (m.losers ? "L" : "W") + ref.slice(1);
  }
  function slotSub(id, r32spec) {
    const m = r32spec[id];
    if (!m) return "";
    if (m.b.type === "third") return "3rd " + WC.THIRD_SLOT_SUBSETS[m.b.slot];
    return "";
  }
  function posLbl(spec, slotMap) {
    if (!spec || typeof spec === "string") return "";
    if (spec.type === "winner") return "1" + spec.group;
    if (spec.type === "runner") return "2" + spec.group;
    if (spec.type === "third") {
      const g = slotMap && slotMap[spec.slot];
      return g ? "3" + g : "3?";
    }
    return "";
  }
  function shortName(tm) { return tm.short || tname(tm).slice(0, 3).toUpperCase(); }
  function sameTeam(a, b) { return a && b && a.code === b.code; }

  // ---------- focus preservation ----------
  function saveFocus() {
    const a = document.activeElement;
    if (!a || !a.dataset) return null;
    if (a.dataset.g) return { kind: "g", g: a.dataset.g, k: a.dataset.k, side: a.dataset.side, pos: a.selectionStart };
    if (a.dataset.mid && a.classList.contains("koscore")) return { kind: "ko", mid: a.dataset.mid, side: a.dataset.side, pos: a.selectionStart };
    return null;
  }
  function restoreFocus(f) {
    if (!f) return;
    let sel;
    if (f.kind === "g") sel = `input[data-g="${f.g}"][data-k="${f.k}"][data-side="${f.side}"]`;
    else sel = `input.koscore[data-mid="${f.mid}"][data-side="${f.side}"]`;
    const e = document.querySelector(sel);
    if (e) { e.focus(); try { e.setSelectionRange(f.pos, f.pos); } catch (x) {} }
  }

  // ---------- input handling ----------
  function clampScore(v) {
    v = (v || "").replace(/[^0-9]/g, "").slice(0, 2);
    return v;
  }
  document.addEventListener("input", (e) => {
    const tg = e.target;
    if (tg.dataset && tg.dataset.g) {
      const v = clampScore(tg.value);
      const arr = store.groupScores[tg.dataset.g][+tg.dataset.k];
      arr[tg.dataset.side === "h" ? 0 : 1] = v === "" ? null : +v;
      save(); render();
    } else if (tg.classList && tg.classList.contains("koscore")) {
      const v = clampScore(tg.value);
      const id = tg.dataset.mid;
      store.ko[id] = store.ko[id] || { a: null, b: null, pens: null };
      store.ko[id][tg.dataset.side] = v === "" ? null : +v;
      // if no longer a draw, clear pens
      const s = store.ko[id];
      if (s.a !== null && s.b !== null && s.a !== "" && s.b !== "" && +s.a !== +s.b) s.pens = null;
      save(); render();
    }
  });
  document.addEventListener("click", (e) => {
    const tg = e.target;
    if (tg.dataset && tg.dataset.pen) {
      const id = tg.dataset.mid;
      store.ko[id] = store.ko[id] || { a: null, b: null, pens: null };
      store.ko[id].pens = store.ko[id].pens === tg.dataset.pen ? null : tg.dataset.pen;
      save(); render();
    }
  });

  // ---------- header controls ----------
  $("#tab-groups").addEventListener("click", () => { store.tab = "groups"; save(); render(); });
  $("#tab-bracket").addEventListener("click", () => { store.tab = "bracket"; save(); render(); });
  $("#langSel").addEventListener("change", (e) => { store.lang = e.target.value; save(); render(); });
  $("#resetBtn").addEventListener("click", () => {
    if (confirm(t("resetConfirm"))) { store.groupScores = blankScores(); store.ko = {}; save(); render(); }
  });
  $("#langSel").value = store.lang;

  render();
})();
