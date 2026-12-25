/* exported TicTacTranslations */
const TicTacTranslations = Object.freeze({
    fullscreen: { de: 'Vollbild', en: 'Full screen', tr: 'Tam ekran', es: 'Pantalla completa' },
    installApp: { de: 'Installieren', en: 'Install', tr: 'Yükle', es: 'Instalar' },
    fullscreenUnavailable: {
        de: 'Vollbild ist hier gesperrt.',
        en: 'Full screen unavailable.',
        tr: 'Tam ekran kullanılamıyor.',
        es: 'Pantalla completa no disponible.'
    },
    installUnavailable: {
        de: 'Offline-Installation nicht verfügbar.',
        en: 'Offline installation unavailable.',
        tr: 'Çevrimdışı kurulum kullanılamıyor.',
        es: 'Instalación sin conexión no disponible.'
    },
    computerName: { de: 'Computer', en: 'Computer', tr: 'Bilgisayar', es: 'Ordenador' },
    rememberSettings: {
        de: 'Spieloptionen beim Start merken',
        en: 'Remember options when starting a game',
        tr: 'Başlarken oyun seçeneklerimi hatırla',
        es: 'Recordar opciones al iniciar la partida'
    },
    musicTrack: {
        de: 'Musiktitel',
        en: 'Music track',
        tr: 'Müzik parçası',
        es: 'Pista de música'
    },
    win: {
        de: '🏆 Sieg',
        en: '🏆 Win',
        tr: '🏆 Galibiyet',
        es: '🏆 Victoria'
    },
    loss: {
        de: '💀 Niederlage',
        en: '💀 Loss',
        tr: '💀 Yenilgi',
        es: '💀 Derrota'
    },
    draw: {
        de: '🤝 Remis',
        en: '🤝 Draw',
        tr: '🤝 Beraberlik',
        es: '🤝 Empate'
    },
    demoBomb: {
        de: 'Die Bombe räumt die Nachbarfelder. Das X in der Mitte bleibt.',
        en: 'The bomb clears adjacent tiles. The X in the centre stays put.',
        tr: 'Bomba çevreyi temizler. Ortadaki X kalır.',
        es: 'La bomba despeja las casillas vecinas. La X central se queda.'
    },
    demoShield: {
        de: 'Der Schild wehrt den Angriff von O ab. Der gestrichelte Rand zeigt den verbrauchten Konter.',
        en: 'The shield counters O’s attack. Its dashed outline means the counter has been used.',
        tr: 'Kalkan O’nun saldırısını engeller. Kesik çizgi karşı hamlenin kullanıldığını gösterir.',
        es: 'El escudo bloquea el ataque de O. El borde discontinuo indica que se ha usado el bloqueo.'
    },
    demoSwap: {
        de: 'X tauscht mit O. Beide Symbole wechseln den Platz.',
        en: 'X and O trade places.',
        tr: 'X ile O yer değiştirir.',
        es: 'X y O cambian de sitio.'
    },
    demoWild: {
        de: 'Der Joker verwandelt das gegnerische O in ein X.',
        en: 'The wild card turns the opposing O into an X.',
        tr: 'Joker rakibin O’sunu X’e çevirir.',
        es: 'El comodín convierte la O rival en una X.'
    },
    demoShift: {
        de: 'O und X rücken in derselben Reihenfolge nach rechts.',
        en: 'O and X slide to the right in the same order.',
        tr: 'O ve X sıraları değişmeden sağa kayar.',
        es: 'O y X se desplazan a la derecha sin cambiar de orden.'
    },
    demoMirror: {
        de: 'Das X wird auf die gegenüberliegende Seite kopiert.',
        en: 'X is copied to the opposite side.',
        tr: 'X karşı tarafa kopyalanır.',
        es: 'La X se copia al lado opuesto.'
    },
    demoCorner: {
        de: 'X besetzt die Ecke und darf sofort ein zweites X setzen.',
        en: 'X claims a corner and immediately plays a second X.',
        tr: 'X köşeyi alır ve hemen bir X daha koyar.',
        es: 'X ocupa una esquina y coloca otra X de inmediato.'
    },
    gameMode: {
        de: 'Spielmodus',
        en: 'Game mode',
        tr: 'Oyun modu',
        es: 'Modo de juego'
    },
    computerMode: {
        de: 'Gegen Computer',
        en: 'Play against the computer',
        tr: 'Bilgisayara karşı',
        es: 'Contra el ordenador'
    },
    humanMode: {
        de: 'Mensch vs. Mensch',
        en: 'Two players',
        tr: 'İki oyuncu',
        es: 'Dos jugadores'
    },
    difficulty: {
        de: 'Schwierigkeitsgrad',
        en: 'Difficulty',
        tr: 'Zorluk',
        es: 'Dificultad'
    },
    easy: {
        de: 'Leicht',
        en: 'Easy',
        tr: 'Kolay',
        es: 'Fácil'
    },
    middle: {
        de: 'Mittel',
        en: 'Medium',
        tr: 'Orta',
        es: 'Media'
    },
    hard: {
        de: 'Schwer',
        en: 'Hard',
        tr: 'Zor',
        es: 'Difícil'
    },
    adaptive: {
        de: 'Lernende KI 🧠',
        en: 'Adaptive AI 🧠',
        tr: 'Öğrenen yapay zekâ 🧠',
        es: 'IA adaptativa 🧠'
    },
    memory: {
        de: '🧠 KI-Gedächtnis:',
        en: '🧠 AI memory:',
        tr: '🧠 Yapay zekâ belleği',
        es: '🧠 Memoria de la IA'
    },
    learnedPositions: {
        de: 'gelernte Stellungen',
        en: 'learned positions',
        tr: 'öğrenilen konum',
        es: 'posiciones aprendidas'
    },
    reset: {
        de: 'Zurücksetzen',
        en: 'Reset',
        tr: 'Sıfırla',
        es: 'Reiniciar'
    },
    boardSize: {
        de: 'Spielfeldgröße',
        en: 'Board size',
        tr: 'Tahta boyutu',
        es: 'Tamaño del tablero'
    },
    symbol: {
        de: 'Dein Symbol',
        en: 'Your symbol',
        tr: 'Sembolün',
        es: 'Tu símbolo'
    },
    fields: {
        de: 'Spezialfelder',
        en: 'Special tiles',
        tr: 'Özel kareler',
        es: 'Casillas especiales'
    },
    fieldsToggle: {
        de: 'Spezialfelder im Spiel verwenden',
        en: 'Use special tiles',
        tr: 'Özel kareleri kullan',
        es: 'Usar casillas especiales'
    },
    allFields: {
        de: 'Alle acht Feldtypen',
        en: 'All eight tile types',
        tr: 'Sekiz türün tümü',
        es: 'Los ocho tipos'
    },
    initialSummary: {
        de: '0 von 8 Feldtypen aktiv',
        en: '0 of 8 tile types enabled',
        tr: '0 / 8 tür etkin',
        es: '0 de 8 tipos activos'
    },
    presets: {
        de: 'Voreinstellungen für Spezialfelder',
        en: 'Special tile presets',
        tr: 'Hazır seçenekler',
        es: 'Combinaciones'
    },
    classicHint: {
        de: 'Nur Eckfelder, ohne Comeback',
        en: 'Corners only, no comeback',
        tr: 'Sadece köşeler, geri dönüş yok',
        es: 'Solo esquinas, sin remontada'
    },
    classic: {
        de: 'Nur Eckfelder',
        en: 'Corners only',
        tr: 'Sadece köşeler',
        es: 'Solo esquinas'
    },
    tacticHint: {
        de: 'Schild, Tausch, Joker und Shift, ohne Comeback',
        en: 'Shield, swap, wild and shift, no comeback',
        tr: 'Kalkan, takas, joker ve kaydırma, geri dönüş yok',
        es: 'Escudo, intercambio, comodín y desplazamiento, sin remontada'
    },
    tactic: {
        de: 'Taktik-Mix',
        en: 'Tactical mix',
        tr: 'Taktik karışım',
        es: 'Mezcla táctica'
    },
    chaosHint: {
        de: 'Alle acht Feldtypen und Comeback',
        en: 'All eight tile types and comeback',
        tr: 'Sekiz tür ve geri dönüş',
        es: 'Ocho tipos y remontada'
    },
    chaos: {
        de: 'Alles + Comeback',
        en: 'All + comeback',
        tr: 'Tümü + geri dönüş',
        es: 'Todo + remontada'
    },
    fieldRules: {
        de: 'Die Eckfelder sind automatisch dabei. Auf 3×3 werden bei mehr als fünf gewählten Typen pro Runde fünf ausgelost. Comeback ist eine eigene Spielregel.',
        en: 'Corners are included automatically. On a 3×3 board, if you select more than five types, five are drawn each round. Comeback is a separate rule.',
        tr: 'Köşeler otomatik eklenir. 3×3 tahtada beşten fazla tür seçersen her turda rastgele beşi kullanılır. Geri dönüş ayrı bir kuraldır.',
        es: 'Las esquinas se incluyen automáticamente. Si eliges más de cinco tipos en un tablero de 3×3, se sortean cinco por ronda. La remontada es independiente.'
    },
    bombs: {
        de: 'Bombenfelder',
        en: 'Bombs',
        tr: 'Bombalar',
        es: 'Bombas'
    },
    bombPrefix: {
        de: 'Entfernt mit',
        en: 'A',
        tr: 'Bomba',
        es: 'Hay un'
    },
    bombDescription: {
        de: 'Chance benachbarte, ungeschützte Symbole im 3×3-Umfeld.',
        en: 'chance to clear unprotected symbols next to the bomb, including diagonals.',
        tr: 'olasılıkla çaprazlar dahil korumasız komşu sembolleri siler.',
        es: 'de probabilidad de eliminar símbolos vecinos sin protección, incluidas las diagonales.'
    },
    shields: {
        de: 'Schildfelder',
        en: 'Shields',
        tr: 'Kalkanlar',
        es: 'Escudos'
    },
    shieldDescription: {
        de: 'Schützt das Feld bis zum Rundenende und wehrt einmal einen gegnerischen Effekt ab.',
        en: 'Protects this tile until the end of the round and counters one opposing effect.',
        tr: 'Kareyi tur bitene kadar korur ve bir rakip etkisini engeller.',
        es: 'Protege la casilla hasta el final de la ronda y bloquea un efecto rival.'
    },
    swaps: {
        de: 'Tauschfelder',
        en: 'Swaps',
        tr: 'Takaslar',
        es: 'Intercambios'
    },
    swapDescription: {
        de: 'Tauscht dein Symbol mit einem ungeschützten gegnerischen Symbol deiner Wahl.',
        en: 'Swap your symbol with an unprotected opposing symbol of your choice.',
        tr: 'Sembolün ile seçtiğin korumasız rakip sembolünün yerini değiştir.',
        es: 'Cambia tu símbolo por un símbolo rival sin protección que elijas.'
    },
    wildCards: {
        de: 'Jokerfelder',
        en: 'Wild cards',
        tr: 'Jokerler',
        es: 'Comodines'
    },
    wildPrefix: {
        de: 'Wandelt mit',
        en: 'A',
        tr: 'Joker',
        es: 'Hay un'
    },
    wildDescription: {
        de: 'Chance ein ungeschütztes gegnerisches Symbol in deins um.',
        en: 'chance to claim an unprotected opposing tile.',
        tr: 'olasılıkla korumasız bir rakip karesini ele geçirir.',
        es: 'de probabilidad de capturar una casilla rival sin protección.'
    },
    crosses: {
        de: 'Kreuzfelder',
        en: 'Crosses',
        tr: 'Artılar',
        es: 'Cruces'
    },
    directionPrefix: {
        de: 'Besetzt mit',
        en: 'An',
        tr: 'Bu kare',
        es: 'Hay un'
    },
    crossDescription: {
        de: 'Chance freie Nachbarfelder in Kreuzform. Am Rand kann der Effekt abprallen.',
        en: 'chance to fill empty adjacent tiles in a cross. The effect can bounce off an edge.',
        tr: 'olasılıkla boş komşuları artı şeklinde doldurur. Etki kenardan sekebilir.',
        es: 'de probabilidad de ocupar casillas libres en cruz. El efecto puede rebotar.'
    },
    diagonals: {
        de: 'Diagonalfelder',
        en: 'Diagonals',
        tr: 'Çaprazlar',
        es: 'Diagonales'
    },
    diagonalDescription: {
        de: 'Chance freie diagonale Nachbarfelder. Am Rand kann der Effekt abprallen.',
        en: 'chance to fill empty diagonal neighbours. The effect can bounce off an edge.',
        tr: 'olasılıkla boş çapraz komşuları doldurur. Etki kenardan sekebilir.',
        es: 'de probabilidad de ocupar casillas diagonales libres. El efecto puede rebotar.'
    },
    shifts: {
        de: 'Shift-Felder',
        en: 'Shifts',
        tr: 'Kaydırmalar',
        es: 'Desplazamientos'
    },
    shiftPrefix: {
        de: 'Schiebt mit',
        en: 'An',
        tr: 'Kaydırma',
        es: 'Hay un'
    },
    shiftDescription: {
        de: 'Chance die ungeschützten Symbole der Reihe nach rechts.',
        en: 'chance to pack unprotected symbols to the right of the row.',
        tr: 'olasılıkla satırdaki korumasız sembolleri sağa iter.',
        es: 'de probabilidad de agrupar a la derecha los símbolos sin protección de la fila.'
    },
    mirrors: {
        de: 'Spiegelfelder',
        en: 'Mirrors',
        tr: 'Aynalar',
        es: 'Espejos'
    },
    mirrorPrefix: {
        de: 'Kopiert dein Symbol mit',
        en: 'A',
        tr: 'Ayna',
        es: 'Hay un'
    },
    mirrorDescription: {
        de: 'Chance auf das freie, gegenüberliegende Spiegelfeld.',
        en: 'chance to copy your symbol to the empty tile opposite the centre.',
        tr: 'olasılıkla sembolünü merkezin karşısındaki boş kareye kopyalar.',
        es: 'de probabilidad de copiar tu símbolo en la casilla libre opuesta al centro.'
    },
    optionalRule: {
        de: 'Optionale Spielregel',
        en: 'Optional rule',
        tr: 'İsteğe bağlı kural',
        es: 'Regla opcional'
    },
    comeback: {
        de: 'Comeback-Mechanismus',
        en: 'Comeback',
        tr: 'Geri dönüş',
        es: 'Remontada'
    },
    comebackDescription: {
        de: 'Fügt unter bestimmten Spielständen zusätzliche Spezialfelder hinzu.',
        en: 'Adds more special tiles in certain game situations.',
        tr: 'Belirli durumlarda yeni özel kareler ekler.',
        es: 'Añade casillas especiales en determinadas situaciones.'
    },
    playerNames: {
        de: 'Spielernamen',
        en: 'Player names',
        tr: 'Oyuncu adları',
        es: 'Nombres'
    },
    playerOne: {
        de: 'Spieler 1',
        en: 'Player 1',
        tr: 'Oyuncu 1',
        es: 'Jugador 1'
    },
    playerTwo: {
        de: 'Spieler 2',
        en: 'Player 2',
        tr: 'Oyuncu 2',
        es: 'Jugador 2'
    },
    play: {
        de: 'Starte das Spiel',
        en: 'Start game',
        tr: 'Oyuna başla',
        es: 'Jugar'
    },
    initialTurn: {
        de: 'Dein Zug (X)',
        en: 'Your turn (X)',
        tr: 'Sıra sende (X)',
        es: 'Tu turno (X)'
    },
    board: {
        de: 'Spielfeld',
        en: 'Board',
        tr: 'Oyun tahtası',
        es: 'Tablero'
    },
    keyboard: {
        de: 'Tastatur: Pfeiltasten zum Auswählen, Enter oder Leertaste zum Setzen.',
        en: 'Use the arrow keys to move and Enter or Space to place a symbol.',
        tr: 'Ok tuşlarıyla ilerle. Sembolünü koymak için Enter veya boşluk tuşuna bas.',
        es: 'Muévete con las flechas y coloca tu símbolo con Intro o Espacio.'
    },
    restart: {
        de: 'Neues Spiel',
        en: 'New round',
        tr: 'Yeni tur',
        es: 'Nueva ronda'
    },
    menu: {
        de: 'Zurück zum Menü',
        en: 'Back to menu',
        tr: 'Menüye dön',
        es: 'Volver al menú'
    },
    legend: {
        de: 'Legende',
        en: 'Legend',
        tr: 'Kare rehberi',
        es: 'Leyenda'
    },
    welcome: {
        de: 'Willkommen bei Tic-Tac-Wars!',
        en: 'Welcome to Tic-Tac-Wars!',
        tr: 'Tic-Tac-Wars’a hoş geldin!',
        es: '¡Te damos la bienvenida a Tic-Tac-Wars!'
    },
    intro: {
        de: 'Dieses Tutorial erklärt dir die Grundlagen und Besonderheiten des Spiels.',
        en: 'This tutorial covers the rules and special features.',
        tr: 'Bu rehber kuralları ve özel özellikleri açıklar.',
        es: 'Este tutorial explica las reglas y las funciones especiales.'
    },
    rules: {
        de: 'Grundregeln',
        en: 'Basic rules',
        tr: 'Temel kurallar',
        es: 'Reglas básicas'
    },
    rulesText: {
        de: 'Tic-Tac-Wars ist eine erweiterte Version des klassischen Tic-Tac-Toe. Ziel ist es, eine Reihe deiner Symbole zu bilden.',
        en: 'Tic-Tac-Wars builds on classic tic-tac-toe. Complete a row, column or diagonal with your own symbols to win.',
        tr: 'Tic-Tac-Wars klasik XOX oyununa dayanır. Kazanmak için bir satır, sütun ya da çaprazı kendi sembolünle doldur.',
        es: 'Tic-Tac-Wars se basa en el tres en raya. Completa una fila, columna o diagonal con tu símbolo para ganar.'
    },
    lines: {
        de: 'Bei 3x3-Feldern benötigst du 3 in einer Reihe, bei 5x5-Feldern 5 in einer Reihe und bei 7x7-Feldern 7 in einer Reihe.',
        en: 'You need 3 in a row on a 3×3 board, 5 on a 5×5 board and 7 on a 7×7 board.',
        tr: '3×3 tahtada 3, 5×5 tahtada 5, 7×7 tahtada 7 sembolü aynı hizaya getir.',
        es: 'Alinea 3 símbolos en 3×3, 5 en 5×5 y 7 en 7×7.'
    },
    firstMove: {
        de: 'Spielbeginn',
        en: 'First move',
        tr: 'İlk hamle',
        es: 'Primer turno'
    },
    firstMovePrefix: {
        de: 'Zu Beginn jedes Spiels wird per Zufall (',
        en: 'The first player is chosen at random (',
        tr: 'İlk oyuncu rastgele seçilir (',
        es: 'Se sortea quién empieza ('
    },
    firstMoveSuffix: {
        de: ') bestimmt, welcher Spieler oder ob der Computer den ersten Zug macht.',
        en: ' chance for player one).',
        tr: ' ilk oyuncunun başlama olasılığıdır).',
        es: ' de probabilidad para el primer jugador).'
    },
    tutorialFields: {
        de: 'Spezielle Felder',
        en: 'Special tiles',
        tr: 'Özel kareler',
        es: 'Casillas especiales'
    },
    tutorialFieldsText: {
        de: 'Tic-Tac-Wars bietet verschiedene Spezialfelder, die das Spiel strategischer und spannender machen:',
        en: 'Special tiles give you new ways to attack and defend.',
        tr: 'Özel kareler yeni saldırı ve savunma yolları sunar.',
        es: 'Las casillas especiales ofrecen nuevas formas de atacar y defender.'
    },
    tutorialBomb: {
        de: 'Bombenfelder zünden mit',
        en: 'Bombs have a',
        tr: 'Bombalar',
        es: 'Las bombas tienen un'
    },
    tutorialBombText: {
        de: 'Chance und entfernen alle ungeschützten Symbole im 3x3-Umfeld.',
        en: 'chance to clear all unprotected symbols around them, including diagonals.',
        tr: 'olasılıkla çaprazlar dahil tüm korumasız komşu sembolleri siler.',
        es: 'de probabilidad de eliminar todos los símbolos vecinos sin protección, incluidas las diagonales.'
    },
    tutorialShieldText: {
        de: 'Jedes Schild schützt sein Feld bis zum Rundenende vor Bomben, Tausch, Joker und Shift. Zusätzlich wehrt es einmal einen gegnerischen Spezialeffekt ab. Das älteste bereite Schild kontert zuerst. Ecken und andere Schilde lösen keinen Konter aus.',
        en: 'A shield protects its tile from bombs, swaps, wild cards and shifts for the whole round. It also counters one opposing effect. The oldest available shield goes first. Corners and other shields do not trigger a counter.',
        tr: 'Kalkan kareyi tur boyunca bomba, takas, joker ve kaydırmadan korur. Ayrıca bir rakip etkisini engeller. Önce en eski hazır kalkan kullanılır. Köşeler ve diğer kalkanlar karşı hamle tetiklemez.',
        es: 'El escudo protege la casilla de bombas, intercambios, comodines y desplazamientos durante toda la ronda. También bloquea un efecto rival. Se usa primero el escudo disponible más antiguo. Las esquinas y otros escudos no activan el bloqueo.'
    },
    tutorialSwapText: {
        de: 'Tauschfelder ermöglichen es, zwei Felder auf dem Spielfeld miteinander zu tauschen.',
        en: 'Swap your symbol with an unprotected opposing symbol.',
        tr: 'Sembolün ile korumasız bir rakip sembolünün yerini değiştir.',
        es: 'Intercambia tu símbolo con uno rival sin protección.'
    },
    tutorialWild: {
        de: 'Jokerfelder übernehmen mit',
        en: 'Wild cards have a',
        tr: 'Jokerler',
        es: 'Los comodines tienen un'
    },
    tutorialWildText: {
        de: 'Chance ein ungeschütztes gegnerisches Feld und wandeln es in dein Symbol um.',
        en: 'chance to turn an unprotected opposing symbol into your own.',
        tr: 'olasılıkla korumasız bir rakip sembolünü seninkine çevirir.',
        es: 'de probabilidad de convertir un símbolo rival sin protección en el tuyo.'
    },
    tutorialCross: {
        de: 'Kreuzfelder besetzen mit',
        en: 'Crosses have an',
        tr: 'Artılar',
        es: 'Las cruces tienen un'
    },
    tutorialCrossText: {
        de: 'Chance die vier benachbarten freien Felder oben, unten, links und rechts. Am Rand kann der Effekt abprallen.',
        en: 'chance to fill empty neighbours above, below, left and right. The effect can bounce off an edge.',
        tr: 'olasılıkla üst, alt, sol ve sağdaki boş kareleri doldurur. Etki kenardan sekebilir.',
        es: 'de probabilidad de ocupar casillas libres arriba, abajo, a izquierda y a derecha. El efecto puede rebotar.'
    },
    tutorialDiagonal: {
        de: 'Diagonalfelder besetzen mit',
        en: 'Diagonals have an',
        tr: 'Çaprazlar',
        es: 'Las diagonales tienen un'
    },
    tutorialDiagonalText: {
        de: 'Chance die vier diagonal benachbarten freien Felder. Am Rand kann der Effekt abprallen.',
        en: 'chance to fill four empty diagonal neighbours. The effect can bounce off an edge.',
        tr: 'olasılıkla dört boş çapraz komşuyu doldurur. Etki kenardan sekebilir.',
        es: 'de probabilidad de ocupar las cuatro diagonales libres. El efecto puede rebotar.'
    },
    tutorialShift: {
        de: 'Shift-Felder schieben mit',
        en: 'Shifts have an',
        tr: 'Kaydırma',
        es: 'Los desplazamientos tienen un'
    },
    tutorialShiftText: {
        de: 'Chance alle ungeschützten Symbole der aktuellen Reihe nach rechts zusammen. Schildfelder wirken als feste Blocker.',
        en: 'chance to pack unprotected symbols to the right of the row. Shields act as barriers.',
        tr: 'olasılıkla korumasız sembolleri sağa iter. Kalkanlar engel oluşturur.',
        es: 'de probabilidad de agrupar los símbolos sin protección a la derecha. Los escudos son barreras.'
    },
    tutorialMirror: {
        de: 'Spiegelfelder kopieren dein Symbol mit',
        en: 'Mirrors have a',
        tr: 'Aynalar',
        es: 'Los espejos tienen un'
    },
    tutorialMirrorText: {
        de: 'Chance zusätzlich auf das gegenüberliegende, punktgespiegelte freie Feld.',
        en: 'chance to copy your symbol to the empty tile opposite the centre.',
        tr: 'olasılıkla sembolünü merkezin karşısındaki boş kareye kopyalar.',
        es: 'de probabilidad de copiar tu símbolo en la casilla libre opuesta al centro.'
    },
    corners: {
        de: 'Eckfelder',
        en: 'Corners',
        tr: 'Köşeler',
        es: 'Esquinas'
    },
    tutorialCornerText: {
        de: 'Die vier Ecken des Spielfelds sind besondere Bonusfelder: Wer sie zuerst besetzt, erhält einmalig einen direkten Extrazug.',
        en: 'With special tiles enabled, claiming a corner gives you one extra turn. Extra turns cannot chain.',
        tr: 'Özel kareler etkinken bir köşe almak bir ek hamle verir. Ek hamleler zincirlenmez.',
        es: 'Al activar las casillas especiales, ocupar una esquina concede un turno extra. Los turnos extra no se encadenan.'
    },
    help: {
        de: 'Hilfe-Button',
        en: 'Help',
        tr: 'Yardım',
        es: 'Ayuda'
    },
    helpText: {
        de: 'Über den Button „Legende“ unter dem Spielfeld kannst du alle Feldtypen jederzeit nachschlagen.',
        en: 'Use the Legend button below the board to look up any tile.',
        tr: 'Kareleri incelemek için tahtanın altındaki kare rehberini aç.',
        es: 'Consulta las casillas en la leyenda bajo el tablero.'
    },
    enjoy: {
        de: 'Viel Spaß beim Spielen!',
        en: 'Have fun!',
        tr: 'İyi eğlenceler!',
        es: '¡Diviértete!'
    },
    back: {
        de: 'Zurück',
        en: 'Back',
        tr: 'Geri',
        es: 'Atrás'
    },
    steps: {
        de: 'Tutorialschritte',
        en: 'Tutorial steps',
        tr: 'Rehber adımları',
        es: 'Pasos del tutorial'
    },
    next: {
        de: 'Weiter',
        en: 'Next',
        tr: 'İleri',
        es: 'Siguiente'
    },
    close: {
        de: 'Schließen',
        en: 'Close',
        tr: 'Kapat',
        es: 'Cerrar'
    },
    legendTitle: {
        de: 'Feldtypen-Legende',
        en: 'Special tile legend',
        tr: 'Özel kare rehberi',
        es: 'Leyenda de casillas especiales'
    },
    legendBomb: {
        de: 'Bombenfeld: Entfernt alle Symbole in einem 3x3-Bereich (',
        en: 'Bomb: Clears unprotected neighbours in a 3×3 area (',
        tr: 'Bomba, 3×3 alandaki korumasız komşuları siler (',
        es: 'La bomba elimina vecinos sin protección en un área de 3×3 ('
    },
    legendChance: {
        de: 'Zündchance).',
        en: 'chance).',
        tr: ' olasılık).',
        es: ' de probabilidad).'
    },
    legendShield: {
        de: 'Schildfeld: Ein durchgezogener Rand zeigt einen verfügbaren Konter an. Nach dem Konter bleibt das Feld mit gestricheltem Rand bis zum Rundenende geschützt.',
        en: 'Shield: A solid outline means the counter is ready. A dashed outline means the counter was used but the tile stays protected for the round.',
        tr: 'Kalkanın kesintisiz kenarı karşı hamlenin hazır olduğunu gösterir. Kesik kenar, karşı hamlenin kullanıldığını ve korumanın sürdüğünü gösterir.',
        es: 'El borde continuo indica que el bloqueo está disponible. Con el borde discontinuo se ha usado el bloqueo, pero la casilla sigue protegida.'
    },
    legendSwap: {
        de: 'Tauschfeld: Ermöglicht das Tauschen von zwei Feldern.',
        en: 'Swap: Trade places with an unprotected opposing symbol.',
        tr: 'Takas, sembolünle korumasız bir rakip sembolünün yerini değiştirir.',
        es: 'El intercambio cambia tu símbolo por uno rival sin protección.'
    },
    legendWild: {
        de: 'Jokerfeld: Übernimmt mit',
        en: 'Wild card: A',
        tr: 'Joker',
        es: 'El comodín tiene un'
    },
    legendWildText: {
        de: 'Chance ein ungeschütztes gegnerisches Feld und wandelt es in dein Symbol um.',
        en: 'chance to claim an unprotected opposing tile.',
        tr: 'olasılıkla korumasız bir rakip karesini ele geçirir.',
        es: 'de probabilidad de capturar una casilla rival sin protección.'
    },
    legendCross: {
        de: 'Kreuzfeld: Setzt das Symbol mit',
        en: 'Cross: An',
        tr: 'Artı',
        es: 'La cruz tiene un'
    },
    legendCrossText: {
        de: 'Chance auf die direkt benachbarten Felder oben, unten, links und rechts.',
        en: 'chance to fill free tiles above, below, left and right.',
        tr: 'olasılıkla üst, alt, sol ve sağdaki boş kareleri doldurur.',
        es: 'de probabilidad de ocupar las casillas libres arriba, abajo, a izquierda y a derecha.'
    },
    legendDiagonal: {
        de: 'Diagonalfeld: Setzt das Symbol mit',
        en: 'Diagonal: An',
        tr: 'Çapraz',
        es: 'La diagonal tiene un'
    },
    legendDiagonalText: {
        de: 'Chance auf die vier direkt diagonal benachbarten Felder.',
        en: 'chance to fill the four free diagonal neighbours.',
        tr: 'olasılıkla dört çapraz komşuyu doldurur.',
        es: 'de probabilidad de ocupar las cuatro diagonales libres.'
    },
    legendShift: {
        de: 'Shift-Feld: Schiebt mit',
        en: 'Shift: An',
        tr: 'Kaydırma',
        es: 'El desplazamiento tiene un'
    },
    legendShiftText: {
        de: 'Chance alle ungeschützten Symbole der aktuellen Reihe nach rechts zusammen (Schildfelder blockieren).',
        en: 'chance to pack unprotected symbols to the right. Shields act as barriers.',
        tr: 'olasılıkla korumasız sembolleri sağa iter. Kalkanlar engeldir.',
        es: 'de probabilidad de agrupar los símbolos sin protección a la derecha. Los escudos son barreras.'
    },
    legendMirror: {
        de: 'Spiegelfeld: Kopiert dein gesetztes Symbol mit',
        en: 'Mirror: A',
        tr: 'Ayna',
        es: 'El espejo tiene un'
    },
    legendCorner: {
        de: 'Eckfeld: Gewährt einen Extrazug.',
        en: 'Corner: Gain one extra turn.',
        tr: 'Köşe bir ek hamle verir.',
        es: 'La esquina concede un turno extra.'
    },
    ricochet: {
        de: 'Ricochet: der Rand-Abpraller',
        en: 'Ricochet: Bounce off the edge',
        tr: 'Sekme',
        es: 'Rebote en el borde'
    },
    ricochetText: {
        de: 'Kreuz und Diagonale können am Rand abprallen. Das Symbol landet zwei Felder vom Start entfernt, wenn das Ziel frei und kein Spezialfeld ist.',
        en: 'Cross and diagonal effects can bounce off the edge. A symbol lands two spaces from the start if the destination is empty and ordinary.',
        tr: 'Artı ve çapraz etkileri kenardan sekebilir. Başlangıçtan iki kare ötedeki hedef boş ve normalse bir sembol yerleşir.',
        es: 'Las cruces y diagonales pueden rebotar. El símbolo se coloca a dos casillas del origen si el destino está libre y es normal.'
    },
    showCross: {
        de: 'Kreuz zeigen',
        en: 'Show cross',
        tr: 'Artıyı göster',
        es: 'Ver cruz'
    },
    showDiagonal: {
        de: 'Diagonal zeigen',
        en: 'Show diagonal',
        tr: 'Çaprazı göster',
        es: 'Ver diagonal'
    },
    diagonalBounce: {
        de: 'Zwei schräge Abpraller landen rechts oberhalb und unterhalb vom Start. Sie sind gelb markiert.',
        en: 'Two diagonal bounces land above and below the start on the right, marked in yellow.',
        tr: 'İki sekme, başlangıcın sağ üst ve sağ altına iner. Hedefler sarıdır.',
        es: 'Dos rebotes llegan arriba y abajo a la derecha del origen, en amarillo.'
    },
    crossBounce: {
        de: 'Ein Abpraller landet zwei Felder rechts vom Start. Er ist gelb markiert.',
        en: 'One bounce lands two tiles to the right of the start, marked in yellow.',
        tr: 'Sekme, başlangıcın iki kare sağına iner. Hedef sarıdır.',
        es: 'El rebote llega dos casillas a la derecha del inicio, en amarillo.'
    },
    bounceStart: {
        de: 'Der Zug beginnt am linken Rand.',
        en: 'The move starts on the left edge.',
        tr: 'Hamle sol kenarda başlar.',
        es: 'La jugada empieza en el borde izquierdo.'
    },
    extraTurn: {
        de: 'Extrazug verfügbar!',
        en: 'Extra turn available!',
        tr: 'Ek hamle hazır!',
        es: '¡Turno extra disponible!'
    },
    stats: {
        de: 'Gesamtbilanz: {0} Siege | {1} Niederlagen | {2} Remis • Serie: {3} (Rekord: {4}) ',
        en: 'Overall: {0} wins | {1} losses | {2} draws • Streak: {3} (Best: {4}) ',
        tr: 'Toplam {0} galibiyet · {1} yenilgi · {2} beraberlik • Seri {3} (Rekor {4}) ',
        es: 'Total {0} victorias · {1} derrotas · {2} empates • Racha {3} (Récord {4}) '
    },
    history: {
        de: 'Letzte Partien: {0}',
        en: 'Recent games: {0}',
        tr: 'Son oyunlar {0}',
        es: 'Últimas partidas {0}'
    },
    resetStats: {
        de: 'Möchtest du deine dauerhafte Gesamtbilanz und Siegesserie wirklich auf 0 zurücksetzen?',
        en: 'Reset your lifetime stats and winning streak?',
        tr: 'İstatistikler ve galibiyet serisi sıfırlansın mı?',
        es: '¿Reiniciar estadísticas y racha?'
    },
    soundTheme: {
        de: 'Klangwelt wählen',
        en: 'Sound theme',
        tr: 'Ses teması',
        es: 'Tema de sonido'
    },
    mute: {
        de: 'Ton an/aus',
        en: 'Toggle sound',
        tr: 'Sesi aç veya kapat',
        es: 'Activar o silenciar el sonido'
    },
    volume: {
        de: 'Lautstärke',
        en: 'Volume',
        tr: 'Ses düzeyi',
        es: 'Volumen'
    },
    soft: {
        de: 'Dezent',
        en: 'Soft',
        tr: 'Hafif',
        es: 'Suave'
    },
    resetMemory: {
        de: 'Möchtest du alle gelernten KI-Stellungen wirklich unwiderruflich löschen?',
        en: 'Permanently delete all learned AI positions?',
        tr: 'Öğrenilen tüm konumlar kalıcı olarak silinsin mi?',
        es: '¿Borrar para siempre todas las posiciones aprendidas?'
    },
    chooseDifficulty: {
        de: 'Bitte wähle eine Schwierigkeitsstufe aus.',
        en: 'Choose a difficulty.',
        tr: 'Bir zorluk seç.',
        es: 'Elige la dificultad.'
    },
    chooseMode: {
        de: 'Bitte wähle einen Spielmodus aus.',
        en: 'Choose a game mode.',
        tr: 'Bir oyun modu seç.',
        es: 'Elige un modo de juego.'
    },
    chooseBoard: {
        de: 'Bitte wähle eine Brettgröße aus.',
        en: 'Choose a board size.',
        tr: 'Tahta boyutunu seç.',
        es: 'Elige el tamaño del tablero.'
    },
    chooseSymbol: {
        de: 'Bitte wähle ein Symbol aus.',
        en: 'Choose a symbol.',
        tr: 'Bir sembol seç.',
        es: 'Elige un símbolo.'
    },
    logSettings: {
        de: 'Modus: {0} | Schwierigkeit: {1} | Brett: {2}x{3} (Sieg: {4})',
        en: 'Mode: {0} | Difficulty: {1} | Board: {2}x{3} (To win: {4})',
        tr: 'Mod {0} · Zorluk {1} · Tahta {2}×{3} (Hedef {4})',
        es: 'Modo {0} · Dificultad {1} · Tablero {2}×{3} (Objetivo {4})'
    },
    scores: {
        de: '{0} (X): {1} | {2} (O): {3} | Unentschieden: {4}',
        en: '{0} (X): {1} | {2} (O): {3} | Draws: {4}',
        tr: '{0} (X) {1} · {2} (O) {3} · Beraberlik {4}',
        es: '{0} (X) {1} · {2} (O) {3} · Empates {4}'
    },
    symbolsScore: {
        de: '{0}: {1} | {2}: {3} | Unentschieden: {4}',
        en: '{0}: {1} | {2}: {3} | Draws: {4}',
        tr: '{0} {1} · {2} {3} · Beraberlik {4}',
        es: '{0} {1} · {2} {3} · Empates {4}'
    },
    logPlayer: {
        de: 'Aktiver Spieler: {0} | Phase: {1}',
        en: 'Current player: {0} | Phase: {1}',
        tr: 'Sıra {0} · Aşama {1}',
        es: 'Turno de {0} · Fase {1}'
    },
    logEffects: {
        de: 'Aktive Effekte: {0}',
        en: 'Active effects: {0}',
        tr: 'Etkin etkiler {0}',
        es: 'Efectos activos {0}'
    },
    logFields: {
        de: 'Spezialfelder: {0}',
        en: 'Special tiles: {0}',
        tr: 'Özel kareler {0}',
        es: 'Casillas especiales {0}'
    },
    logTime: {
        de: 'Zeitpunkt: {0}',
        en: 'Time: {0}',
        tr: 'Saat {0}',
        es: 'Hora {0}'
    },
    logBoard: {
        de: 'Brett: {0}',
        en: 'Board: {0}',
        tr: 'Tahta {0}',
        es: 'Tablero {0}'
    },
    logEvents: {
        de: '--- Ereignisprotokoll (chronologisch) ---',
        en: '--- Events in chronological order ---',
        tr: '--- Olay sırası ---',
        es: '--- Historial cronológico ---'
    },
    enabledCount: {
        de: ' Feldtypen aktiv',
        en: ' tile types enabled',
        tr: ' tür etkin',
        es: ' tipos activos'
    },
    step: {
        de: 'Schritt ',
        en: 'Step ',
        tr: 'Adım ',
        es: 'Paso '
    },
    done: {
        de: 'Fertig',
        en: 'Done',
        tr: 'Bitti',
        es: 'Listo'
    },
    of: {
        de: ' von ',
        en: ' of ',
        tr: ' / ',
        es: ' de '
    },
    chooseTarget: {
        de: 'Bitte wähle ein markiertes Gegnerfeld zum Tauschen (oder klicke auf „Tausch abbrechen“)!',
        en: 'Choose a highlighted opposing tile or cancel the swap.',
        tr: 'İşaretli bir rakip karesi seç veya takası iptal et.',
        es: 'Elige una casilla rival resaltada o cancela el intercambio.'
    },
    protectedTarget: {
        de: 'Dieses Feld ist durch ein Schild geschützt und kann nicht getauscht werden!',
        en: 'A shield protects this tile from swaps!',
        tr: 'Kalkan bu kareyi takastan koruyor!',
        es: '¡Un escudo protege esta casilla del intercambio!'
    },
    autoSwap: {
        de: '⚡ Zeit abgelaufen! Tauschziel automatisch gewählt.',
        en: '⚡ Time is up! Automatically selected a swap target.',
        tr: '⚡ Süre doldu! Takas hedefi otomatik seçildi.',
        es: '⚡ ¡Tiempo agotado! Se eligió un destino automáticamente.'
    },
    autoMove: {
        de: '⚡ Zeit abgelaufen! Zufallszug ausgeführt.',
        en: '⚡ Time is up! Made a random move.',
        tr: '⚡ Süre doldu! Rastgele hamle yapıldı.',
        es: '⚡ ¡Tiempo agotado! Se hizo una jugada al azar.'
    },
    player: {
        de: 'Spieler',
        en: 'Player',
        tr: 'Oyuncu',
        es: 'Jugador'
    },
    spent: {
        de: 'Konter verbraucht',
        en: 'counter used',
        tr: 'karşı hamle kullanıldı',
        es: 'bloqueo usado'
    },
    ready: {
        de: 'Konter bereit',
        en: 'counter ready',
        tr: 'karşı hamle hazır',
        es: 'bloqueo disponible'
    },
    target: {
        de: 'Tauschziel',
        en: 'swap target',
        tr: 'takas hedefi',
        es: 'destino del intercambio'
    },
    protected: {
        de: 'geschützt',
        en: 'protected',
        tr: 'korumalı',
        es: 'con protección'
    },
    column: {
        de: 'Spalte ',
        en: 'Column ',
        tr: 'Sütun ',
        es: 'Columna '
    },
    row: {
        de: 'Zeile ',
        en: 'Row ',
        tr: 'Satır ',
        es: 'Fila '
    },
    empty: {
        de: 'leer',
        en: 'empty',
        tr: 'boş',
        es: 'libre'
    },
    seriesWinner: {
        de: '🏆 TURNIERSIEGER: {0} ({1} : {2})!',
        en: '🏆 SERIES WINNER: {0} ({1} : {2})!',
        tr: '🏆 TURNUVA ŞAMPİYONU {0} ({1} - {2})!',
        es: '🏆 ¡GANA LA SERIE {0} ({1} - {2})!'
    },
    learnLoss: {
        de: '🧠 KI merkt sich Niederlage ({0} Züge angepasst, Speicher: {1})',
        en: '🧠 AI learns from the loss ({0} moves adjusted, {1} stored)',
        tr: '🧠 Yapay zekâ yenilgiden öğrendi ({0} hamle güncellendi, {1} kayıt)',
        es: '🧠 La IA aprende de la derrota ({0} jugadas ajustadas, {1} guardadas)'
    },
    learnWin: {
        de: '🧠 KI verstärkt Siegstrategie ({0} Züge gespeichert: {1})',
        en: '🧠 AI reinforces its winning strategy ({0} moves, {1} stored)',
        tr: '🧠 Yapay zekâ kazanan stratejiyi pekiştiriyor ({0} hamle, {1} kayıt)',
        es: '🧠 La IA refuerza su estrategia ganadora ({0} jugadas, {1} guardadas)'
    },
    learnDraw: {
        de: '🧠 KI lernt aus {0} Zügen (Muster: {1})',
        en: '🧠 AI learns from {0} moves ({1} patterns)',
        tr: '🧠 Yapay zekâ {0} hamleden öğrendi ({1} örüntü)',
        es: '🧠 La IA aprende de {0} jugadas ({1} patrones)'
    },
    roundWin: {
        de: '🏆 Rundenende: {0} gewinnt!',
        en: '🏆 Round over! {0} wins!',
        tr: '🏆 Tur bitti! {0} kazandı!',
        es: '🏆 ¡Fin de ronda! ¡Gana {0}!'
    },
    roundDraw: {
        de: '🤝 Rundenende: Unentschieden!',
        en: '🤝 Round over! Draw!',
        tr: '🤝 Tur bitti! Berabere!',
        es: '🤝 ¡Fin de ronda! ¡Empate!'
    },
    winner: {
        de: '{0} gewinnt!',
        en: '{0} wins!',
        tr: '{0} kazandı!',
        es: '¡Gana {0}!'
    },
    tied: {
        de: 'Unentschieden!',
        en: 'Draw!',
        tr: 'Berabere!',
        es: '¡Empate!'
    },
    turn: {
        de: '{0} ist am Zug ({1})',
        en: '{0} to play ({1})',
        tr: 'Sıra {0} ({1})',
        es: 'Turno de {0} ({1})'
    },
    yourTurn: {
        de: 'Dein Zug ({0})',
        en: 'Your turn ({0})',
        tr: 'Sıra sende ({0})',
        es: 'Tu turno ({0})'
    },
    thinking: {
        de: 'Computer denkt nach...',
        en: 'Computer is thinking…',
        tr: 'Bilgisayar düşünüyor…',
        es: 'El ordenador está pensando…'
    },
    position: {
        de: ' (Zeile {0}, Spalte {1} | Index {2})',
        en: ' (Row {0}, column {1} | Index {2})',
        tr: ' (Satır {0}, sütun {1} · İndeks {2})',
        es: ' (Fila {0}, columna {1} · Índice {2})'
    },
    move: {
        de: '{0} → Zeile {1}, Spalte {2}',
        en: '{0} → Row {1}, column {2}',
        tr: '{0} → Satır {1}, sütun {2}',
        es: '{0} → Fila {1}, columna {2}'
    },
    counter: {
        de: '🛡️ Schild-Konter! Gegnerischer Spezialeffekt wurde neutralisiert!',
        en: '🛡️ Shield counter! Opposing effect neutralized!',
        tr: '🛡️ Kalkan rakip etkisini engelledi!',
        es: '🛡️ ¡El escudo bloqueó el efecto rival!'
    },
    shieldOn: {
        de: 'Feld bis zum Rundenende geschützt. Ein Konter ist bereit.',
        en: 'Protected until the end of the round. One counter ready.',
        tr: 'Tur sonuna kadar korumalı. Bir karşı hamle hazır.',
        es: 'Protección hasta el final de la ronda. Un bloqueo disponible.'
    },
    shieldSpent: {
        de: 'Geschützt bis zum Rundenende. Konter verbraucht.',
        en: 'Protected for the round. Counter used.',
        tr: 'Bu tur korumalı. Karşı hamle kullanıldı.',
        es: 'Protección activa. Bloqueo usado.'
    },
    shieldReady: {
        de: 'Geschützt bis zum Rundenende. Konter bereit.',
        en: 'Protected for the round. Counter ready.',
        tr: 'Bu tur korumalı. Karşı hamle hazır.',
        es: 'Protección activa. Bloqueo disponible.'
    },
    shieldCounter: {
        de: 'Schild-Konter: Effekt neutralisiert!',
        en: 'Shield counter! Effect neutralized.',
        tr: 'Kalkan etkiyi engelledi!',
        es: '¡El escudo anuló el efecto!'
    },
    shieldActivated: {
        de: 'Schild aktiviert!',
        en: 'Shield activated!',
        tr: 'Kalkan etkin!',
        es: '¡Escudo activado!'
    },
    cornerLog: {
        de: '⭐ Eckfeld aktiviert! Extrazug (Zeile {0}, Spalte {1})',
        en: '⭐ Extra turn from a corner (row {0}, column {1})',
        tr: '⭐ Köşeden ek hamle (satır {0}, sütun {1})',
        es: '⭐ Turno extra por esquina (fila {0}, columna {1})'
    },
    cornerLimited: {
        de: 'Eckfeld im Extrazug (kein weiterer Extrazug in Folge).',
        en: 'Corner claimed during an extra turn. Extra turns cannot chain.',
        tr: 'Ek hamlede köşe alındı. Yeni ek hamle yok.',
        es: 'Esquina en turno extra. No se encadenan turnos.'
    },
    cornerGranted: {
        de: 'Eckfeld! Du erhältst genau einen Extrazug.',
        en: 'Corner! You get one extra turn.',
        tr: 'Köşe! Bir ek hamle kazandın.',
        es: '¡Esquina! Tienes un turno extra.'
    },
    tipDiagonal: {
        de: '✖️ Diagonalfeld: Besetzt mit {0} Chance diagonale Nachbarn. Abpraller am Rand möglich.',
        en: '✖️ Diagonal: {0} chance to fill diagonal neighbours. Can bounce off the edge.',
        tr: '✖️ Çapraz, {0} olasılıkla çapraz komşuları doldurur. Sekebilir.',
        es: '✖️ Diagonal con un {0} de ocupar vecinos diagonales. Puede rebotar.'
    },
    tipMirror: {
        de: '🪞 Spiegelfeld: Kopiert dein Symbol mit {0} Chance auf das punktgespiegelte freie Feld.',
        en: '🪞 Mirror: {0} chance to copy your symbol to the free tile opposite the centre.',
        tr: '🪞 Ayna, {0} olasılıkla sembolü karşıdaki boş kareye kopyalar.',
        es: '🪞 Espejo con un {0} de copiar el símbolo en la casilla opuesta libre.'
    },
    tipCross: {
        de: '➕ Kreuzfeld: Besetzt mit {0} Chance direkte Nachbarn. Abpraller am Rand möglich.',
        en: '➕ Cross: {0} chance to fill direct neighbours. Can bounce off the edge.',
        tr: '➕ Artı, {0} olasılıkla bitişik kareleri doldurur. Sekebilir.',
        es: '➕ Cruz con un {0} de ocupar vecinos directos. Puede rebotar.'
    },
    tipShift: {
        de: '⏩ Shift-Feld: Schiebt mit {0} Chance die Reihe nach rechts zusammen.',
        en: '⏩ Shift: {0} chance to pack the row to the right.',
        tr: '⏩ Kaydırma, {0} olasılıkla satırı sağa iter.',
        es: '⏩ Desplazamiento con un {0} de mover la fila a la derecha.'
    },
    tipShield: {
        de: '🛡️ Schildfeld: Schützt das Feld & neutralisiert den nächsten gegnerischen Effekt.',
        en: '🛡️ Shield: Protects the tile and counters one opposing effect.',
        tr: '🛡️ Kalkan kareyi korur ve bir rakip etkisini engeller.',
        es: '🛡️ El escudo protege la casilla y bloquea un efecto rival.'
    },
    tipWild: {
        de: '🃏 Übernahme-Joker: Bekehrt mit {0} Chance ein Gegnerfeld.',
        en: '🃏 Wild card: {0} chance to claim an opposing tile.',
        tr: '🃏 Joker, {0} olasılıkla bir rakip karesini alır.',
        es: '🃏 Comodín con un {0} de capturar una casilla rival.'
    },
    tipBomb: {
        de: '💣 Bombenfeld: Zerstört 3x3-Umgebung ({0} Zündchance).',
        en: '💣 Bomb: Clears unprotected neighbours ({0} chance).',
        tr: '💣 Bomba korumasız komşuları siler ({0} olasılık).',
        es: '💣 La bomba elimina vecinos sin protección ({0}).'
    },
    tipSwap: {
        de: '🔄 Tauschfeld: Tauscht zwei belegte Felder miteinander.',
        en: '🔄 Swap: Trade places with an opposing symbol.',
        tr: '🔄 Takas ile rakip sembolüyle yer değiştir.',
        es: '🔄 Intercambia posiciones con un símbolo rival.'
    },
    tipCorner: {
        de: '⭐ Eckfeld: Gewährt genau einen Extrazug.',
        en: '⭐ Corner: Grants one extra turn.',
        tr: '⭐ Köşe bir ek hamle verir.',
        es: '⭐ La esquina concede un turno extra.'
    },
    diagonal: {
        de: 'Diagonalfeld',
        en: 'Diagonal',
        tr: 'Çapraz',
        es: 'Diagonal'
    },
    mirror: {
        de: 'Spiegelfeld',
        en: 'Mirror',
        tr: 'Ayna',
        es: 'Espejo'
    },
    bomb: {
        de: 'Bombenfeld',
        en: 'Bomb',
        tr: 'Bomba',
        es: 'Bomba'
    },
    shield: {
        de: 'Schildfeld',
        en: 'Shield',
        tr: 'Kalkan',
        es: 'Escudo'
    },
    swap: {
        de: 'Tauschfeld',
        en: 'Swap',
        tr: 'Takas',
        es: 'Intercambio'
    },
    shift: {
        de: 'Shift-Feld',
        en: 'Shift',
        tr: 'Kaydırma',
        es: 'Desplazamiento'
    },
    cross: {
        de: 'Kreuzfeld',
        en: 'Cross',
        tr: 'Artı',
        es: 'Cruz'
    },
    wild: {
        de: 'Jokerfeld',
        en: 'Wild card',
        tr: 'Joker',
        es: 'Comodín'
    },
    corner: {
        de: 'Eckfeld',
        en: 'Corner',
        tr: 'Köşe',
        es: 'Esquina'
    },
    swapUnavailable: {
        de: 'Tauschfeld aktiviert, aber kein ungeschütztes Gegnerfeld verfügbar!',
        en: 'Swap! No unprotected opposing tile available.',
        tr: 'Takas için korumasız rakip karesi yok!',
        es: 'No hay casillas rivales sin protección para el intercambio.'
    },
    swapPrompt: {
        de: 'Tauschfeld aktiviert! Wähle ein markiertes Gegnerfeld zum Tauschen.',
        en: 'Swap! Choose a highlighted opposing tile.',
        tr: 'Takas için işaretli bir rakip karesi seç.',
        es: 'Elige una casilla rival resaltada para el intercambio.'
    },
    coordinates: {
        de: 'Z{0}/S{1}',
        en: 'R{0}/C{1}',
        tr: 'S{0}/K{1}',
        es: 'F{0}/C{1}'
    },
    swapLog: {
        de: 'Tausch: ({0} ↔ {1})',
        en: 'Swap: ({0} ↔ {1})',
        tr: 'Takas ({0} ↔ {1})',
        es: 'Intercambio ({0} ↔ {1})'
    },
    noTarget: {
        de: 'Kein Gegnerfeld zum Tauschen frei!',
        en: 'No opposing tile available to swap!',
        tr: 'Takas için rakip karesi yok!',
        es: '¡No hay casillas rivales para intercambiar!'
    },
    swapTarget: {
        de: 'Wähle ein Gegnerfeld zum Tauschen!',
        en: 'Choose an opposing tile to swap!',
        tr: 'Takas için bir rakip karesi seç!',
        es: '¡Elige una casilla rival para intercambiar!'
    },
    cancel: {
        de: '❌ Tausch abbrechen',
        en: '❌ Cancel swap',
        tr: '❌ Takası iptal et',
        es: '❌ Cancelar intercambio'
    },
    swapped: {
        de: 'Symbole getauscht!',
        en: 'Symbols swapped!',
        tr: 'Semboller yer değiştirdi!',
        es: '¡Símbolos intercambiados!'
    },
    mirrorCopy: {
        de: 'Spiegelfeld aktiviert! Symbol auf (Z{0}/S{1}) gespiegelt.',
        en: 'Mirror! Copied symbol to R{0}/C{1}.',
        tr: 'Ayna! Sembol S{0}/K{1} konumuna kopyalandı.',
        es: '¡Espejo! Símbolo copiado a F{0}/C{1}.'
    },
    shiftFailed: {
        de: 'Shift-Feld überladen! Verschiebung fehlgeschlagen ({0} Chance).',
        en: 'Shift overloaded! No movement ({0} chance).',
        tr: 'Kaydırma başarısız! Hareket yok ({0} olasılık).',
        es: 'Sin desplazamiento. No hubo movimiento ({0}).'
    },
    wildFailed: {
        de: 'Joker-Energie schwach! Keine Übernahme ausgelöst ({0} Chance).',
        en: 'Wild card missed! No capture ({0} chance).',
        tr: 'Joker başarısız! Kare alınamadı ({0} olasılık).',
        es: 'El comodín falló. Sin captura ({0}).'
    },
    mirrorFailed: {
        de: 'Spiegelfeld blind! Keine Spiegelung ausgelöst ({0} Chance).',
        en: 'Mirror missed! No copy ({0} chance).',
        tr: 'Ayna başarısız! Kopyalama yok ({0} olasılık).',
        es: 'El espejo falló. Sin copia ({0}).'
    },
    directionFailed: {
        de: ' überladen! Ausbreitung fehlgeschlagen ({0} Chance).',
        en: ' overloaded! Spread failed ({0} chance).',
        tr: ' başarısız! Yayılmadı ({0} olasılık).',
        es: ' sin efecto. No se extendió ({0}).'
    },
    bombFailed: {
        de: 'Blindgänger! Die Bombe hat nicht gezündet ({0} Chance).',
        en: 'Dud! The bomb failed to detonate ({0} chance).',
        tr: 'Bomba patlamadı ({0} olasılık).',
        es: 'La bomba no explotó ({0}).'
    },
    wildCapture: {
        de: 'Übernahme-Joker! Ein gegnerisches Feld ({0} → {1}) wurde übernommen!',
        en: 'Wild card! Captured a tile ({0} → {1})!',
        tr: 'Joker kareyi aldı ({0} → {1})!',
        es: '¡El comodín capturó una casilla ({0} → {1})!'
    },
    mirrorLog: {
        de: 'Spiegelfeld → Z{0}/S{1}',
        en: 'Mirror → R{0}/C{1}',
        tr: 'Ayna → S{0}/K{1}',
        es: 'Espejo → F{0}/C{1}'
    },
    shiftRow: {
        de: 'Shift-Feld aktiviert! Reihe {0} wurde nach rechts zusammengeschoben.',
        en: 'Shift! Row {0} moved to the right.',
        tr: 'Kaydırma! {0}. satır sağa kaydı.',
        es: '¡Desplazamiento! Fila {0} movida a la derecha.'
    },
    wildUnavailable: {
        de: 'Jokerfeld besetzt! (Kein ungeschütztes Gegnerfeld zur Übernahme frei.)',
        en: 'Wild card claimed. No unprotected opposing tiles to capture.',
        tr: 'Joker alındı. Korumasız rakip karesi yok.',
        es: 'Comodín ocupado. No hay casillas rivales sin protección.'
    },
    shiftBlocked: {
        de: 'Shift-Feld aktiviert, aber Reihe {0} war bereits blockiert!',
        en: 'Shift! Row {0} was already blocked.',
        tr: 'Kaydırma! {0}. satır zaten engelliydi.',
        es: 'Desplazamiento imposible. Fila {0} bloqueada.'
    },
    mirrorBlocked: {
        de: 'Spiegelfeld aktiviert, aber Zielfeld war bereits blockiert!',
        en: 'Mirror! The target was blocked.',
        tr: 'Ayna! Hedef kapalı.',
        es: 'Espejo sin destino libre.'
    },
    bombActivated: {
        de: 'Bombenfeld aktiviert! Benachbarte Felder werden zerstört.',
        en: 'Bomb activated! Clearing adjacent tiles.',
        tr: 'Bomba etkin! Komşu kareler temizleniyor.',
        es: '¡Bomba activada! Despejando casillas vecinas.'
    },
    wildLog: {
        de: 'Übernahme-Joker: Gegnerfeld bekehrt!',
        en: 'Wild card! Opposing tile captured.',
        tr: 'Joker bir rakip karesini aldı!',
        es: '¡El comodín capturó una casilla rival!'
    },
    blockedRow: {
        de: 'Shift: Reihe {0} blockiert!',
        en: 'Shift! Row {0} blocked.',
        tr: 'Kaydırma! {0}. satır kapalı.',
        es: 'Desplazamiento imposible. Fila {0} bloqueada.'
    },
    shiftedRow: {
        de: 'Shift: Reihe {0} verschoben!',
        en: 'Shift! Moved row {0}.',
        tr: 'Kaydırma! {0}. satır kaydı.',
        es: 'Desplazamiento de la fila {0}.'
    },
    dud: {
        de: 'Blindgänger! Bombe nicht gezündet.',
        en: 'Dud! The bomb did not go off.',
        tr: 'Bomba patlamadı!',
        es: '¡La bomba no explotó!'
    },
    mirrorMiss: {
        de: 'Spiegelfeld nicht ausgelöst!',
        en: 'Mirror did not trigger!',
        tr: 'Ayna çalışmadı!',
        es: '¡El espejo falló!'
    },
    shiftMiss: {
        de: 'Shift-Feld nicht ausgelöst!',
        en: 'Shift did not trigger!',
        tr: 'Kaydırma çalışmadı!',
        es: '¡El desplazamiento falló!'
    },
    mirrorOccupied: {
        de: 'Spiegelziel blockiert!',
        en: 'Mirror target blocked!',
        tr: 'Ayna hedefi kapalı!',
        es: '¡Destino del espejo bloqueado!'
    },
    bombLog: {
        de: 'Bombenfeld aktiviert!',
        en: 'Bomb activated!',
        tr: 'Bomba etkin!',
        es: '¡Bomba activada!'
    },
    wildMiss: {
        de: 'Joker ohne Übernahme!',
        en: 'Wild card missed!',
        tr: 'Joker çalışmadı!',
        es: '¡El comodín falló!'
    },
    wildClaimed: {
        de: 'Jokerfeld besetzt!',
        en: 'Wild card claimed!',
        tr: 'Joker alındı!',
        es: '¡Comodín ocupado!'
    },
    missed: {
        de: ' nicht ausgelöst!',
        en: ' did not trigger!',
        tr: ' çalışmadı!',
        es: ' sin efecto'
    },
    activated: {
        de: ' aktiviert!',
        en: ' activated!',
        tr: ' etkin!',
        es: ' en acción'
    },
    bounces: {
        de: ' Abpraller',
        en: ' ricochet(s)',
        tr: ' sekme',
        es: ' rebote(s)'
    },
    tieTwist: {
        de: 'Gleichstands-Twist: {0} erschienen!',
        en: 'Tie twist! A {0} appeared.',
        tr: 'Beraberlik sürprizi! {0} belirdi.',
        es: '¡Sorpresa de empate! Aparece {0}.'
    },
    comebackSpawn: {
        de: 'Comeback-Hilfe: {0} gespawnt!',
        en: 'Comeback! A {0} appeared.',
        tr: 'Geri dönüş! {0} belirdi.',
        es: '¡Remontada! Aparece {0}.'
    },
    comebackBomb: {
        de: 'Comeback-Notbremse: Bombenfeld (💣) erschienen!',
        en: 'Comeback! A bomb (💣) appeared.',
        tr: 'Geri dönüş! Bomba (💣) belirdi.',
        es: '¡Remontada! Aparece una bomba (💣).'
    },
    wildIcon: {
        de: 'Übernahme-Joker (🃏)',
        en: 'wild card (🃏)',
        tr: 'joker (🃏)',
        es: 'comodín (🃏)'
    },
    diagonalIcon: {
        de: 'Diagonalfeld (✖️)',
        en: 'diagonal (✖️)',
        tr: 'çapraz (✖️)',
        es: 'diagonal (✖️)'
    },
    shieldIcon: {
        de: 'Schildfeld (🛡️)',
        en: 'shield (🛡️)',
        tr: 'kalkan (🛡️)',
        es: 'escudo (🛡️)'
    },
    crossIcon: {
        de: 'Kreuzfeld (➕)',
        en: 'cross (➕)',
        tr: 'artı (➕)',
        es: 'cruz (➕)'
    },
    series: {
        de: 'Turnier & Tempo',
        en: 'Series & pace',
        tr: 'Turnuva ve hız',
        es: 'Serie y ritmo'
    },
    single: {
        de: 'Einzelspiel',
        en: 'Single game',
        tr: 'Tek oyun',
        es: 'Partida única'
    },
    on: {
        de: 'AN',
        en: 'ON',
        tr: 'AÇIK',
        es: 'SÍ'
    },
    off: {
        de: 'AUS',
        en: 'OFF',
        tr: 'KAPALI',
        es: 'NO'
    },
    moves: {
        de: '📜 Spielverlauf',
        en: '📜 Move history',
        tr: '📜 Hamle geçmişi',
        es: '📜 Historial'
    },
    export: {
        de: '📥 Log exportieren',
        en: '📥 Export log',
        tr: '📥 Günlüğü indir',
        es: '📥 Exportar historial'
    },
    music: {
        de: 'Musik',
        en: 'Music',
        tr: 'Müzik',
        es: 'Música'
    },
    language: {
        de: 'Sprache',
        en: 'Language',
        tr: 'Dil',
        es: 'Idioma'
    },
    demos: {
        de: 'Beispiele für alle Felder',
        en: 'All tile demos',
        tr: 'Tüm kare örnekleri',
        es: 'Ejemplos de todas las casillas'
    },
    replay: {
        de: 'Beispiel abspielen',
        en: 'Play demo',
        tr: 'Örneği oynat',
        es: 'Reproducir'
    },
    tutorial: {
        de: 'Tutorial',
        en: 'Tutorial',
        tr: 'Rehber',
        es: 'Tutorial'
    },
    bestThree: {
        de: 'Best of 3 🏆',
        en: 'Best of 3 🏆',
        tr: '3 maçta 2 galibiyet 🏆',
        es: 'Al mejor de 3 🏆'
    },
    bestFive: {
        de: 'Best of 5 🏆',
        en: 'Best of 5 🏆',
        tr: '5 maçta 3 galibiyet 🏆',
        es: 'Al mejor de 5 🏆'
    }
});
