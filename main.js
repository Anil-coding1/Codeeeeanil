// --- YOUR EXACT COORDINATES ---
const SPAWN_POS = new Array(-18.22, 0.6, -400.75);
const DESPAWN_POS = new Array(-18.67, 0.6, -339.25);

const MOVE_SPEED = 2.5;
const SPAWN_EVERY = 2.5;
const INCOME_PERCENT = 0.035; // 3.5% of block cost per second in inventory
const LUCK_DURATION_SEC = 1800; // 30:00 minutes
const EVENT_DURATION_SEC = 600; // 10:00 minutes
const Z = Number(0);

// --- ADMIN LIST ---
const ADMINS = new Array("ItzMix", "_Yello", "AsaYT", "_zach__", "ItzKingBloxd", "_itzIzzy_", "_W4R");
const OWNER_NAME = "ItzMix";

let serverLuck = 1;
let luckSecondsLeft = Z;
let activeMutationEvent = null;
let eventSecondsLeft = Z;
let secondsUntilNextEvent = 3000;

// Converts "#RRGGBB" + alpha into [r, g, b, alpha]
function rgba(hex, alpha) {
    const clean = hex.replace("#", "");
    const r = parseInt(clean.substring(0, 2), 16);
    const g = parseInt(clean.substring(2, 4), 16);
    const b = parseInt(clean.substring(4, 6), 16);
    return new Array(r, g, b, alpha);
}

// --- STANDARD MUTATIONS ---
const MUTATIONS = new Array(
    {
        id: "gold",
        name: "Gold",
        emoji: "🪙",
        chance: 10,
        mult: 2,
        barBg: "rgba(255, 210, 0, 0.94)",
        textColor: "#221500",
        glowHexes: new Array("#FFD700", "#FFF066")
    },
    {
        id: "diamond",
        name: "Diamond",
        emoji: "💎",
        chance: 5,
        mult: 4,
        barBg: "rgba(0, 215, 255, 0.94)",
        textColor: "#001F2B",
        glowHexes: new Array("#00E5FF", "#88F5FF")
    },
    {
        id: "moonstone",
        name: "Moonstone",
        emoji: "🌙",
        chance: 2,
        mult: 8,
        barBg: "rgba(205, 185, 255, 0.94)",
        textColor: "#1E1035",
        glowHexes: new Array("#D8C8FF", "#E8EEFF")
    },
    {
        id: "rainbow",
        name: "Rainbow",
        emoji: "🌈",
        chance: 0.1,
        mult: 10,
        barBg: "rgba(225, 45, 245, 0.95)",
        textColor: "#FFFFFF",
        glowHexes: new Array("#FF44AA", "#BB44FF", "#44DDFF", "#FFEE44")
    }
);

// --- EVENT MUTATIONS (30% spawn chance during active 10-min event) ---
const EVENT_MUTATIONS = new Array(
    {
        id: "shadow",
        name: "Shadow",
        emoji: "🌑",
        mult: 12,
        isEvent: true,
        bannerColor: "#AA55FF",
        barBg: "rgba(45, 12, 75, 0.95)",
        textColor: "#E6CCFF",
        glowHexes: new Array("#1A0826", "#55148C", "#8833CC"),
        skyTexture: "glint",
        skyHexes: new Array("#0F0F14", "#2D0C4B", "#6611AA"),
        trailTexture: "glint"
    },
    {
        id: "candy",
        name: "Candy",
        emoji: "🍬",
        mult: 15,
        isEvent: true,
        bannerColor: "#FF77DD",
        barBg: "rgba(255, 105, 180, 0.94)",
        textColor: "#FFFFFF",
        glowHexes: new Array("#FF69B4", "#DA70D6", "#FFB6C1"),
        skyTexture: "bubble",
        skyHexes: new Array("#FF66CC", "#CC66FF", "#FF99DD"),
        trailTexture: "bubble"
    },
    {
        id: "magma",
        name: "Magma",
        emoji: "🌋",
        mult: 18,
        isEvent: true,
        bannerColor: "#FF5500",
        barBg: "rgba(210, 45, 0, 0.95)",
        textColor: "#FFE885",
        glowHexes: new Array("#FF2200", "#FF6600", "#FFAA00"),
        skyTexture: "z_particle",
        skyHexes: new Array("#FF2200", "#FF5500", "#FF9900"),
        trailTexture: "z_particle"
    }
);

const ALL_MUTATIONS = MUTATIONS.concat(EVENT_MUTATIONS);

// --- RARITY COLORS ---
const RARITY_COLORS = {
    Common: "#B0B0B0",
    Uncommon: "#55FF55",
    Rare: "#55AAFF",
    Epic: "#AA55FF",
    Legendary: "#FFAA00",
    Mythic: "#FF3366",
    Godly: "#00FFCC",
    Secret: "#9933FF",
    OG: "#FFE033",
    Limited: "#FF5555",
    Admin: "#00FFFF"
};

// --- AURA THEMES FOR ADMIN SPAWNS ---
const AURA_THEMES = {
    frozen: {
        burstStart1: rgba("#00FFFF", 1),
        burstStart2: rgba("#64D2FF", 1),
        burstMid1: rgba("#00B4D8", 0.9),
        burstMid2: rgba("#48CAE4", 0.9),
        burstEnd1: rgba("#00FFFF", Z),
        burstEnd2: rgba("#90E0EF", Z),
        underStart1: rgba("#00FFFF", 0.95),
        underStart2: rgba("#00C3D2", 0.95),
        underEnd1: rgba("#64D2FF", Z),
        underEnd2: rgba("#00AAC8", Z)
    },
    fire: {
        burstStart1: rgba("#FFC800", 1),
        burstStart2: rgba("#FF5A00", 1),
        burstMid1: rgba("#FF410A", 0.9),
        burstMid2: rgba("#DC1414", 0.9),
        burstEnd1: rgba("#FF5000", Z),
        burstEnd2: rgba("#C81414", Z),
        underStart1: rgba("#FF8C00", 0.95),
        underStart2: rgba("#FF2D0F", 0.95),
        underEnd1: rgba("#FF3C00", Z),
        underEnd2: rgba("#BE0A0A", Z)
    }
};

// Dev Block palette
const DEV_BLOCK_HEX = new Array(
    "#0033CC", "#0066FF", "#2299FF", "#55CCFF",
    "#00FFFF", "#00CED1", "#008B8B", "#20B2AA",
    "#C0C8D8", "#E6ECF5"
);

// H4CK3R palette
const HACKER_HEX = new Array(
    "#003B00", "#006611", "#00AA22", "#00FF41",
    "#660011", "#883300", "#776600", "#004D1A",
    "#003D66", "#220066", "#4D0066", "#111A11"
);

// Light + Deep Rainbow hex palette for ItzMix
const ITZMIX_RAINBOW_HEX = new Array(
    "#FF2244", "#FF7788",
    "#FF8800", "#FFBB66",
    "#FFEE00", "#FFF788",
    "#22EE44", "#88FF99",
    "#00BBFF", "#88E5FF",
    "#5533FF", "#9988FF",
    "#CC22FF", "#EE88FF"
);

// Dark Rainbow hex palette for Luck x10+
const DARK_RAINBOW_HEX = new Array(
    "#990022", "#B34700", "#998800", "#006622", "#005588", "#2B1980", "#660080"
);

// 5 pastel Limited aura hex colors
const LIMITED_PASTEL_HEX = new Array("#FFB4B9", "#FFF0AF", "#B4E1FF", "#EBF0F5", "#B4FFC3");

// Secret aura hex colors
const SECRET_HEX = new Array("#55148C", "#2D0C4B", "#0F0F14", "#C3C8D2", "#6E6E7D");

// 10 shiny shades of yellow, gold, silver, and white for OG spawns
const OG_SHINY_HEX = new Array(
    "#FFF550", "#FFD728", "#FFFA8C", "#FFE66E", "#FFFFFF",
    "#FFFCE1", "#E6EBF5", "#D2DAE6", "#F5C31E", "#F0F5FF"
);

// --- RARITY POOLS ---
const RARITY_POOLS = new Array(
    {
        rarity: "Common",
        rarityTier: Z,
        rarityWeight: 56,
        pool: new Array(
            { blockName: "Dirt", cost: 1, costLabel: "1 Gold", weight: 45 },
            { blockName: "Maple Wood Planks", cost: 5, costLabel: "5 Gold", weight: 40 },
            { blockName: "Messy Stone", cost: 10, costLabel: "10 Gold", weight: 35 }
        )
    },
    {
        rarity: "Uncommon",
        rarityTier: 1,
        rarityWeight: 18,
        pool: new Array(
            { blockName: "Grass Block", cost: 25, costLabel: "25 Gold", weight: 45 },
            { blockName: "Sand", cost: 28, costLabel: "28 Gold", weight: 38 },
            { blockName: "Fruity Pear Leaves", cost: 55, costLabel: "55 Gold", weight: 28 },
            { blockName: "Carrot Block", cost: 100, costLabel: "100 Gold", weight: 18 },
            { blockName: "Carved Pumpkin", cost: 175, costLabel: "175 Gold", weight: 12 }
        )
    },
    {
        rarity: "Rare",
        rarityTier: 2,
        rarityWeight: 14,
        pool: new Array(
            { blockName: "Furnace", cost: 218, costLabel: "218 Gold", weight: 45 },
            { blockName: "Workbench", cost: 300, costLabel: "300 Gold", weight: 38 },
            { blockName: "Chest", cost: 500, costLabel: "500 Gold", weight: 28 },
            { blockName: "Cactus", cost: 785, costLabel: "785 Gold", weight: 20 },
            { blockName: "Cyan Glass", cost: 1000, costLabel: "1K Gold", weight: 14 }
        )
    },
    {
        rarity: "Epic",
        rarityTier: 3,
        rarityWeight: 7,
        pool: new Array(
            { blockName: "Leather Block", cost: 1500, costLabel: "1.5K Gold", weight: 42 },
            { blockName: "Pine Cone Block", cost: 1750, costLabel: "1.75K Gold", weight: 35 },
            { blockName: "Dry Fat Cactus", cost: 2200, costLabel: "2.2K Gold", weight: 26 },
            { blockName: "Magenta Neon", cost: 3000, costLabel: "3K Gold", weight: 18 },
            { blockName: "Patterned Pink Glass", cost: 5000, costLabel: "5K Gold", weight: 12 }
        )
    },
    {
        rarity: "Legendary",
        rarityTier: 4,
        rarityWeight: 3.2,
        pool: new Array(
            { blockName: "Bone Block", cost: 7000, costLabel: "7K Gold", weight: 40 },
            { blockName: "Autumn Aspen Leaves", cost: 10000, costLabel: "10K Gold", weight: 30 },
            { blockName: "Patterned Yellow Glass", cost: 17500, costLabel: "17.5K Gold", weight: 20 },
            { blockName: "Yellow Ceramic", cost: 25000, costLabel: "25K Gold", weight: 12 }
        )
    },
    {
        rarity: "Mythic",
        rarityTier: 5,
        rarityWeight: 1.2,
        pool: new Array(
            { blockName: "Black Ceramic", cost: 55000, costLabel: "55K Gold", weight: 42 },
            { blockName: "Salvaging Table", cost: 75000, costLabel: "75K Gold", weight: 34 },
            { blockName: "Jack o'Lantern", cost: 100000, costLabel: "100K Gold", weight: 26 },
            { blockName: "Ancient Maple Log", cost: 150000, costLabel: "150K Gold", weight: 18 },
            { blockName: "Iron Chest", cost: 250000, costLabel: "250K Gold", weight: 12 }
        )
    },
    {
        rarity: "Godly",
        rarityTier: 6,
        rarityWeight: 0.45,
        pool: new Array(
            { blockName: "Block of Emerald", cost: 375000, costLabel: "375K Gold", weight: 9 },
            { blockName: "Block of Diamond", cost: 500000, costLabel: "500K Gold", weight: 7 },
            { blockName: "Block of Moonstone", cost: 800000, costLabel: "800K Gold", weight: 5 },
            { blockName: "Crystal Block", cost: 1e6, costLabel: "1M Gold", weight: 3 }
        )
    },
    {
        rarity: "Secret",
        rarityTier: 7,
        rarityWeight: 0.15,
        pool: new Array(
            { blockName: "Patterned Lime Glass", cost: 5e6, costLabel: "5M Gold", weight: 8, secretAura: true },
            { blockName: "Obsidian", cost: 1e7, costLabel: "10M Gold", weight: 6, secretAura: true },
            { blockName: "Bedrock", cost: 1.5e7, costLabel: "15M Gold", weight: 4, secretAura: true },
            { blockName: "Mega Compressed Messy Stone", cost: 3e7, costLabel: "30M Gold", weight: 2, secretAura: true },
            { blockName: "Draugr Knight Spawner Block", cost: 5e7, costLabel: "50M Gold", weight: 1, secretAura: true }
        )
    },
    {
        rarity: "OG",
        rarityTier: 8,
        rarityWeight: 0.04,
        pool: new Array(
            {
                blockName: "Super Weapon Lucky Block",
                cost: 1e9,
                costLabel: "1B Gold",
                weight: 6,
                superBadge: true,
                crownHatTex: "hat_28_0",
                ogAura: true,
                unlocksOgAura: true
            },
            {
                blockName: "Super Building Lucky Block",
                cost: 1e10,
                costLabel: "10B Gold",
                weight: 3,
                superBadge: true,
                crownHatTex: "hat_28_2",
                ogAura: true,
                unlocksOgAura: true
            },
            {
                blockName: "Super Potion Lucky Block",
                cost: 5e10,
                costLabel: "50B Gold",
                weight: 1,
                superBadge: true,
                crownHatTex: "hat_28_1",
                ogAura: true,
                unlocksOgAura: true,
                grantsDoubleIncome: true
            }
        )
    },
    {
        rarity: "Limited",
        rarityTier: 9,
        rarityWeight: Z,
        pool: new Array(
            { blockName: "Red Present", cost: 1.25e8, costLabel: "125M Gold", weight: 100, limitedAura: true },
            { blockName: "Green Present", cost: 2.5e8, costLabel: "250M Gold", weight: 100, limitedAura: true },
            { blockName: "Blue Present", cost: 3.5e8, costLabel: "350M Gold", weight: 100, limitedAura: true },
            { blockName: "Yellow Present", cost: 5e8, costLabel: "500M Gold", weight: 100, limitedAura: true }
        )
    },
    {
        rarity: "Admin",
        rarityTier: 10,
        rarityWeight: Z,
        pool: new Array(
            { blockName: "Iceball Block", cost: 2.5e7, costLabel: "25M Gold", weight: 100, auraTheme: "frozen" },
            { blockName: "Fireball Block", cost: 5e7, costLabel: "50M Gold", weight: 100, auraTheme: "fire" },
            {
                blockName: "Custom Lobby Block",
                displayTitle: "Dev Block",
                cost: 5e10,
                costLabel: "50B Gold",
                crownHatTex: "hat_28_2",
                weight: 100,
                auraTheme: "dev"
            },
            {
                blockName: "Code Block",
                displayTitle: "H4CK3R",
                cost: 2.5e11,
                costLabel: "250B Gold",
                hackerTag: true,
                glowTag: true,
                weight: 100,
                auraTheme: "hacker"
            },
            {
                blockName: "Blue Neon",
                displayTitle: "[OWNER] ItzMix",
                cost: 5e11,
                costLabel: "$500B",
                hyperIcon: true,
                isItzMixPerson: true,
                rainbowTag: true,
                glowTag: true,
                grantsVip: true,
                weight: 100,
                auraTheme: "itzmix"
            }
        )
    }
);
function cleanupBeltArea() {
    for (const eId of api.getEntitiesInRect(new Array(-40, -10, -420), new Array(5, 20, -320))) {
        if (api.getEntityType(eId) !== "Player") {
            try { api.deleteMeshEntity(eId); } catch (e) { }
            try { api.deleteEntity(eId); } catch (e) { }
        }
    }
}
cleanupBeltArea();
let conveyorBlocks = new Array();
let spawnQueue = new Array();
let playerGold = {};
let playerHasOgAura = {};
let playerAuraActive = {};
let playerDoubleIncome = {};
let playerHasVip = {};
let lastTickTime = api.now();
let spawnTimer = SPAWN_EVERY;
let incomeTimer = Z;
let auraTimer = Z;
function getBlockIncomePerSec(item, playerId, mutation) {
    const doubleMult = (playerId && playerDoubleIncome[playerId]) ? 2 : 1;
    const mutMult = mutation ? mutation.mult : 1;
    return item.cost * INCOME_PERCENT * doubleMult * mutMult;
}
function formatGold(num) {
    if (num >= 1e12) return Number((num / 1e12).toFixed(2)) + "T";
    if (num >= 1e9) return Number((num / 1e9).toFixed(2)) + "B";
    if (num >= 1e6) return Number((num / 1e6).toFixed(2)) + "M";
    if (num >= 1e3) return Number((num / 1e3).toFixed(1)) + "K";
    if (num > Z && num < 1) return String(Number(num.toFixed(2)));
    return String(Number(num.toFixed(1)));
}
function formatCountdown(totalSeconds) {
    const secs = Math.max(Z, Math.floor(totalSeconds));
    const mins = Math.floor(secs / 60);
    const rem = secs % 60;
    return String(mins).padStart(2, "0") + ":" + String(rem).padStart(2, "0");
}
function pickWeighted(list, weightKey) {
    const total = list.reduce((sum, entry) => sum + entry[weightKey], Z);
    if (total <= Z) return list.at(Z);
    let roll = Math.random() * total;
    for (const entry of list) {
        if (roll < entry[weightKey]) return entry;
        roll -= entry[weightKey];
    }
    return list.at(Z);
}
// 30% chance for active event mutation (Shadow/Candy/Magma), otherwise standard mutation rolls
function rollMutation() {
    if (activeMutationEvent && eventSecondsLeft > Z) {
        if (Math.random() < 0.30) {
            return activeMutationEvent;
        }
    }
    const r = Math.random() * 100;
    if (r < 0.1) return MUTATIONS.at(3);
    if (r < 2.1) return MUTATIONS.at(2);
    if (r < 7.1) return MUTATIONS.at(1);
    if (r < 17.1) return MUTATIONS.at(Z);
    return null;
}
function findMutationByName(name) {
    const q = name.trim().toLowerCase();
    return ALL_MUTATIONS.find(m => m.id === q || m.name.toLowerCase() === q) || null;
}
function pickRarityWithLuck() {
    const rollable = RARITY_POOLS.filter(p => p.rarityWeight > Z);
    const luck = Math.max(1, serverLuck);
    const adjusted = rollable.map(tier => {
        let w = tier.rarityWeight;
        if (luck > 1) {
            if (tier.rarityTier === Z) {
                w = w / Math.pow(luck, 0.85);
            } else if (tier.rarityTier === 1) {
                w = w / Math.pow(luck, 0.45);
            } else if (tier.rarityTier === 2) {
                w = w / Math.pow(luck, 0.15);
            } else if (tier.rarityTier >= 3) {
                w = w * Math.pow(luck, 0.25 + (tier.rarityTier - 3) * 0.16);
            }
        }
        return { rarity: tier.rarity, pool: tier.pool, adjWeight: Math.max(0.001, w) };
    });
    return pickWeighted(adjusted, "adjWeight");
}
function findBlockEntry(searchName) {
    const q = searchName.trim().toLowerCase();
    for (const tier of RARITY_POOLS) {
        for (const item of tier.pool) {
            const titleMatch = item.displayTitle ? item.displayTitle.toLowerCase() : "";
            if (
                item.blockName.toLowerCase() === q ||
                titleMatch === q ||
                (q === "itzmix" && item.isItzMixPerson) ||
                (q === "hacker" && item.hackerTag)
            ) {
                return { rarity: tier.rarity, item: item };
            }
        }
    }
    return null;
}
function getBlockByTypeOrTitle(blockType, customName) {
    let cleanTitle = customName || "";
    let foundMut = null;
    for (const m of ALL_MUTATIONS) {
        const prefix = "[" + m.name + "] ";
        if (cleanTitle.startsWith(prefix)) {
            foundMut = m;
            cleanTitle = cleanTitle.substring(prefix.length);
            break;
        }
    }
    for (const tier of RARITY_POOLS) {
        for (const item of tier.pool) {
            if (cleanTitle && item.displayTitle && item.displayTitle === cleanTitle) {
                return { item: item, mutation: foundMut };
            }
            if (item.blockName === blockType && !item.isItzMixPerson) {
                return { item: item, mutation: foundMut };
            }
            if (item.isItzMixPerson && cleanTitle === "[OWNER] ItzMix") {
                return { item: item, mutation: foundMut };
            }
        }
    }
    return null;
}
function getInventoryIncomePerSec(playerId) {
    let invIncome = Z;
    for (let slot = Z; slot < 46; slot++) {
        let stack = null;
        try { stack = api.getItemSlot(playerId, slot); } catch (e) { }
        if (!stack || !stack.name) continue;
        const customName = (stack.attributes && stack.attributes.customDisplayName) ? stack.attributes.customDisplayName : null;
        const resolved = getBlockByTypeOrTitle(stack.name, customName);
        if (resolved && resolved.item) {
            const amount = typeof stack.amount === "number" ? stack.amount : 1;
            invIncome += getBlockIncomePerSec(resolved.item, playerId, resolved.mutation) * amount;
        }
    }
    return invIncome;
}
// Colored Mutation Bar directly below the top nametag, padded to match the top label's width
function createMutationBarEntity(x, y, z, mutation, targetCharLen) {
    try {
        const barId = api.attemptCreateMeshEntity(
            "BloxdBlock",
            { blockName: "Air", size: new Array(0.01, 0.01, 0.01) },
            ""
        );
        if (barId) {
            const coreText = mutation.emoji + " " + mutation.name + " x" + mutation.mult;
            const padCount = Math.max(2, Math.floor((targetCharLen - coreText.length) / 2));
            const pad = " ".repeat(padCount);
            api.setPosition(barId, x, y, z);
            api.setTargetedPlayerSettingForEveryone(barId, "nameTagInfo", {
                backgroundColor: mutation.barBg,
                content: new Array(
                    {
                        str: pad + coreText + pad,
                        style: { color: mutation.textColor, fontWeight: "bold" }
                    }
                )
            }, true);
            return barId;
        }
    } catch (e) { }
    return null;
}
function playMutationFaintGlow(x, y, z, mutation) {
    const hex = mutation.glowHexes.at(Math.floor(Math.random() * mutation.glowHexes.length));
    const col = rgba(hex, 0.65);
    const fadeCol = rgba(hex, Z);
    api.playParticleEffect({
        dir1: new Array(-0.55, -0.35, -0.55),
        dir2: new Array(0.55, 0.45, 0.55),
        pos1: new Array(x - 0.52, y - 0.32, z - 0.52),
        pos2: new Array(x + 0.52, y + 0.48, z + 0.52),
        texture: "glint",
        minLifeTime: 0.7,
        maxLifeTime: 1.25,
        minEmitPower: 0.15,
        maxEmitPower: 0.45,
        minSize: 0.06,
        maxSize: 0.11,
        manualEmitCount: 6,
        gravity: new Array(Z, 0.03, Z),
        colorGradients: new Array(
            { timeFraction: Z, minColor: col, maxColor: col },
            { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
        ),
        velocityGradients: new Array(
            { timeFraction: Z, factor: 1, factor2: 1 },
            { timeFraction: 1, factor: 0.3, factor2: 0.5 }
        ),
        blendMode: 1
    });
}
// Bigger crown resting on top of block with invisible NPC body
function createFloatingCrownEntity(x, y, z, hatTex) {
    try {
        const crownId = api.attemptCreateMeshEntity(
            "Person",
            {
                size: 1.35,
                hideDist: 40,
                opacity: Z,
                alpha: Z,
                textures: {
                    skin: "invisible",
                    head: "invisible",
                    body: "invisible",
                    legs: "invisible",
                    shoes: "invisible",
                    hands: "invisible",
                    eyes: "invisible",
                    hat: hatTex || "hat_28_0"
                },
                meshOffset: new Array(Z, -1.95, Z),
                pose: "standing"
            },
            ""
        );
        if (crownId) {
            const bodyNodes = new Array(
                "TorsoNode", "TorsoMesh", "BodyMesh", "NeckMesh",
                "HeadMesh", "HeadNode",
                "ArmLeftMesh", "ArmRightMesh", "LeftArmNode", "RightArmNode",
                "LegLeftMesh", "LegRightMesh", "LeftLegNode", "RightLegNode"
            );
            for (const nodeName of bodyNodes) {
                try { api.setEntityNodeScale(crownId, nodeName, Z, Z, Z); } catch (e) { }
            }
            try { api.setEntityNodeScale(crownId, "HatMesh", 1.3, 1.3, 1.3); } catch (e) { }
            try { api.setEntityNodeScale(crownId, "HatNode", 1.3, 1.3, 1.3); } catch (e) { }
            api.setPosition(crownId, x, y, z);
            return crownId;
        }
    } catch (e) { }
    return null;
}
function animatePersonWalk(entityId, timeMs) {
    const legDeg = Math.sin(timeMs / 130) * 42;
    const armDeg = Math.sin(timeMs / 130) * 34;
    try { api.setEntityNodeRotation(entityId, "LegLeftMesh", legDeg, Z, Z); } catch (e) { }
    try { api.setEntityNodeRotation(entityId, "LegRightMesh", -legDeg, Z, Z); } catch (e) { }
    try { api.setEntityNodeRotation(entityId, "ArmLeftMesh", -armDeg, Z, Z); } catch (e) { }
    try { api.setEntityNodeRotation(entityId, "ArmRightMesh", armDeg, Z, Z); } catch (e) { }
}
function buildRainbowTextParts(text) {
    const parts = new Array();
    for (let i = Z; i < text.length; i++) {
        const hex = ITZMIX_RAINBOW_HEX.at(i % ITZMIX_RAINBOW_HEX.length);
        parts.push({ str: text.charAt(i), style: { color: hex, fontWeight: "bold" } });
    }
    return parts;
}
function buildHackerTextParts(text) {
    const glitchPalette = new Array("#00FF41", "#008F11", "#880015", "#00CC33", "#4B0082", "#00FF41", "#1B4D1B");
    const parts = new Array();
    for (let i = Z; i < text.length; i++) {
        const hex = glitchPalette.at(i % glitchPalette.length);
        parts.push({ str: text.charAt(i), style: { color: hex, fontWeight: "bold" } });
    }
    return parts;
}
function getLuckStyledParts(luckVal) {
    const label = "x" + luckVal;
    if (luckVal >= 10) {
        const parts = new Array();
        for (let i = Z; i < label.length; i++) {
            const hex = DARK_RAINBOW_HEX.at(i % DARK_RAINBOW_HEX.length);
            parts.push({ str: label.charAt(i), style: { color: hex, fontWeight: "bold" } });
        }
        return parts;
    }
    let color = "#FFFFFF";
    if (luckVal >= 6) {
        color = "#00CED1";
    } else if (luckVal >= 5) {
        color = "#AA55FF";
    } else if (luckVal >= 3) {
        color = "#FFEE33";
    } else if (luckVal >= 2) {
        color = "#55FF55";
    }
    return new Array({ str: label, style: { color: color, fontWeight: "bold" } });
}
function broadcastLimitedGradientMessage(text) {
    const startRGB = rgba("#FF2222", 1);
    const endRGB = rgba("#FFE875", 1);
    const len = Math.max(1, text.length - 1);
    const parts = new Array();
    for (let i = Z; i < text.length; i++) {
        const t = i / len;
        const r = Math.round(startRGB.at(Z) + (endRGB.at(Z) - startRGB.at(Z)) * t);
        const g = Math.round(startRGB.at(1) + (endRGB.at(1) - startRGB.at(1)) * t);
        const b = Math.round(startRGB.at(2) + (endRGB.at(2) - startRGB.at(2)) * t);
        const hex = "#" +
            r.toString(16).padStart(2, "0") +
            g.toString(16).padStart(2, "0") +
            b.toString(16).padStart(2, "0");
        parts.push({ str: text.charAt(i), style: { color: hex, fontWeight: "bold" } });
    }
    api.broadcastMessage(parts);
}

// 1. ItzMix Spawn Burst & Big 3D Orbiting Rainbow Ball Aura
function playItzMixSpawnBurst(x, y, z) {
    for (const hex of ITZMIX_RAINBOW_HEX) {
        const col = rgba(hex, 1);
        const fadeCol = rgba(hex, Z);

        api.playParticleEffect({
            dir1: new Array(-4.8, 0.5, -4.8),
            dir2: new Array(4.8, 5.4, 4.8),
            pos1: new Array(x - 0.4, y - 0.2, z - 0.4),
            pos2: new Array(x + 0.4, y + 0.8, z + 0.4),
            texture: "glint",
            minLifeTime: 2.0,
            maxLifeTime: 3.2,
            minEmitPower: 3.0,
            maxEmitPower: 6.6,
            minSize: 0.28,
            maxSize: 0.48,
            manualEmitCount: 22,
            gravity: new Array(Z, -1.4, Z),
            colorGradients: new Array(
                { timeFraction: Z, minColor: col, maxColor: col },
                { timeFraction: 0.7, minColor: col, maxColor: col },
                { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
            ),
            velocityGradients: new Array(
                { timeFraction: Z, factor: 1, factor2: 1 },
                { timeFraction: 1, factor: 0.14, factor2: 0.24 }
            ),
            blendMode: 1
        });

        api.playParticleEffect({
            dir1: new Array(-4.4, 0.6, -4.4),
            dir2: new Array(4.4, 5.0, 4.4),
            pos1: new Array(x - 0.4, y - 0.2, z - 0.4),
            pos2: new Array(x + 0.4, y + 0.8, z + 0.4),
            texture: "bubble",
            minLifeTime: 2.2,
            maxLifeTime: 3.4,
            minEmitPower: 2.4,
            maxEmitPower: 5.5,
            minSize: 0.18,
            maxSize: 0.3,
            manualEmitCount: 18,
            gravity: new Array(Z, -0.8, Z),
            colorGradients: new Array(
                { timeFraction: Z, minColor: col, maxColor: col },
                { timeFraction: 0.7, minColor: col, maxColor: col },
                { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
            ),
            velocityGradients: new Array(
                { timeFraction: Z, factor: 1, factor2: 1 },
                { timeFraction: 1, factor: 0.18, factor2: 0.28 }
            ),
            blendMode: 1
        });
    }
}

function playItzMixOrbitAura(x, y, z) {
    const step = Math.floor(api.now() / 100) % ITZMIX_RAINBOW_HEX.length;
    for (let k = Z; k < 7; k++) {
        const hex = ITZMIX_RAINBOW_HEX.at((step + k * 2) % ITZMIX_RAINBOW_HEX.length);
        const col = rgba(hex, 1);
        const fadeCol = rgba(hex, Z);

        api.playParticleEffect({
            dir1: new Array(-2.4, -2.4, -2.4),
            dir2: new Array(2.4, 2.4, 2.4),
            pos1: new Array(x - 1.3, y - 0.85, z - 1.3),
            pos2: new Array(x + 1.3, y + 1.45, z + 1.3),
            texture: "glint",
            minLifeTime: 0.9,
            maxLifeTime: 1.5,
            minEmitPower: 0.65,
            maxEmitPower: 1.6,
            minSize: 0.22,
            maxSize: 0.36,
            manualEmitCount: 10,
            gravity: new Array(Z, Z, Z),
            colorGradients: new Array(
                { timeFraction: Z, minColor: col, maxColor: col },
                { timeFraction: 0.65, minColor: col, maxColor: col },
                { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
            ),
            velocityGradients: new Array(
                { timeFraction: Z, factor: 1, factor2: 1 },
                { timeFraction: 1, factor: 0.3, factor2: 0.5 }
            ),
            blendMode: 1
        });

        api.playParticleEffect({
            dir1: new Array(-2.2, -2.2, -2.2),
            dir2: new Array(2.2, 2.2, 2.2),
            pos1: new Array(x - 1.3, y - 0.85, z - 1.3),
            pos2: new Array(x + 1.3, y + 1.45, z + 1.3),
            texture: "bubble",
            minLifeTime: 0.95,
            maxLifeTime: 1.55,
            minEmitPower: 0.55,
            maxEmitPower: 1.4,
            minSize: 0.16,
            maxSize: 0.28,
            manualEmitCount: 8,
            gravity: new Array(Z, 0.05, Z),
            colorGradients: new Array(
                { timeFraction: Z, minColor: col, maxColor: col },
                { timeFraction: 0.65, minColor: col, maxColor: col },
                { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
            ),
            velocityGradients: new Array(
                { timeFraction: Z, factor: 1, factor2: 1 },
                { timeFraction: 1, factor: 0.3, factor2: 0.5 }
            ),
            blendMode: 1
        });
    }
}

// 1b. Dev Block (Custom Lobby Block)
function playDevSpawnBurst(x, y, z) {
    for (const hex of DEV_BLOCK_HEX) {
        const col = rgba(hex, 1);
        const fadeCol = rgba(hex, Z);

        api.playParticleEffect({
            dir1: new Array(-4.4, 0.4, -4.4),
            dir2: new Array(4.4, 4.8, 4.4),
            pos1: new Array(x - 0.4, y - 0.2, z - 0.4),
            pos2: new Array(x + 0.4, y + 0.6, z + 0.4),
            texture: "drift",
            minLifeTime: 1.8,
            maxLifeTime: 3.0,
            minEmitPower: 2.6,
            maxEmitPower: 5.8,
            minSize: 0.26,
            maxSize: 0.46,
            manualEmitCount: 24,
            gravity: new Array(Z, -1.3, Z),
            colorGradients: new Array(
                { timeFraction: Z, minColor: col, maxColor: col },
                { timeFraction: 0.65, minColor: col, maxColor: col },
                { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
            ),
            velocityGradients: new Array(
                { timeFraction: Z, factor: 1, factor2: 1 },
                { timeFraction: 1, factor: 0.15, factor2: 0.25 }
            ),
            blendMode: 1
        });
    }

    const sliderBlue = rgba("#1E90FF", 1);
    const sliderFade = rgba("#00BFFF", Z);
    api.playParticleEffect({
        dir1: new Array(-5.2, 0.1, -5.2),
        dir2: new Array(5.2, 1.8, 5.2),
        pos1: new Array(x - 0.5, y - 0.2, z - 0.5),
        pos2: new Array(x + 0.5, y + 0.5, z + 0.5),
        texture: "drift",
        minLifeTime: 1.4,
        maxLifeTime: 2.4,
        minEmitPower: 3.2,
        maxEmitPower: 6.5,
        minSize: 0.05,
        maxSize: 0.1,
        manualEmitCount: 90,
        gravity: new Array(Z, -0.3, Z),
        colorGradients: new Array(
            { timeFraction: Z, minColor: sliderBlue, maxColor: sliderBlue },
            { timeFraction: 1, minColor: sliderFade, maxColor: sliderFade }
        ),
        velocityGradients: new Array(
            { timeFraction: Z, factor: 1, factor2: 1 },
            { timeFraction: 1, factor: 0.25, factor2: 0.4 }
        ),
        blendMode: 1
    });
}

function playDevUnderAura(x, y, z) {
    for (let i = Z; i < DEV_BLOCK_HEX.length; i += 2) {
        const hex = DEV_BLOCK_HEX.at(i);
        const col = rgba(hex, 1);
        const fadeCol = rgba(hex, Z);

        api.playParticleEffect({
            dir1: new Array(-3.4, 0.05, -3.4),
            dir2: new Array(3.4, 0.5, 3.4),
            pos1: new Array(x - 0.8, y - 0.35, z - 0.8),
            pos2: new Array(x + 0.8, y + 0.15, z + 0.8),
            texture: "drift",
            minLifeTime: 0.9,
            maxLifeTime: 1.5,
            minEmitPower: 1.6,
            maxEmitPower: 3.2,
            minSize: 0.3,
            maxSize: 0.52,
            manualEmitCount: 8,
            gravity: new Array(Z, 0.1, Z),
            colorGradients: new Array(
                { timeFraction: Z, minColor: col, maxColor: col },
                { timeFraction: 0.65, minColor: col, maxColor: col },
                { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
            ),
            velocityGradients: new Array(
                { timeFraction: Z, factor: 1, factor2: 1 },
                { timeFraction: 1, factor: 0.35, factor2: 0.5 }
            ),
            blendMode: 1
        });
    }

    const sliderBlue = rgba("#1E90FF", 1);
    const sliderFade = rgba("#00BFFF", Z);
    api.playParticleEffect({
        dir1: new Array(-4.2, 0.02, -4.2),
        dir2: new Array(4.2, 0.22, 4.2),
        pos1: new Array(x - 0.75, y - 0.36, z - 0.75),
        pos2: new Array(x + 0.75, y - 0.15, z + 0.75),
        texture: "drift",
        minLifeTime: 0.75,
        maxLifeTime: 1.3,
        minEmitPower: 2.2,
        maxEmitPower: 4.2,
        minSize: 0.05,
        maxSize: 0.09,
        manualEmitCount: 18,
        gravity: new Array(Z, 0.04, Z),
        colorGradients: new Array(
            { timeFraction: Z, minColor: sliderBlue, maxColor: sliderBlue },
            { timeFraction: 1, minColor: sliderFade, maxColor: sliderFade }
        ),
        velocityGradients: new Array(
            { timeFraction: Z, factor: 1, factor2: 1 },
            { timeFraction: 1, factor: 0.4, factor2: 0.6 }
        ),
        blendMode: 1
    });
}

// 1c. H4CK3R (Code Block)
function playHackerSpawnBurst(x, y, z) {
    for (const hex of HACKER_HEX) {
        const col = rgba(hex, 1);
        const fadeCol = rgba(hex, Z);

        api.playParticleEffect({
            dir1: new Array(-4.6, 0.4, -4.6),
            dir2: new Array(4.6, 5.2, 4.6),
            pos1: new Array(x - 0.4, y - 0.2, z - 0.4),
            pos2: new Array(x + 0.4, y + 0.7, z + 0.4),
            texture: "z_particle",
            minLifeTime: 1.8,
            maxLifeTime: 3.1,
            minEmitPower: 2.6,
            maxEmitPower: 5.8,
            minSize: 0.26,
            maxSize: 0.46,
            manualEmitCount: 20,
            gravity: new Array(Z, -1.2, Z),
            colorGradients: new Array(
                { timeFraction: Z, minColor: col, maxColor: col },
                { timeFraction: 0.65, minColor: col, maxColor: col },
                { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
            ),
            velocityGradients: new Array(
                { timeFraction: Z, factor: 1, factor2: 1 },
                { timeFraction: 1, factor: 0.15, factor2: 0.25 }
            ),
            blendMode: 1
        });

        api.playParticleEffect({
            dir1: new Array(-4.8, 0.4, -4.8),
            dir2: new Array(4.8, 5.4, 4.8),
            pos1: new Array(x - 0.4, y - 0.2, z - 0.4),
            pos2: new Array(x + 0.4, y + 0.7, z + 0.4),
            texture: "critical_hit",
            minLifeTime: 1.8,
            maxLifeTime: 3.1,
            minEmitPower: 2.8,
            maxEmitPower: 6.0,
            minSize: 0.22,
            maxSize: 0.38,
            manualEmitCount: 20,
            gravity: new Array(Z, -1.3, Z),
            colorGradients: new Array(
                { timeFraction: Z, minColor: col, maxColor: col },
                { timeFraction: 0.65, minColor: col, maxColor: col },
                { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
            ),
            velocityGradients: new Array(
                { timeFraction: Z, factor: 1, factor2: 1 },
                { timeFraction: 1, factor: 0.15, factor2: 0.25 }
            ),
            blendMode: 1
        });
    }
}

function playHackerUnderAura(x, y, z) {
    for (let i = Z; i < HACKER_HEX.length; i += 2) {
        const hex = HACKER_HEX.at(i);
        const col = rgba(hex, 1);
        const fadeCol = rgba(hex, Z);

        api.playParticleEffect({
            dir1: new Array(-3.6, 0.05, -3.6),
            dir2: new Array(3.6, 0.55, 3.6),
            pos1: new Array(x - 0.85, y - 0.35, z - 0.85),
            pos2: new Array(x + 0.85, y + 0.25, z + 0.85),
            texture: "z_particle",
            minLifeTime: 0.9,
            maxLifeTime: 1.55,
            minEmitPower: 1.6,
            maxEmitPower: 3.3,
            minSize: 0.3,
            maxSize: 0.5,
            manualEmitCount: 8,
            gravity: new Array(Z, 0.12, Z),
            colorGradients: new Array(
                { timeFraction: Z, minColor: col, maxColor: col },
                { timeFraction: 0.65, minColor: col, maxColor: col },
                { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
            ),
            velocityGradients: new Array(
                { timeFraction: Z, factor: 1, factor2: 1 },
                { timeFraction: 1, factor: 0.35, factor2: 0.5 }
            ),
            blendMode: 1
        });
        api.playParticleEffect({
            dir1: new Array(-3.8, 0.05, -3.8),
            dir2: new Array(3.8, 0.6, 3.8),
            pos1: new Array(x - 0.85, y - 0.35, z - 0.85),
            pos2: new Array(x + 0.85, y + 0.25, z + 0.85),
            texture: "critical_hit",
            minLifeTime: 0.9,
            maxLifeTime: 1.55,
            minEmitPower: 1.8,
            maxEmitPower: 3.5,
            minSize: 0.24,
            maxSize: 0.42,
            manualEmitCount: 8,
            gravity: new Array(Z, 0.12, Z),
            colorGradients: new Array(
                { timeFraction: Z, minColor: col, maxColor: col },
                { timeFraction: 0.65, minColor: col, maxColor: col },
                { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
            ),
            velocityGradients: new Array(
                { timeFraction: Z, factor: 1, factor2: 1 },
                { timeFraction: 1, factor: 0.35, factor2: 0.5 }
            ),
            blendMode: 1
        });
    }
}
// 1d. Standard Admin Aura (Frozen+ / Fire+)
function playAdminUnderAura(x, y, z, themeKey) {
    const t = AURA_THEMES[themeKey] || AURA_THEMES.frozen;
    api.playParticleEffect({
        dir1: new Array(-3.8, 0.05, -3.8),
        dir2: new Array(3.8, 0.55, 3.8),
        pos1: new Array(x - 0.85, y - 0.38, z - 0.85),
        pos2: new Array(x + 0.85, y + 0.15, z + 0.85),
        texture: "glint",
        minLifeTime: 0.9,
        maxLifeTime: 1.55,
        minEmitPower: 1.8,
        maxEmitPower: 3.6,
        minSize: 0.38,
        maxSize: 0.65,
        manualEmitCount: 28,
        gravity: new Array(Z, 0.12, Z),
        colorGradients: new Array(
            { timeFraction: Z, minColor: t.underStart1, maxColor: t.underStart2 },
            { timeFraction: 0.65, minColor: t.underStart1, maxColor: t.underStart2 },
            { timeFraction: 1, minColor: t.underEnd1, maxColor: t.underEnd2 }
        ),
        velocityGradients: new Array(
            { timeFraction: Z, factor: 1, factor2: 1 },
            { timeFraction: 1, factor: 0.35, factor2: 0.5 }
        ),
        blendMode: 1
    });
}
function playAdminSpawnBurst(x, y, z, themeKey) {
    const t = AURA_THEMES[themeKey] || AURA_THEMES.frozen;
    api.playParticleEffect({
        dir1: new Array(-4.2, 0.5, -4.2),
        dir2: new Array(4.2, 5.0, 4.2),
        pos1: new Array(x - 0.4, y - 0.2, z - 0.4),
        pos2: new Array(x + 0.4, y + 0.5, z + 0.5),
        texture: "glint",
        minLifeTime: 1.6,
        maxLifeTime: 2.8,
        minEmitPower: 2.8,
        maxEmitPower: 6.2,
        minSize: 0.32,
        maxSize: 0.58,
        manualEmitCount: 200,
        gravity: new Array(Z, -1.8, Z),
        colorGradients: new Array(
            { timeFraction: Z, minColor: t.burstStart1, maxColor: t.burstStart2 },
            { timeFraction: 0.6, minColor: t.burstMid1, maxColor: t.burstMid2 },
            { timeFraction: 1, minColor: t.burstEnd1, maxColor: t.burstEnd2 }
        ),
        velocityGradients: new Array(
            { timeFraction: Z, factor: 1, factor2: 1 },
            { timeFraction: 1, factor: 0.12, factor2: 0.22 }
        ),
        blendMode: 1
    });
}

// 2. OG Spawn Burst & Big Under-Block Shimmer
function playOgSpawnBurst(x, y, z) {
    for (const hex of OG_SHINY_HEX) {
        const col = rgba(hex, 1);
        const fadeCol = rgba(hex, Z);
        api.playParticleEffect({
            dir1: new Array(-3.8, 0.5, -3.8),
            dir2: new Array(3.8, 4.6, 3.8),
            pos1: new Array(x - 0.35, y - 0.2, z - 0.35),
            pos2: new Array(x + 0.35, y + 0.45, z + 0.35),
            texture: "glint",
            minLifeTime: 2.0,
            maxLifeTime: 3.2,
            minEmitPower: 2.4,
            maxEmitPower: 5.4,
            minSize: 0.28,
            maxSize: 0.44,
            manualEmitCount: 22,
            gravity: new Array(Z, -1.3, Z),
            colorGradients: new Array(
                { timeFraction: Z, minColor: col, maxColor: col },
                { timeFraction: 0.65, minColor: col, maxColor: col },
                { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
            ),
            velocityGradients: new Array(
                { timeFraction: Z, factor: 1, factor2: 1 },
                { timeFraction: 1, factor: 0.14, factor2: 0.24 }
            ),
            blendMode: 1
        });
        api.playParticleEffect({
            dir1: new Array(-4.0, 0.4, -4.0),
            dir2: new Array(4.0, 4.8, 4.0),
            pos1: new Array(x - 0.35, y - 0.2, z - 0.35),
            pos2: new Array(x + 0.35, y + 0.45, z + 0.35),
            texture: "critical_hit",
            minLifeTime: 2.0,
            maxLifeTime: 3.2,
            minEmitPower: 2.6,
            maxEmitPower: 5.6,
            minSize: 0.24,
            maxSize: 0.38,
            manualEmitCount: 22,
            gravity: new Array(Z, -1.3, Z),
            colorGradients: new Array(
                { timeFraction: Z, minColor: col, maxColor: col },
                { timeFraction: 0.65, minColor: col, maxColor: col },
                { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
            ),
            velocityGradients: new Array(
                { timeFraction: Z, factor: 1, factor2: 1 },
                { timeFraction: 1, factor: 0.14, factor2: 0.24 }
            ),
            blendMode: 1
        });
        api.playParticleEffect({
            dir1: new Array(-3.4, 0.6, -3.4),
            dir2: new Array(3.4, 4.2, 3.4),
            pos1: new Array(x - 0.35, y - 0.2, z - 0.35),
            pos2: new Array(x + 0.35, y + 0.45, z + 0.35),
            texture: "bubble",
            minLifeTime: 2.2,
            maxLifeTime: 3.4,
            minEmitPower: 1.8,
            maxEmitPower: 4.2,
            minSize: 0.08,
            maxSize: 0.14,
            manualEmitCount: 18,
            gravity: new Array(Z, -0.7, Z),
            colorGradients: new Array(
                { timeFraction: Z, minColor: col, maxColor: col },
                { timeFraction: 0.65, minColor: col, maxColor: col },
                { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
            ),
            velocityGradients: new Array(
                { timeFraction: Z, factor: 1, factor2: 1 },
                { timeFraction: 1, factor: 0.18, factor2: 0.28 }
            ),
            blendMode: 1
        });
    }
}
function playOgUnderAura(x, y, z) {
    for (let i = Z; i < OG_SHINY_HEX.length; i += 2) {
        const hex = OG_SHINY_HEX.at(i);
        const col = rgba(hex, 1);
        const fadeCol = rgba(hex, Z);
        api.playParticleEffect({
            dir1: new Array(-3.5, 0.05, -3.5),
            dir2: new Array(3.5, 0.55, 3.5),
            pos1: new Array(x - 0.75, y - 0.35, z - 0.75),
            pos2: new Array(x + 0.75, y + 0.2, z + 0.75),
            texture: "glint",
            minLifeTime: 1.05,
            maxLifeTime: 1.75,
            minEmitPower: 1.7,
            maxEmitPower: 3.4,
            minSize: 0.34,
            maxSize: 0.56,
            manualEmitCount: 10,
            gravity: new Array(Z, 0.14, Z),
            colorGradients: new Array(
                { timeFraction: Z, minColor: col, maxColor: col },
                { timeFraction: 0.65, minColor: col, maxColor: col },
                { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
            ),
            velocityGradients: new Array(
                { timeFraction: Z, factor: 1, factor2: 1 },
                { timeFraction: 1, factor: 0.35, factor2: 0.5 }
            ),
            blendMode: 1
        });
    }
}
function playPlayerEquippedOgAura(x, y, z) {
    const goldCol = rgba("#FFD21E", 1);
    const yellowCol = rgba("#FFFA5A", 1);
    const fadeGold = rgba("#FFD21E", Z);
    const fadeYellow = rgba("#FFFA5A", Z);
    api.playParticleEffect({
        dir1: new Array(-2.0, 0.1, -2.0),
        dir2: new Array(2.0, 1.5, 2.0),
        pos1: new Array(x - 0.5, y + 0.1, z - 0.5),
        pos2: new Array(x + 0.5, y + 1.6, z + 0.5),
        texture: "critical_hit",
        minLifeTime: 0.85,
        maxLifeTime: 1.45,
        minEmitPower: 0.9,
        maxEmitPower: 2.1,
        minSize: 0.22,
        maxSize: 0.36,
        manualEmitCount: 16,
        gravity: new Array(Z, 0.15, Z),
        colorGradients: new Array(
            { timeFraction: Z, minColor: goldCol, maxColor: yellowCol },
            { timeFraction: 1, minColor: fadeGold, maxColor: fadeYellow }
        ),
        velocityGradients: new Array(
            { timeFraction: Z, factor: 1, factor2: 1 },
            { timeFraction: 1, factor: 0.3, factor2: 0.45 }
        ),
        blendMode: 1
    });
}
// 3. Limited Spawn Burst & Big Under-Block Aura
function playLimitedSpawnBurst(x, y, z) {
    for (const hex of LIMITED_PASTEL_HEX) {
        const col = rgba(hex, 1);
        const fadeCol = rgba(hex, Z);
        api.playParticleEffect({
            dir1: new Array(-3.5, 0.4, -3.5),
            dir2: new Array(3.5, 4.1, 3.5),
            pos1: new Array(x - 0.35, y - 0.2, z - 0.35),
            pos2: new Array(x + 0.35, y + 0.45, z + 0.35),
            texture: "glint",
            minLifeTime: 1.3,
            maxLifeTime: 2.1,
            minEmitPower: 2.0,
            maxEmitPower: 4.8,
            minSize: 0.14,
            maxSize: 0.24,
            manualEmitCount: 45,
            gravity: new Array(Z, -1.6, Z),
            colorGradients: new Array(
                { timeFraction: Z, minColor: col, maxColor: col },
                { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
            ),
            velocityGradients: new Array(
                { timeFraction: Z, factor: 1, factor2: 1 },
                { timeFraction: 1, factor: 0.15, factor2: 0.25 }
            ),
            blendMode: 1
        });
        api.playParticleEffect({
            dir1: new Array(-3.7, 0.3, -3.7),
            dir2: new Array(3.7, 4.3, 3.7),
            pos1: new Array(x - 0.35, y - 0.2, z - 0.35),
            pos2: new Array(x + 0.35, y + 0.45, z + 0.35),
            texture: "critical_hit",
            minLifeTime: 1.3,
            maxLifeTime: 2.1,
            minEmitPower: 2.2,
            maxEmitPower: 5.0,
            minSize: 0.08,
            maxSize: 0.15,
            manualEmitCount: 55,
            gravity: new Array(Z, -1.6, Z),
            colorGradients: new Array(
                { timeFraction: Z, minColor: col, maxColor: col },
                { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
            ),
            velocityGradients: new Array(
                { timeFraction: Z, factor: 1, factor2: 1 },
                { timeFraction: 1, factor: 0.15, factor2: 0.25 }
            ),
            blendMode: 1
        });
    }
}
function playLimitedUnderAura(x, y, z) {
    for (const hex of LIMITED_PASTEL_HEX) {
        const col = rgba(hex, 1);
        const fadeCol = rgba(hex, Z);
        api.playParticleEffect({
            dir1: new Array(-3.2, 0.05, -3.2),
            dir2: new Array(3.2, 0.45, 3.2),
            pos1: new Array(x - 0.7, y - 0.35, z - 0.7),
            pos2: new Array(x + 0.7, y + 0.15, z + 0.7),
            texture: "glint",
            minLifeTime: 0.9,
            maxLifeTime: 1.5,
            minEmitPower: 1.5,
            maxEmitPower: 3.1,
            minSize: 0.22,
            maxSize: 0.36,
            manualEmitCount: 12,
            gravity: new Array(Z, 0.12, Z),
            colorGradients: new Array(
                { timeFraction: Z, minColor: col, maxColor: col },
                { timeFraction: 0.65, minColor: col, maxColor: col },
                { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
            ),
            velocityGradients: new Array(
                { timeFraction: Z, factor: 1, factor2: 1 },
                { timeFraction: 1, factor: 0.35, factor2: 0.5 }
            ),
            blendMode: 1
        });
        api.playParticleEffect({
            dir1: new Array(-3.4, 0.05, -3.4),
            dir2: new Array(3.4, 0.48, 3.4),
            pos1: new Array(x - 0.7, y - 0.35, z - 0.7),
            pos2: new Array(x + 0.7, y + 0.15, z + 0.7),
            texture: "critical_hit",
            minLifeTime: 0.9,
            maxLifeTime: 1.5,
            minEmitPower: 1.6,
            maxEmitPower: 3.3,
            minSize: 0.15,
            maxSize: 0.25,
            manualEmitCount: 14,
            gravity: new Array(Z, 0.12, Z),
            colorGradients: new Array(
                { timeFraction: Z, minColor: col, maxColor: col },
                { timeFraction: 0.65, minColor: col, maxColor: col },
                { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
            ),
            velocityGradients: new Array(
                { timeFraction: Z, factor: 1, factor2: 1 },
                { timeFraction: 1, factor: 0.35, factor2: 0.5 }
            ),
            blendMode: 1
        });
    }
}
// 4. Secret Spawn Burst & Big Under-Block Aura
function playSecretSpawnBurst(x, y, z) {
    for (const hex of SECRET_HEX) {
        const col = rgba(hex, 1);
        const fadeCol = rgba(hex, Z);
        api.playParticleEffect({
            dir1: new Array(-3.2, 0.5, -3.2),
            dir2: new Array(3.2, 3.8, 3.2),
            pos1: new Array(x - 0.35, y - 0.2, z - 0.35),
            pos2: new Array(x + 0.35, y + 0.45, z + 0.35),
            texture: "glint",
            minLifeTime: 1.5,
            maxLifeTime: 2.5,
            minEmitPower: 2.0,
            maxEmitPower: 4.5,
            minSize: 0.24,
            maxSize: 0.42,
            manualEmitCount: 38,
            gravity: new Array(Z, -1.3, Z),
            colorGradients: new Array(
                { timeFraction: Z, minColor: col, maxColor: col },
                { timeFraction: 0.65, minColor: col, maxColor: col },
                { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
            ),
            velocityGradients: new Array(
                { timeFraction: Z, factor: 1, factor2: 1 },
                { timeFraction: 1, factor: 0.12, factor2: 0.22 }
            ),
            blendMode: 1
        });
    }
}
function playSecretUnderAura(x, y, z) {
    for (const hex of SECRET_HEX) {
        const col = rgba(hex, 1);
        const fadeCol = rgba(hex, Z);
        api.playParticleEffect({
            dir1: new Array(-3.0, 0.05, -3.0),
            dir2: new Array(3.0, 0.42, 3.0),
            pos1: new Array(x - 0.65, y - 0.35, z - 0.65),
            pos2: new Array(x + 0.65, y + 0.1, z + 0.65),
            texture: "glint",
            minLifeTime: 0.95,
            maxLifeTime: 1.6,
            minEmitPower: 1.4,
            maxEmitPower: 2.9,
            minSize: 0.28,
            maxSize: 0.46,
            manualEmitCount: 10,
            gravity: new Array(Z, 0.12, Z),
            colorGradients: new Array(
                { timeFraction: Z, minColor: col, maxColor: col },
                { timeFraction: 0.65, minColor: col, maxColor: col },
                { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
            ),
            velocityGradients: new Array(
                { timeFraction: Z, factor: 1, factor2: 1 },
                { timeFraction: 1, factor: 0.35, factor2: 0.5 }
            ),
            blendMode: 1
        });
    }
}
// 5. Sky Weather Particles for Mutation Events (Shadow / Candy / Magma)
function playEventSkyParticles() {
    if (!activeMutationEvent) return;
    const minX = Math.min(SPAWN_POS.at(Z), DESPAWN_POS.at(Z)) - 14;
    const maxX = Math.max(SPAWN_POS.at(Z), DESPAWN_POS.at(Z)) + 14;
    const minZ = Math.min(SPAWN_POS.at(2), DESPAWN_POS.at(2)) - 10;
    const maxZ = Math.max(SPAWN_POS.at(2), DESPAWN_POS.at(2)) + 10;
    for (const hex of activeMutationEvent.skyHexes) {
        const col = rgba(hex, 1);
        const fadeCol = rgba(hex, Z);
        api.playParticleEffect({
            dir1: new Array(-0.6, -3.2, -0.6),
            dir2: new Array(0.6, -1.6, 0.6),
            pos1: new Array(minX, 11, minZ),
            pos2: new Array(maxX, 14, maxZ),
            texture: activeMutationEvent.skyTexture,
            minLifeTime: 2.2,
            maxLifeTime: 3.4,
            minEmitPower: 1.2,
            maxEmitPower: 2.6,
            minSize: 0.14,
            maxSize: 0.26,
            manualEmitCount: 16,
            gravity: new Array(Z, -1.8, Z),
            colorGradients: new Array(
                { timeFraction: Z, minColor: col, maxColor: col },
                { timeFraction: 0.75, minColor: col, maxColor: col },
                { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
            ),
            velocityGradients: new Array(
                { timeFraction: Z, factor: 1, factor2: 1 },
                { timeFraction: 1, factor: 0.8, factor2: 1 }
            ),
            blendMode: 1
        });
    }
}
// 6. Bigger Mutation Trail under mutated blocks during Shadow / Candy / Magma events
function playEventMutationTrail(x, y, z, mutation) {
    for (const hex of mutation.glowHexes) {
        const col = rgba(hex, 0.9);
        const fadeCol = rgba(hex, Z);
        api.playParticleEffect({
            dir1: new Array(-1.6, 0.05, -1.6),
            dir2: new Array(1.6, 0.35, 1.6),
            pos1: new Array(x - 0.65, y - 0.35, z - 0.65),
            pos2: new Array(x + 0.65, y + 0.25, z + 0.65),
            texture: mutation.trailTexture || "glint",
            minLifeTime: 0.9,
            maxLifeTime: 1.45,
            minEmitPower: 0.55,
            maxEmitPower: 1.35,
            minSize: 0.14,
            maxSize: 0.24,
            manualEmitCount: 8,
            gravity: new Array(Z, 0.08, Z),
            colorGradients: new Array(
                { timeFraction: Z, minColor: col, maxColor: col },
                { timeFraction: 0.65, minColor: col, maxColor: col },
                { timeFraction: 1, minColor: fadeCol, maxColor: fadeCol }
            ),
            velocityGradients: new Array(
                { timeFraction: Z, factor: 1, factor2: 1 },
                { timeFraction: 1, factor: 0.3, factor2: 0.5 }
            ),
            blendMode: 1
        });
    }
}
function saveAndRefreshUI(playerId) {
    const gold = Number((playerGold[playerId] || Z).toFixed(2));
    playerGold[playerId] = gold;
    const hasOgAura = Boolean(playerHasOgAura[playerId]);
    const auraActive = Boolean(playerAuraActive[playerId]);
    const doubleIncome = Boolean(playerDoubleIncome[playerId]);
    const hasVip = Boolean(playerHasVip[playerId]);
    api.setMoonstoneChestItemSlot(playerId, 34, "Blue Paintball", 1, {
        customDescription: JSON.stringify({
            gold: gold,
            hasOgAura: hasOgAura,
            auraActive: auraActive,
            doubleIncome: doubleIncome,
            hasVip: hasVip
        })
    });
    const totalGoldPerSec = getInventoryIncomePerSec(playerId);
    const multLabel = doubleIncome ? " (2x)" : "";
    const sidebarParts = new Array(
        { str: "STEAL A BLOCK\n", style: { color: "#FFD700", fontWeight: "bold" } },
        { str: "Gold: ", style: { color: "#FFAA00" } },
        { str: formatGold(gold) + "\n", style: { color: "#FFFFFF", fontWeight: "bold" } },
        { str: "Income: " + formatGold(totalGoldPerSec) + " Gold/s" + multLabel + "\n", style: { color: "#55FF55" } },
        { str: "Luck: ", style: { color: "#55AAFF" } }
    );
    const luckParts = getLuckStyledParts(serverLuck);
    for (const p of luckParts) sidebarParts.push(p);
    if (serverLuck > 1 && luckSecondsLeft > Z) {
        sidebarParts.push({ str: " (" + formatCountdown(luckSecondsLeft) + ")", style: { color: "#AAAAAA", fontWeight: "bold" } });
    }
    if (activeMutationEvent && eventSecondsLeft > Z) {
        const minsLeft = Math.ceil(eventSecondsLeft / 60);
        sidebarParts.push({
            str: "\n" + activeMutationEvent.name + " Event! " + minsLeft + " min Left",
            style: { color: activeMutationEvent.bannerColor, fontWeight: "bold" }
        });
    } else {
        const minsToNext = Math.max(1, Math.ceil(secondsUntilNextEvent / 60));
        sidebarParts.push({
            str: "\nMutation Event: " + minsToNext + " Min",
            style: { color: "#CCCCCC", fontWeight: "bold" }
        });
    }
    api.setClientOption(playerId, "RightInfoText", sidebarParts);
}
function refreshAllSidebars() {
    for (const pId of api.getPlayerIds()) {
        saveAndRefreshUI(pId);
    }
}
function applyNametag(playerId) {
    const playerName = api.getEntityName(playerId);
    const parts = new Array();
    if (playerName === OWNER_NAME) {
        parts.push({ str: "[OWNER] ", style: { color: "#00CED1", fontWeight: "bold" } });
    }
    if (playerHasVip[playerId]) {
        parts.push({ str: "[VIP] ", style: { color: "#FFD700", fontWeight: "bold" } });
    }
    parts.push({ str: playerName, style: { color: "white", fontWeight: "bold" } });
    api.setTargetedPlayerSettingForEveryone(playerId, "nameTagInfo", {
        backgroundColor: "rgba(0,0,0,0.65)",
        content: parts
    }, true);
}
function loadPlayer(playerId) {
    let loadedGold = 1;
    let loadedHasOgAura = false;
    let loadedAuraActive = false;
    let loadedDoubleIncome = false;
    let loadedHasVip = false;
    const savedSlot = api.getMoonstoneChestItemSlot(playerId, 34);
    if (savedSlot && savedSlot.attributes && savedSlot.attributes.customDescription) {
        try {
            const parsed = JSON.parse(savedSlot.attributes.customDescription);
            if (typeof parsed.gold === "number") loadedGold = parsed.gold;
            if (parsed.hasOgAura) loadedHasOgAura = true;
            if (parsed.auraActive) loadedAuraActive = true;
            if (parsed.doubleIncome) loadedDoubleIncome = true;
            if (parsed.hasVip) loadedHasVip = true;
        } catch (e) { }
    }
    const invIncome = getInventoryIncomePerSec(playerId);
    if (loadedGold < 1 && invIncome <= Z) {
        loadedGold = 1;
    }
    playerGold[playerId] = loadedGold;
    playerHasOgAura[playerId] = loadedHasOgAura;
    playerAuraActive[playerId] = loadedAuraActive;
    playerDoubleIncome[playerId] = loadedDoubleIncome;
    playerHasVip[playerId] = loadedHasVip;
    applyNametag(playerId);
    saveAndRefreshUI(playerId);
    function startMutationEvent(mutObj, durationSec) {
        activeMutationEvent = mutObj;
        eventSecondsLeft = durationSec;
        refreshAllSidebars();
        api.broadcastMessage(new Array(
            {
                str: mutObj.name + " Event! Blocks can spawn with a " + mutObj.name + " mutation!",
                style: { color: mutObj.bannerColor, fontWeight: "bold" }
            }
        ));
    }

    onPlayerJoin = (playerId) => {
        loadPlayer(playerId);
    };

    for (const pId of api.getPlayerIds()) {
        loadPlayer(pId);
    }

    onPlayerChat = (playerId, msg) => {
        const senderName = api.getEntityName(playerId);
        const trimmed = msg.trim();

        if (trimmed.startsWith("!")) {
            const parts = trimmed.split(/\s+/);
            const cmd = parts.at(Z).toLowerCase();

            if (cmd === "!aura") {
                if (!playerHasOgAura[playerId] && !ADMINS.includes(senderName)) {
                    api.sendMessage(playerId, new Array({ str: "Buy an OG Lucky Block first to unlock the OG aura!", style: { color: "#FF5555" } }));
                    return false;
                }
                playerAuraActive[playerId] = true;
                saveAndRefreshUI(playerId);
                api.sendMessage(playerId, new Array({ str: "OG Aura activated! Use !Disable to turn it off.", style: { color: "#FFD700", fontWeight: "bold" } }));
                return false;
            }

            if (cmd === "!disable") {
                playerAuraActive[playerId] = false;
                saveAndRefreshUI(playerId);
                api.sendMessage(playerId, new Array({ str: "OG Aura disabled.", style: { color: "#AAAAAA" } }));
                return false;
            }

            if (ADMINS.includes(senderName)) {
                if (cmd === "!shadow") {
                    const shadowMut = EVENT_MUTATIONS.find(m => m.id === "shadow");
                    if (shadowMut) startMutationEvent(shadowMut, EVENT_DURATION_SEC);
                    return false;
                }

                if (cmd === "!candy") {
                    const candyMut = EVENT_MUTATIONS.find(m => m.id === "candy");
                    if (candyMut) startMutationEvent(candyMut, EVENT_DURATION_SEC);
                    return false;
                }

                if (cmd === "!magma") {
                    const magmaMut = EVENT_MUTATIONS.find(m => m.id === "magma");
                    if (magmaMut) startMutationEvent(magmaMut, EVENT_DURATION_SEC);
                    return false;
                }

                if (cmd === "!help") {
                    api.sendMessage(playerId, new Array(
                        { str: "=== ADMIN COMMANDS ===\n", style: { color: "#00CED1", fontWeight: "bold" } },
                        { str: "!spawn [xN] [Mutation] <block> ", style: { color: "#FFD700", fontWeight: "bold" } },
                        { str: "- Spawn blocks (e.g. !spawn Shadow Obsidian, !spawn x5 H4CK3R)\n", style: { color: "#FFFFFF" } },
                        { str: "!shadow / !candy / !magma ", style: { color: "#FFD700", fontWeight: "bold" } },
                        { str: "- Start that Mutation Event for 10 minutes\n", style: { color: "#FFFFFF" } },
                        { str: "!setmoney [player] <amount> ", style: { color: "#FFD700", fontWeight: "bold" } },
                        { str: "- Set Gold for yourself or another player\n", style: { color: "#FFFFFF" } },
                        { str: "!luck <amount> ", style: { color: "#FFD700", fontWeight: "bold" } },
                        { str: "- Set Server Luck multiplier\n", style: { color: "#FFFFFF" } },
                        { str: "!blocks ", style: { color: "#FFD700", fontWeight: "bold" } },
                        { str: "- List every block, price, and income in the game\n", style: { color: "#FFFFFF" } },
                        { str: "!reset ", style: { color: "#FFD700", fontWeight: "bold" } },
                        { str: "- Clear all blocks on the belt and reset spawn timer\n", style: { color: "#FFFFFF" } },
                        { str: "!help ", style: { color: "#FFD700", fontWeight: "bold" } },
                        { str: "- Show this admin command list", style: { color: "#FFFFFF" } }
                    ));
                    return false;
                }

                if (cmd === "!reset") {
                    for (const entry of conveyorBlocks) {
                        try { api.deleteMeshEntity(entry.id); } catch (e) { }
                        if (entry.crownId) {
                            try { api.deleteMeshEntity(entry.crownId); } catch (e) { }
                        }
                        if (entry.mutBarId) {
                            try { api.deleteMeshEntity(entry.mutBarId); } catch (e) { }
                        }
                    }
                    conveyorBlocks = new Array();
                    spawnQueue = new Array();
                    spawnTimer = SPAWN_EVERY;
                    cleanupBeltArea();
                    api.broadcastMessage(new Array(
                        { str: "The conveyor belt has been reset by an Admin!", style: { color: "#FFAA00", fontWeight: "bold" } }
                    ));
                    return false;
                }

                if (cmd === "!luck") {
                    if (parts.length < 2) {
                        api.sendMessage(playerId, "Current Server Luck is x" + serverLuck + ". Usage: !luck <number>");
                        return false;
                    }
                    const val = parseFloat(parts.at(1).replace(/^x/i, ""));
                    if (isNaN(val) || val < 1) return false;
                    serverLuck = Number(val.toFixed(2));
                    luckSecondsLeft = serverLuck > 1 ? LUCK_DURATION_SEC : Z;
                    refreshAllSidebars();

                    const msgParts = new Array(
                        { str: "Server Luck has been set to ", style: { color: "#55AAFF", fontWeight: "bold" } }
                    );
                    const luckParts = getLuckStyledParts(serverLuck);
                    for (const p of luckParts) msgParts.push(p);
                    if (serverLuck > 1) {
                        msgParts.push({ str: " for 30:00!", style: { color: "#55AAFF", fontWeight: "bold" } });
                    } else {
                        msgParts.push({ str: "!", style: { color: "#55AAFF", fontWeight: "bold" } });
                    }

                    api.broadcastMessage(msgParts);
                    return false;
                }

                if (cmd === "!blocks" || cmd === "!ranks") {
                    api.sendMessage(playerId, new Array({ str: "=== ALL BLOCKS IN THE GAME ===", style: { color: "#FFD700", fontWeight: "bold" } }));
                    for (const tier of RARITY_POOLS) {
                        const rColor = RARITY_COLORS[tier.rarity] || "#FFFFFF";
                        api.sendMessage(playerId, new Array({ str: "[" + tier.rarity + "]", style: { color: rColor, fontWeight: "bold" } }));
                        for (const item of tier.pool) {
                            const title = item.displayTitle ? (item.displayTitle + " (" + item.blockName + ")") : item.blockName;
                            const costText = item.costLabel || (formatGold(item.cost) + " Gold");
                            const incText = formatGold(getBlockIncomePerSec(item, playerId, null)) + " Gold/s";
                            api.sendMessage(playerId, new Array(
                                { str: " - " + title + " ", style: { color: "#FFFFFF" } },
                                { str: "(" + costText + " | " + incText + ")", style: { color: "#AAAAAA" } }
                            ));
                        }
                    }
                    return false;
                }

                if (cmd === "!spawn") {
                    if (parts.length < 2) return false;

                    let count = 1;
                    let idx = 1;
                    const multMatch = parts.at(idx).match(/^(?:x(\d+)|(\d+)x)$/i);

                    if (multMatch) {
                        count = Math.max(1, Math.min(50, parseInt(multMatch.at(1) || multMatch.at(2), 10)));
                        idx++;
                    }

                    let forcedMut = null;
                    if (idx < parts.length) {
                        const maybeMut = findMutationByName(parts.at(idx));
                        if (maybeMut && idx + 1 < parts.length) {
                            forcedMut = maybeMut;
                            idx++;
                        }
                    }

                    const targetName = parts.slice(idx).join(" ");
                    if (!targetName) return false;

                    const found = findBlockEntry(targetName);
                    if (!found) return false;

                    for (let i = Z; i < count; i++) {
                        spawnQueue.push({ rarity: found.rarity, item: found.item, mutation: forcedMut });
                    }
                    return false;
                }

                if (cmd === "!setmoney") {
                    if (parts.length === 2) {
                        const amount = parseFloat(parts.at(1));
                        if (isNaN(amount)) return false;
                        playerGold[playerId] = Number(amount.toFixed(2));
                        saveAndRefreshUI(playerId);
                        api.sendMessage(playerId, "Set your Gold to " + formatGold(playerGold[playerId]) + "!");
                        return false;
                    } else if (parts.length >= 3) {
                        const targetPlayerName = parts.at(1);
                        const amount = parseFloat(parts.at(2));
                        if (isNaN(amount)) return false;

                        const targetId = api.getPlayerIds().find(
                            id => api.getEntityName(id).toLowerCase() === targetPlayerName.toLowerCase()
                        );
                        if (!targetId) return false;

                        playerGold[targetId] = Number(amount.toFixed(2));
                        saveAndRefreshUI(targetId);
                        api.sendMessage(playerId, "Set " + api.getEntityName(targetId) + "'s Gold to " + formatGold(playerGold[targetId]) + "!");
                        return false;
                    }
                    return false;
                }
            }
        }

        if (senderName === OWNER_NAME || playerHasVip[playerId]) {
            const chatParts = new Array();
            if (senderName === OWNER_NAME) {
                chatParts.push({ str: "[OWNER] ", style: { color: "#00CED1", fontWeight: "bold" } });
            }
            if (playerHasVip[playerId]) {
                chatParts.push({ str: "[VIP] ", style: { color: "#FFD700", fontWeight: "bold" } });
            }
            chatParts.push({ str: senderName + ": ", style: { color: "white" } });
            chatParts.push({ str: msg, style: { color: "white" } });
            api.broadcastMessage(chatParts);
            return false;
        }
    };

    function spawnBeltBlock(forcedRarity, forcedBlock, forcedMutation) {
        let rarityName = forcedRarity;
        let chosenBlock = forcedBlock;
        let mutation = forcedMutation !== undefined ? forcedMutation : rollMutation();

        if (!rarityName || !chosenBlock) {
            const chosenRarity = pickRarityWithLuck();
            rarityName = chosenRarity.rarity;
            chosenBlock = pickWeighted(chosenRarity.pool, "weight");
        }

        const rarityColor = RARITY_COLORS[rarityName] || "#FFFFFF";
        const costText = chosenBlock.costLabel || (formatGold(chosenBlock.cost) + " Gold");
        const mutIncomePerSec = getBlockIncomePerSec(chosenBlock, null, mutation);
        const incomeText = formatGold(mutIncomePerSec) + " Gold/s";
        const displayTitle = chosenBlock.displayTitle || chosenBlock.blockName;
        const mutPrefix = mutation ? ("[" + mutation.name + "] ") : "";
        const plainLabel = mutPrefix + displayTitle + " [" + rarityName + "] [" + incomeText + "] [" + costText + "]";

        const sx = SPAWN_POS.at(Z);
        const sy = chosenBlock.isItzMixPerson ? 0.1 : SPAWN_POS.at(1);
        const sz = SPAWN_POS.at(2);
        let entityId = null;
        if (chosenBlock.isItzMixPerson) {
            entityId = api.attemptCreateMeshEntity(
                "Person",
                {
                    size: 0.9,
                    hideDist: 40,
                    textures: {
                        skin: "skin_0_12",
                        head: "head_14_2",
                        body: "body_30_0",
                        shoes: "shoes_0_0",
                        hat: "hat_28_0",
                        eyes: "eyes_0_0",
                        hands: "hands_0",
                        legs: "legs_26_0"
                    },
                    meshOffset: new Array(Z, Z, Z),
                    pose: "standing"
                },
                plainLabel
            );
            if (entityId) {
                const yaw = Math.atan2(DESPAWN_POS.at(Z) - sx, DESPAWN_POS.at(2) - sz);
                try { api.setEntityRotation(entityId, Z, yaw, Z); } catch (e) { }
            }
        } else {
            entityId = api.attemptCreateMeshEntity(
                "BloxdBlock",
                { blockName: chosenBlock.blockName, size: new Array(0.75, 0.75, 0.75) },
                plainLabel
            );
        }
        if (!entityId) return;
        api.setPosition(entityId, sx, sy, sz);
        api.setTargetedPlayerSettingForEveryone(entityId, "interactable", true);
        api.setTargetedPlayerSettingForEveryone(entityId, "interactionPrompt", "Buy " + plainLabel);
        const tagParts = new Array();
        if (chosenBlock.superBadge) {
            tagParts.push({ icon: "super", style: { color: "#FFE033" } });
            tagParts.push({ str: " " });
        }
        if (chosenBlock.hyperIcon) {
            tagParts.push({ icon: "hyper", style: { color: "#D580FF" } });
            tagParts.push({ str: " " });
        }
        if (chosenBlock.rainbowTag) {
            const rbParts = buildRainbowTextParts(displayTitle + " ");
            for (const p of rbParts) tagParts.push(p);
        } else if (chosenBlock.hackerTag) {
            const hkParts = buildHackerTextParts(displayTitle + " ");
            for (const p of hkParts) tagParts.push(p);
        } else {
            tagParts.push({ str: displayTitle + " ", style: { color: "white", fontWeight: "bold" } });
        }
        tagParts.push({ str: "[" + rarityName + "] ", style: { color: rarityColor, fontWeight: "bold" } });
        tagParts.push({ str: "[" + incomeText + "] ", style: { color: "#55FF55", fontWeight: "bold" } });
        tagParts.push({ str: "[" + costText + "]", style: { color: "#FFD700", fontWeight: "bold" } });
        api.setTargetedPlayerSettingForEveryone(entityId, "nameTagInfo", {
            backgroundColor: chosenBlock.glowTag ? "rgba(255, 235, 120, 0.28)" : "rgba(0, 0, 0, 0.6)",
            content: tagParts
        }, true);
        let crownId = null;
        if (chosenBlock.crownHatTex) {
            crownId = createFloatingCrownEntity(sx, sy + 0.38, sz, chosenBlock.crownHatTex);
        }
        let mutBarId = null;
        const mutBarOffsetY = chosenBlock.isItzMixPerson ? 1.56 : (chosenBlock.crownHatTex ? 0.66 : 0.36);
        if (mutation) {
            const baseTextLen = displayTitle.length + rarityName.length + incomeText.length + costText.length + 8;
            mutBarId = createMutationBarEntity(sx, sy + mutBarOffsetY, sz, mutation, baseTextLen);
        }
        if (chosenBlock.auraTheme === "itzmix") {
            playItzMixSpawnBurst(sx, sy + 0.5, sz);
        } else if (chosenBlock.auraTheme === "dev") {
            playDevSpawnBurst(sx, sy + 0.5, sz);
        } else if (chosenBlock.auraTheme === "hacker") {
            playHackerSpawnBurst(sx, sy + 0.5, sz);
        } else if (chosenBlock.ogAura) {
            playOgSpawnBurst(sx, sy + 0.4, sz);
        } else if (chosenBlock.limitedAura) {
            playLimitedSpawnBurst(sx, sy + 0.4, sz);
        } else if (chosenBlock.secretAura) {
            playSecretSpawnBurst(sx, sy + 0.4, sz);
        } else if (chosenBlock.auraTheme) {
            playAdminSpawnBurst(sx, sy + 0.5, sz, chosenBlock.auraTheme);
        }
        if (rarityName === "Admin") {
            api.broadcastMessage(new Array(
                { str: "An Admin Block has Spawned!", style: { color: "#00CED1", fontWeight: "bold" } }
            ));
        } else if (rarityName === "OG") {
            api.broadcastMessage(new Array(
                { str: "An OG Block has Spawned!", style: { color: "#FFE033", fontWeight: "bold" } }
            ));
        } else if (rarityName === "Limited") {
            broadcastLimitedGradientMessage("A Limited Block has Spawned!");
        } else if (rarityName === "Secret") {
            api.broadcastMessage(new Array(
                { str: "A Secret Block has Spawned!", style: { color: "#9933FF", fontWeight: "bold" } }
            ));
        }
        conveyorBlocks.push({
            id: entityId,
            crownId: crownId,
            mutBarId: mutBarId,
            mutBarOffsetY: mutBarOffsetY,
            mutation: mutation,
            item: chosenBlock
        });
    }
    onPlayerAltAction = (playerId, x, y, z, block, targetEId) => {
        const index = conveyorBlocks.findIndex(b => b.id === targetEId);
        if (index === -1) return;
        const entry = conveyorBlocks[index];
        const item = entry.item;
        const mutation = entry.mutation;
        const currentGold = playerGold[playerId] || Z;
        const costText = item.costLabel || (formatGold(item.cost) + " Gold");
        const displayTitle = item.displayTitle || item.blockName;
        const fullItemName = mutation ? ("[" + mutation.name + "] " + displayTitle) : displayTitle;
        if (currentGold < item.cost) {
            api.sendMessage(playerId, "You need " + formatGold(item.cost) + " Gold to buy " + fullItemName + "!");
            return;
        }
        playerGold[playerId] = Number((currentGold - item.cost).toFixed(2));
        if (item.grantsDoubleIncome) {
            playerDoubleIncome[playerId] = true;
            api.sendMessage(playerId, new Array(
                { str: "X2 Money Income for purchasing the best OG !", style: { color: "#55FF55", fontWeight: "bold" } }
            ));
        }
        if (item.unlocksOgAura) {
            playerHasOgAura[playerId] = true;
            api.sendMessage(playerId, new Array(
                { str: "OG Aura also unlocked, use !Aura to activate and !Disable to disable.", style: { color: "#FFD700", fontWeight: "bold" } }
            ));
        }
        if (item.grantsVip) {
            playerHasVip[playerId] = true;
            applyNametag(playerId);
            api.sendMessage(playerId, new Array(
                { str: "You unlocked the [VIP] tag for purchasing ItzMix!", style: { color: "#FFD700", fontWeight: "bold" } }
            ));
        }
        const incomePerSec = getBlockIncomePerSec(item, playerId, mutation);
        api.giveItem(playerId, item.blockName, 1, {
            customDisplayName: fullItemName,
            customDescription: "Generates " + formatGold(incomePerSec) + " Gold/s while in your inventory!"
        });
        api.deleteMeshEntity(targetEId);
        if (entry.crownId) {
            try { api.deleteMeshEntity(entry.crownId); } catch (e) { }
        }
        if (entry.mutBarId) {
            try { api.deleteMeshEntity(entry.mutBarId); } catch (e) { }
        }
        conveyorBlocks.splice(index, 1);
        saveAndRefreshUI(playerId);
        api.sendMessage(playerId, "Purchased " + fullItemName + " (" + costText + ")!");
    };
    tick = () => {
        const now = api.now();
        const dt = Math.min(0.2, (now - lastTickTime) / 1000);
        lastTickTime = now;
        spawnTimer += dt;
        if (spawnTimer >= SPAWN_EVERY) {
            spawnTimer = Z;
            if (spawnQueue.length > Z) {
                const nextQueued = spawnQueue.shift();
                spawnBeltBlock(nextQueued.rarity, nextQueued.item, nextQueued.mutation);
            } else {
                spawnBeltBlock();
            }
        }
        auraTimer += dt;
        if (auraTimer >= 0.08) {
            auraTimer = Z;
            if (activeMutationEvent && eventSecondsLeft > Z) {
                playEventSkyParticles();
            }
            for (const pId of api.getPlayerIds()) {
                if (playerAuraActive[pId]) {
                    const pPos = api.getPosition(pId);
                    if (pPos) {
                        playPlayerEquippedOgAura(pPos.at(Z), pPos.at(1), pPos.at(2));
                    }
                }
            }
            for (const entry of conveyorBlocks) {
                if (entry.item) {
                    const pos = api.getPosition(entry.id);
                    if (pos) {
                        if (entry.mutation) {
                            if (entry.mutation.isEvent) {
                                playEventMutationTrail(pos.at(Z), pos.at(1), pos.at(2), entry.mutation);
                            } else {
                                playMutationFaintGlow(pos.at(Z), pos.at(1), pos.at(2), entry.mutation);
                            }
                        }
                        if (entry.item.auraTheme === "itzmix") {
                            playItzMixOrbitAura(pos.at(Z), pos.at(1) + 0.55, pos.at(2));
                        } else if (entry.item.auraTheme === "dev") {
                            playDevUnderAura(pos.at(Z), pos.at(1), pos.at(2));
                        } else if (entry.item.auraTheme === "hacker") {
                            playHackerUnderAura(pos.at(Z), pos.at(1), pos.at(2));
                        } else if (entry.item.ogAura) {
                            playOgUnderAura(pos.at(Z), pos.at(1), pos.at(2));
                        } else if (entry.item.limitedAura) {
                            playLimitedUnderAura(pos.at(Z), pos.at(1), pos.at(2));
                        } else if (entry.item.secretAura) {
                            playSecretUnderAura(pos.at(Z), pos.at(1), pos.at(2));
                        } else if (entry.item.auraTheme) {
                            playAdminUnderAura(pos.at(Z), pos.at(1), pos.at(2), entry.item.auraTheme);
                        }
                    }
                }
            }
        }
        incomeTimer += dt;
        if (incomeTimer >= 1) {
            incomeTimer = Z;
            const nowDate = new Date(now);
            const estDate = new Date(nowDate.getTime() - 5 * 3600 * 1000);
            const min = estDate.getUTCMinutes();
            const sec = estDate.getUTCSeconds();
            if (min < 10) {
                const remHourlySec = (9 - min) * 60 + (60 - sec);
                if (!activeMutationEvent) {
                    const picked = EVENT_MUTATIONS.at(Math.floor(Math.random() * EVENT_MUTATIONS.length));
                    startMutationEvent(picked, remHourlySec);
                } else {
                    eventSecondsLeft -= 1;
                    if (eventSecondsLeft <= Z) {
                        activeMutationEvent = null;
                        eventSecondsLeft = Z;
                    }
                }
                secondsUntilNextEvent = (60 - min) * 60 - sec;
            } else {
                secondsUntilNextEvent = (60 - min) * 60 - sec;
                if (activeMutationEvent) {
                    eventSecondsLeft -= 1;
                    if (eventSecondsLeft <= Z) {
                        const endedName = activeMutationEvent.name;
                        activeMutationEvent = null;
                        eventSecondsLeft = Z;
                        api.broadcastMessage(new Array(
                            { str: endedName + " Event has ended!", style: { color: "#AAAAAA", fontWeight: "bold" } }
                        ));
                    }
                }
            }
            if (serverLuck > 1 && luckSecondsLeft > Z) {
                luckSecondsLeft -= 1;
                if (luckSecondsLeft <= Z) {
                    luckSecondsLeft = Z;
                    serverLuck = 1;
                    api.broadcastMessage(new Array(
                        { str: "Server Luck boost has expired! Luck is back to x1.", style: { color: "#AAAAAA", fontWeight: "bold" } }
                    ));
                }
            }
            for (const pId of api.getPlayerIds()) {
                const invIncome = getInventoryIncomePerSec(pId);
                if (invIncome > Z) {
                    playerGold[pId] = Number(((playerGold[pId] || Z) + invIncome).toFixed(2));
                }
                saveAndRefreshUI(pId);
            }
        }
        const dx = DESPAWN_POS.at(Z) - SPAWN_POS.at(Z);
        const dy = DESPAWN_POS.at(1) - SPAWN_POS.at(1);
        const dz = DESPAWN_POS.at(2) - SPAWN_POS.at(2);
        const totalDist = Math.hypot(dx, dy, dz) || 1;
        const stepX = (dx / totalDist) * MOVE_SPEED * dt;
        const stepY = (dy / totalDist) * MOVE_SPEED * dt;
        const stepZ = (dz / totalDist) * MOVE_SPEED * dt;
        for (let i = conveyorBlocks.length - 1; i >= Z; i--) {
            const entry = conveyorBlocks[i];
            const pos = api.getPosition(entry.id);
            if (!pos) {
                if (entry.crownId) {
                    try { api.deleteMeshEntity(entry.crownId); } catch (e) { }
                }
                if (entry.mutBarId) {
                    try { api.deleteMeshEntity(entry.mutBarId); } catch (e) { }
                }
                conveyorBlocks.splice(i, 1);
                continue;
            }
            const nextX = pos.at(Z) + stepX;
            const nextY = pos.at(1) + stepY;
            const nextZ = pos.at(2) + stepZ;
            const distFromStart = Math.hypot(nextX - SPAWN_POS.at(Z), nextY - SPAWN_POS.at(1), nextZ - SPAWN_POS.at(2));
            if (distFromStart >= totalDist) {
                api.deleteMeshEntity(entry.id);
                if (entry.crownId) {
                    try { api.deleteMeshEntity(entry.crownId); } catch (e) { }
                }
                if (entry.mutBarId) {
                    try { api.deleteMeshEntity(entry.mutBarId); } catch (e) { }
                }
                conveyorBlocks.splice(i, 1);
            } else {
                api.setPosition(entry.id, nextX, nextY, nextZ);
                if (entry.crownId) {
                    api.setPosition(entry.crownId, nextX, nextY + 0.38, nextZ);
                }
                if (entry.mutBarId) {
                    api.setPosition(entry.mutBarId, nextX, nextY + entry.mutBarOffsetY, nextZ);
                }
                if (entry.item && entry.item.isItzMixPerson) {
                    animatePersonWalk(entry.id, now);
                }
            }
        }
    };

