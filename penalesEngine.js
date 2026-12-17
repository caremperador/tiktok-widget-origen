const path = require('path');

const COUNTRY_NAME_TO_ISO = {
    "mexico": "mx", "méxico": "mx", "mex": "mx", "mx": "mx",
    "peru": "pe", "perú": "pe", "per": "pe", "pe": "pe",
    "argentina": "ar", "arg": "ar", "ar": "ar",
    "colombia": "co", "col": "co", "co": "co",
    "chile": "cl", "chi": "cl", "cl": "cl",
    "ecuador": "ec", "ecu": "ec", "ec": "ec",
    "bolivia": "bo", "bol": "bo", "bo": "bo",
    "venezuela": "ve", "ven": "ve", "ve": "ve",
    "espana": "es", "españa": "es", "esp": "es", "es": "es",
    "usa": "us", "eeuu": "us", "us": "us",
    "brasil": "br", "brazil": "br", "br": "br",
    "portugal": "pt", "pt": "pt"
};

function resolverCodigoBandera(valor) {
    if (!valor) return "";
    const limpio = String(valor).toLowerCase().trim();
    if (/^[a-z]{2}$/.test(limpio)) return limpio;
    return COUNTRY_NAME_TO_ISO[limpio] || "";
}

function normalizarTexto(str) {
    if (!str) return "";
    return String(str)
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim();
}

function normalizarUserKey(rawKey) {
    if (!rawKey) return "";
    return String(rawKey).trim().toLowerCase();
}

function limpiarArrobaUsuario(userKey) {
    if (!userKey) return "@USUARIO";
    const cleanHandle = String(userKey)
        .replace(/^@+/, "")
        .normalize("NFKD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-zA-Z0-9._]/g, "")
        .trim();
    return cleanHandle ? `@${cleanHandle.toUpperCase()}` : "@USUARIO";
}

function limpiarNombreUsuario(rawName, userKey = "") {
    const fallbackHandle = limpiarArrobaUsuario(userKey);
    if (!rawName) return fallbackHandle;
    const norm = String(rawName).normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
    const clean = norm.replace(/[^a-zA-Z0-9ñÑ\s]/g, "").replace(/\s+/g, " ").trim();
    return clean.length > 0 ? clean.toUpperCase() : fallbackHandle;
}

function esUrlImagenValida(url) {
    return typeof url === 'string' && url.trim() !== '' && !url.includes('via.placeholder.com');
}

const PRESETS_PERFILES = {
    mx_vs_pe: {
        id: "mx_vs_pe",
        label: "🇲🇽 México vs. Perú 🇵🇪",
        team1: {
            name: "MÉXICO",
            shortTag: "MÉX",
            badgeType: "flag",
            flagCode: "mx",
            bgColor: "#009e49",
            textColor: "#ffffff",
            borderColor: "#ffffff",
            keywords: "mexico, méxico, mex, viva mexico, arriba mexico, 1, tacos"
        },
        team2: {
            name: "PERÚ",
            shortTag: "PER",
            badgeType: "flag",
            flagCode: "pe",
            bgColor: "#e11d48",
            textColor: "#ffffff",
            borderColor: "#ffffff",
            keywords: "peru, perú, per, peru campeon, arriba peru, viva peru, 2, ceviche"
        }
    },
    u_vs_alianza: {
        id: "u_vs_alianza",
        label: "Universitario vs. Alianza Lima",
        team1: {
            name: "UNIVERSITARIO",
            shortTag: "U",
            badgeType: "tag",
            flagCode: "pe",
            bgColor: "#e6c98a",
            textColor: "#6b0000",
            borderColor: "#8b0000",
            keywords: "u, la u, dale u, y dale u, crema, cremas, universitario, garra crema, 1"
        },
        team2: {
            name: "ALIANZA LIMA",
            shortTag: "ALI",
            badgeType: "tag",
            flagCode: "pe",
            bgColor: "#0b2259",
            textColor: "#ffffff",
            borderColor: "#60a5fa",
            keywords: "alianza, alianza lima, arriba alianza, aliancista, blanquiazul, grone, al, ali, intimo, 2"
        }
    },
    boca_vs_river: {
        id: "boca_vs_river",
        label: "Boca Juniors vs. River Plate",
        team1: {
            name: "BOCA JUNIORS",
            shortTag: "BOC",
            badgeType: "tag",
            flagCode: "ar",
            bgColor: "#003399",
            textColor: "#ffd700",
            borderColor: "#ffd700",
            keywords: "boca, boca juniors, dale boca, bostero, xeneize, azul y oro, cabj, 1"
        },
        team2: {
            name: "RIVER PLATE",
            shortTag: "RIV",
            badgeType: "tag",
            flagCode: "ar",
            bgColor: "#e2e8f0",
            textColor: "#b91c1c",
            borderColor: "#dc2626",
            keywords: "river, river plate, dale river, millonario, gallina, banda, carp, 2"
        }
    },
    barca_vs_madrid: {
        id: "barca_vs_madrid",
        label: "FC Barcelona vs. Real Madrid",
        team1: {
            name: "BARCELONA",
            shortTag: "BAR",
            badgeType: "tag",
            flagCode: "es",
            bgColor: "linear-gradient(90deg, #1e3a8a 0%, #991b1b 100%)",
            textColor: "#ffd700",
            borderColor: "#ffd700",
            keywords: "barca, barça, barcelona, visca barca, culer, cule, blaugrana, fcb, 1"
        },
        team2: {
            name: "REAL MADRID",
            shortTag: "RMA",
            badgeType: "tag",
            flagCode: "es",
            bgColor: "#f8fafc",
            textColor: "#0f172a",
            borderColor: "#eab308",
            keywords: "madrid, real madrid, hala madrid, merengue, blanco, rma, 2"
        }
    },
    cr7_vs_messi: {
        id: "cr7_vs_messi",
        label: "CR7 vs. Messi",
        team1: {
            name: "CR7",
            shortTag: "CR7",
            badgeType: "tag",
            flagCode: "pt",
            bgColor: "#dc2626",
            textColor: "#ffffff",
            borderColor: "#fca5a5",
            keywords: "cr7, cristiano, ronaldo, bicho, el bicho, siu, siuu, siuuu, portugal, 1"
        },
        team2: {
            name: "MESSI",
            shortTag: "MESSI",
            badgeType: "tag",
            flagCode: "ar",
            bgColor: "#0284c7",
            textColor: "#ffffff",
            borderColor: "#bae6fd",
            keywords: "messi, leo, lionel, pulga, la pulga, d10s, lm10, argentina, 2"
        }
    }
};

function setupPenalesModule(app, io, configGlobal, guardarEnArchivo) {
    const baseMxPe = PRESETS_PERFILES.mx_vs_pe;

    const defaultPenalesConfig = {
        activePreset: "mx_vs_pe",
        displayLimit: 3,
        showFlags: true,
        showDirections: true,
        showGroupTops: true,
        showMvpList: false,
        showGiftIcons: true,
        enableBarAdvance: true,
        mirrorMode: false,
        swapSides: false,
        team1: { ...baseMxPe.team1 },
        team2: { ...baseMxPe.team2 },
        dirKeywords: {
            left: "izquierda, izq, left",
            center: "centro, medio, center",
            right: "derecha, der, right"
        },
        giftTeamKeywords: {
            rose: "rose, rosa, rosita",
            gg: "gg, g.g."
        }
    };

    if (!configGlobal.topPenales) {
        configGlobal.topPenales = defaultPenalesConfig;
    } else {
        configGlobal.topPenales = {
            ...defaultPenalesConfig,
            ...configGlobal.topPenales,
            team1: { ...defaultPenalesConfig.team1, ...(configGlobal.topPenales.team1 || {}) },
            team2: { ...defaultPenalesConfig.team2, ...(configGlobal.topPenales.team2 || {}) },
            dirKeywords: { ...defaultPenalesConfig.dirKeywords, ...(configGlobal.topPenales.dirKeywords || {}) },
            giftTeamKeywords: { ...defaultPenalesConfig.giftTeamKeywords, ...(configGlobal.topPenales.giftTeamKeywords || {}) }
        };
    }

    let penalesRound = {};
    let userPreferences = {};

    app.get('/vista_top_penales', (req, res) => {
        res.sendFile(path.join(__dirname, 'vistas', 'vista_top_penales.html'));
    });

    app.get('/top_penales', (req, res) => {
        res.sendFile(path.join(__dirname, 'overlays', 'top_penales.html'));
    });

    app.get('/top_penales_grupos', (req, res) => {
        res.sendFile(path.join(__dirname, 'overlays', 'top_penales_grupos.html'));
    });

    function construirBadgeEquipo(teamCfg) {
        const code = resolverCodigoBandera(teamCfg?.flagCode) || "mx";
        return {
            teamName: teamCfg?.name || "EQUIPO",
            shortTag: (teamCfg?.shortTag || teamCfg?.name || "EQ").toUpperCase(),
            badgeType: teamCfg?.badgeType || "tag",
            flagCode: code,
            bgColor: teamCfg?.bgColor || "#1e293b",
            textColor: teamCfg?.textColor || "#ffffff",
            borderColor: teamCfg?.borderColor || "rgba(255,255,255,0.3)"
        };
    }

    function obtenerSlotPorLadoVisual(lado) {
        const swapped = !!configGlobal.topPenales?.swapSides;
        if (lado === "left") {
            return swapped ? 2 : 1;
        }
        return swapped ? 1 : 2;
    }

    function obtenerCfgEquipoPorSlot(slot) {
        const cfg = configGlobal.topPenales || defaultPenalesConfig;
        return slot === 2 ? cfg.team2 : cfg.team1;
    }

    function obtenerImagenesRegalosEquipo() {
        const catalogo = Array.isArray(configGlobal.regalosDisponibles) ? configGlobal.regalosDisponibles : [];
        const eq1Regs = Array.isArray(configGlobal.equipo1?.regalos) ? configGlobal.equipo1.regalos : [];
        const eq2Regs = Array.isArray(configGlobal.equipo2?.regalos) ? configGlobal.equipo2.regalos : [];

        const resolverImagenDeItem = (item) => {
            if (!item) return "";
            if (esUrlImagenValida(item.image)) return item.image.trim();
            const enCat = catalogo.find(c => Number(c.id) === Number(item.id));
            if (enCat && esUrlImagenValida(enCat.image)) return enCat.image.trim();
            return "";
        };

        const buscarImg = (idObjetivo, nombres, equipoPreferidoRegs) => {
            // 1. Buscar por ID o nombre en los regalos configurados de versus (como hace versus.html)
            for (const lista of [equipoPreferidoRegs, eq1Regs, eq2Regs, catalogo]) {
                const porId = lista.find(g => Number(g.id) === idObjetivo);
                const imgId = resolverImagenDeItem(porId);
                if (imgId) return imgId;

                const porNombre = lista.find(g => nombres.includes(normalizarTexto(g.name || "")));
                const imgNombre = resolverImagenDeItem(porNombre);
                if (imgNombre) return imgNombre;
            }

            // 2. Respaldo directo: primer regalo de 1 moneda del equipo en versus
            if (equipoPreferidoRegs.length > 0) {
                const preferido = equipoPreferidoRegs.find(r => Number(r.diamonds) === 1) || equipoPreferidoRegs[0];
                const imgPref = resolverImagenDeItem(preferido);
                if (imgPref) return imgPref;
            }

            return "";
        };

        return {
            roseImage: buscarImg(5655, ["rose", "rosa", "rosita"], eq2Regs),
            ggImage: buscarImg(6064, ["gg", "g.g."], eq1Regs)
        };
    }

    function calcularTotalesGrupales() {
        const cfg = configGlobal.topPenales || defaultPenalesConfig;
        const badge1 = construirBadgeEquipo(cfg.team1 || {});
        const badge2 = construirBadgeEquipo(cfg.team2 || {});

        let team1Points = 0;
        let team2Points = 0;

        const list1 = [];
        const list2 = [];
        const allRanked = [];

        for (const [userKey, u] of Object.entries(penalesRound)) {
            if (!u) continue;
            const pts = Math.max(0, Number(u.coins) || 0);
            const safeName = limpiarNombreUsuario(u.displayName, userKey);
            const activeBadge = u.teamSlot === 1 ? badge1 : (u.teamSlot === 2 ? badge2 : null);
            const itemObj = {
                userKey,
                ...u,
                displayName: safeName,
                teamBadge: activeBadge,
                points: pts
            };

            if (pts > 0) allRanked.push(itemObj);

            if (u.teamSlot === 1) {
                team1Points += pts;
                if (pts > 0) list1.push(itemObj);
            } else if (u.teamSlot === 2) {
                team2Points += pts;
                if (pts > 0) list2.push(itemObj);
            }
        }

        list1.sort((a, b) => b.points - a.points);
        list2.sort((a, b) => b.points - a.points);
        allRanked.sort((a, b) => b.points - a.points);

        const leadingTeam = team1Points > team2Points ? 1 : (team2Points > team1Points ? 2 : 0);

        let mvpUser = null;
        if (leadingTeam === 1 && list1.length > 0) {
            mvpUser = list1[0];
        } else if (leadingTeam === 2 && list2.length > 0) {
            mvpUser = list2[0];
        } else if (allRanked.length > 0) {
            mvpUser = allRanked[0];
        }

        return {
            team1Points,
            team2Points,
            totalPoints: team1Points + team2Points,
            leadingTeam,
            top3Team1: list1.slice(0, 3),
            top3Team2: list2.slice(0, 3),
            mvpUser,
            mvpRanking: allRanked.slice(0, 5)
        };
    }

    function getPenalesPayload() {
        return {
            round: penalesRound,
            totals: calcularTotalesGrupales(),
            config: configGlobal.topPenales,
            presets: PRESETS_PERFILES,
            giftIcons: obtenerImagenesRegalosEquipo()
        };
    }

    function emitPenalesUpdate() {
        io.emit('penales_data_update', getPenalesPayload());
    }

    function coincidePalabraClave(mensaje, csvKeywords) {
        if (!mensaje || !csvKeywords) return false;
        const msgNorm = normalizarTexto(mensaje);
        if (!msgNorm) return false;

        const lista = String(csvKeywords)
            .split(',')
            .map(k => normalizarTexto(k))
            .filter(k => k.length > 0);

        return lista.some(kw => {
            const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(`(?:^|[^a-z0-9])${escaped}(?:$|[^a-z0-9])`, 'i');
            return regex.test(msgNorm);
        });
    }

    function detectarSlotPorRegalo(giftPayload) {
        if (!giftPayload) return null;
        const giftId = Number(giftPayload.giftId) || 0;
        if (giftId === 5655) return obtenerSlotPorLadoVisual("left");
        if (giftId === 6064) return obtenerSlotPorLadoVisual("right");

        const cfg = configGlobal.topPenales || defaultPenalesConfig;
        const rawGiftText = [
            giftPayload.giftName,
            giftPayload.giftTitle,
            giftPayload.giftLabel
        ].filter(Boolean).join(' ');

        if (!rawGiftText) return null;

        const roseKw = cfg.giftTeamKeywords?.rose || "rose, rosa, rosita";
        const ggKw = cfg.giftTeamKeywords?.gg || "gg, g.g.";

        if (coincidePalabraClave(rawGiftText, roseKw)) {
            return obtenerSlotPorLadoVisual("left");
        }
        if (coincidePalabraClave(rawGiftText, ggKw)) {
            return obtenerSlotPorLadoVisual("right");
        }
        return null;
    }

    function onChat(data) {
        if (!data || !data.uniqueId) return;
        const userKey = normalizarUserKey(data.uniqueId);
        if (!userKey) return;

        const comentario = String(data.comment || "").trim();
        if (!comentario) return;

        const cfg = configGlobal.topPenales;
        let huboCambio = false;

        if (!userPreferences[userKey]) {
            userPreferences[userKey] = { teamSlot: null, teamBadge: null, shotDirection: "" };
        }

        // Bloqueo de equipo: solo asigna si aún no tiene equipo en la ronda actual
        const yaTieneEquipoEnRonda = penalesRound[userKey] && (penalesRound[userKey].teamSlot === 1 || penalesRound[userKey].teamSlot === 2);
        const yaTieneEquipoEnPref = userPreferences[userKey].teamSlot === 1 || userPreferences[userKey].teamSlot === 2;

        if (!yaTieneEquipoEnRonda && !yaTieneEquipoEnPref) {
            if (coincidePalabraClave(comentario, cfg.team1?.keywords)) {
                userPreferences[userKey].teamSlot = 1;
                userPreferences[userKey].teamBadge = construirBadgeEquipo(cfg.team1);
                huboCambio = true;
            } else if (coincidePalabraClave(comentario, cfg.team2?.keywords)) {
                userPreferences[userKey].teamSlot = 2;
                userPreferences[userKey].teamBadge = construirBadgeEquipo(cfg.team2);
                huboCambio = true;
            }
        }

        if (cfg.showDirections !== false) {
            if (coincidePalabraClave(comentario, cfg.dirKeywords?.left)) {
                userPreferences[userKey].shotDirection = "LEFT";
                huboCambio = true;
            } else if (coincidePalabraClave(comentario, cfg.dirKeywords?.center)) {
                userPreferences[userKey].shotDirection = "CENTER";
                huboCambio = true;
            } else if (coincidePalabraClave(comentario, cfg.dirKeywords?.right)) {
                userPreferences[userKey].shotDirection = "RIGHT";
                huboCambio = true;
            }
        }

        if (huboCambio && penalesRound[userKey]) {
            if (!penalesRound[userKey].teamSlot && userPreferences[userKey].teamSlot) {
                penalesRound[userKey].teamSlot = userPreferences[userKey].teamSlot;
                penalesRound[userKey].teamBadge = userPreferences[userKey].teamBadge;
            }
            penalesRound[userKey].shotDirection = userPreferences[userKey].shotDirection;
            emitPenalesUpdate();
        }
    }

    function onGift(giftData) {
        if (!giftData) return;
        const { userKey, rawName, avatar, coins } = giftData;
        const cleanKey = normalizarUserKey(userKey);
        const numericCoins = Number(coins);
        if (!cleanKey || !Number.isFinite(numericCoins) || numericCoins <= 0) return;

        const cleanName = limpiarNombreUsuario(rawName, cleanKey);
        const prefs = userPreferences[cleanKey] || { teamSlot: null, teamBadge: null, shotDirection: "" };

        // Si ya tiene equipo fijado en la ronda o preferencias, nunca cambia hasta nueva ronda
        const existingSlot = penalesRound[cleanKey]?.teamSlot || prefs.teamSlot || null;
        let assignedSlot = existingSlot;
        let assignedBadge = penalesRound[cleanKey]?.teamBadge || prefs.teamBadge || null;

        if (!assignedSlot) {
            const giftSlot = detectarSlotPorRegalo(giftData);
            if (giftSlot === 1 || giftSlot === 2) {
                assignedSlot = giftSlot;
                assignedBadge = construirBadgeEquipo(obtenerCfgEquipoPorSlot(giftSlot));
                userPreferences[cleanKey] = {
                    ...prefs,
                    teamSlot: assignedSlot,
                    teamBadge: assignedBadge
                };
            }
        }

        if (!penalesRound[cleanKey]) {
            penalesRound[cleanKey] = {
                displayName: cleanName,
                avatar: avatar || "",
                coins: 0,
                teamSlot: assignedSlot,
                teamBadge: assignedBadge,
                shotDirection: prefs.shotDirection
            };
        } else {
            penalesRound[cleanKey].displayName = cleanName;
            if (avatar) penalesRound[cleanKey].avatar = avatar;
            if (!penalesRound[cleanKey].teamSlot && assignedSlot) {
                penalesRound[cleanKey].teamSlot = assignedSlot;
                penalesRound[cleanKey].teamBadge = assignedBadge;
            }
            if (prefs.shotDirection) {
                penalesRound[cleanKey].shotDirection = prefs.shotDirection;
            }
        }

        penalesRound[cleanKey].coins = Math.max(0, (Number(penalesRound[cleanKey].coins) || 0) + numericCoins);
        emitPenalesUpdate();
    }

    io.on('connection', (socket) => {
        socket.emit('penales_data_update', getPenalesPayload());

        socket.on('penales_aplicar_preset', (presetId) => {
            const preset = PRESETS_PERFILES[presetId];
            if (!preset) return;

            configGlobal.topPenales.activePreset = preset.id;
            configGlobal.topPenales.team1 = { ...preset.team1 };
            configGlobal.topPenales.team2 = { ...preset.team2 };

            for (const [uKey, uData] of Object.entries(penalesRound)) {
                if (!uData) continue;
                if (uData.teamSlot === 1) {
                    uData.teamBadge = construirBadgeEquipo(preset.team1);
                    if (userPreferences[uKey]) userPreferences[uKey].teamBadge = uData.teamBadge;
                } else if (uData.teamSlot === 2) {
                    uData.teamBadge = construirBadgeEquipo(preset.team2);
                    if (userPreferences[uKey]) userPreferences[uKey].teamBadge = uData.teamBadge;
                }
            }

            if (typeof guardarEnArchivo === 'function') guardarEnArchivo(true);
            emitPenalesUpdate();
        });

        socket.on('penales_guardar_config', (nuevaCfg) => {
            if (!nuevaCfg) return;
            const prevT1 = configGlobal.topPenales.team1 || {};
            const prevT2 = configGlobal.topPenales.team2 || {};

            const flag1 = resolverCodigoBandera(nuevaCfg.team1?.flagCode) || nuevaCfg.team1?.flagCode || "mx";
            const flag2 = resolverCodigoBandera(nuevaCfg.team2?.flagCode) || nuevaCfg.team2?.flagCode || "pe";

            configGlobal.topPenales = {
                ...configGlobal.topPenales,
                ...nuevaCfg,
                swapSides: !!nuevaCfg.swapSides,
                showGroupTops: nuevaCfg.showGroupTops !== false,
                showMvpList: !!nuevaCfg.showMvpList,
                showGiftIcons: nuevaCfg.showGiftIcons !== false,
                enableBarAdvance: nuevaCfg.enableBarAdvance !== false,
                team1: {
                    ...prevT1,
                    ...(nuevaCfg.team1 || {}),
                    flagCode: flag1
                },
                team2: {
                    ...prevT2,
                    ...(nuevaCfg.team2 || {}),
                    flagCode: flag2
                },
                dirKeywords: {
                    ...configGlobal.topPenales.dirKeywords,
                    ...(nuevaCfg.dirKeywords || {})
                },
                giftTeamKeywords: {
                    ...configGlobal.topPenales.giftTeamKeywords,
                    ...(nuevaCfg.giftTeamKeywords || {})
                }
            };

            for (const [uKey, uData] of Object.entries(penalesRound)) {
                if (!uData) continue;
                if (uData.teamSlot === 1) {
                    uData.teamBadge = construirBadgeEquipo(configGlobal.topPenales.team1);
                    if (userPreferences[uKey]) userPreferences[uKey].teamBadge = uData.teamBadge;
                } else if (uData.teamSlot === 2) {
                    uData.teamBadge = construirBadgeEquipo(configGlobal.topPenales.team2);
                    if (userPreferences[uKey]) userPreferences[uKey].teamBadge = uData.teamBadge;
                }
            }

            if (typeof guardarEnArchivo === 'function') guardarEnArchivo(true);
            emitPenalesUpdate();
        });

        socket.on('penales_limpiar_ronda', () => {
            penalesRound = {};
            userPreferences = {};
            emitPenalesUpdate();
        });

        socket.on('penales_ajuste_monedas', ({ userKey, amount }) => {
            const cleanKey = normalizarUserKey(userKey);
            const delta = parseInt(amount, 10) || 0;
            if (penalesRound[cleanKey]) {
                penalesRound[cleanKey].coins = Math.max(0, (Number(penalesRound[cleanKey].coins) || 0) + delta);
                emitPenalesUpdate();
            }
        });

        socket.on('penales_eliminar_usuario', (userKey) => {
            const cleanKey = normalizarUserKey(userKey);
            delete penalesRound[cleanKey];
            delete userPreferences[cleanKey];
            emitPenalesUpdate();
        });

        socket.on('penales_simular_test', () => {
            const demos = [
                { key: "crack_tiktok_1", name: "🔥⚽𝕰𝖑_𝕮𝖗𝖆𝖈𝖐_01★", giftName: "Rose", cmdDir: "derecha", coins: 500, avatar: "https://i.pravatar.cc/150?img=11" },
                { key: "solosimbolos99", name: "🔥⚡★✨💀", giftName: "GG", cmdDir: "izquierda", coins: 3500, avatar: "https://i.pravatar.cc/150?img=33" },
                { key: "toro_gol_pe", name: "⚡Toro_Gol★", giftName: "Rose", cmdDir: "centro", coins: 250, avatar: "https://i.pravatar.cc/150?img=15" },
                { key: "blanquirrojo_9", name: "🔥Blanquirrojo_9★", giftName: "GG", cmdDir: "derecha", coins: 4200, avatar: "https://i.pravatar.cc/150?img=22" }
            ];
            const pick = demos[Math.floor(Math.random() * demos.length)];
            if (pick.cmdDir) onChat({ uniqueId: pick.key, comment: pick.cmdDir });
            onGift({ userKey: pick.key, rawName: pick.name, avatar: pick.avatar, coins: pick.coins, giftName: pick.giftName });
        });
    });

    return { onChat, onGift };
}

module.exports = setupPenalesModule;