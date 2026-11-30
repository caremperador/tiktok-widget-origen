const path = require('path');

// Mapa rápido de países comunes (si el usuario escribe el nombre del país en lugar del código ISO)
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
    "uruguay": "uy", "paraguay": "py", "guatemala": "gt",
    "honduras": "hn", "el salvador": "sv", "costa rica": "cr",
    "panama": "pa", "panamá": "pa", "republica dominicana": "do"
};

function resolverCodigoBandera(valor) {
    if (!valor) return "";
    const limpio = valor.toLowerCase().trim();
    if (/^[a-z]{2}$/.test(limpio)) return limpio;
    return COUNTRY_NAME_TO_ISO[limpio] || "";
}

function limpiarNombreUsuario(raw) {
    if (!raw) return "JUGADOR";
    const norm = raw.normalize("NFKD").replace(/[\u0300-\u036f]/g, "");
    const clean = norm.replace(/[^a-zA-Z0-9ñÑ\s]/g, "").replace(/\s+/g, " ").trim();
    return clean.length > 0 ? clean.toUpperCase() : "JUGADOR";
}

function setupPenalesModule(app, io, configGlobal, guardarEnArchivo) {
    // 1. Configuración por defecto aislada en configGlobal.topPenales
    const defaultPenalesConfig = {
        displayLimit: 3,
        showFlags: true,
        showDirections: true,
        mirrorMode: false,
        team1: {
            name: "MÉXICO",
            flagCode: "mx",
            keywords: "mexico, méxico, 1, tacos"
        },
        team2: {
            name: "PERÚ",
            flagCode: "pe",
            keywords: "peru, perú, 2, ceviche"
        },
        dirKeywords: {
            left: "izquierda, izq, left",
            center: "centro, medio, center",
            right: "derecha, der, right"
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
            dirKeywords: { ...defaultPenalesConfig.dirKeywords, ...(configGlobal.topPenales.dirKeywords || {}) }
        };
    }

    // 2. Estado en RAM exclusivo de este módulo (no choca con topVIPMemoryRound)
    let penalesRound = {};       // { userKey: { displayName, avatar, coins, flagCode, teamName, shotDirection } }
    let userPreferences = {};    // Guarda equipo/bandera elegida por el usuario aunque done después

    // 3. Rutas HTTP exclusivas
    app.get('/vista_top_penales', (req, res) => {
        res.sendFile(path.join(__dirname, 'vistas', 'vista_top_penales.html'));
    });

    app.get('/top_penales', (req, res) => {
        res.sendFile(path.join(__dirname, 'overlays', 'top_penales.html'));
    });

    function getPenalesPayload() {
        return {
            round: penalesRound,
            config: configGlobal.topPenales
        };
    }

    function emitPenalesUpdate() {
        io.emit('penales_data_update', getPenalesPayload());
    }

    // Helper para comprobar si un mensaje coincide con una lista de palabras clave separadas por coma
    function coincidePalabraClave(mensaje, csvKeywords) {
        if (!mensaje || !csvKeywords) return false;
        const msgLower = mensaje.toLowerCase().trim();
        const lista = csvKeywords
            .split(',')
            .map(k => k.trim().toLowerCase())
            .filter(k => k.length > 0);

        return lista.some(kw => {
            // Coincidencia exacta de palabra/número (evita que "1" active "10" o que "der" active "poder")
            const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
            const regex = new RegExp(`(^|\\s|[.,!?¡¿])${escaped}($|\\s|[.,!?¡¿])`, 'i');
            return regex.test(msgLower);
        });
    }

    // 4. Procesar mensaje de chat (detecta Equipo 1, Equipo 2 y Dirección Izq/Cen/Der)
    function onChat(data) {
        if (!data || !data.uniqueId) return;
        const userKey = data.uniqueId;
        const comentario = (data.comment || "").trim();
        if (!comentario) return;

        const cfg = configGlobal.topPenales;
        let huboCambio = false;

        if (!userPreferences[userKey]) {
            userPreferences[userKey] = { flagCode: "", teamName: "", shotDirection: "" };
        }

        // Detectar Equipo 1 (ej. México)
        if (coincidePalabraClave(comentario, cfg.team1.keywords)) {
            const code1 = resolverCodigoBandera(cfg.team1.flagCode) || "mx";
            userPreferences[userKey].flagCode = code1;
            userPreferences[userKey].teamName = cfg.team1.name || "EQUIPO 1";
            huboCambio = true;
        }
        // Detectar Equipo 2 (ej. Perú)
        else if (coincidePalabraClave(comentario, cfg.team2.keywords)) {
            const code2 = resolverCodigoBandera(cfg.team2.flagCode) || "pe";
            userPreferences[userKey].flagCode = code2;
            userPreferences[userKey].teamName = cfg.team2.name || "EQUIPO 2";
            huboCambio = true;
        }

        // Detectar Dirección del Penal (solo si está activada en la configuración)
        if (cfg.showDirections !== false) {
            if (coincidePalabraClave(comentario, cfg.dirKeywords.left)) {
                userPreferences[userKey].shotDirection = "LEFT";
                huboCambio = true;
            } else if (coincidePalabraClave(comentario, cfg.dirKeywords.center)) {
                userPreferences[userKey].shotDirection = "CENTER";
                huboCambio = true;
            } else if (coincidePalabraClave(comentario, cfg.dirKeywords.right)) {
                userPreferences[userKey].shotDirection = "RIGHT";
                huboCambio = true;
            }
        }

        // Si el usuario ya está en el ranking de donadores de esta ronda, actualizamos sus datos en vivo
        if (huboCambio && penalesRound[userKey]) {
            penalesRound[userKey].flagCode = userPreferences[userKey].flagCode;
            penalesRound[userKey].teamName = userPreferences[userKey].teamName;
            penalesRound[userKey].shotDirection = userPreferences[userKey].shotDirection;
            emitPenalesUpdate();
        }
    }

    // 5. Procesar regalo / monedas recibidas
    function onGift({ userKey, rawName, avatar, coins }) {
        if (!userKey || !coins || coins <= 0) return;

        const cleanName = limpiarNombreUsuario(rawName || userKey);
        const prefs = userPreferences[userKey] || { flagCode: "", teamName: "", shotDirection: "" };

        if (!penalesRound[userKey]) {
            penalesRound[userKey] = {
                displayName: cleanName,
                avatar: avatar || "",
                coins: 0,
                flagCode: prefs.flagCode,
                teamName: prefs.teamName,
                shotDirection: prefs.shotDirection
            };
        } else {
            penalesRound[userKey].displayName = cleanName;
            if (avatar) penalesRound[userKey].avatar = avatar;
            if (prefs.flagCode) {
                penalesRound[userKey].flagCode = prefs.flagCode;
                penalesRound[userKey].teamName = prefs.teamName;
            }
            if (prefs.shotDirection) {
                penalesRound[userKey].shotDirection = prefs.shotDirection;
            }
        }

        penalesRound[userKey].coins += coins;
        emitPenalesUpdate();
    }

    // 6. Eventos Socket.IO exclusivos (prefijo penales_*)
    io.on('connection', (socket) => {
        socket.emit('penales_data_update', getPenalesPayload());

        socket.on('penales_guardar_config', (nuevaCfg) => {
            if (!nuevaCfg) return;
            configGlobal.topPenales = {
                ...configGlobal.topPenales,
                ...nuevaCfg,
                team1: {
                    ...configGlobal.topPenales.team1,
                    ...(nuevaCfg.team1 || {}),
                    flagCode: resolverCodigoBandera(nuevaCfg.team1?.flagCode) || nuevaCfg.team1?.flagCode || "mx"
                },
                team2: {
                    ...configGlobal.topPenales.team2,
                    ...(nuevaCfg.team2 || {}),
                    flagCode: resolverCodigoBandera(nuevaCfg.team2?.flagCode) || nuevaCfg.team2?.flagCode || "pe"
                },
                dirKeywords: {
                    ...configGlobal.topPenales.dirKeywords,
                    ...(nuevaCfg.dirKeywords || {})
                }
            };
            guardarEnArchivo(true);
            emitPenalesUpdate();
        });

        socket.on('penales_limpiar_ronda', () => {
            penalesRound = {};
            // También limpiamos la dirección elegida para la nueva ronda, pero conservamos su país
            for (const u of Object.keys(userPreferences)) {
                userPreferences[u].shotDirection = "";
            }
            emitPenalesUpdate();
        });

        socket.on('penales_ajuste_monedas', ({ userKey, amount }) => {
            if (penalesRound[userKey]) {
                penalesRound[userKey].coins = Math.max(0, penalesRound[userKey].coins + (parseInt(amount) || 0));
                emitPenalesUpdate();
            }
        });

        socket.on('penales_eliminar_usuario', (userKey) => {
            delete penalesRound[userKey];
            emitPenalesUpdate();
        });

        socket.on('penales_simular_test', () => {
            const demos = [
                { key: "demo_mex", name: "🇲🇽🔥El_Chavo_MX★", team: "mexico", dir: "derecha", coins: 500, avatar: "https://i.pravatar.cc/150?img=11" },
                { key: "demo_per", name: "⚽🇵🇪Carlos_99★", team: "ceviche", dir: "izquierda", coins: 350, avatar: "https://i.pravatar.cc/150?img=33" },
                { key: "demo_sin", name: "✨Luisito_Gol✨", team: "", dir: "", coins: 120, avatar: "https://i.pravatar.cc/150?img=12" }
            ];
            const pick = demos[Math.floor(Math.random() * demos.length)];
            if (pick.team) onChat({ uniqueId: pick.key, comment: pick.team });
            if (pick.dir) onChat({ uniqueId: pick.key, comment: pick.dir });
            onGift({ userKey: pick.key, rawName: pick.name, avatar: pick.avatar, coins: pick.coins });
        });
    });

    return { onChat, onGift };
}

module.exports = setupPenalesModule;