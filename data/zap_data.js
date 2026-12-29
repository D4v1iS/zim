// Auto-generated ZAP Dataset (Separate Subpage)
window.ZAP_DATA = {
  "categories": [
    {
      "id": "ZAP – Karel",
      "title": "Karel the Robot",
      "icon": "🤖",
      "desc": "Základné príkazy, senzory, cykly a podmienky v Karelovi"
    },
    {
      "id": "ZAP – Round 2",
      "title": "Round 2 — 1D polia & reťazce",
      "icon": "📏",
      "desc": "Jednorozmerné polia, znaky, reťazce a funkcie v C"
    },
    {
      "id": "ZAP – Round 3",
      "title": "Round 3 — 2D polia",
      "icon": "🔲",
      "desc": "Viacerozmerné polia, matice a indexovanie v C"
    },
    {
      "id": "ZAP – zápočtový test",
      "title": "Zápočtový test",
      "icon": "📝",
      "desc": "Otázky z písomiek a otázkového zápočtu ZAP"
    },
    {
      "id": "ZAP – C teória",
      "title": "Jazyk C — teória",
      "icon": "💡",
      "desc": "Premenné, typy, ukazovatele, pamäť a syntax C"
    },
    {
      "id": "ZAP – celý kód",
      "title": "Celý kód v C",
      "icon": "⌨️",
      "desc": "Písanie kompletných funkcií v jazyku C"
    }
  ],
  "questions": [
    {
      "id": "zap_001",
      "c": "ZAP – Karel",
      "kind": "short",
      "q": "Ktorou funkciou v Karelovi overíš, že pred ním nie je stena?",
      "a_text": "front_is_clear()",
      "o": [
        "front_is_clear()",
        "beeper_present()",
        "while (beeper_present()) pick_beeper();"
      ],
      "a": 0,
      "kw": [
        [
          "front_is_clear",
          "front_is_clear",
          "front is clear",
          "front_is_blocked"
        ]
      ],
      "acc": [
        "front_is_clear()",
        "front_is_clear",
        "pomocou front_is_clear()"
      ],
      "t": 0.99,
      "e": "`front_is_clear()` vráti true, keď políčko pred Karelom nie je stena. Opak je `front_is_blocked()`. Pozor: `front_is_clear()` sa pýta na stenu, nie na značku — značku zisťuje `beeper_present()`."
    },
    {
      "id": "zap_002",
      "c": "ZAP – Karel",
      "kind": "short",
      "q": "Ako otočíš Karela o 90° doprava, keď nemáš funkciu `turn_right()`?",
      "a_text": "trikrát zavoláš turn_left() — teda turn_left(); turn_left(); turn_left();",
      "o": [
        "trikrát zavoláš turn_left() — teda turn_left(); turn_left(); turn_left();",
        "V pravom dolnom (juhovýchodnom) rohu sveta, otočený na západ.",
        "Dvakrát turn_left(): turn_left(); turn_left();"
      ],
      "a": 0,
      "kw": [
        [
          "vľavo",
          "turn_left",
          "turn left",
          "vlavo"
        ],
        [
          "trikrát",
          "3",
          "tri",
          "trikrat",
          "three"
        ]
      ],
      "acc": [
        "3x turn_left()",
        "turn_left(); turn_left(); turn_left();",
        "3 * turn_left()",
        "tri turn_left()"
      ],
      "t": 0.66,
      "e": "Karel má v knižnici len `turn_left()`. Otočenie doprava = otočenie doľava o 270°, teda 3× `turn_left()`. Často si na to študenti definujú pomocnú funkciu `turn_right()`."
    },
    {
      "id": "zap_003",
      "c": "ZAP – Karel",
      "kind": "short",
      "q": "Čo robí príkaz `move()` v Karelovi a kedy ho nemožno použiť?",
      "a_text": "Posunie Karela o jedno políčko dopredu v smere, ktorým je otočený. Nemožno ho použiť, ak je pred ním stena (`front_is_blocked()`).",
      "o": [
        "Posunie Karela o jedno políčko dopredu v smere, ktorým je otočený. Nemožno ho použiť, ak je pred ním stena (`front_is_blocked()`).",
        "Položí jednu značku z batohu na aktuálne políčko. Nemožno ho zavolať, ak Karel nemá v batohu žiadnu značku (beepers_in_bag() == 0).",
        "Počet značiek v Karelovom batohu. Dá sa overiť, či má vôbec čo položiť: if (beepers_in_bag() > 0) put_beeper();"
      ],
      "a": 0,
      "kw": [
        [
          "posun",
          "posun",
          "posunie",
          "presun",
          "presunie",
          "pohne",
          "prejde",
          "pohyb",
          "stupi"
        ],
        [
          "dopredu",
          "dopredu",
          "dopred",
          "vpred",
          "smere",
          "smer",
          "otoceny",
          "otoceny"
        ],
        [
          "stena",
          "stena",
          "stenu",
          "stenou",
          "prekazka",
          "front_is_blocked",
          "blokovane"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Karel je robot na mriežke; `move()` ho posunie o jedno políčko v smere pohľadu. Ak je vpredu stena, `move()` nesmieš zavolať — najprv treba overiť `front_is_clear()`."
    },
    {
      "id": "zap_004",
      "c": "ZAP – Karel",
      "kind": "short",
      "q": "Napíš, ktorá podmienka v Karelovi platí, keď Karel stojí na políčku so značkou.",
      "a_text": "beeper_present()",
      "o": [
        "beeper_present()",
        "front_is_clear()",
        "while (beeper_present()) pick_beeper();"
      ],
      "a": 0,
      "kw": [
        [
          "beeper_present",
          "beeper_present",
          "beeper present",
          "on_beeper",
          "na znacke"
        ]
      ],
      "acc": [
        "beeper_present()",
        "beeper_present",
        "on_beeper()"
      ],
      "t": 0.99,
      "e": "`beeper_present()` je true, ak je na aktuálnom políčku aspoň jedna značka. `beepers_in_bag()` počíta značky v batohu Karela."
    },
    {
      "id": "zap_005",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Čo vráti funkcia `binary_num(0)` a čo `binary_num(5)`? (Podľa písomky 2020 overuje, či je číslo 0 alebo 1.)",
      "a_text": "binary_num(0) vráti 1 a binary_num(5) vráti 0; funkcia vracia 1, len ak num je 0 alebo 1, inak 0 (pre číslo mimo −1000..1000 vráti -1).",
      "o": [
        "binary_num(0) vráti 1 a binary_num(5) vráti 0; funkcia vracia 1, len ak num je 0 alebo 1, inak 0 (pre číslo mimo −1000..1000 vráti -1).",
        "Rok je priestupný, ak je deliteľný 4, ale nie 100, alebo je deliteľný 400: (rok % 4 == 0 && rok % 100 != 0) || rok % 400 == 0.",
        "Zoradí pole ľubovoľných prvkov podľa porovnávacej funkcie. Parametre: (void *base, size_t n, size_t size, int (*cmp)(const void *, const void *))."
      ],
      "a": 0,
      "kw": [
        [
          "jedna pre 0",
          "1",
          "jedna",
          "áno",
          "ano"
        ],
        [
          "nula pre 5",
          "0",
          "nula",
          "nie",
          "nesprav"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Podľa riešenia z písomky 2020: `int binary_num(const int num) { if (num < -1000 || num > 1000) return -1; return (num == 0 || num == 1) ? 1 : 0; }`. Pre 0 a 1 teda vráti 1, pre 5 vráti 0."
    },
    {
      "id": "zap_006",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Čo urobí funkcia `swap_sign(3, pole)` pre pole `{ 2, -5, 0 }`?",
      "a_text": "Zmení znamienko každému prvku poľa: { -2, 5, 0 }. Nula zostáva 0.",
      "o": [
        "Zmení znamienko každému prvku poľa: { -2, 5, 0 }. Nula zostáva 0.",
        "atoi(s) alebo strtol(s, NULL, 10); prípadne sscanf(s, \"%d\", &x).",
        "Návratový typ je int; pri NULL (alebo rows <= 0, cols <= 0) vráti -1."
      ],
      "a": 0,
      "kw": [
        [
          "-2",
          "-2",
          "mínus",
          "minus"
        ],
        [
          "5",
          "5",
          "hodnoty",
          "pole",
          "znamien"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "`void swap_sign(const int size, int array[])` prejde všetky prvky a urobí `array[i] = -array[i];`. Pole `{ 2, -5, 0 }` sa zmení na `{ -2, 5, 0 }`. Pri `array == NULL || size < 0` nič nerobí."
    },
    {
      "id": "zap_007",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Koľko kladných čísel vráti funkcia `count_positives` pre pole `{ -2, 0, 3, 5 }`?",
      "a_text": "2",
      "o": [
        "2",
        "3",
        "1"
      ],
      "a": 0,
      "kw": [
        [
          "2",
          "2",
          "dva",
          "dve"
        ]
      ],
      "acc": [
        "2",
        "dve",
        "dva"
      ],
      "t": 0.99,
      "e": "Kladné sú len 3 a 5 (nula nie je kladná ani záporná) — spolu 2. Pri počítaní si dávaj pozor na podmienku `x > 0`, nie `x >= 0`."
    },
    {
      "id": "zap_008",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Čo robí funkcia `change_whites` z písomky 2020?",
      "a_text": "Nahradí medzery a znaky nového riadku znakom '.' (bodka); ostatné znaky ponechá bez zmeny.",
      "o": [
        "Nahradí medzery a znaky nového riadku znakom '.' (bodka); ostatné znaky ponechá bez zmeny.",
        "7 (hodnotu posledného kladného prvku). Ak v poli nie je žiadne kladné číslo, vráti -1.",
        "binary_num(1) vráti 1 (1 je povolené číslo), binary_num(2) vráti 0 (nie je 0 ani 1)."
      ],
      "a": 0,
      "kw": [
        [
          "medzera",
          "medzera",
          "medzery",
          "medzier",
          "medzerou",
          "space"
        ],
        [
          "nový riadok",
          "novy riadok",
          "noveho riadku",
          "novych riadkov",
          "riadok",
          "riadku",
          "newline"
        ],
        [
          "bodka",
          "bodka",
          "bodkou",
          "znak .",
          "."
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Podľa zadania sa `' '` a `'\\n'` menia na `'.'`; ostatné znaky (aj tabulátor) ostávajú. Nič sa nezmazáva ani nepridáva — dĺžka reťazca zostáva rovnaká."
    },
    {
      "id": "zap_009",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Aký návratový typ má funkcia `vowels_count_2d` a čo vráti, keď dostane `NULL` (alebo neplatné rozmery)?",
      "a_text": "Návratový typ je int; pri NULL (alebo rows <= 0, cols <= 0) vráti -1.",
      "o": [
        "Návratový typ je int; pri NULL (alebo rows <= 0, cols <= 0) vráti -1.",
        "Zmení znamienko každému prvku poľa: { -2, 5, 0 }. Nula zostáva 0.",
        "atoi(s) alebo strtol(s, NULL, 10); prípadne sscanf(s, \"%d\", &x)."
      ],
      "a": 0,
      "kw": [
        [
          "int",
          "int",
          "integer",
          "cely",
          "cislo"
        ],
        [
          "mínus 1",
          "-1",
          "minus",
          "mínus",
          "null",
          "null vrati"
        ]
      ],
      "acc": [],
      "t": 0.99,
      "e": "Funkcia má signatúru `int vowels_count_2d(const int rows, const int cols, char strings[][cols])` a vracia počet samohlások ako `int`. Pri `NULL` alebo nekladných rozmeroch bezpečne vráti -1 (rovnaká konvencia ako ostatné funkcie v písomke)."
    },
    {
      "id": "zap_010",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Čo vráti funkcia `string_to_upper` pre reťazec \"Abc1\"?",
      "a_text": "ABC1",
      "o": [
        "ABC1",
        "cdef",
        "97"
      ],
      "a": 0,
      "kw": [
        [
          "ABC1",
          "abc1",
          "velke abc1"
        ]
      ],
      "acc": [
        "ABC1"
      ],
      "t": 0.99,
      "e": "Prevedie malé písmená na veľké, číslice a iné znaky nechá tak. Pri `NULL` nič nerobí (vráti NULL)."
    },
    {
      "id": "zap_011",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Napíš výsledok volania `strcmp(\"abc\", \"abd\")` (stačí znamienko alebo číslo).",
      "a_text": "záporné číslo (napr. -1 alebo -3) — \"abc\" je menšie ako \"abd\"",
      "o": [
        "záporné číslo (napr. -1 alebo -3) — \"abc\" je menšie ako \"abd\"",
        "atoi(s) alebo strtol(s, NULL, 10); prípadne sscanf(s, \"%d\", &x).",
        "Zmení znamienko každému prvku poľa: { -2, 5, 0 }. Nula zostáva 0."
      ],
      "a": 0,
      "kw": [
        [
          "záporné",
          "zaporne",
          "minus",
          "negativ",
          "-1",
          "-3",
          "menej",
          "mensie"
        ]
      ],
      "acc": [
        "-1",
        "-3",
        "zaporne cislo",
        "záporné číslo"
      ],
      "t": 0.99,
      "e": "`strcmp` vracia 0 pri zhode, záporné číslo, ak je prvý reťazec menší (na prvom rozdielnom znaku 'c' < 'd'), a kladné číslo, ak je väčší. Konkrétna hodnota nie je štandardom určená, len znamienko."
    },
    {
      "id": "zap_012",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Napíš C výraz, ktorý vráti dĺžku reťazca `s` (bez znaku '\\0').",
      "a_text": "strlen(s)",
      "o": [
        "strlen(s)",
        "ABC1",
        "cdef"
      ],
      "a": 0,
      "kw": [
        [
          "strlen",
          "strlen",
          "str len"
        ]
      ],
      "acc": [
        "strlen(s)",
        "strlen",
        "strlen(s);"
      ],
      "t": 0.99,
      "e": "Štandardná funkcia `strlen(s)` prejde reťazec po `'\\0'` a vráti počet znakov pred ním. `sizeof(s)` je niečo iné — počet bajtov premennej (pri poli vrátane `'\\0'`)."
    },
    {
      "id": "zap_013",
      "c": "ZAP – Round 2",
      "kind": "code",
      "q": "Napíš, ako bezpečne načítaš riadok vrátane medzier do `char buf[100]` zo štandardného vstupu.",
      "a_text": "fgets(buf, sizeof(buf), stdin);",
      "o": [
        "fgets(buf, sizeof(buf), stdin);",
        "4 bajty (3 znaky 'a','b','c' + '\\0')",
        "llo (reťazec od prvého výskytu znaku 'l')"
      ],
      "a": 0,
      "kw": [
        [
          "fgets",
          "fgets"
        ],
        [
          "buf",
          "buf",
          "sizeof",
          "100"
        ],
        [
          "stdin",
          "stdin"
        ]
      ],
      "acc": [
        "fgets(buf, sizeof(buf), stdin);",
        "fgets(buf, 100, stdin);",
        "fgets(buf, sizeof buf, stdin);"
      ],
      "t": 0.66,
      "e": "`fgets(buf, sizeof(buf), stdin);` prečíta najviac `sizeof(buf)-1` znakov, zahrnie aj medzery a ukončí reťazec `'\\0'`. Na rozdiel od `scanf(\"%s\", buf)` nepretečie pamäť a prečíta aj medzeru."
    },
    {
      "id": "zap_014",
      "c": "ZAP – Round 2",
      "kind": "code",
      "q": "Napíš cyklus, ktorý vypíše všetky prvky poľa `int a[N]` oddelené medzerou.",
      "a_text": "for (int i = 0; i < N; i++) printf(\"%d \", a[i]);",
      "o": [
        "for (int i = 0; i < N; i++) printf(\"%d \", a[i]);",
        "llo (reťazec od prvého výskytu znaku 'l')",
        "sizeof(a) = 4 (vrátane '\\0'), strlen(a) = 3 (bez '\\0')."
      ],
      "a": 0,
      "kw": [
        [
          "cyklus for",
          "for"
        ],
        [
          "podmienka",
          "i < n",
          "i<n",
          "i < n;"
        ],
        [
          "printf",
          "printf"
        ],
        [
          "prvok",
          "a[i]",
          "a [i]"
        ]
      ],
      "acc": [
        "for (int i = 0; i < N; i++) printf(\"%d \", a[i]);",
        "for (int i = 0; i < N; i++) printf(\"%d\", a[i]);"
      ],
      "t": 0.66,
      "e": "Prejdi indexy od 0 po N-1 a každý prvok vypíš. Hranica musí byť `i < N`, nie `i <= N` — inak čítaš mimo poľa (`a[N]` už neexistuje)."
    },
    {
      "id": "zap_015",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Čo vypíše `printf(\"%d\", 7 / 2);`? (Celé číslo láme celočíselne.)",
      "a_text": "3",
      "o": [
        "3",
        "0",
        "9"
      ],
      "a": 0,
      "kw": [
        [
          "3",
          "3",
          "tri"
        ]
      ],
      "acc": [
        "3",
        "3 (celociselne delenie)"
      ],
      "t": 0.99,
      "e": "Pri delení dvoch celých čísel sa zvyšok zahadzuje: 7 / 2 = 3 (nie 3,5). Ak chceš 3,5, aspoň jeden operand musí byť reálny, napr. `7 / 2.0`."
    },
    {
      "id": "zap_016",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Čo vypíše `printf(\"%d\", 7 % 2);`?",
      "a_text": "1",
      "o": [
        "1",
        "2",
        "9"
      ],
      "a": 0,
      "kw": [
        [
          "1",
          "1",
          "jeden",
          "jedna"
        ]
      ],
      "acc": [
        "1"
      ],
      "t": 0.99,
      "e": "`%` je zvyšok po celočíselnom delení: 7 = 3·2 + 1, takže zvyšok je 1. Pozor, `%` v reťazci `printf` je formátovací znak, ale ako operátor je to modulo."
    },
    {
      "id": "zap_017",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Čo vypíše `printf(\"%s\", \"abcdef\" + 2);`?",
      "a_text": "cdef",
      "o": [
        "cdef",
        "ABC1",
        "97"
      ],
      "a": 0,
      "kw": [
        [
          "cdef",
          "cdef"
        ]
      ],
      "acc": [
        "cdef"
      ],
      "t": 0.99,
      "e": "`\"abcdef\" + 2` je ukazovateľ na tretí znak reťazca (index 2 = 'c'); `printf(\"%s\", ...)` vypisuje od tohto znaku až po `'\\0'`, teda `cdef`."
    },
    {
      "id": "zap_018",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Koľko bajtov zaberá pole `char s[] = \"abc\";` vrátane ukončovacieho znaku?",
      "a_text": "4 bajty (3 znaky 'a','b','c' + '\\0')",
      "o": [
        "4 bajty (3 znaky 'a','b','c' + '\\0')",
        "fgets(buf, sizeof(buf), stdin);",
        "llo (reťazec od prvého výskytu znaku 'l')"
      ],
      "a": 0,
      "kw": [
        [
          "4",
          "4",
          "styri",
          "štyri"
        ],
        [
          "bajt",
          "bajt",
          "bajty",
          "bajtov",
          "bytes"
        ]
      ],
      "acc": [
        "4",
        "4 bajty",
        "4 byty"
      ],
      "t": 0.66,
      "e": "Reťazcový literál `\"abc\"` má 3 znaky a navyše ukončovací znak `'\\0'`, takže pole má 4 bajty (`sizeof(s) == 4`)."
    },
    {
      "id": "zap_019",
      "c": "ZAP – Round 3",
      "kind": "short",
      "q": "Ako zistíš počet riadkov a počet stĺpcov 2D poľa `int a[R][C]` v C?",
      "a_text": "Počet riadkov: sizeof(a) / sizeof(a[0]); počet stĺpcov: sizeof(a[0]) / sizeof(a[0][0]).",
      "o": [
        "Počet riadkov: sizeof(a) / sizeof(a[0]); počet stĺpcov: sizeof(a[0]) / sizeof(a[0][0]).",
        "Dvojica zmien (drow, dcol), ktorá sa pripočíta k aktuálnej pozícii. Doľava = (0, -1).",
        "Hore (-1, 0), dole (1, 0), vľavo (0, -1), vpravo (0, 1) — v poradí (riadok, stĺpec)."
      ],
      "a": 0,
      "kw": [
        [
          "sizeof",
          "sizeof"
        ],
        [
          "riadky",
          "riadk",
          "riadky",
          "riadkov",
          "row"
        ],
        [
          "stĺpce",
          "stlpc",
          "stlpce",
          "stlpcov",
          "col"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "`sizeof(a)` je veľkosť celej matice, `sizeof(a[0])` veľkosť jedného riadku → počet riadkov. `sizeof(a[0]) / sizeof(a[0][0])` dá počet prvkov v riadku = počet stĺpcov. Funguje len v tej istej funkcii, kde je pole ako skutočné pole (nie ukazovateľ)."
    },
    {
      "id": "zap_020",
      "c": "ZAP – Round 3",
      "kind": "short",
      "q": "Čo vráti `max_2d` pre maticu, ktorej všetky prvky sú záporné?",
      "a_text": "Najväčší prvok matice (najmenej záporný), nie 0 — maximum treba inicializovať prvkom a[0][0], nie nulou.",
      "o": [
        "Najväčší prvok matice (najmenej záporný), nie 0 — maximum treba inicializovať prvkom a[0][0], nie nulou.",
        "Zmení znamienko každému prvku 2D poľa (a[i][j] = -a[i][j]); potrebuje počet riadkov R a počet stĺpcov C.",
        "for (int i = 0; i < R; i++) { for (int j = 0; j < C; j++) printf(\"%d \", a[i][j]); printf(\"\\n\"); }"
      ],
      "a": 0,
      "kw": [
        [
          "najväčší prvok",
          "najvacsi",
          "maximaln",
          "maximum",
          "najmensi",
          "prvok",
          "prvkom"
        ],
        [
          "nie nula",
          "nie 0",
          "nie nulou",
          "a[0][0]",
          "prvkom",
          "zaporn",
          "nezapocitavaj"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Keby si `max` inicializoval 0, pri všetkých záporných prvkoch by zostalo 0 a to nie je prvok matice. Správne je `max = a[0][0]` a potom porovnávať ostatné prvky."
    },
    {
      "id": "zap_021",
      "c": "ZAP – Round 3",
      "kind": "short",
      "q": "Vymenuj štyri základné smery v 2D poli (smerové vektory).",
      "a_text": "Hore (-1, 0), dole (1, 0), vľavo (0, -1), vpravo (0, 1) — v poradí (riadok, stĺpec).",
      "o": [
        "Hore (-1, 0), dole (1, 0), vľavo (0, -1), vpravo (0, 1) — v poradí (riadok, stĺpec).",
        "Dvojica zmien (drow, dcol), ktorá sa pripočíta k aktuálnej pozícii. Doľava = (0, -1).",
        "Počet riadkov: sizeof(a) / sizeof(a[0]); počet stĺpcov: sizeof(a[0]) / sizeof(a[0][0])."
      ],
      "a": 0,
      "kw": [
        [
          "hore",
          "hore",
          "nahor",
          "north"
        ],
        [
          "dole",
          "dole",
          "nadol",
          "juh",
          "south"
        ],
        [
          "vľavo",
          "vlavo",
          "vľavo",
          "left",
          "zapad"
        ],
        [
          "vpravo",
          "vpravo",
          "pravo",
          "right",
          "vychod"
        ]
      ],
      "acc": [],
      "t": 0.99,
      "e": "Pri súradniciach (riadok, stĺpec): hore = (-1, 0), dole = (1, 0), vľavo = (0, -1), vpravo = (0, 1). V cykloch sa často používajú polia `drow[] = {-1, 1, 0, 0}` a `dcol[] = {0, 0, -1, 1}`."
    },
    {
      "id": "zap_022",
      "c": "ZAP – Round 3",
      "kind": "code",
      "q": "Napíš v C podmienku, ktorá overí, že index `i` je v platnom rozsahu poľa `int a[N]`.",
      "a_text": "if (i >= 0 && i < N)",
      "o": [
        "if (i >= 0 && i < N)",
        "4",
        "int a[R][C] = {0}; alebo dvojitým cyklom a[i][j] = 0;"
      ],
      "a": 0,
      "kw": [
        [
          "horná hranica",
          "i < n",
          "i<n",
          "i <= n - 1",
          "i < n;",
          "n"
        ],
        [
          "dolná hranica",
          "i >= 0",
          "i>=0",
          "i > -1",
          "0"
        ]
      ],
      "acc": [
        "i >= 0 && i < N",
        "if (i >= 0 && i < N)",
        "i < N && i >= 0"
      ],
      "t": 0.66,
      "e": "Platné indexy poľa `a[N]` sú 0 až N-1, preto `i >= 0 && i < N`. Pozor na `i <= N` — to je už mimo poľa (index N neexistuje). Pre `unsigned` je kontrola `i >= 0` zbytočná."
    },
    {
      "id": "zap_023",
      "c": "ZAP – Round 3",
      "kind": "short",
      "q": "Čo je chyba „index mimo poľa“ (out of bounds) a čo môže spôsobiť?",
      "a_text": "Prístup na index mimo platného rozsahu poľa (mimo 0..N-1) — čítaš/zapisuješ pamäť, ktorá ti nepatrí; následkom je nedefinované správanie, prepísanie iných premenných alebo segfault.",
      "o": [
        "Prístup na index mimo platného rozsahu poľa (mimo 0..N-1) — čítaš/zapisuješ pamäť, ktorá ti nepatrí; následkom je nedefinované správanie, prepísanie iných premenných alebo segfault.",
        "Najväčší prvok matice (najmenej záporný), nie 0 — maximum treba inicializovať prvkom a[0][0], nie nulou.",
        "Zmení znamienko každému prvku 2D poľa (a[i][j] = -a[i][j]); potrebuje počet riadkov R a počet stĺpcov C."
      ],
      "a": 0,
      "kw": [
        [
          "mimo rozsahu",
          "mimo",
          "out of bounds",
          "prekroc",
          "prekroč",
          "neplatn",
          "rozsah",
          "hranic",
          "vacsi",
          "väčší"
        ],
        [
          "pamäť",
          "pamat",
          "pamäť",
          "pamati",
          "segfault",
          "prepis",
          "prepíš",
          "nedefinovan",
          "zruti",
          "spad",
          "pad"
        ]
      ],
      "acc": [],
      "t": 0.99,
      "e": "C nekontroluje hranice polí. `a[N]` alebo `a[-1]` je stále len adresa v pamäti — môžeš prepísať inú premennú, poškodiť zásobník alebo dostať segfault. Preto vždy kontroluj `i >= 0 && i < N`."
    },
    {
      "id": "zap_024",
      "c": "ZAP – zápočtový test",
      "kind": "short",
      "q": "Čo je rekurzia a aké dve časti musí mať rekurzívna funkcia?",
      "a_text": "Funkcia, ktorá volá samú seba. Musí mať bázu (ukončovaciu podmienku) a rekurzívny krok (volanie s jednoduchším vstupom).",
      "o": [
        "Funkcia, ktorá volá samú seba. Musí mať bázu (ukončovaciu podmienku) a rekurzívny krok (volanie s jednoduchším vstupom).",
        "Premenná, ktorá obsahuje adresu inej premennej/objektu v pamäti. Deklaruje sa s hviezdičkou: int *p; dereferencia *p, adresa &x.",
        "Pri while sa podmienka testuje pred telom — telo sa nemusí vykonať ani raz. Pri do-while sa testuje až po tele — telo sa vykoná aspoň raz."
      ],
      "a": 0,
      "kw": [
        [
          "volá seba",
          "seba",
          "sam seba",
          "vola sa",
          "volá sa",
          "samu seba"
        ],
        [
          "báza",
          "baza",
          "bázu",
          "zaklad",
          "zakladnu",
          "ukonc",
          "ukonč",
          "podmienk",
          "base"
        ],
        [
          "rekurzívny krok",
          "krok",
          "rekurzi",
          "zavol",
          "volanie",
          "zjednodusi",
          "zmensi"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Rekurzia = riešenie úlohy pomocou menšej verzie tej istej úlohy. Báza (base case) zastaví rekurziu, rekurzívny krok sa stará o priblíženie k báze. Bez bázy dôjde k preplneniu zásobníka."
    },
    {
      "id": "zap_025",
      "c": "ZAP – zápočtový test",
      "kind": "short",
      "q": "Čo je to preplnenie zásobníka (stack overflow) pri rekurzii?",
      "a_text": "Príliš veľa rekurzívnych volaní (chýbajúca alebo nedosiahnuteľná báza, príliš veľká hĺbka) vyčerpá obmedzený priestor zásobníka → program spadne.",
      "o": [
        "Príliš veľa rekurzívnych volaní (chýbajúca alebo nedosiahnuteľná báza, príliš veľká hĺbka) vyčerpá obmedzený priestor zásobníka → program spadne.",
        "Presný postup riešenia úlohy. Vlastnosti: konečnosť, jednoznačnosť (determinovanosť), vstup, výstup, elementárnosť, efektívnosť, všeobecnosť.",
        "`i++` (postfix) vráti pôvodnú hodnotu a potom zvýši i; `++i` (prefix) najprv zvýši i a vráti novú hodnotu. Ako samostatný príkaz sa správajú rovnako."
      ],
      "a": 0,
      "kw": [
        [
          "zásobník",
          "zasobnik",
          "stack"
        ],
        [
          "veľa volaní",
          "veľa",
          "vela",
          "hlbka",
          "hlbku",
          "rekurzi",
          "volan",
          "baza",
          "bázu",
          "nekonec",
          "nekon"
        ]
      ],
      "acc": [],
      "t": 0.99,
      "e": "Každé volanie funkcie si na zásobníku nechá rámec (parametre, lokálne premenné, návratová adresa). Pri nekonečnej rekurzii alebo veľkej hĺbke zásobník dôjde a program spadne (stack overflow)."
    },
    {
      "id": "zap_026",
      "c": "ZAP – zápočtový test",
      "kind": "short",
      "q": "Aký je rozdiel medzi cyklami `while` a `do-while`?",
      "a_text": "Pri while sa podmienka testuje pred telom — telo sa nemusí vykonať ani raz. Pri do-while sa testuje až po tele — telo sa vykoná aspoň raz.",
      "o": [
        "Pri while sa podmienka testuje pred telom — telo sa nemusí vykonať ani raz. Pri do-while sa testuje až po tele — telo sa vykoná aspoň raz.",
        "Presný postup riešenia úlohy. Vlastnosti: konečnosť, jednoznačnosť (determinovanosť), vstup, výstup, elementárnosť, efektívnosť, všeobecnosť.",
        "Príliš veľa rekurzívnych volaní (chýbajúca alebo nedosiahnuteľná báza, príliš veľká hĺbka) vyčerpá obmedzený priestor zásobníka → program spadne."
      ],
      "a": 0,
      "kw": [
        [
          "while pred",
          "pred",
          "na zaciatku",
          "nemusi",
          "nemusí",
          "0 krat",
          "nulakrat",
          "nula krat"
        ],
        [
          "do-while po",
          "do while",
          "do-while",
          "po",
          "na konci",
          "aspon raz",
          "aspoň raz",
          "raz"
        ],
        [
          "test podmienky",
          "test",
          "podmienk",
          "kontrol"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "`while (podm) { telo; }` najprv testuje podmienku. `do { telo; } while (podm);` najprv vykoná telo a podmienku testuje až potom — preto sa vykoná vždy aspoň raz (napr. načítanie vstupu)."
    },
    {
      "id": "zap_027",
      "c": "ZAP – zápočtový test",
      "kind": "short",
      "q": "Vymenuj tri druhy cyklov v jazyku C.",
      "a_text": "for, while, do-while",
      "o": [
        "for, while, do-while",
        "Reálne číslo: %f (prípadne %lf pri scanf, %g/%e); celé číslo: %d (int), %ld pre long.",
        "Názov/meno programu, ktorým bol program spustený (napr. ./program), nie prvý argument „hello“."
      ],
      "a": 0,
      "kw": [
        [
          "for",
          "for"
        ],
        [
          "while",
          "while"
        ],
        [
          "do-while",
          "do while",
          "do-while",
          "dowhile"
        ]
      ],
      "acc": [],
      "t": 0.99,
      "e": "C má tri cykly: `for` (počítaný, inicializácia; podmienka; krok), `while` (podmienka pred telom) a `do-while` (podmienka po tele, telo aspoň raz)."
    },
    {
      "id": "zap_028",
      "c": "ZAP – zápočtový test",
      "kind": "short",
      "q": "Čo znamená `NULL` a na čo sa používa?",
      "a_text": "Nulový (prázdny) ukazovateľ — hodnota, ktorá neukazuje na žiadny platný objekt. Používa sa na označenie neplatného/neexistujúceho ukazovateľa a pred dereferenciou sa kontroluje (if (p != NULL)).",
      "o": [
        "Nulový (prázdny) ukazovateľ — hodnota, ktorá neukazuje na žiadny platný objekt. Používa sa na označenie neplatného/neexistujúceho ukazovateľa a pred dereferenciou sa kontroluje (if (p != NULL)).",
        "`argc` je počet argumentov príkazového riadku (vrátane názvu programu, vždy aspoň 1); `argv` je pole reťazcov s argumentmi — argv[0] je názov programu, ďalšie sú parametre, argv[argc] je NULL.",
        "Prístup do neplatnej pamäte — napr. dereferencia NULL alebo neinicializovaného ukazovateľa, zápis/čítanie mimo poľa, zápis do reťazcového literálu, použitie uvoľnenej pamäte (use-after-free)."
      ],
      "a": 0,
      "kw": [
        [
          "nulový ukazovateľ",
          "nulov",
          "nula",
          "0",
          "ziadn",
          "žiadn",
          "neplatn",
          "prazdn",
          "prázdn"
        ],
        [
          "ukazovateľ",
          "ukazovatel",
          "ukazovateľ",
          "pointer",
          "adres",
          "pamat",
          "objekt"
        ]
      ],
      "acc": [],
      "t": 0.99,
      "e": "`NULL` je makro zo `<stddef.h>` (typicky `((void *)0)`). Znamená „ukazovateľ nikam“. Vracia ho napr. `malloc` pri zlyhaní alebo `strchr`, keď znak nenašiel. Vždy kontroluj `if (p != NULL)` pred použitím `*p`."
    },
    {
      "id": "zap_029",
      "c": "ZAP – zápočtový test",
      "kind": "short",
      "q": "Vysvetli, prečo je `scanf(\"%s\", buf)` nebezpečné a čím ho nahradiť.",
      "a_text": "`%s` nemá obmedzenie dĺžky — vstup dlhší ako veľkosť buffera prepíše pamäť za bufferom (buffer overflow). Nahradiť sa dá `fgets(buf, sizeof(buf), stdin)` alebo šírkou `scanf(\"%99s\", buf)`.",
      "o": [
        "`%s` nemá obmedzenie dĺžky — vstup dlhší ako veľkosť buffera prepíše pamäť za bufferom (buffer overflow). Nahradiť sa dá `fgets(buf, sizeof(buf), stdin)` alebo šírkou `scanf(\"%99s\", buf)`.",
        "`char s[]` je lokálne pole (4 bajty vrátane '\\0'), ktoré sa dá meniť. `char *s` je ukazovateľ na reťazcový literál v pamäti len na čítanie — obsah sa meniť nesmie (nedefinované správanie).",
        "Zásobník je oblasť pamäte pre lokálne premenné a volania funkcií (rámce), rýchla, malá, LIFO; halda je oblasť pre dynamicky alokovanú pamäť (malloc/free), väčšia, spravovaná programátorom."
      ],
      "a": 0,
      "kw": [
        [
          "bez šírky",
          "bez sirky",
          "bez šírky",
          "nemá obmedzenie",
          "nema obmedzenie",
          "pretecie",
          "pretečie",
          "prepise",
          "prepíše",
          "buffer overflow",
          "prekroci",
          "prekročí"
        ],
        [
          "fgets",
          "fgets",
          "sirka",
          "šírka",
          "%99s",
          "99",
          "sizeof",
          "obmedz"
        ]
      ],
      "acc": [],
      "t": 0.99,
      "e": "`scanf(\"%s\", buf)` nevie, aký veľký je buffer — zapíše celé slovo, aj keď presahuje `sizeof(buf)`, a prepíše pamäť za ním. Bezpečne: `fgets(buf, sizeof(buf), stdin)` (prečíta aj medzery a ukončí `\\0`) alebo `scanf(\"%99s\", buf)` pre `char buf[100]`."
    },
    {
      "id": "zap_030",
      "c": "ZAP – zápočtový test",
      "kind": "short",
      "q": "Aký je rozdiel medzi `malloc` a `calloc`?",
      "a_text": "`calloc(n, size)` alokuje pamäť pre n prvkov a celú ju vynuluje (všetky bajty = 0). `malloc(size)` alokuje pamäť, ale jej obsah nie je inicializovaný (zostáva v nej neplatná/stará hodnota).",
      "o": [
        "`calloc(n, size)` alokuje pamäť pre n prvkov a celú ju vynuluje (všetky bajty = 0). `malloc(size)` alokuje pamäť, ale jej obsah nie je inicializovaný (zostáva v nej neplatná/stará hodnota).",
        "`char s[]` je lokálne pole (4 bajty vrátane '\\0'), ktoré sa dá meniť. `char *s` je ukazovateľ na reťazcový literál v pamäti len na čítanie — obsah sa meniť nesmie (nedefinované správanie).",
        "`%s` nemá obmedzenie dĺžky — vstup dlhší ako veľkosť buffera prepíše pamäť za bufferom (buffer overflow). Nahradiť sa dá `fgets(buf, sizeof(buf), stdin)` alebo šírkou `scanf(\"%99s\", buf)`."
      ],
      "a": 0,
      "kw": [
        [
          "calloc vynuluje",
          "calloc",
          "vynul",
          "nul",
          "zero",
          "inicializ",
          "0"
        ],
        [
          "malloc neinicializuje",
          "malloc",
          "neinicializ",
          "nebola inicializovana",
          "nie je inicializovana",
          "staru",
          "staré",
          "odpad"
        ]
      ],
      "acc": [],
      "t": 0.99,
      "e": "Obe alokujú dynamickú pamäť z haldy a vraciajú `void *` (treba pretypovať/uložiť do ukazovateľa a skontrolovať NULL). `calloc` navyše pamäť nuluje — hodí sa na polia. `realloc` mení veľkosť už alokovanej pamäte. Uvoľňuj vždy `free()`."
    },
    {
      "id": "zap_031",
      "c": "ZAP – zápočtový test",
      "kind": "short",
      "q": "Čo je memory leak (únik pamäte) a ako vzniká v C?",
      "a_text": "Alokovanú dynamickú pamäť cez malloc/calloc nikdy neuvoľníš cez free — pamäť ostáva zabratá, program môže postupne spotrebovať všetku pamäť a spomaliť/spadnúť.",
      "o": [
        "Alokovanú dynamickú pamäť cez malloc/calloc nikdy neuvoľníš cez free — pamäť ostáva zabratá, program môže postupne spotrebovať všetku pamäť a spomaliť/spadnúť.",
        "Predspracovanie (preprocesor) → kompilácia (preklad do assembleru/objektového súboru) → linkovanie (spojenie s knižnicami a vznik spustiteľného súboru).",
        "`i++` (postfix) vráti pôvodnú hodnotu a potom zvýši i; `++i` (prefix) najprv zvýši i a vráti novú hodnotu. Ako samostatný príkaz sa správajú rovnako."
      ],
      "a": 0,
      "kw": [
        [
          "neuvoľnená pamäť",
          "neuvoln",
          "neuvlon",
          "bez free",
          "nebolo free",
          "free",
          "leak",
          "unik"
        ],
        [
          "hromadí sa",
          "hromad",
          "rast",
          "zaber",
          "zabera",
          "spotreb",
          "vycerp",
          "minie",
          "strati",
          "pamäť",
          "pamat"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Pri `malloc`/`calloc` dostaneš pamäť z haldy; ak stratíš ukazovateľ alebo zabudneš `free(p)`, ostáva alokovaná až do skončenia programu. Pri dlho bežiacich programoch to vedie k rastu spotreby pamäte. Každý `malloc` by mal mať zodpovedajúci `free`."
    },
    {
      "id": "zap_032",
      "c": "ZAP – zápočtový test",
      "kind": "short",
      "q": "Čo obsahuje `argv[0]` pri spustení programu `./program hello svet`?",
      "a_text": "Názov/meno programu, ktorým bol program spustený (napr. ./program), nie prvý argument „hello“.",
      "o": [
        "Názov/meno programu, ktorým bol program spustený (napr. ./program), nie prvý argument „hello“.",
        "Reálne číslo: %f (prípadne %lf pri scanf, %g/%e); celé číslo: %d (int), %ld pre long.",
        "Funkcia, ktorá volá samú seba. Musí mať bázu (ukončovaciu podmienku) a rekurzívny krok (volanie s jednoduchším vstupom)."
      ],
      "a": 0,
      "kw": [
        [
          "názov programu",
          "nazov",
          "meno",
          "cesta",
          "path",
          "program",
          "programu",
          "spustenia",
          "menovateľ"
        ]
      ],
      "acc": [],
      "t": 0.99,
      "e": "`argv[0]` je meno programu (reťazec, ktorým bol spustený), `argv[1]` = \"hello\", `argv[2]` = \"svet\", `argv[argc]` = NULL. `argc` je počet argumentov vrátane názvu programu (tu 3)."
    },
    {
      "id": "zap_033",
      "c": "ZAP – zápočtový test",
      "kind": "short",
      "q": "Čím vypíšeš v `printf` reálne číslo (double) a čím celé číslo?",
      "a_text": "Reálne číslo: %f (prípadne %lf pri scanf, %g/%e); celé číslo: %d (int), %ld pre long.",
      "o": [
        "Reálne číslo: %f (prípadne %lf pri scanf, %g/%e); celé číslo: %d (int), %ld pre long.",
        "Názov/meno programu, ktorým bol program spustený (napr. ./program), nie prvý argument „hello“.",
        "Funkcia, ktorá volá samú seba. Musí mať bázu (ukončovaciu podmienku) a rekurzívny krok (volanie s jednoduchším vstupom)."
      ],
      "a": 0,
      "kw": [
        [
          "reálne",
          "%f",
          "%lf",
          "%g",
          "%e",
          "f",
          "lf",
          "g"
        ],
        [
          "celé",
          "%d",
          "%ld",
          "%i",
          "d",
          "i",
          "ld"
        ]
      ],
      "acc": [],
      "t": 0.99,
      "e": "V `printf` sa `double` vypisuje `%f` (alebo `%g`, `%e`), `int` cez `%d`, `long` cez `%ld`, `char` cez `%c`, reťazec `%s`, ukazovateľ `%p`, `unsigned` `%u`. V `scanf` treba pre `double` použiť `%lf`."
    },
    {
      "id": "zap_034",
      "c": "ZAP – zápočtový test",
      "kind": "short",
      "q": "Čo sú `argc` a `argv` v `int main(int argc, char *argv[])`?",
      "a_text": "`argc` je počet argumentov príkazového riadku (vrátane názvu programu, vždy aspoň 1); `argv` je pole reťazcov s argumentmi — argv[0] je názov programu, ďalšie sú parametre, argv[argc] je NULL.",
      "o": [
        "`argc` je počet argumentov príkazového riadku (vrátane názvu programu, vždy aspoň 1); `argv` je pole reťazcov s argumentmi — argv[0] je názov programu, ďalšie sú parametre, argv[argc] je NULL.",
        "Prístup do neplatnej pamäte — napr. dereferencia NULL alebo neinicializovaného ukazovateľa, zápis/čítanie mimo poľa, zápis do reťazcového literálu, použitie uvoľnenej pamäte (use-after-free).",
        "Nulový (prázdny) ukazovateľ — hodnota, ktorá neukazuje na žiadny platný objekt. Používa sa na označenie neplatného/neexistujúceho ukazovateľa a pred dereferenciou sa kontroluje (if (p != NULL))."
      ],
      "a": 0,
      "kw": [
        [
          "argc počet",
          "argc",
          "pocet",
          "počet",
          "kolko",
          "koľko",
          "argumentov"
        ],
        [
          "argv pole",
          "argv",
          "pole",
          "retaz",
          "reťaz",
          "string",
          "text"
        ],
        [
          "názov programu",
          "nazov",
          "názov",
          "meno",
          "cesta",
          "program",
          "programu"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "`argc` = argument count (počet vrátane názvu programu). `argv` = argument vector (pole `char *`, ukončené NULL na `argv[argc]`). Napr. `./program -h` → argc=2, argv[0]=\"./program\", argv[1]=\"-h\"."
    },
    {
      "id": "zap_035",
      "c": "ZAP – zápočtový test",
      "kind": "short",
      "q": "Vymenuj fázy prekladu C programu (od zdrojového kódu po spustiteľný súbor).",
      "a_text": "Predspracovanie (preprocesor) → kompilácia (preklad do assembleru/objektového súboru) → linkovanie (spojenie s knižnicami a vznik spustiteľného súboru).",
      "o": [
        "Predspracovanie (preprocesor) → kompilácia (preklad do assembleru/objektového súboru) → linkovanie (spojenie s knižnicami a vznik spustiteľného súboru).",
        "`i++` (postfix) vráti pôvodnú hodnotu a potom zvýši i; `++i` (prefix) najprv zvýši i a vráti novú hodnotu. Ako samostatný príkaz sa správajú rovnako.",
        "Príliš veľa rekurzívnych volaní (chýbajúca alebo nedosiahnuteľná báza, príliš veľká hĺbka) vyčerpá obmedzený priestor zásobníka → program spadne."
      ],
      "a": 0,
      "kw": [
        [
          "preprocesor",
          "predsprac",
          "preprocesor",
          "preproces"
        ],
        [
          "kompilácia",
          "kompil",
          "preklad",
          "asembler",
          "objektov"
        ],
        [
          "linkovanie",
          "link",
          "spajanie",
          "spájanie",
          "spojenie",
          "zlinkov"
        ]
      ],
      "acc": [],
      "t": 0.99,
      "e": "1. Preprocesor spracuje `#include`, `#define`, podmienený preklad. 2. Kompilátor preloží C do assembleru a assembler do objektového súboru (.o/.obj). 3. Linker spojí objektové súbory s knižnicami (libc) a vytvorí spustiteľný súbor."
    },
    {
      "id": "zap_036",
      "c": "ZAP – zápočtový test",
      "kind": "short",
      "q": "Aký je rozdiel medzi `char s[] = \"abc\";` a `char *s = \"abc\";`?",
      "a_text": "`char s[]` je lokálne pole (4 bajty vrátane '\\0'), ktoré sa dá meniť. `char *s` je ukazovateľ na reťazcový literál v pamäti len na čítanie — obsah sa meniť nesmie (nedefinované správanie).",
      "o": [
        "`char s[]` je lokálne pole (4 bajty vrátane '\\0'), ktoré sa dá meniť. `char *s` je ukazovateľ na reťazcový literál v pamäti len na čítanie — obsah sa meniť nesmie (nedefinované správanie).",
        "`%s` nemá obmedzenie dĺžky — vstup dlhší ako veľkosť buffera prepíše pamäť za bufferom (buffer overflow). Nahradiť sa dá `fgets(buf, sizeof(buf), stdin)` alebo šírkou `scanf(\"%99s\", buf)`.",
        "Zásobník je oblasť pamäte pre lokálne premenné a volania funkcií (rámce), rýchla, malá, LIFO; halda je oblasť pre dynamicky alokovanú pamäť (malloc/free), väčšia, spravovaná programátorom."
      ],
      "a": 0,
      "kw": [
        [
          "pole",
          "pole",
          "array",
          "zasobnik",
          "stack",
          "4",
          "styri",
          "štyri",
          "bajt"
        ],
        [
          "ukazovateľ na literál",
          "ukazovatel",
          "ukazovateľ",
          "pointer",
          "literal",
          "len na citanie",
          "read only",
          "nemodifik",
          "nemeni",
          "iba na citanie"
        ]
      ],
      "acc": [],
      "t": 0.99,
      "e": "`char s[] = \"abc\";` vytvorí na zásobníku vlastnú kópiu (4 bajty) — `s[0] = 'X'` je v poriadku. `char *s = \"abc\";` uloží len adresu na literál, ktorý môže byť v read-only pamäti; zápis `s[0] = 'X'` je nedefinované správanie (často segfault)."
    },
    {
      "id": "zap_037",
      "c": "ZAP – zápočtový test",
      "kind": "short",
      "q": "Čo je to segfault (segmentation fault) a čo ho v C najčastejšie spôsobí?",
      "a_text": "Prístup do neplatnej pamäte — napr. dereferencia NULL alebo neinicializovaného ukazovateľa, zápis/čítanie mimo poľa, zápis do reťazcového literálu, použitie uvoľnenej pamäte (use-after-free).",
      "o": [
        "Prístup do neplatnej pamäte — napr. dereferencia NULL alebo neinicializovaného ukazovateľa, zápis/čítanie mimo poľa, zápis do reťazcového literálu, použitie uvoľnenej pamäte (use-after-free).",
        "`argc` je počet argumentov príkazového riadku (vrátane názvu programu, vždy aspoň 1); `argv` je pole reťazcov s argumentmi — argv[0] je názov programu, ďalšie sú parametre, argv[argc] je NULL.",
        "`calloc(n, size)` alokuje pamäť pre n prvkov a celú ju vynuluje (všetky bajty = 0). `malloc(size)` alokuje pamäť, ale jej obsah nie je inicializovaný (zostáva v nej neplatná/stará hodnota)."
      ],
      "a": 0,
      "kw": [
        [
          "neplatná pamäť",
          "pamat",
          "pamäť",
          "adres",
          "pristup",
          "prístup",
          "mimo",
          "null",
          "neplatn",
          "uvoln",
          "uvoľn",
          "pretecen",
          "preteč",
          "buffer",
          "out of bounds",
          "literal",
          "literál",
          "use after free"
        ]
      ],
      "acc": [],
      "t": 0.99,
      "e": "Segmentation fault (SIGSEGV) nastane, keď program pristúpi na adresu, ktorú nemá dovolené čítať/zapisovať. Typické príčiny: dereferencia NULL, neinicializovaný ukazovateľ, `a[N]`/`a[-1]`, `free(p); *p = 1;`, zápis do `char *s = \"abc\"`. Riešenie: kontrolovať hranice a ukazovatele, kompilovať s `-g` a použiť gdb/valgrind."
    },
    {
      "id": "zap_038",
      "c": "ZAP – Karel",
      "kind": "code",
      "q": "Ako Karel pozbiera všetky značky na aktuálnom políčku? Napíš príkaz alebo cyklus.",
      "a_text": "while (beeper_present()) pick_beeper();",
      "o": [
        "while (beeper_present()) pick_beeper();",
        "facing_north() — a na juh facing_south()",
        "Dvakrát turn_left(): turn_left(); turn_left();"
      ],
      "a": 0,
      "kw": [
        [
          "while",
          "while"
        ],
        [
          "beeper_present",
          "beeper_present",
          "beeper present",
          "on beeper"
        ],
        [
          "pick_beeper",
          "pick_beeper",
          "pick beeper"
        ]
      ],
      "acc": [
        "while (beeper_present()) pick_beeper();",
        "while(beeper_present()) pick_beeper();"
      ],
      "t": 0.66,
      "e": "`pick_beeper()` vezme len jednu značku. Ak ich je na políčku viac, treba cyklus: `while (beeper_present()) pick_beeper();`. Podmienka `beeper_present()` skončí, keď už žiadna nezostala."
    },
    {
      "id": "zap_039",
      "c": "ZAP – Karel",
      "kind": "short",
      "q": "Čo vracia `beepers_in_bag()` a ako túto hodnotu využiješ?",
      "a_text": "Počet značiek v Karelovom batohu. Dá sa overiť, či má vôbec čo položiť: if (beepers_in_bag() > 0) put_beeper();",
      "o": [
        "Počet značiek v Karelovom batohu. Dá sa overiť, či má vôbec čo položiť: if (beepers_in_bag() > 0) put_beeper();",
        "Posunie Karela o jedno políčko dopredu v smere, ktorým je otočený. Nemožno ho použiť, ak je pred ním stena (`front_is_blocked()`).",
        "Položí jednu značku z batohu na aktuálne políčko. Nemožno ho zavolať, ak Karel nemá v batohu žiadnu značku (beepers_in_bag() == 0)."
      ],
      "a": 0,
      "kw": [
        [
          "počet značiek v batohu",
          "pocet",
          "počet",
          "batoh",
          "bag",
          "znac",
          "znač"
        ],
        [
          "put_beeper",
          "put_beeper",
          "polož",
          "poloz",
          "ulož",
          "uloz",
          "kontrola",
          "over"
        ]
      ],
      "acc": [],
      "t": 0.99,
      "e": "`beepers_in_bag()` je počet značiek, ktoré má Karel pri sebe (v batohu). `beepers_in_bag() > 0` znamená, že môže bezpečne zavolať `put_beeper()`. Pozor: `beeper_present()` sa pýta na políčko pod Karelom, `beepers_in_bag()` na batoh."
    },
    {
      "id": "zap_040",
      "c": "ZAP – Karel",
      "kind": "short",
      "q": "Ktorou funkciou overíš, že Karel sa pozerá na sever (prípadne na juh)?",
      "a_text": "facing_north() — a na juh facing_south()",
      "o": [
        "facing_north() — a na juh facing_south()",
        "while (beeper_present()) pick_beeper();",
        "Dvakrát turn_left(): turn_left(); turn_left();"
      ],
      "a": 0,
      "kw": [
        [
          "facing_north",
          "facing_north",
          "facing north"
        ],
        [
          "facing_south",
          "facing_south",
          "facing south"
        ]
      ],
      "acc": [
        "facing_north()",
        "facing_north() || facing_south()",
        "facing_north(); facing_south()"
      ],
      "t": 0.66,
      "e": "Karel má smerové senzory `facing_north()`, `facing_south()`, `facing_east()`, `facing_west()`. Vertikálny smer sa dá overiť ako `facing_north() || facing_south()`."
    },
    {
      "id": "zap_041",
      "c": "ZAP – Karel",
      "kind": "short",
      "q": "Ako otočíš Karela o 180° (napr. z východu na západ)?",
      "a_text": "Dvakrát turn_left(): turn_left(); turn_left();",
      "o": [
        "Dvakrát turn_left(): turn_left(); turn_left();",
        "facing_north() — a na juh facing_south()",
        "while (beeper_present()) pick_beeper();"
      ],
      "a": 0,
      "kw": [
        [
          "turn_left",
          "turn_left",
          "turn left",
          "vlavo",
          "vľavo"
        ],
        [
          "dvakrát",
          "2",
          "dva",
          "dve",
          "dvakrat",
          "dvakrát",
          "two"
        ]
      ],
      "acc": [
        "turn_left(); turn_left();",
        "2x turn_left()",
        "dva razy turn_left()",
        "dvakrat turn_left()"
      ],
      "t": 0.66,
      "e": "Otočenie o 180° = dve otočenia doľava (alebo dve doprava). Karel má priamo len `turn_left()`, preto na 180° voláš `turn_left(); turn_left();`."
    },
    {
      "id": "zap_042",
      "c": "ZAP – Karel",
      "kind": "short",
      "q": "Čo robí `put_beeper()` a kedy ho nemôžeš zavolať?",
      "a_text": "Položí jednu značku z batohu na aktuálne políčko. Nemožno ho zavolať, ak Karel nemá v batohu žiadnu značku (beepers_in_bag() == 0).",
      "o": [
        "Položí jednu značku z batohu na aktuálne políčko. Nemožno ho zavolať, ak Karel nemá v batohu žiadnu značku (beepers_in_bag() == 0).",
        "Posunie Karela o jedno políčko dopredu v smere, ktorým je otočený. Nemožno ho použiť, ak je pred ním stena (`front_is_blocked()`).",
        "Počet značiek v Karelovom batohu. Dá sa overiť, či má vôbec čo položiť: if (beepers_in_bag() > 0) put_beeper();"
      ],
      "a": 0,
      "kw": [
        [
          "položí značku",
          "polož",
          "poloz",
          "položí",
          "znack",
          "značk",
          "batoh"
        ],
        [
          "prázdny batoh",
          "ziadn",
          "žiadn",
          "nemá",
          "nema",
          "0",
          "beepers_in_bag",
          "prazdn",
          "prázdn"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "`put_beeper()` pridá jednu značku z batohu na políčko, kde Karel práve stojí. Podmienkou je `beepers_in_bag() > 0` — inak je volanie chybné. Opak je `pick_beeper()`, ktorý značku zdvihne z políčka."
    },
    {
      "id": "zap_043",
      "c": "ZAP – Karel",
      "kind": "short",
      "q": "Aký je rozdiel medzi `beeper_present()` a `beepers_in_bag()`?",
      "a_text": "`beeper_present()` zisťuje, či je značka na políčku pod Karelom; `beepers_in_bag()` udáva počet značiek v batohu Karela. Prvé sa týka zeme, druhé zásoby.",
      "o": [
        "`beeper_present()` zisťuje, či je značka na políčku pod Karelom; `beepers_in_bag()` udáva počet značiek v batohu Karela. Prvé sa týka zeme, druhé zásoby.",
        "Položí jednu značku z batohu na aktuálne políčko. Nemožno ho zavolať, ak Karel nemá v batohu žiadnu značku (beepers_in_bag() == 0).",
        "Posunie Karela o jedno políčko dopredu v smere, ktorým je otočený. Nemožno ho použiť, ak je pred ním stena (`front_is_blocked()`)."
      ],
      "a": 0,
      "kw": [
        [
          "beeper_present",
          "beeper_present",
          "beeper present",
          "polick",
          "políčk",
          "zemi",
          "zem",
          "pod"
        ],
        [
          "beepers_in_bag",
          "beepers_in_bag",
          "beepers in bag",
          "batoh",
          "bag",
          "zasob",
          "zásob"
        ],
        [
          "rozdiel",
          "rozdiel",
          "na policku",
          "na políčku",
          "počet",
          "pocet"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "`beeper_present()` = je na aktuálnom políčku značka? `beepers_in_bag()` = koľko značiek nesie Karel v batohu. Pri zbieraní používaš `beeper_present()`, pri ukladaní kontroluješ `beepers_in_bag() > 0`."
    },
    {
      "id": "zap_044",
      "c": "ZAP – Karel",
      "kind": "short",
      "q": "V Karelovi je svet s rozmermi 8×8 (riadky 0–7, stĺpce 0–7). Kde stojí Karel po `find_south_east()` a kam je otočený?",
      "a_text": "V pravom dolnom (juhovýchodnom) rohu sveta, otočený na západ.",
      "o": [
        "V pravom dolnom (juhovýchodnom) rohu sveta, otočený na západ.",
        "trikrát zavoláš turn_left() — teda turn_left(); turn_left(); turn_left();",
        "Dvakrát turn_left(): turn_left(); turn_left();"
      ],
      "a": 0,
      "kw": [
        [
          "juhovýchodný roh",
          "juhovychod",
          "juhovýchod",
          "pravy dolny",
          "pravý dolný",
          "dolny roh",
          "dolný roh",
          "roh"
        ],
        [
          "západ",
          "zapad",
          "západ",
          "zapadne",
          "západne"
        ]
      ],
      "acc": [],
      "t": 0.99,
      "e": "`find_south_east()` zájde na juh (dokým môže), potom na východ a na konci sa otočí na západ (aby pozeral dovnútra sveta). V 8×8 svete skončí na políčku (7, 7), otočený na západ (`turn_left(); turn_left();`)."
    },
    {
      "id": "zap_045",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Čo vráti funkcia `binary_num(1)` a čo `binary_num(2)`?",
      "a_text": "binary_num(1) vráti 1 (1 je povolené číslo), binary_num(2) vráti 0 (nie je 0 ani 1).",
      "o": [
        "binary_num(1) vráti 1 (1 je povolené číslo), binary_num(2) vráti 0 (nie je 0 ani 1).",
        "S pomocnou: int t = a; a = b; b = t; Bez pomocnej: a = a + b; b = a - b; a = a - b;",
        "7 (hodnotu posledného kladného prvku). Ak v poli nie je žiadne kladné číslo, vráti -1."
      ],
      "a": 0,
      "kw": [
        [
          "1 pre 1",
          "1",
          "jedna",
          "povolen",
          "áno",
          "ano"
        ],
        [
          "0 pre 2",
          "0",
          "nula",
          "nie",
          "nesprav"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Podľa písomky 2020 je `binary_num(num)` test, či je číslo 0 alebo 1: `return (num == 0 || num == 1) ? 1 : 0;`. Pre 1 → 1, pre 2 → 0. Mimo rozsahu −1000 až 1000 vracia -1."
    },
    {
      "id": "zap_046",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Čo vráti funkcia `binary_num(-1001)` a prečo?",
      "a_text": "Vráti -1, pretože číslo je mimo povoleného rozsahu −1000 až 1000 (funkcia najprv kontroluje `num < -1000 || num > 1000`).",
      "o": [
        "Vráti -1, pretože číslo je mimo povoleného rozsahu −1000 až 1000 (funkcia najprv kontroluje `num < -1000 || num > 1000`).",
        "Rok je priestupný, ak je deliteľný 4, ale nie 100, alebo je deliteľný 400: (rok % 4 == 0 && rok % 100 != 0) || rok % 400 == 0.",
        "binary_num(0) vráti 1 a binary_num(5) vráti 0; funkcia vracia 1, len ak num je 0 alebo 1, inak 0 (pre číslo mimo −1000..1000 vráti -1)."
      ],
      "a": 0,
      "kw": [
        [
          "-1",
          "-1",
          "minus",
          "mínus",
          "mimo",
          "rozsah",
          "1000"
        ]
      ],
      "acc": [
        "-1"
      ],
      "t": 0.99,
      "e": "V riešení z písomky 2020 je prvá podmienka `if (num < -1000 || num > 1000) return -1;`. Pre -1001 teda funkcia vráti -1 bez ďalšieho skúmania."
    },
    {
      "id": "zap_047",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Kedy je rok priestupný? Napíš podmienku (v C alebo slovne).",
      "a_text": "Rok je priestupný, ak je deliteľný 4, ale nie 100, alebo je deliteľný 400: (rok % 4 == 0 && rok % 100 != 0) || rok % 400 == 0.",
      "o": [
        "Rok je priestupný, ak je deliteľný 4, ale nie 100, alebo je deliteľný 400: (rok % 4 == 0 && rok % 100 != 0) || rok % 400 == 0.",
        "Vráti -1, pretože číslo je mimo povoleného rozsahu −1000 až 1000 (funkcia najprv kontroluje `num < -1000 || num > 1000`).",
        "binary_num(0) vráti 1 a binary_num(5) vráti 0; funkcia vracia 1, len ak num je 0 alebo 1, inak 0 (pre číslo mimo −1000..1000 vráti -1)."
      ],
      "a": 0,
      "kw": [
        [
          "deliteľný 4",
          "4",
          "% 4",
          "%4",
          "styrmi",
          "štyrmi"
        ],
        [
          "nie 100",
          "100",
          "% 100",
          "%100"
        ],
        [
          "400",
          "400",
          "% 400",
          "%400",
          "alebo"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Podmienka: `(rok % 4 == 0 && rok % 100 != 0) || (rok % 400 == 0)`. Preto 2000 je priestupný (`%400 == 0`), 1900 nie je (`%100 == 0` a nie `%400`)."
    },
    {
      "id": "zap_048",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Čo vráti funkcia `all_positives` pre pole `{ -2, 5, 7 }` a čo pre `{ 1, 2, 3 }`?",
      "a_text": "Pre { -2, 5, 7 } vráti 0 (false), pre { 1, 2, 3 } vráti 1 (true) — zisťuje, či sú všetky prvky kladné.",
      "o": [
        "Pre { -2, 5, 7 } vráti 0 (false), pre { 1, 2, 3 } vráti 1 (true) — zisťuje, či sú všetky prvky kladné.",
        "Nahradí medzery a znaky nového riadku znakom '.' (bodka); ostatné znaky ponechá bez zmeny.",
        "7 (hodnotu posledného kladného prvku). Ak v poli nie je žiadne kladné číslo, vráti -1."
      ],
      "a": 0,
      "kw": [
        [
          "0 pre prvé",
          "0",
          "false",
          "nie",
          "nesprav",
          "záporn",
          "zaporn",
          "negat"
        ],
        [
          "1 pre druhé",
          "1",
          "true",
          "áno",
          "ano",
          "všetky",
          "vsetky",
          "kladn"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "`all_positives(a, n)` prejde pole a vráti 1, len ak každý prvok je `> 0`; pri prvom nekladnom vráti 0. Nula nie je kladná. Pre `{ -2, 5, 7 }` → 0, pre `{ 1, 2, 3 }` → 1."
    },
    {
      "id": "zap_049",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Čo vráti funkcia `last_positive` pre pole `{ -2, 5, -1, 7, 0 }`?",
      "a_text": "7 (hodnotu posledného kladného prvku). Ak v poli nie je žiadne kladné číslo, vráti -1.",
      "o": [
        "7 (hodnotu posledného kladného prvku). Ak v poli nie je žiadne kladné číslo, vráti -1.",
        "binary_num(1) vráti 1 (1 je povolené číslo), binary_num(2) vráti 0 (nie je 0 ani 1).",
        "S pomocnou: int t = a; a = b; b = t; Bez pomocnej: a = a + b; b = a - b; a = a - b;"
      ],
      "a": 0,
      "kw": [
        [
          "7",
          "7",
          "sedem",
          "hodnot",
          "posledn"
        ]
      ],
      "acc": [
        "7"
      ],
      "t": 0.99,
      "e": "Funkcia `last_positive(size, array)` prechádza pole odzadu a vráti hodnotu prvého kladného prvku, na ktorý narazí — pre `{ -2, 5, -1, 7, 0 }` je to 7. Keď žiadny kladný prvok nie je, vracia -1."
    },
    {
      "id": "zap_050",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Čo vypíše `printf(\"%c\", 'A' + 2);`?",
      "a_text": "C",
      "o": [
        "C",
        "1",
        "3"
      ],
      "a": 0,
      "kw": [
        [
          "C",
          "c"
        ]
      ],
      "acc": [
        "C",
        "c"
      ],
      "t": 0.99,
      "e": "V C je znak `'A'` vlastne celé číslo 65. `65 + 2 = 67`, čo je znak `'C'`. Preto `%c` vypíše C. Rovnaký trik sa používa na posun znakov (`'a' + i`)."
    },
    {
      "id": "zap_051",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Akú číselnú hodnotu má znak `'a'` v ASCII a čo vypíše `printf(\"%d\", 'a');`?",
      "a_text": "97",
      "o": [
        "97",
        "2",
        "3"
      ],
      "a": 0,
      "kw": [
        [
          "97",
          "97"
        ]
      ],
      "acc": [
        "97"
      ],
      "t": 0.99,
      "e": "V ASCII (aj v C na bežných platformách) má malé 'a' hodnotu 97, veľké 'A' 65, '0' 48. Preto `printf(\"%d\", 'a');` vypíše 97."
    },
    {
      "id": "zap_052",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Čo vráti `strcmp(\"abc\", \"abc\")`?",
      "a_text": "0",
      "o": [
        "0",
        "C",
        "2"
      ],
      "a": 0,
      "kw": [
        [
          "0",
          "0",
          "nula"
        ]
      ],
      "acc": [
        "0"
      ],
      "t": 0.99,
      "e": "`strcmp` vráti 0, keď sú reťazce rovnaké. Záporné číslo znamená prvý menší, kladné prvý väčší (podľa lexikografického porovnania znakov)."
    },
    {
      "id": "zap_053",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Čo vypíše `printf(\"%s\", strchr(\"hello\", 'l'));`?",
      "a_text": "llo (reťazec od prvého výskytu znaku 'l')",
      "o": [
        "llo (reťazec od prvého výskytu znaku 'l')",
        "4 bajty (3 znaky 'a','b','c' + '\\0')",
        "for (int i = 0; i < N; i++) printf(\"%d \", a[i]);"
      ],
      "a": 0,
      "kw": [
        [
          "llo",
          "llo"
        ]
      ],
      "acc": [
        "llo"
      ],
      "t": 0.99,
      "e": "`strchr(s, c)` vráti ukazovateľ na prvý výskyt znaku `c` v reťazci `s`, alebo NULL. Pre `\"hello\"` a `'l'` je to ukazovateľ na prvú 'l', takže `printf(\"%s\", ...)` vypíše odtiaľ po koniec: `llo`."
    },
    {
      "id": "zap_054",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Ako prevedieš reťazec s číslom (napr. \"123\") na celé číslo v C?",
      "a_text": "atoi(s) alebo strtol(s, NULL, 10); prípadne sscanf(s, \"%d\", &x).",
      "o": [
        "atoi(s) alebo strtol(s, NULL, 10); prípadne sscanf(s, \"%d\", &x).",
        "Zmení znamienko každému prvku poľa: { -2, 5, 0 }. Nula zostáva 0.",
        "záporné číslo (napr. -1 alebo -3) — \"abc\" je menšie ako \"abd\""
      ],
      "a": 0,
      "kw": [
        [
          "atoi",
          "atoi"
        ],
        [
          "strtol",
          "strtol",
          "strtol",
          "sscanf",
          "sscanf",
          "strto"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "`atoi(s)` je najjednoduchší prevod (bez kontroly chýb), `strtol(s, &end, 10)` umožňuje kontrolu a rôzne základy (10, 16, 2), `sscanf` parsuje podľa formátu. Opačný prevod čísla na reťazec je `sprintf`/`snprintf`."
    },
    {
      "id": "zap_055",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Čo je znak `'\\0'` a prečo je dôležitý pri reťazcoch v C?",
      "a_text": "Ukončovací (nulový) znak s hodnotou 0, ktorý označuje koniec reťazca. Funkcie ako strlen, strcpy, printf(\"%s\") čítajú znaky dovtedy, kým nenarazia na '\\0'.",
      "o": [
        "Ukončovací (nulový) znak s hodnotou 0, ktorý označuje koniec reťazca. Funkcie ako strlen, strcpy, printf(\"%s\") čítajú znaky dovtedy, kým nenarazia na '\\0'.",
        "Vyhľadávanie v zoradenom poli: porovná stredný prvok, podľa neho pokračuje v ľavej alebo pravej polovici. Pole musí byť zoradené; zložitosť O(log n).",
        "Zoradí pole ľubovoľných prvkov podľa porovnávacej funkcie. Parametre: (void *base, size_t n, size_t size, int (*cmp)(const void *, const void *))."
      ],
      "a": 0,
      "kw": [
        [
          "ukončovací znak",
          "ukoncov",
          "ukončov",
          "koniec",
          "terminat",
          "nulov",
          "nulový",
          "znak 0",
          "konec"
        ],
        [
          "hodnota 0",
          "0",
          "nula",
          "nul"
        ],
        [
          "čítajú po",
          "strlen",
          "strcpy",
          "printf",
          "citaj",
          "čítaj",
          "kym",
          "kým",
          "konca",
          "konci"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "`'\\0'` je znak s ASCII hodnotou 0. Každý reťazec v C musí byť ukončený `'\\0'`, inak funkcie ako `strlen`, `strcpy`, `printf(\"%s\")` čítajú ďalej do pamäte, až kým nenájdu nulu (alebo nespadnú). Preto je pri práci s reťazcami potrebné miesto aj pre tento znak (dĺžka + 1)."
    },
    {
      "id": "zap_056",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Pre `char a[] = \"abc\";` — čo vráti `sizeof(a)` a čo `strlen(a)`?",
      "a_text": "sizeof(a) = 4 (vrátane '\\0'), strlen(a) = 3 (bez '\\0').",
      "o": [
        "sizeof(a) = 4 (vrátane '\\0'), strlen(a) = 3 (bez '\\0').",
        "záporné číslo (napr. -1 alebo -3) — \"abc\" je menšie ako \"abd\"",
        "for (int i = 0; i < N; i++) printf(\"%d \", a[i]);"
      ],
      "a": 0,
      "kw": [
        [
          "sizeof 4",
          "4",
          "styri",
          "štyri"
        ],
        [
          "strlen 3",
          "3",
          "tri"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "`sizeof(a)` je veľkosť celého poľa v bajtoch — 3 znaky + `'\\0'` = 4. `strlen(a)` počíta znaky po `'\\0'` — 3. Preto `sizeof(a) - 1` je dĺžka reťazca vrátane konštantného poľa."
    },
    {
      "id": "zap_057",
      "c": "ZAP – Round 2",
      "kind": "code",
      "q": "Napíš podmienku v C, ktorá overí, že celé číslo `x` je párne.",
      "a_text": "if (x % 2 == 0)",
      "o": [
        "if (x % 2 == 0)",
        "(x < 0) ? -x : x",
        "strlen(s)"
      ],
      "a": 0,
      "kw": [
        [
          "modulo",
          "% 2",
          "%2",
          "mod 2",
          "modulo 2"
        ],
        [
          "rovnaké s 0",
          "== 0",
          "==0",
          "rovne",
          "rovná",
          "nula"
        ]
      ],
      "acc": [
        "x % 2 == 0",
        "if (x % 2 == 0)",
        "(x % 2) == 0",
        "x%2==0"
      ],
      "t": 0.66,
      "e": "`x % 2 == 0` — zvyšok po delení dvoma je nula. Pre nepárne číslo použi `x % 2 != 0` (alebo `x & 1`)."
    },
    {
      "id": "zap_058",
      "c": "ZAP – Round 2",
      "kind": "code",
      "q": "Napíš výraz v C, ktorý vráti absolútnu hodnotu celého čísla `x`.",
      "a_text": "(x < 0) ? -x : x",
      "o": [
        "(x < 0) ? -x : x",
        "if (x % 2 == 0)",
        "strlen(s)"
      ],
      "a": 0,
      "kw": [
        [
          "ternár",
          "?",
          "ak",
          "mensie",
          "mensí",
          "minus",
          "-x",
          "abs"
        ]
      ],
      "acc": [
        "(x < 0) ? -x : x",
        "x < 0 ? -x : x",
        "abs(x)",
        "x < 0 ? -x : x"
      ],
      "t": 0.66,
      "e": "Klasicky: `(x < 0) ? -x : x`. V knižnici `stdlib.h` je `abs(x)` pre `int` a `fabs(x)` pre `double`. Pozor na `INT_MIN`, kde `-x` pretečie."
    },
    {
      "id": "zap_059",
      "c": "ZAP – Round 2",
      "kind": "code",
      "q": "Ako vymeníš hodnoty dvoch celočíselných premenných `a` a `b` bez pomocnej premennej (alebo s ňou)?",
      "a_text": "S pomocnou: int t = a; a = b; b = t; Bez pomocnej: a = a + b; b = a - b; a = a - b;",
      "o": [
        "S pomocnou: int t = a; a = b; b = t; Bez pomocnej: a = a + b; b = a - b; a = a - b;",
        "binary_num(1) vráti 1 (1 je povolené číslo), binary_num(2) vráti 0 (nie je 0 ani 1).",
        "7 (hodnotu posledného kladného prvku). Ak v poli nie je žiadne kladné číslo, vráti -1."
      ],
      "a": 0,
      "kw": [
        [
          "pomocná premenná",
          "t = a",
          "a = b",
          "b = t",
          "temp",
          "pomoc",
          "premen"
        ],
        [
          "alebo xor/súčet",
          "a = a + b",
          "a + b",
          "a ^= b",
          "xor",
          "sucet",
          "súčet",
          "rozdiel"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Najčitateľnejšie je s pomocnou premennou: `int t = a; a = b; b = t;`. Bez nej to ide cez súčet `a = a + b; b = a - b; a = a - b;` alebo XOR `a ^= b; b ^= a; a ^= b;` (ale pozor na pretečenie pri súčte)."
    },
    {
      "id": "zap_060",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Čo robí funkcia `qsort` a aký typ parametra jej odovzdáš?",
      "a_text": "Zoradí pole ľubovoľných prvkov podľa porovnávacej funkcie. Parametre: (void *base, size_t n, size_t size, int (*cmp)(const void *, const void *)).",
      "o": [
        "Zoradí pole ľubovoľných prvkov podľa porovnávacej funkcie. Parametre: (void *base, size_t n, size_t size, int (*cmp)(const void *, const void *)).",
        "Vyhľadávanie v zoradenom poli: porovná stredný prvok, podľa neho pokračuje v ľavej alebo pravej polovici. Pole musí byť zoradené; zložitosť O(log n).",
        "Ukončovací (nulový) znak s hodnotou 0, ktorý označuje koniec reťazca. Funkcie ako strlen, strcpy, printf(\"%s\") čítajú znaky dovtedy, kým nenarazia na '\\0'."
      ],
      "a": 0,
      "kw": [
        [
          "zoradí pole",
          "zorad",
          "zoraď",
          "tried",
          "usporiad",
          "sort"
        ],
        [
          "porovnávacia funkcia",
          "cmp",
          "compare",
          "porovnav",
          "porovnáv",
          "funkci",
          "callback"
        ],
        [
          "veľkosť prvku",
          "size",
          "sizeof",
          "velkost",
          "veľkosť",
          "prvku",
          "pocet",
          "počet",
          "n"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "`qsort(base, n, sizeof(*base), cmp)` zoradí pole `n` prvkov; `cmp` vracia záporné číslo, 0 alebo kladné číslo podľa porovnania `a` a `b` (ako `strcmp`). Príklad pre `int`: `int cmp(const void *a, const void *b) { return (*(int*)a > *(int*)b) - (*(int*)a < *(int*)b); }`."
    },
    {
      "id": "zap_061",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Čo je binárne vyhľadávanie, akú podmienku potrebuje pole a akú má zložitosť?",
      "a_text": "Vyhľadávanie v zoradenom poli: porovná stredný prvok, podľa neho pokračuje v ľavej alebo pravej polovici. Pole musí byť zoradené; zložitosť O(log n).",
      "o": [
        "Vyhľadávanie v zoradenom poli: porovná stredný prvok, podľa neho pokračuje v ľavej alebo pravej polovici. Pole musí byť zoradené; zložitosť O(log n).",
        "Zoradí pole ľubovoľných prvkov podľa porovnávacej funkcie. Parametre: (void *base, size_t n, size_t size, int (*cmp)(const void *, const void *)).",
        "Ukončovací (nulový) znak s hodnotou 0, ktorý označuje koniec reťazca. Funkcie ako strlen, strcpy, printf(\"%s\") čítajú znaky dovtedy, kým nenarazia na '\\0'."
      ],
      "a": 0,
      "kw": [
        [
          "stredný prvok",
          "stred",
          "stredn",
          "polov",
          "polovic",
          "del",
          "delen"
        ],
        [
          "zoradené pole",
          "zoraden",
          "utried",
          "trieden",
          "sorted",
          "usporiadan"
        ],
        [
          "logaritmická",
          "log",
          "o(log",
          "logaritm"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Binárne vyhľadávanie funguje len na utriedenom poli. Porovná hľadanú hodnotu so stredným prvkom a vyberie polovicu, v ktorej hodnota môže byť; opakuje, kým nenájde prvok alebo sa interval nevyprázdni. Každý krok zmenší interval na polovicu → počet krokov ~log₂(n)."
    },
    {
      "id": "zap_062",
      "c": "ZAP – Round 2",
      "kind": "short",
      "q": "Čo vypíše `printf(\"%d\", 10 / 3 * 3);`?",
      "a_text": "9",
      "o": [
        "9",
        "C",
        "3"
      ],
      "a": 0,
      "kw": [
        [
          "9",
          "9",
          "devat",
          "deväť"
        ]
      ],
      "acc": [
        "9"
      ],
      "t": 0.99,
      "e": "Operátory `/` a `*` sú rovnakej priority a vyhodnocujú sa zľava doprava: `(10 / 3) * 3`. Keďže 10 a 3 sú `int`, `10 / 3 = 3` (zvyšok sa zahodí), potom `3 * 3 = 9`. Pre 10 by bol potrebný desatinný výpočet (`10.0 / 3 * 3`)."
    },
    {
      "id": "zap_063",
      "c": "ZAP – Round 3",
      "kind": "code",
      "q": "Ako inicializuješ všetky prvky 2D poľa `int a[R][C]` na nulu?",
      "a_text": "int a[R][C] = {0}; alebo dvojitým cyklom a[i][j] = 0;",
      "o": [
        "int a[R][C] = {0}; alebo dvojitým cyklom a[i][j] = 0;",
        "Riadky 0, 1, 2 a stĺpce 0, 1, 2, 3 — teda i od 0 do 2 a j od 0 do 3.",
        "Hore (-1, 0), dole (1, 0), vľavo (0, -1), vpravo (0, 1) — v poradí (riadok, stĺpec)."
      ],
      "a": 0,
      "kw": [
        [
          "= {0}",
          "{0}",
          "{ 0 }",
          "= { 0 }",
          "zaloz",
          "zátvork"
        ],
        [
          "dvojitý cyklus",
          "for",
          "cyklus",
          "a[i][j] = 0",
          "a[i][j]=0"
        ]
      ],
      "acc": [
        "int a[R][C] = {0};",
        "int a[R][C] = { 0 };",
        "a[R][C] = {0}",
        "{0}"
      ],
      "t": 0.66,
      "e": "Najjednoduchšie: `int a[R][C] = {0};` — kompilátor vynuluje celé pole. Dynamicky alebo bez inicializátora treba dvojitý cyklus `for (i...) for (j...) a[i][j] = 0;` (alebo `memset(a, 0, sizeof(a));`)."
    },
    {
      "id": "zap_064",
      "c": "ZAP – Round 3",
      "kind": "short",
      "q": "Čo robí funkcia `swap_sign_2d` a aké dva parametre (rozmery) potrebuje?",
      "a_text": "Zmení znamienko každému prvku 2D poľa (a[i][j] = -a[i][j]); potrebuje počet riadkov R a počet stĺpcov C.",
      "o": [
        "Zmení znamienko každému prvku 2D poľa (a[i][j] = -a[i][j]); potrebuje počet riadkov R a počet stĺpcov C.",
        "Najväčší prvok matice (najmenej záporný), nie 0 — maximum treba inicializovať prvkom a[0][0], nie nulou.",
        "for (int i = 0; i < R; i++) { for (int j = 0; j < C; j++) printf(\"%d \", a[i][j]); printf(\"\\n\"); }"
      ],
      "a": 0,
      "kw": [
        [
          "zmení znamienko",
          "znamien",
          "znamienk",
          "minus",
          "prevrat",
          "otoč",
          "negac"
        ],
        [
          "počet riadkov a stĺpcov",
          "riadk",
          "stlpc",
          "stĺpc",
          "r",
          "c",
          "rozmer"
        ],
        [
          "všetky prvky",
          "vsetk",
          "všetk",
          "kazd",
          "každ",
          "prv"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "`swap_sign_2d(a, R, C)` prejde všetky prvky dvojitým cyklom a každý vynásobí −1, teda `a[i][j] = -a[i][j];`. Potrebuje rozmery R a C, lebo v C sa počet stĺpcov nedá zistiť z ukazovateľa na 2D pole odovzdaného ako parameter."
    },
    {
      "id": "zap_065",
      "c": "ZAP – Round 3",
      "kind": "code",
      "q": "Napíš, ako vypíšeš všetky prvky 2D poľa `int a[R][C]` riadok po riadku.",
      "a_text": "for (int i = 0; i < R; i++) { for (int j = 0; j < C; j++) printf(\"%d \", a[i][j]); printf(\"\\n\"); }",
      "o": [
        "for (int i = 0; i < R; i++) { for (int j = 0; j < C; j++) printf(\"%d \", a[i][j]); printf(\"\\n\"); }",
        "Skontroluj a != NULL a R > 0 a C > 0 ešte pred prístupom k prvkom; pri chybe vráť 0 alebo -1.",
        "Zmení znamienko každému prvku 2D poľa (a[i][j] = -a[i][j]); potrebuje počet riadkov R a počet stĺpcov C."
      ],
      "a": 0,
      "kw": [
        [
          "vonkajší cyklus",
          "for",
          "i < r",
          "i<r",
          "riadk"
        ],
        [
          "vnútorný cyklus",
          "j < c",
          "j<c",
          "stlpc",
          "stĺpc"
        ],
        [
          "printf",
          "printf",
          "a[i][j]",
          "a [i] [j]"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Dva vnorené cykly: vonkajší cez riadky `i < R`, vnútorný cez stĺpce `j < C`. Vnútri vypíš `a[i][j]`, po skončení riadku `printf(\"\\n\");`. Hranice musia byť `<`, nie `<=`."
    },
    {
      "id": "zap_066",
      "c": "ZAP – Round 3",
      "kind": "short",
      "q": "Aké sú platné indexy (riadok, stĺpec) pre 2D pole `int a[3][4]`?",
      "a_text": "Riadky 0, 1, 2 a stĺpce 0, 1, 2, 3 — teda i od 0 do 2 a j od 0 do 3.",
      "o": [
        "Riadky 0, 1, 2 a stĺpce 0, 1, 2, 3 — teda i od 0 do 2 a j od 0 do 3.",
        "int a[R][C] = {0}; alebo dvojitým cyklom a[i][j] = 0;",
        "Hore (-1, 0), dole (1, 0), vľavo (0, -1), vpravo (0, 1) — v poradí (riadok, stĺpec)."
      ],
      "a": 0,
      "kw": [
        [
          "riadky 0..2",
          "0",
          "2",
          "riadk",
          "riadky"
        ],
        [
          "stĺpce 0..3",
          "3",
          "stlpc",
          "stĺpc"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Pri deklarácii `int a[3][4]` je počet riadkov 3 (indexy 0–2) a počet stĺpcov 4 (indexy 0–3). Prístup `a[3][j]` alebo `a[i][4]` je mimo poľa — nedefinované správanie."
    },
    {
      "id": "zap_067",
      "c": "ZAP – Round 3",
      "kind": "short",
      "q": "Ako overíš, že 2D pole odovzdané funkcii ako `int a[R][C]` je prázdne alebo neplatné?",
      "a_text": "Skontroluj a != NULL a R > 0 a C > 0 ešte pred prístupom k prvkom; pri chybe vráť 0 alebo -1.",
      "o": [
        "Skontroluj a != NULL a R > 0 a C > 0 ešte pred prístupom k prvkom; pri chybe vráť 0 alebo -1.",
        "for (int i = 0; i < R; i++) { for (int j = 0; j < C; j++) printf(\"%d \", a[i][j]); printf(\"\\n\"); }",
        "Počet riadkov: sizeof(a) / sizeof(a[0]); počet stĺpcov: sizeof(a[0]) / sizeof(a[0][0])."
      ],
      "a": 0,
      "kw": [
        [
          "NULL",
          "null",
          "ukazovatel",
          "ukazovateľ",
          "null pointer"
        ],
        [
          "rozmery > 0",
          "r > 0",
          "c > 0",
          "r>0",
          "c>0",
          "rozmer",
          "riadk",
          "stlpc",
          "stĺpc",
          "vacsi",
          "väčší"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Funkcia nedostane informáciu o platnosti sama — treba skontrolovať `if (a == NULL || R <= 0 || C <= 0) return 0;`. Bez tejto kontroly by prístup k `a[0][0]` z NULL alebo zo záporného rozmeru spôsobil segfault."
    },
    {
      "id": "zap_068",
      "c": "ZAP – Round 3",
      "kind": "short",
      "q": "Čo vráti `count_zeroes_2d` pre maticu `{ {0,1,0}, {2,0,0} }`?",
      "a_text": "4",
      "o": [
        "4",
        "if (i >= 0 && i < N)",
        "int a[R][C] = {0}; alebo dvojitým cyklom a[i][j] = 0;"
      ],
      "a": 0,
      "kw": [
        [
          "4",
          "4",
          "styri",
          "štyri"
        ]
      ],
      "acc": [
        "4"
      ],
      "t": 0.99,
      "e": "Nuly sú na pozíciách (0,0), (0,2), (1,1), (1,2) — spolu 4. Funkcia prejde všetky prvky a počíta tie, ktoré sa rovnajú 0."
    },
    {
      "id": "zap_069",
      "c": "ZAP – Round 3",
      "kind": "short",
      "q": "Čo je smerový vektor a napíš príklad vektora pre pohyb doľava v 2D poli (riadok, stĺpec).",
      "a_text": "Dvojica zmien (drow, dcol), ktorá sa pripočíta k aktuálnej pozícii. Doľava = (0, -1).",
      "o": [
        "Dvojica zmien (drow, dcol), ktorá sa pripočíta k aktuálnej pozícii. Doľava = (0, -1).",
        "Hore (-1, 0), dole (1, 0), vľavo (0, -1), vpravo (0, 1) — v poradí (riadok, stĺpec).",
        "Počet riadkov: sizeof(a) / sizeof(a[0]); počet stĺpcov: sizeof(a[0]) / sizeof(a[0][0])."
      ],
      "a": 0,
      "kw": [
        [
          "dvojica zmien",
          "dvojic",
          "riadok",
          "stlpec",
          "stĺpec",
          "smer",
          "pohyb",
          "zmen"
        ],
        [
          "0, -1",
          "0, -1",
          "(0, -1)",
          "0,-1",
          "0 -1",
          "-1"
        ]
      ],
      "acc": [
        "(0, -1)",
        "0, -1",
        "(0,-1)",
        "0,-1"
      ],
      "t": 0.66,
      "e": "Smerový vektor je dvojica `(Δriadok, Δstĺpec)`. Hore = (-1, 0), dole = (1, 0), vľavo = (0, -1), vpravo = (0, 1). Pri pohybe: `nr = r + dr; nc = c + dc;` a potom overíš, či je `nr, nc` v hraniciach."
    },
    {
      "id": "zap_070",
      "c": "ZAP – zápočtový test",
      "kind": "short",
      "q": "Čo je algoritmus? Vymenuj aspoň tri jeho vlastnosti.",
      "a_text": "Presný postup riešenia úlohy. Vlastnosti: konečnosť, jednoznačnosť (determinovanosť), vstup, výstup, elementárnosť, efektívnosť, všeobecnosť.",
      "o": [
        "Presný postup riešenia úlohy. Vlastnosti: konečnosť, jednoznačnosť (determinovanosť), vstup, výstup, elementárnosť, efektívnosť, všeobecnosť.",
        "Pri while sa podmienka testuje pred telom — telo sa nemusí vykonať ani raz. Pri do-while sa testuje až po tele — telo sa vykoná aspoň raz.",
        "Príliš veľa rekurzívnych volaní (chýbajúca alebo nedosiahnuteľná báza, príliš veľká hĺbka) vyčerpá obmedzený priestor zásobníka → program spadne."
      ],
      "a": 0,
      "kw": [
        [
          "postup",
          "postup",
          "postupnost",
          "krokov",
          "riesen",
          "riešen",
          "navod",
          "návod"
        ],
        [
          "konečnosť",
          "konec",
          "konečn",
          "konečnos",
          "finite",
          "skonci",
          "skončí"
        ],
        [
          "jednoznačnosť",
          "jednoznac",
          "jednoznač",
          "determin",
          "jednoznacne",
          "urcity",
          "určitý"
        ],
        [
          "vstup/výstup",
          "vstup",
          "vystup",
          "výstup",
          "efektiv",
          "vseobec",
          "všeobec"
        ]
      ],
      "acc": [],
      "t": 0.6,
      "e": "Algoritmus je konečná, presne definovaná postupnosť krokov, ktorá z vstupu vytvorí výstup. Vlastnosti: konečnosť (po konečnom počte krokov skončí), jednoznačnosť (každý krok je presne určený), hromadnosť/všeobecnosť (rieši celú triedu úloh), vstup a výstup, elementárnosť a efektívnosť."
    },
    {
      "id": "zap_071",
      "c": "ZAP – zápočtový test",
      "kind": "short",
      "q": "Čo je ukazovateľ (pointer) v C?",
      "a_text": "Premenná, ktorá obsahuje adresu inej premennej/objektu v pamäti. Deklaruje sa s hviezdičkou: int *p; dereferencia *p, adresa &x.",
      "o": [
        "Premenná, ktorá obsahuje adresu inej premennej/objektu v pamäti. Deklaruje sa s hviezdičkou: int *p; dereferencia *p, adresa &x.",
        "Funkcia, ktorá volá samú seba. Musí mať bázu (ukončovaciu podmienku) a rekurzívny krok (volanie s jednoduchším vstupom).",
        "Pri while sa podmienka testuje pred telom — telo sa nemusí vykonať ani raz. Pri do-while sa testuje až po tele — telo sa vykoná aspoň raz."
      ],
      "a": 0,
      "kw": [
        [
          "adresa",
          "adres",
          "adresu"
        ],
        [
          "premenná",
          "premenn",
          "premenna",
          "premennú",
          "ukladá",
          "uklada",
          "obsahuje"
        ],
        [
          "dereferencia",
          "*",
          "&",
          "int *",
          "int*",
          "hviezdick",
          "hvjezd"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Ukazovateľ `int *p;` je premenná, ktorej hodnotou je adresa v pamäti (typicky adresa premennej typu `int`). Operátor `&x` získa adresu `x`, `*p` je obsah na adrese `p` (dereferencia). `p = &x; *p = 5;` zapíše 5 do x. Veľkosť ukazovateľa je na 64-bit systéme 8 bajtov."
    },
    {
      "id": "zap_072",
      "c": "ZAP – zápočtový test",
      "kind": "short",
      "q": "Aký je rozdiel medzi `i++` a `++i`?",
      "a_text": "`i++` (postfix) vráti pôvodnú hodnotu a potom zvýši i; `++i` (prefix) najprv zvýši i a vráti novú hodnotu. Ako samostatný príkaz sa správajú rovnako.",
      "o": [
        "`i++` (postfix) vráti pôvodnú hodnotu a potom zvýši i; `++i` (prefix) najprv zvýši i a vráti novú hodnotu. Ako samostatný príkaz sa správajú rovnako.",
        "Predspracovanie (preprocesor) → kompilácia (preklad do assembleru/objektového súboru) → linkovanie (spojenie s knižnicami a vznik spustiteľného súboru).",
        "Príliš veľa rekurzívnych volaní (chýbajúca alebo nedosiahnuteľná báza, príliš veľká hĺbka) vyčerpá obmedzený priestor zásobníka → program spadne."
      ],
      "a": 0,
      "kw": [
        [
          "postfix",
          "i++",
          "post",
          "povodn",
          "pôvodn",
          "az potom",
          "až potom",
          "stara",
          "stará"
        ],
        [
          "prefix",
          "++i",
          "pre",
          "najprv",
          "najskor",
          "najskôr",
          "nova",
          "nová"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "`i++` je postfix: použije sa stará hodnota, potom sa i zvýši. `++i` je prefix: i sa zvýši a použije sa nová hodnota. Napr. `a = i++` (a = staré i), `a = ++i` (a = i+1). Samotné `i++;` a `++i;` sú ekvivalentné."
    },
    {
      "id": "zap_073",
      "c": "ZAP – zápočtový test",
      "kind": "short",
      "q": "Aký je rozdiel medzi statickou a dynamickou alokáciou pamäte?",
      "a_text": "Statická je známa v čase prekladu (globálne premenené, polia na zásobníku) a uvoľní sa automaticky. Dynamická sa alokuje za behu cez malloc/calloc/realloc, pamäť trvá až do free() (alebo konca programu).",
      "o": [
        "Statická je známa v čase prekladu (globálne premenené, polia na zásobníku) a uvoľní sa automaticky. Dynamická sa alokuje za behu cez malloc/calloc/realloc, pamäť trvá až do free() (alebo konca programu).",
        "Nulový (prázdny) ukazovateľ — hodnota, ktorá neukazuje na žiadny platný objekt. Používa sa na označenie neplatného/neexistujúceho ukazovateľa a pred dereferenciou sa kontroluje (if (p != NULL)).",
        "`argc` je počet argumentov príkazového riadku (vrátane názvu programu, vždy aspoň 1); `argv` je pole reťazcov s argumentmi — argv[0] je názov programu, ďalšie sú parametre, argv[argc] je NULL."
      ],
      "a": 0,
      "kw": [
        [
          "statická",
          "statick",
          "zasobnik",
          "zásobník",
          "stack",
          "kompil",
          "preklad",
          "automaticky"
        ],
        [
          "dynamická",
          "dynamick",
          "malloc",
          "halda",
          "haldu",
          "heap",
          "free",
          "za behu",
          "runtime"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Statická alokácia: veľkosť známa pri kompilácii, pamäť je na zásobníku (lokálne premenné) alebo v dátovej sekcii (globálne), uvoľní sa automaticky pri návrate z funkcie. Dynamická alokácia: `malloc`/`calloc`/`realloc` za behu z haldy (heap), veľkosť možno určiť podľa vstupu, pamäť žije až do `free()` alebo konca programu — preto hrozí memory leak."
    },
    {
      "id": "zap_074",
      "c": "ZAP – zápočtový test",
      "kind": "short",
      "q": "Čo je zásobník (stack) a čo halda (heap) z hľadiska pamäte programu?",
      "a_text": "Zásobník je oblasť pamäte pre lokálne premenné a volania funkcií (rámce), rýchla, malá, LIFO; halda je oblasť pre dynamicky alokovanú pamäť (malloc/free), väčšia, spravovaná programátorom.",
      "o": [
        "Zásobník je oblasť pamäte pre lokálne premenné a volania funkcií (rámce), rýchla, malá, LIFO; halda je oblasť pre dynamicky alokovanú pamäť (malloc/free), väčšia, spravovaná programátorom.",
        "`%s` nemá obmedzenie dĺžky — vstup dlhší ako veľkosť buffera prepíše pamäť za bufferom (buffer overflow). Nahradiť sa dá `fgets(buf, sizeof(buf), stdin)` alebo šírkou `scanf(\"%99s\", buf)`.",
        "`char s[]` je lokálne pole (4 bajty vrátane '\\0'), ktoré sa dá meniť. `char *s` je ukazovateľ na reťazcový literál v pamäti len na čítanie — obsah sa meniť nesmie (nedefinované správanie)."
      ],
      "a": 0,
      "kw": [
        [
          "zásobník",
          "zasobnik",
          "zásobník",
          "stack",
          "lifo",
          "ramec",
          "rámec",
          "lokaln",
          "volan"
        ],
        [
          "halda",
          "halda",
          "haldu",
          "heap",
          "malloc",
          "dynamick",
          "free"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Zásobník (stack) je LIFO oblasť: pri volaní funkcie sa uloží rámec (parametre, lokálne premenné, návratová adresa), po návrate sa uvoľní automaticky; je rýchly, ale obmedzený (preto stack overflow pri hlbokej rekurzii). Halda (heap) je oblasť pre `malloc`/`calloc`: pamäť prideľuješ a uvoľňuješ ručne cez `free`, je väčšia a trvá, kým ju neuvoľníš."
    },
    {
      "id": "zap_075",
      "c": "ZAP – zápočtový test",
      "kind": "short",
      "q": "Čo je lokálna a čo globálna premenná? Kde a ako dlho existujú?",
      "a_text": "Lokálna je definovaná vo vnútri funkcie (alebo bloku), existuje len počas jej behu na zásobníku, viditeľná len v danom bloku. Globálna je definovaná mimo funkcií, viditeľná v celom súbore (programe) a existuje celý beh programu.",
      "o": [
        "Lokálna je definovaná vo vnútri funkcie (alebo bloku), existuje len počas jej behu na zásobníku, viditeľná len v danom bloku. Globálna je definovaná mimo funkcií, viditeľná v celom súbore (programe) a existuje celý beh programu.",
        "Statická je známa v čase prekladu (globálne premenené, polia na zásobníku) a uvoľní sa automaticky. Dynamická sa alokuje za behu cez malloc/calloc/realloc, pamäť trvá až do free() (alebo konca programu).",
        "Nulový (prázdny) ukazovateľ — hodnota, ktorá neukazuje na žiadny platný objekt. Používa sa na označenie neplatného/neexistujúceho ukazovateľa a pred dereferenciou sa kontroluje (if (p != NULL))."
      ],
      "a": 0,
      "kw": [
        [
          "lokálna",
          "lokaln",
          "lokálna",
          "vnuti",
          "vnútri",
          "funkci",
          "bloku",
          "zásobník",
          "zasobnik"
        ],
        [
          "globálna",
          "globaln",
          "globálna",
          "mimo",
          "cel",
          "program",
          "subor",
          "súbor"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Lokálna premenná je v bloku/funkcii, inicializuje sa pri vstupe a zaniká pri návrate (na zásobníku), mimo bloku nie je viditeľná. Globálna premenná je definovaná mimo funkcií (často na začiatku súboru), existuje po celý beh programu, je nulou inicializovaná a viditeľná od miesta definície ďalej (a cez `extern` aj v iných súboroch)."
    },
    {
      "id": "zap_076",
      "c": "ZAP – C teória",
      "kind": "short",
      "q": "Vymenuj aspoň štyri základné dátové typy v C (celočíselné a reálne).",
      "a_text": "int, char, short, long, long long, unsigned int, float, double, long double (prípadne _Bool).",
      "o": [
        "int, char, short, long, long long, unsigned int, float, double, long double (prípadne _Bool).",
        "Zmení typ výrazu na iný počas prekladu: (typ)vyraz. Príklad: (float)5 / 2 dá 2.5 namiesto 2; (int)3.99 dá 3.",
        "`break` okamžite ukončí celý cyklus; `continue` ukončí len aktuálnu iteráciu a pokračuje ďalším testom/krokom cyklu."
      ],
      "a": 0,
      "kw": [
        [
          "int",
          "int",
          "integer",
          "celocisel"
        ],
        [
          "char",
          "char",
          "znak"
        ],
        [
          "float",
          "float"
        ],
        [
          "double",
          "double"
        ],
        [
          "short/long",
          "short",
          "long",
          "unsigned"
        ]
      ],
      "acc": [],
      "t": 0.4,
      "e": "Základné typy: `char` (znak, 1 bajt), `int` (celé číslo, zvyčajne 4 B), `short`, `long`, `long long`, `unsigned` varianty, `float` (4 B), `double` (8 B), `long double`. Presné veľkosti závisia od platformy; overíš ich `sizeof(typ)`."
    },
    {
      "id": "zap_077",
      "c": "ZAP – C teória",
      "kind": "short",
      "q": "Čo robí preprocesor s riadkami `#include <stdio.h>` a `#define N 10`?",
      "a_text": "`#include` vloží obsah hlavičkového súboru na miesto direktívy (u systémových knižníc hľadá v systémových priečinkoch). `#define N 10` je makro — všetky výskyty N v kóde sa textovo nahradia číslom 10 (ešte pred prekladom).",
      "o": [
        "`#include` vloží obsah hlavičkového súboru na miesto direktívy (u systémových knižníc hľadá v systémových priečinkoch). `#define N 10` je makro — všetky výskyty N v kóde sa textovo nahradia číslom 10 (ešte pred prekladom).",
        "Viacnásobné vetvenie podľa celočíselného výrazu (int, char, enum). `case` musia byť konštantné výrazy rovnakého typu/celočíselné; `break` ukončí vetvu, bez neho sa vykonajú aj nasledujúce vetvy (fall-through).",
        "`<...>` hľadá hlavne v systémových/inštalačných adresároch (štandardné knižnice). `\"...\"` hľadá najprv v adresári aktuálneho zdrojového súboru (a potom v systémových), používa sa na vlastné hlavičky."
      ],
      "a": 0,
      "kw": [
        [
          "vloží obsah",
          "vlož",
          "vlozi",
          "vloží",
          "obsah",
          "hlavick",
          "hlavičk",
          "stdlib",
          "stdio"
        ],
        [
          "textovo nahradí",
          "nahrad",
          "nahradi",
          "makro",
          "textov",
          "substit",
          "preprocesor",
          "preklad"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Preprocesor beží pred kompilátorom. `#include <stdio.h>` vloží text hlavičky (deklarácie `printf`, `FILE`, ...) na dané miesto; hľadá v štandardných systémových adresároch. `#define N 10` definuje makro: preprocesor textovo nahradí každé `N` v kóde za `10`. Preto treba makrá zátvorkovať (`#define SQ(x) ((x)*(x))`)."
    },
    {
      "id": "zap_078",
      "c": "ZAP – C teória",
      "kind": "short",
      "q": "Aký je rozdiel medzi `#include <subor.h>` a `#include \"subor.h\"`?",
      "a_text": "`<...>` hľadá hlavne v systémových/inštalačných adresároch (štandardné knižnice). `\"...\"` hľadá najprv v adresári aktuálneho zdrojového súboru (a potom v systémových), používa sa na vlastné hlavičky.",
      "o": [
        "`<...>` hľadá hlavne v systémových/inštalačných adresároch (štandardné knižnice). `\"...\"` hľadá najprv v adresári aktuálneho zdrojového súboru (a potom v systémových), používa sa na vlastné hlavičky.",
        "Pretože preprocesor iba textovo nahradí makro a operátory v ňom môžu mať nižšiu prioritu. Napr. #define SQ(x) x*x dá pre SQ(1+2) výsledok 1+2*1+2 = 5 namiesto 9; so zátvorkami ((x)*(x)) je to 9.",
        "Viacnásobné vetvenie podľa celočíselného výrazu (int, char, enum). `case` musia byť konštantné výrazy rovnakého typu/celočíselné; `break` ukončí vetvu, bez neho sa vykonajú aj nasledujúce vetvy (fall-through)."
      ],
      "a": 0,
      "kw": [
        [
          "systémové",
          "system",
          "systém",
          "standard",
          "štandard",
          "kniznic",
          "knižnic"
        ],
        [
          "vlastné",
          "vlastn",
          "lokaln",
          "lokálne",
          "adresar",
          "adresár",
          "subor",
          "súbor",
          "projekt",
          "aktuál"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Pre `#include <...>` preprocesor prehľadá systémové (a nastavené `-I`) adresáre — na štandardné hlavičky ako `<stdio.h>`, `<stdlib.h>`. Pre `#include \"...\"` najprv hľadá v adresári zdrojového súboru, potom v systémových — na hlavičky vlastného projektu."
    },
    {
      "id": "zap_079",
      "c": "ZAP – C teória",
      "kind": "short",
      "q": "Aký je rozdiel medzi `break` a `continue` v cykle?",
      "a_text": "`break` okamžite ukončí celý cyklus; `continue` ukončí len aktuálnu iteráciu a pokračuje ďalším testom/krokom cyklu.",
      "o": [
        "`break` okamžite ukončí celý cyklus; `continue` ukončí len aktuálnu iteráciu a pokračuje ďalším testom/krokom cyklu.",
        "Zmení typ výrazu na iný počas prekladu: (typ)vyraz. Príklad: (float)5 / 2 dá 2.5 namiesto 2; (int)3.99 dá 3.",
        "int, char, short, long, long long, unsigned int, float, double, long double (prípadne _Bool)."
      ],
      "a": 0,
      "kw": [
        [
          "break ukončí cyklus",
          "break",
          "ukonci",
          "ukončí",
          "opusta",
          "opustí",
          "vystup",
          "vystúp"
        ],
        [
          "continue ďalšia iterácia",
          "continue",
          "iterac",
          "iteráci",
          "dals",
          "ďalš",
          "preskoc",
          "preskoč",
          "pokrac",
          "pokrač"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "`break` vystúpi z najbližšieho cyklu alebo `switch` (ďalší kód za cyklom pokračuje). `continue` preskočí zvyšok tela aktuálnej iterácie a pokračuje ďalšou iteráciou (pri `for` sa vykoná krok, pri `while` test podmienky)."
    },
    {
      "id": "zap_080",
      "c": "ZAP – C teória",
      "kind": "short",
      "q": "Čo je `switch` v C, aké hodnoty môžu byť v `case` a prečo je dôležitý `break`?",
      "a_text": "Viacnásobné vetvenie podľa celočíselného výrazu (int, char, enum). `case` musia byť konštantné výrazy rovnakého typu/celočíselné; `break` ukončí vetvu, bez neho sa vykonajú aj nasledujúce vetvy (fall-through).",
      "o": [
        "Viacnásobné vetvenie podľa celočíselného výrazu (int, char, enum). `case` musia byť konštantné výrazy rovnakého typu/celočíselné; `break` ukončí vetvu, bez neho sa vykonajú aj nasledujúce vetvy (fall-through).",
        "`<...>` hľadá hlavne v systémových/inštalačných adresároch (štandardné knižnice). `\"...\"` hľadá najprv v adresári aktuálneho zdrojového súboru (a potom v systémových), používa sa na vlastné hlavičky.",
        "`#include` vloží obsah hlavičkového súboru na miesto direktívy (u systémových knižníc hľadá v systémových priečinkoch). `#define N 10` je makro — všetky výskyty N v kóde sa textovo nahradia číslom 10 (ešte pred prekladom)."
      ],
      "a": 0,
      "kw": [
        [
          "viacnásobné vetvenie",
          "vetven",
          "vyber",
          "podmien",
          "celociseln",
          "integer",
          "enum"
        ],
        [
          "konštantné hodnoty",
          "konstant",
          "konštant",
          "case",
          "rovnak",
          "typ"
        ],
        [
          "fall-through",
          "break",
          "prepad",
          "fall",
          "prenik"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "`switch (x) { case 1: ...; break; case 2: ...; break; default: ...; }` porovná celočíselný výraz `x` s konštantami v `case`. Ak nemáme `break`, vykonaním jednej vetvy sa „prepadne“ (fall-through) do ďalšej — niekedy sa to využíva zámerne, inokedy je to chyba. `default` sa vykoná, ak nič nesedí."
    },
    {
      "id": "zap_081",
      "c": "ZAP – C teória",
      "kind": "short",
      "q": "Aký je rozdiel medzi `int *p` a `int **p`?",
      "a_text": "`int *p` je ukazovateľ na int (obsahuje adresu celého čísla). `int **p` je ukazovateľ na ukazovateľ na int (adresa, na ktorej je uložený ukazovateľ na int).",
      "o": [
        "`int *p` je ukazovateľ na int (obsahuje adresu celého čísla). `int **p` je ukazovateľ na ukazovateľ na int (adresa, na ktorej je uložený ukazovateľ na int).",
        "Reťazec určujúci výstupný formát a typy argumentov: %d = celé číslo (int), %s = reťazec (char *), %c = znak (char), %f = reálne číslo (double/float).",
        "Cyklus, ktorého podmienka je stále pravdivá (napr. while (1) { ... } alebo for (;;) { ... }) — beží, kým ho neprerušíš (break, return, signál)."
      ],
      "a": 0,
      "kw": [
        [
          "ukazovateľ na int",
          "ukazovatel na int",
          "ukazovateľ na int",
          "jednoduch",
          "int *",
          "int*",
          "adresa int"
        ],
        [
          "ukazovateľ na ukazovateľ",
          "ukazovatel na ukazovatel",
          "ukazovateľ na ukazovateľ",
          "dvojit",
          "int **",
          "int**",
          "adresa ukaz"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "`int *p;` — `p` obsahuje adresu premennej typu `int`; `*p` je daný int. `int **p;` — `p` je adresa, kde je uložený ukazovateľ na `int`; `*p` je teda `int *` a `**p` je `int`. Dvojitý ukazovateľ sa používa napr. pri funkcii, ktorá má modifikovať ukazovateľ volajúceho (typicky `char **argv`)."
    },
    {
      "id": "zap_082",
      "c": "ZAP – C teória",
      "kind": "short",
      "q": "Čo robí pretypovanie (cast) a napíš príklad?",
      "a_text": "Zmení typ výrazu na iný počas prekladu: (typ)vyraz. Príklad: (float)5 / 2 dá 2.5 namiesto 2; (int)3.99 dá 3.",
      "o": [
        "Zmení typ výrazu na iný počas prekladu: (typ)vyraz. Príklad: (float)5 / 2 dá 2.5 namiesto 2; (int)3.99 dá 3.",
        "`break` okamžite ukončí celý cyklus; `continue` ukončí len aktuálnu iteráciu a pokračuje ďalším testom/krokom cyklu.",
        "int, char, short, long, long long, unsigned int, float, double, long double (prípadne _Bool)."
      ],
      "a": 0,
      "kw": [
        [
          "zmena typu",
          "typ",
          "pretyp",
          "zmen",
          "zmení",
          "konverz",
          "prevod"
        ],
        [
          "príklad",
          "(float)",
          "(int)",
          "float",
          "int",
          "2.5",
          "3.99",
          "3"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Cast: `(float) a` alebo `(int) x` — prevedie hodnotu na zadaný typ. Napr. `(float)5 / 2` vynúti reálne delenie (2.5), bez castu by `5 / 2` bolo 2. `(int)3.99` zahodí desatinnú časť (3). Pri ukazovateľoch sa používa `malloc` return `(int *)malloc(...)` (v C netreba, v C++ áno)."
    },
    {
      "id": "zap_083",
      "c": "ZAP – C teória",
      "kind": "short",
      "q": "Čo je pole (array) v C a aké obmedzenia má statické pole?",
      "a_text": "Súvislá oblasť pamäte s pevným počtom prvkov rovnakého typu, pristupuje sa indexom od 0. Statické pole má veľkosť známu pri kompilácii, nedá sa zmenšiť/zväčšiť; hranice sa v C nekontrolujú.",
      "o": [
        "Súvislá oblasť pamäte s pevným počtom prvkov rovnakého typu, pristupuje sa indexom od 0. Statické pole má veľkosť známu pri kompilácii, nedá sa zmenšiť/zväčšiť; hranice sa v C nekontrolujú.",
        "Súbor s deklaráciami funkcií, typov, makier a konštánt (rozhranie modulu). Vkladá sa cez #include do .c súborov, aby kompilátor vedel o funkciách skôr, než ich linker spojí s definíciami.",
        "Pretože preprocesor iba textovo nahradí makro a operátory v ňom môžu mať nižšiu prioritu. Napr. #define SQ(x) x*x dá pre SQ(1+2) výsledok 1+2*1+2 = 5 namiesto 9; so zátvorkami ((x)*(x)) je to 9."
      ],
      "a": 0,
      "kw": [
        [
          "rovnaký typ",
          "rovnak",
          "typ",
          "prvky",
          "prvkov",
          "súvis",
          "suvis",
          "adresa",
          "index"
        ],
        [
          "pevná veľkosť",
          "pevn",
          "velkost",
          "veľkosť",
          "statick",
          "kompil",
          "preklad",
          "zmeni",
          "zväčši"
        ],
        [
          "index od 0",
          "0",
          "index",
          "hranic",
          "kontrol"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Pole je súvislý blok pamäte pre `N` prvkov rovnakého typu; prvky sú na indexoch `0..N-1` a v pamäti hneď za sebou. Statické pole (`int a[10];`) má veľkosť známu pri kompilácii a nedá sa zväčšiť; na dynamické pole použij `malloc`/`realloc`. C pri prístupe nekontroluje hranice — `a[N]` je chyba."
    },
    {
      "id": "zap_084",
      "c": "ZAP – C teória",
      "kind": "short",
      "q": "Prečo treba makrá v C zátvorkovať? Uveď príklad problému bez zátvoriek.",
      "a_text": "Pretože preprocesor iba textovo nahradí makro a operátory v ňom môžu mať nižšiu prioritu. Napr. #define SQ(x) x*x dá pre SQ(1+2) výsledok 1+2*1+2 = 5 namiesto 9; so zátvorkami ((x)*(x)) je to 9.",
      "o": [
        "Pretože preprocesor iba textovo nahradí makro a operátory v ňom môžu mať nižšiu prioritu. Napr. #define SQ(x) x*x dá pre SQ(1+2) výsledok 1+2*1+2 = 5 namiesto 9; so zátvorkami ((x)*(x)) je to 9.",
        "Súvislá oblasť pamäte s pevným počtom prvkov rovnakého typu, pristupuje sa indexom od 0. Statické pole má veľkosť známu pri kompilácii, nedá sa zmenšiť/zväčšiť; hranice sa v C nekontrolujú.",
        "`<...>` hľadá hlavne v systémových/inštalačných adresároch (štandardné knižnice). `\"...\"` hľadá najprv v adresári aktuálneho zdrojového súboru (a potom v systémových), používa sa na vlastné hlavičky."
      ],
      "a": 0,
      "kw": [
        [
          "textová náhrada",
          "text",
          "nahrad",
          "preprocesor",
          "substit"
        ],
        [
          "priorita operátorov",
          "priorit",
          "zatvork",
          "zátvork",
          "vacsi",
          "väčší",
          "porad",
          "poradie"
        ],
        [
          "príklad",
          "1+2",
          "5",
          "9",
          "sq"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Makrá nie sú funkcie — preprocesor ich textovo nahradí. `#define SQ(x) x*x` pri `SQ(1+2)` dá `1+2*1+2` = 5 (násobenie má vyššiu prioritu ako sčítanie), nie 9. Správne je `#define SQ(x) ((x)*(x))` — zátvorky okolo parametra aj celého výrazu. Makro tiež vyhodnocuje argument viackrát (vedľajšie účinky!)."
    },
    {
      "id": "zap_085",
      "c": "ZAP – C teória",
      "kind": "short",
      "q": "Čo je nekonečný cyklus a ako sa v C zapíše?",
      "a_text": "Cyklus, ktorého podmienka je stále pravdivá (napr. while (1) { ... } alebo for (;;) { ... }) — beží, kým ho neprerušíš (break, return, signál).",
      "o": [
        "Cyklus, ktorého podmienka je stále pravdivá (napr. while (1) { ... } alebo for (;;) { ... }) — beží, kým ho neprerušíš (break, return, signál).",
        "Reťazec určujúci výstupný formát a typy argumentov: %d = celé číslo (int), %s = reťazec (char *), %c = znak (char), %f = reálne číslo (double/float).",
        "`int *p` je ukazovateľ na int (obsahuje adresu celého čísla). `int **p` je ukazovateľ na ukazovateľ na int (adresa, na ktorej je uložený ukazovateľ na int)."
      ],
      "a": 0,
      "kw": [
        [
          "stále pravdivá",
          "stale",
          "stále",
          "pravd",
          "true",
          "1",
          "donekonečna",
          "nekonec",
          "nekoneč"
        ],
        [
          "zápis",
          "while (1)",
          "while(1)",
          "for (;;)",
          "for(;;)",
          "for ( ; ; )"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Nekonečný cyklus má podmienku vždy pravdivú: `while (1) { ... }`, `for (;;) { ... }` alebo `do { ... } while (1);`. Používa sa pri serveroch, herných slučkách alebo čakaní na vstup; ukončí sa cez `break`, `return` alebo signál (Ctrl+C)."
    },
    {
      "id": "zap_086",
      "c": "ZAP – C teória",
      "kind": "short",
      "q": "Čo je formátovací reťazec vo funkcii `printf` a čo znamenajú `%d`, `%s`, `%c`, `%f`?",
      "a_text": "Reťazec určujúci výstupný formát a typy argumentov: %d = celé číslo (int), %s = reťazec (char *), %c = znak (char), %f = reálne číslo (double/float).",
      "o": [
        "Reťazec určujúci výstupný formát a typy argumentov: %d = celé číslo (int), %s = reťazec (char *), %c = znak (char), %f = reálne číslo (double/float).",
        "Cyklus, ktorého podmienka je stále pravdivá (napr. while (1) { ... } alebo for (;;) { ... }) — beží, kým ho neprerušíš (break, return, signál).",
        "`int *p` je ukazovateľ na int (obsahuje adresu celého čísla). `int **p` je ukazovateľ na ukazovateľ na int (adresa, na ktorej je uložený ukazovateľ na int)."
      ],
      "a": 0,
      "kw": [
        [
          "%d",
          "d",
          "int",
          "cele",
          "celé",
          "cislo",
          "číslo"
        ],
        [
          "%s",
          "s",
          "retaz",
          "reťaz",
          "string"
        ],
        [
          "%c",
          "c",
          "znak",
          "char"
        ],
        [
          "%f",
          "f",
          "double",
          "float",
          "realn",
          "reáln"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Formátovací reťazec obsahuje obyčajný text a špecifikátory: `%d` (int), `%u` (unsigned), `%ld` (long), `%f` (double/float), `%c` (char), `%s` (reťazec), `%p` (ukazovateľ), `%%` (znak %). Počet a typy ďalších argumentov musia zodpovedať špecifikátorom — inak je správanie nedefinované."
    },
    {
      "id": "zap_087",
      "c": "ZAP – C teória",
      "kind": "short",
      "q": "Čo je hlavičkový súbor (.h) a prečo sa používa?",
      "a_text": "Súbor s deklaráciami funkcií, typov, makier a konštánt (rozhranie modulu). Vkladá sa cez #include do .c súborov, aby kompilátor vedel o funkciách skôr, než ich linker spojí s definíciami.",
      "o": [
        "Súbor s deklaráciami funkcií, typov, makier a konštánt (rozhranie modulu). Vkladá sa cez #include do .c súborov, aby kompilátor vedel o funkciách skôr, než ich linker spojí s definíciami.",
        "Súvislá oblasť pamäte s pevným počtom prvkov rovnakého typu, pristupuje sa indexom od 0. Statické pole má veľkosť známu pri kompilácii, nedá sa zmenšiť/zväčšiť; hranice sa v C nekontrolujú.",
        "Pretože preprocesor iba textovo nahradí makro a operátory v ňom môžu mať nižšiu prioritu. Napr. #define SQ(x) x*x dá pre SQ(1+2) výsledok 1+2*1+2 = 5 namiesto 9; so zátvorkami ((x)*(x)) je to 9."
      ],
      "a": 0,
      "kw": [
        [
          "deklarácie",
          "deklarac",
          "deklaráci",
          "rozhranie",
          "prototyp",
          "funkci",
          "typov",
          "makra",
          "konstant"
        ],
        [
          "include",
          "include",
          "vklad",
          "vlož",
          "zdroj",
          "subor",
          "súbor",
          "linker",
          "modul"
        ]
      ],
      "acc": [],
      "t": 0.66,
      "e": "Hlavička (`.h`) je súbor s deklaráciami: prototypy funkcií, definície štruktúr, typedef, makrá, externá konštanty. Zdrojové súbory (`#include \"moj.h\"`) ju vložia, aby kompilátor poznal signatúry; samotné implementácie sú v `.c` a linker ich spojí. Hlavička by mala mať include guard (`#ifndef ... #define ... #endif`), aby sa nedefinovala viackrát."
    },
    {
      "id": "zap_088",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `is_white` z písomky 2020: vráti 1, ak je znak medzera, tabulátor alebo nový riadok, inak 0.",
      "a_text": "int is_white(const char c) {\n    return c == ' ' || c == '\\t' || c == '\\n';\n}",
      "o": [
        "int is_white(const char c) {\n    return c == ' ' || c == '\\t' || c == '\\n';\n}",
        "int div_by_3(const int num) {\n    return num % 3 == 0;\n}",
        "int direction_correction(const int degree) {\n    if (degree < 0 || degree % 90 != 0) return -1;\n    return (degree / 90) % 4 * 90;\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov is_white",
          "is_white"
        ],
        [
          "return",
          "return"
        ],
        [
          "tabulátor",
          "\\t",
          "t",
          "9"
        ],
        [
          "nový riadok",
          "\\n",
          "n",
          "10"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Riešenie: `return c == ' ' || c == '\\t' || c == '\\n';`. V C vracia porovnanie 1/0, preto stačí return výrazu. Pomocou `is_white` potom počítaš biele znaky v ďalších funkciách."
    },
    {
      "id": "zap_089",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `change_whites(char string[])`: každú medzeru a znak nového riadku zmení na bodku '.', ostatné znaky nechá tak; ošetri NULL.",
      "a_text": "void change_whites(char string[]) {\n    if (string == NULL) return;\n    for (int i = 0; string[i] != '\\0'; i++) {\n        if (string[i] == ' ' || string[i] == '\\n')\n            string[i] = '.';\n    }\n}",
      "o": [
        "void change_whites(char string[]) {\n    if (string == NULL) return;\n    for (int i = 0; string[i] != '\\0'; i++) {\n        if (string[i] == ' ' || string[i] == '\\n')\n            string[i] = '.';\n    }\n}",
        "int last_positive(const int size, const int array[]) {\n    if (array == NULL || size < 0) return -1;\n    for (int i = size - 1; i >= 0; i--)\n        if (array[i] > 0) return array[i];\n    return -1;\n}",
        "int count_whites(const char string[]) {\n    if (string == NULL) return -1;\n    int count = 0;\n    for (int i = 0; string[i] != '\\0'; i++)\n        if (is_white(string[i])) count++;\n    return count;\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov",
          "change_whites"
        ],
        [
          "NULL",
          "null"
        ],
        [
          "cyklus",
          "for",
          "while"
        ],
        [
          "bodka",
          "'.'",
          "."
        ],
        [
          "nový riadok",
          "\\n",
          "n"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Prejdi reťazec po `'\\0'` a nahraď `' '` aj `'\\n'` znakom `'.'`. Pri `NULL` hneď `return;`. Pozor: tabulátor sa podľa zadania nemení."
    },
    {
      "id": "zap_090",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `leap_year(const int year)`: vráti 1 pre priestupný rok, 0 pre nepriestupný, -1 pre rok mimo 1..4443.",
      "a_text": "int leap_year(const int year) {\n    if (year < 1 || year > 4443) return -1;\n    if (year % 400 == 0) return 1;\n    if (year % 100 == 0) return 0;\n    if (year % 4 == 0) return 1;\n    return 0;\n}",
      "o": [
        "int leap_year(const int year) {\n    if (year < 1 || year > 4443) return -1;\n    if (year % 400 == 0) return 1;\n    if (year % 100 == 0) return 0;\n    if (year % 4 == 0) return 1;\n    return 0;\n}",
        "int find_first_A(const char string[]) {\n    if (string == NULL) return -1;\n    for (int i = 0; string[i] != '\\0'; i++)\n        if (string[i] == 'A' || string[i] == 'a') return i;\n    return -1;\n}",
        "int count_whites(const char string[]) {\n    if (string == NULL) return -1;\n    int count = 0;\n    for (int i = 0; string[i] != '\\0'; i++)\n        if (is_white(string[i])) count++;\n    return count;\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov",
          "leap_year"
        ],
        [
          "rozsah a -1",
          "4443",
          "-1"
        ],
        [
          "400",
          "400"
        ],
        [
          "100",
          "100"
        ],
        [
          "4",
          "4"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Najprv ošetri rozsah (`year < 1 || year > 4443` → -1). Potom: deliteľné 400 → 1; deliteľné 100 → 0; deliteľné 4 → 1; inak 0. Poradie podmienok je dôležité (2000 je priestupný, 1900 nie)."
    },
    {
      "id": "zap_091",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `count_positives(const int size, const int array[])`: vráti počet kladných prvkov poľa; pri NULL vráti -1.",
      "a_text": "int count_positives(const int size, const int array[]) {\n    if (array == NULL || size < 0) return -1;\n    int count = 0;\n    for (int i = 0; i < size; i++)\n        if (array[i] > 0) count++;\n    return count;\n}",
      "o": [
        "int count_positives(const int size, const int array[]) {\n    if (array == NULL || size < 0) return -1;\n    int count = 0;\n    for (int i = 0; i < size; i++)\n        if (array[i] > 0) count++;\n    return count;\n}",
        "void swap_sign_2d(const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return;\n    for (int r = 0; r < size; r++)\n        for (int c = 0; c < size; c++)\n            array[r][c] = -array[r][c];\n}",
        "void change_whites(char string[]) {\n    if (string == NULL) return;\n    for (int i = 0; string[i] != '\\0'; i++) {\n        if (string[i] == ' ' || string[i] == '\\n')\n            string[i] = '.';\n    }\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov",
          "count_positives"
        ],
        [
          "NULL a -1",
          "null",
          "-1"
        ],
        [
          "cyklus",
          "for",
          "while"
        ],
        [
          "podmienka > 0",
          "array i 0",
          "array[i] > 0",
          "> 0"
        ],
        [
          "return",
          "return"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Skontroluj `array == NULL || size < 0` → return -1. Prejdi `i` od 0 po `size-1`, ak `array[i] > 0`, zvýš `count`. Vráť `count`. Nula ani záporné čísla sa nepočítajú."
    },
    {
      "id": "zap_092",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `count_whites(const char string[])`: vráti počet bielych znakov (medzera, tabulátor, nový riadok) v reťazci; pri NULL vráti -1. Môžeš použiť `is_white`.",
      "a_text": "int count_whites(const char string[]) {\n    if (string == NULL) return -1;\n    int count = 0;\n    for (int i = 0; string[i] != '\\0'; i++)\n        if (is_white(string[i])) count++;\n    return count;\n}",
      "o": [
        "int count_whites(const char string[]) {\n    if (string == NULL) return -1;\n    int count = 0;\n    for (int i = 0; string[i] != '\\0'; i++)\n        if (is_white(string[i])) count++;\n    return count;\n}",
        "int last_positive(const int size, const int array[]) {\n    if (array == NULL || size < 0) return -1;\n    for (int i = size - 1; i >= 0; i--)\n        if (array[i] > 0) return array[i];\n    return -1;\n}",
        "void change_whites(char string[]) {\n    if (string == NULL) return;\n    for (int i = 0; string[i] != '\\0'; i++) {\n        if (string[i] == ' ' || string[i] == '\\n')\n            string[i] = '.';\n    }\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov",
          "count_whites"
        ],
        [
          "NULL a -1",
          "null",
          "-1"
        ],
        [
          "cyklus",
          "for",
          "while"
        ],
        [
          "biele znaky",
          "is_white",
          "t",
          "n"
        ],
        [
          "return",
          "return"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Rovnaký vzor ako count_positives, len podmienka je `is_white(string[i])` (alebo priamo `' '`, `'\\t'`, `'\\n'`). Reťazec prechádzaj po `'\\0'`."
    },
    {
      "id": "zap_093",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `direction_correction(const int degree)`: pre uhol deliteľný 90 a >= 0 vráti uhol v rozsahu 0..270 (po prekročení 360 sa zvyšok), inak -1. Napr. 450 → 90.",
      "a_text": "int direction_correction(const int degree) {\n    if (degree < 0 || degree % 90 != 0) return -1;\n    return (degree / 90) % 4 * 90;\n}",
      "o": [
        "int direction_correction(const int degree) {\n    if (degree < 0 || degree % 90 != 0) return -1;\n    return (degree / 90) % 4 * 90;\n}",
        "int binary_num(const int num) {\n    if (num < -1000 || num > 1000) return -1;\n    if (num == 0 || num == 1) return 1;\n    return 0;\n}",
        "void swap_sign(const int size, int array[]) {\n    if (array == NULL) return;\n    for (int i = 0; i < size; i++)\n        array[i] = -array[i];\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov",
          "direction_correction"
        ],
        [
          "záporný uhol",
          "degree 0",
          "< 0",
          "degree < 0"
        ],
        [
          "kontrola násobku 90",
          "90"
        ],
        [
          "výpočet",
          "degree 90",
          "4"
        ],
        [
          "return -1",
          "-1",
          "return 1"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Ak `degree < 0` alebo `degree % 90 != 0`, vráť -1. Inak `(degree / 90) % 4 * 90` — počet štvrťotáčok modulo 4 krát 90. Napr. 450: (5 % 4)·90 = 90; 360 → 0; -90 → -1."
    },
    {
      "id": "zap_094",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `all_positives(const int size, const int array[])`: vráti 1, ak sú všetky prvky kladné, 0 ak nie, -1 pri NULL.",
      "a_text": "int all_positives(const int size, const int array[]) {\n    if (array == NULL || size < 0) return -1;\n    for (int i = 0; i < size; i++)\n        if (array[i] <= 0) return 0;\n    return 1;\n}",
      "o": [
        "int all_positives(const int size, const int array[]) {\n    if (array == NULL || size < 0) return -1;\n    for (int i = 0; i < size; i++)\n        if (array[i] <= 0) return 0;\n    return 1;\n}",
        "int leap_year(const int year) {\n    if (year < 1 || year > 4443) return -1;\n    if (year % 400 == 0) return 1;\n    if (year % 100 == 0) return 0;\n    if (year % 4 == 0) return 1;\n    return 0;\n}",
        "int find_first_A(const char string[]) {\n    if (string == NULL) return -1;\n    for (int i = 0; string[i] != '\\0'; i++)\n        if (string[i] == 'A' || string[i] == 'a') return i;\n    return -1;\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov",
          "all_positives"
        ],
        [
          "NULL a -1",
          "null",
          "-1"
        ],
        [
          "cyklus",
          "for",
          "while"
        ],
        [
          "podmienka <= 0",
          "array i 0",
          "array[i] <= 0"
        ],
        [
          "return 0",
          "return 0"
        ],
        [
          "return 1",
          "return 1"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Pri prvom prvku `<= 0` vráť 0 (nula nie je kladná). Ak cyklus prejde celý, vráť 1. Prázdne pole je podľa tejto logiky „všetky kladné“ → 1."
    },
    {
      "id": "zap_095",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `last_positive(const int size, const int array[])`: vráti hodnotu posledného kladného prvku (pozerá od konca), ak žiadny nie je alebo NULL, vráti -1.",
      "a_text": "int last_positive(const int size, const int array[]) {\n    if (array == NULL || size < 0) return -1;\n    for (int i = size - 1; i >= 0; i--)\n        if (array[i] > 0) return array[i];\n    return -1;\n}",
      "o": [
        "int last_positive(const int size, const int array[]) {\n    if (array == NULL || size < 0) return -1;\n    for (int i = size - 1; i >= 0; i--)\n        if (array[i] > 0) return array[i];\n    return -1;\n}",
        "int count_whites(const char string[]) {\n    if (string == NULL) return -1;\n    int count = 0;\n    for (int i = 0; string[i] != '\\0'; i++)\n        if (is_white(string[i])) count++;\n    return count;\n}",
        "void change_whites(char string[]) {\n    if (string == NULL) return;\n    for (int i = 0; string[i] != '\\0'; i++) {\n        if (string[i] == ' ' || string[i] == '\\n')\n            string[i] = '.';\n    }\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov",
          "last_positive"
        ],
        [
          "NULL a -1",
          "null",
          "-1"
        ],
        [
          "cyklus odzadu",
          "for",
          "size 1",
          "size - 1",
          "while"
        ],
        [
          "podmienka > 0",
          "array i 0",
          "array[i] > 0"
        ],
        [
          "return",
          "return"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Kľúčové je ísť od konca: `for (int i = size - 1; i >= 0; i--)`, a pri `array[i] > 0` vrátiť `array[i]`. Ak sa nič nenájde, `return -1;`. Vracia sa hodnota, nie index!"
    },
    {
      "id": "zap_096",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `string_to_upper(char string[])`: prevedie všetky malé písmená 'a'..'z' na veľké, ostatné znaky nechá tak; pri NULL nič nerobí.",
      "a_text": "void string_to_upper(char string[]) {\n    if (string == NULL) return;\n    for (int i = 0; string[i] != '\\0'; i++) {\n        if (string[i] >= 'a' && string[i] <= 'z')\n            string[i] = (char)(string[i] - 'a' + 'A');\n    }\n}",
      "o": [
        "void string_to_upper(char string[]) {\n    if (string == NULL) return;\n    for (int i = 0; string[i] != '\\0'; i++) {\n        if (string[i] >= 'a' && string[i] <= 'z')\n            string[i] = (char)(string[i] - 'a' + 'A');\n    }\n}",
        "void swap_sign_2d(const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return;\n    for (int r = 0; r < size; r++)\n        for (int c = 0; c < size; c++)\n            array[r][c] = -array[r][c];\n}",
        "int count_positives(const int size, const int array[]) {\n    if (array == NULL || size < 0) return -1;\n    int count = 0;\n    for (int i = 0; i < size; i++)\n        if (array[i] > 0) count++;\n    return count;\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov",
          "string_to_upper"
        ],
        [
          "NULL",
          "null"
        ],
        [
          "cyklus",
          "for",
          "while"
        ],
        [
          "rozsah a..z",
          "a",
          "z"
        ],
        [
          "prevod",
          "a",
          "A",
          "32"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Prejdi reťazec po `'\\0'`; ak je znak medzi `'a'` a `'z'`, uprav ho: `string[i] = (char)(string[i] - 'a' + 'A');` (rozdiel je 32). Ostatné znaky (číslice, veľké písmená) nechaj tak."
    },
    {
      "id": "zap_097",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `find_first_A(const char string[])`: vráti index prvého výskytu 'A' alebo 'a', ak nie je, vráti -1; pri NULL vráti -1.",
      "a_text": "int find_first_A(const char string[]) {\n    if (string == NULL) return -1;\n    for (int i = 0; string[i] != '\\0'; i++)\n        if (string[i] == 'A' || string[i] == 'a') return i;\n    return -1;\n}",
      "o": [
        "int find_first_A(const char string[]) {\n    if (string == NULL) return -1;\n    for (int i = 0; string[i] != '\\0'; i++)\n        if (string[i] == 'A' || string[i] == 'a') return i;\n    return -1;\n}",
        "int leap_year(const int year) {\n    if (year < 1 || year > 4443) return -1;\n    if (year % 400 == 0) return 1;\n    if (year % 100 == 0) return 0;\n    if (year % 4 == 0) return 1;\n    return 0;\n}",
        "int count_whites(const char string[]) {\n    if (string == NULL) return -1;\n    int count = 0;\n    for (int i = 0; string[i] != '\\0'; i++)\n        if (is_white(string[i])) count++;\n    return count;\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov",
          "find_first_A"
        ],
        [
          "NULL a -1",
          "null",
          "-1"
        ],
        [
          "cyklus",
          "for",
          "while"
        ],
        [
          "veľké A",
          "A"
        ],
        [
          "malé a",
          "a"
        ],
        [
          "vráti index",
          "return i"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Prejdi reťazec indexom `i`; ak `string[i] == 'A' || string[i] == 'a'`, vráť `i`. Po cykle vráť -1. Pozor, vracia sa index, nie znak."
    },
    {
      "id": "zap_098",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `max_2d(const int size, int array[][size])`: vráti najväčší prvok štvorcovej matice; pri NULL vráti -1.",
      "a_text": "int max_2d(const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return -1;\n    int max = array[0][0];\n    for (int r = 0; r < size; r++)\n        for (int c = 0; c < size; c++)\n            if (array[r][c] > max) max = array[r][c];\n    return max;\n}",
      "o": [
        "int max_2d(const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return -1;\n    int max = array[0][0];\n    for (int r = 0; r < size; r++)\n        for (int c = 0; c < size; c++)\n            if (array[r][c] > max) max = array[r][c];\n    return max;\n}",
        "int count_zeroes_2d(const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return -1;\n    int count = 0;\n    for (int r = 0; r < size; r++)\n        for (int c = 0; c < size; c++)\n            if (array[r][c] == 0) count++;\n    return count;\n}",
        "int is_in_array_2d(const int num, const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return -1;\n    for (int r = 0; r < size; r++)\n        for (int c = 0; c < size; c++)\n            if (array[r][c] == num) return 1;\n    return 0;\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov",
          "max_2d"
        ],
        [
          "NULL a -1",
          "null",
          "-1"
        ],
        [
          "cyklus for",
          "for"
        ],
        [
          "matica",
          "array"
        ],
        [
          "maximum",
          "max"
        ],
        [
          "return",
          "return"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Dôležité: `max` inicializuj na `array[0][0]`, nie na 0 — inak pri všetkých záporných prvkoch vrátiš chybne 0. Prejdi dvojitým cyklom všetky prvky a pri `>` aktualizuj max (pri remíze nechaj prvý)."
    },
    {
      "id": "zap_099",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `is_in_array_2d(const int num, const int size, int array[][size])`: vráti 1, ak sa num nachádza v matici, inak 0; pri NULL vráti -1.",
      "a_text": "int is_in_array_2d(const int num, const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return -1;\n    for (int r = 0; r < size; r++)\n        for (int c = 0; c < size; c++)\n            if (array[r][c] == num) return 1;\n    return 0;\n}",
      "o": [
        "int is_in_array_2d(const int num, const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return -1;\n    for (int r = 0; r < size; r++)\n        for (int c = 0; c < size; c++)\n            if (array[r][c] == num) return 1;\n    return 0;\n}",
        "int count_zeroes_2d(const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return -1;\n    int count = 0;\n    for (int r = 0; r < size; r++)\n        for (int c = 0; c < size; c++)\n            if (array[r][c] == 0) count++;\n    return count;\n}",
        "int max_2d(const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return -1;\n    int max = array[0][0];\n    for (int r = 0; r < size; r++)\n        for (int c = 0; c < size; c++)\n            if (array[r][c] > max) max = array[r][c];\n    return max;\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov",
          "is_in_array_2d"
        ],
        [
          "NULL a -1",
          "null",
          "-1"
        ],
        [
          "cyklus for",
          "for"
        ],
        [
          "matica",
          "array"
        ],
        [
          "porovnanie",
          "num"
        ],
        [
          "return 1/0",
          "return 1",
          "return 0"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Dvojitý cyklus cez riadky a stĺpce; ak `array[r][c] == num`, hneď `return 1;`. Po prejdení celej matice `return 0;`. Ošetri NULL a nekladný rozmer cez -1."
    },
    {
      "id": "zap_100",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `count_zeroes_2d(const int size, int array[][size])`: spočíta nuly v matici; pri NULL vráti -1.",
      "a_text": "int count_zeroes_2d(const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return -1;\n    int count = 0;\n    for (int r = 0; r < size; r++)\n        for (int c = 0; c < size; c++)\n            if (array[r][c] == 0) count++;\n    return count;\n}",
      "o": [
        "int count_zeroes_2d(const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return -1;\n    int count = 0;\n    for (int r = 0; r < size; r++)\n        for (int c = 0; c < size; c++)\n            if (array[r][c] == 0) count++;\n    return count;\n}",
        "int is_in_array_2d(const int num, const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return -1;\n    for (int r = 0; r < size; r++)\n        for (int c = 0; c < size; c++)\n            if (array[r][c] == num) return 1;\n    return 0;\n}",
        "int max_2d(const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return -1;\n    int max = array[0][0];\n    for (int r = 0; r < size; r++)\n        for (int c = 0; c < size; c++)\n            if (array[r][c] > max) max = array[r][c];\n    return max;\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov",
          "count_zeroes_2d"
        ],
        [
          "NULL a -1",
          "null",
          "-1"
        ],
        [
          "cyklus for",
          "for"
        ],
        [
          "matica",
          "array"
        ],
        [
          "podmienka 0",
          "0",
          "count"
        ],
        [
          "return",
          "return"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Rovnaký vzor ako count_positives, len dvojrozmerný: dva vnorené cykly `r` a `c`, podmienka `array[r][c] == 0`, počítadlo `count++` a návrat `count`."
    },
    {
      "id": "zap_101",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `largest_line(const int size, int array[][size])`: vráti index riadku s najväčším súčtom prvkov (pri remíze prvý); pri NULL vráti -1.",
      "a_text": "int largest_line(const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return -1;\n    int best = 0, best_sum = 0;\n    for (int c = 0; c < size; c++) best_sum += array[0][c];\n    for (int r = 1; r < size; r++) {\n        int sum = 0;\n        for (int c = 0; c < size; c++) sum += array[r][c];\n        if (sum > best_sum) { best_sum = sum; best = r; }\n    }\n    return best;\n}",
      "o": [
        "int largest_line(const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return -1;\n    int best = 0, best_sum = 0;\n    for (int c = 0; c < size; c++) best_sum += array[0][c];\n    for (int r = 1; r < size; r++) {\n        int sum = 0;\n        for (int c = 0; c < size; c++) sum += array[r][c];\n        if (sum > best_sum) { best_sum = sum; best = r; }\n    }\n    return best;\n}",
        "int largest_col(const int size, int array[][size]) {\n    if (array == NULL) return -1;\n    int best = 0, best_sum = 0;\n    for (int r = 0; r < size; r++) best_sum += array[r][0];\n    for (int c = 1; c < size; c++) {\n        int sum = 0;\n        for (int r = 0; r < size; r++) sum += array[r][c];\n        if (sum > best_sum) { best_sum = sum; best = c; }\n    }\n    return best;\n}",
        "void swap_case_2d(const int rows, const int cols, char strings[][cols]) {\n    if (strings == NULL || rows <= 0 || cols <= 0) return;\n    for (int r = 0; r < rows; r++) {\n        for (int c = 0; c < cols && strings[r][c] != '\\0'; c++) {\n            char ch = strings[r][c];\n            if (ch >= 'a' && ch <= 'z')      strings[r][c] = (char)(ch - 'a' + 'A');\n            else if (ch >= 'A' && ch <= 'Z') strings[r][c] = (char)(ch - 'A' + 'a');\n        }\n    }\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov",
          "largest_line"
        ],
        [
          "NULL a -1",
          "null",
          "-1"
        ],
        [
          "cyklus for",
          "for"
        ],
        [
          "súčet",
          "sum"
        ],
        [
          "riadok",
          "best",
          "r"
        ],
        [
          "return",
          "return"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Najprv spočítaj súčet prvého riadku do `best_sum` a `best = 0`. Pre ďalšie riadky spočítaj `sum` a iba pri ostro `>` prepíš `best`. Nakoniec vráť index `best`. Pozor na remízu — použi `>`, nie `>=`."
    },
    {
      "id": "zap_102",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `swap_sign_2d(const int size, int array[][size])`: zmení znamienko každému prvku matice; pri NULL nič nerobí.",
      "a_text": "void swap_sign_2d(const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return;\n    for (int r = 0; r < size; r++)\n        for (int c = 0; c < size; c++)\n            array[r][c] = -array[r][c];\n}",
      "o": [
        "void swap_sign_2d(const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return;\n    for (int r = 0; r < size; r++)\n        for (int c = 0; c < size; c++)\n            array[r][c] = -array[r][c];\n}",
        "int count_positives(const int size, const int array[]) {\n    if (array == NULL || size < 0) return -1;\n    int count = 0;\n    for (int i = 0; i < size; i++)\n        if (array[i] > 0) count++;\n    return count;\n}",
        "void change_whites(char string[]) {\n    if (string == NULL) return;\n    for (int i = 0; string[i] != '\\0'; i++) {\n        if (string[i] == ' ' || string[i] == '\\n')\n            string[i] = '.';\n    }\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov",
          "swap_sign_2d"
        ],
        [
          "NULL",
          "null"
        ],
        [
          "void",
          "void"
        ],
        [
          "cyklus for",
          "for"
        ],
        [
          "negácia",
          "-",
          "array"
        ],
        [
          "return",
          "return"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Dvojitý cyklus cez celú maticu a `array[r][c] = -array[r][c];`. Funkcia je `void`, pri NULL/zlom rozmere len `return;`. Nula zostane nulou."
    },
    {
      "id": "zap_103",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `vowels_count_2d(const int rows, const int cols, char strings[][cols])`: spočíta samohlásky a,e,i,o,u (malé aj veľké) v poli reťazcov; pri NULL vráti -1.",
      "a_text": "static int is_vowel(char c) {\n    return c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u' ||\n           c == 'A' || c == 'E' || c == 'I' || c == 'O' || c == 'U';\n}\n\nint vowels_count_2d(const int rows, const int cols, char strings[][cols]) {\n    if (strings == NULL || rows <= 0 || cols <= 0) return -1;\n    int count = 0;\n    for (int r = 0; r < rows; r++)\n        for (int c = 0; c < cols && strings[r][c] != '\\0'; c++)\n            if (is_vowel(strings[r][c])) count++;\n    return count;\n}",
      "o": [
        "static int is_vowel(char c) {\n    return c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u' ||\n           c == 'A' || c == 'E' || c == 'I' || c == 'O' || c == 'U';\n}\n\nint vowels_count_2d(const int rows, const int cols, char strings[][cols]) {\n    if (strings == NULL || rows <= 0 || cols <= 0) return -1;\n    int count = 0;\n    for (int r = 0; r < rows; r++)\n        for (int c = 0; c < cols && strings[r][c] != '\\0'; c++)\n            if (is_vowel(strings[r][c])) count++;\n    return count;\n}",
        "void swap_case_2d(const int rows, const int cols, char strings[][cols]) {\n    if (strings == NULL || rows <= 0 || cols <= 0) return;\n    for (int r = 0; r < rows; r++) {\n        for (int c = 0; c < cols && strings[r][c] != '\\0'; c++) {\n            char ch = strings[r][c];\n            if (ch >= 'a' && ch <= 'z')      strings[r][c] = (char)(ch - 'a' + 'A');\n            else if (ch >= 'A' && ch <= 'Z') strings[r][c] = (char)(ch - 'A' + 'a');\n        }\n    }\n}",
        "int largest_line(const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return -1;\n    int best = 0, best_sum = 0;\n    for (int c = 0; c < size; c++) best_sum += array[0][c];\n    for (int r = 1; r < size; r++) {\n        int sum = 0;\n        for (int c = 0; c < size; c++) sum += array[r][c];\n        if (sum > best_sum) { best_sum = sum; best = r; }\n    }\n    return best;\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov",
          "vowels_count_2d"
        ],
        [
          "NULL a -1",
          "null",
          "-1"
        ],
        [
          "cyklus for",
          "for"
        ],
        [
          "samohlásky a/i",
          "is_vowel",
          "a",
          "e",
          "i",
          "o",
          "u"
        ],
        [
          "počítadlo",
          "count"
        ],
        [
          "return",
          "return"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Napíš pomocnú funkciu `is_vowel(c)` (a,e,i,o,u + veľké), potom dvojitý cyklus `r < rows`, `c < cols` a zastav sa na `'\\0'` v reťazci. Ak je znak samohláska, `count++`. Ošetri `NULL` cez -1. 'y' sa nepočíta — v príklade vyjde 7."
    },
    {
      "id": "zap_104",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `swap_case_2d(const int rows, const int cols, char strings[][cols])`: v poli reťazcov zmení malé písmená na veľké a naopak; pri NULL nič nerobí.",
      "a_text": "void swap_case_2d(const int rows, const int cols, char strings[][cols]) {\n    if (strings == NULL || rows <= 0 || cols <= 0) return;\n    for (int r = 0; r < rows; r++) {\n        for (int c = 0; c < cols && strings[r][c] != '\\0'; c++) {\n            char ch = strings[r][c];\n            if (ch >= 'a' && ch <= 'z')      strings[r][c] = (char)(ch - 'a' + 'A');\n            else if (ch >= 'A' && ch <= 'Z') strings[r][c] = (char)(ch - 'A' + 'a');\n        }\n    }\n}",
      "o": [
        "void swap_case_2d(const int rows, const int cols, char strings[][cols]) {\n    if (strings == NULL || rows <= 0 || cols <= 0) return;\n    for (int r = 0; r < rows; r++) {\n        for (int c = 0; c < cols && strings[r][c] != '\\0'; c++) {\n            char ch = strings[r][c];\n            if (ch >= 'a' && ch <= 'z')      strings[r][c] = (char)(ch - 'a' + 'A');\n            else if (ch >= 'A' && ch <= 'Z') strings[r][c] = (char)(ch - 'A' + 'a');\n        }\n    }\n}",
        "static int is_vowel(char c) {\n    return c == 'a' || c == 'e' || c == 'i' || c == 'o' || c == 'u' ||\n           c == 'A' || c == 'E' || c == 'I' || c == 'O' || c == 'U';\n}\n\nint vowels_count_2d(const int rows, const int cols, char strings[][cols]) {\n    if (strings == NULL || rows <= 0 || cols <= 0) return -1;\n    int count = 0;\n    for (int r = 0; r < rows; r++)\n        for (int c = 0; c < cols && strings[r][c] != '\\0'; c++)\n            if (is_vowel(strings[r][c])) count++;\n    return count;\n}",
        "int largest_line(const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return -1;\n    int best = 0, best_sum = 0;\n    for (int c = 0; c < size; c++) best_sum += array[0][c];\n    for (int r = 1; r < size; r++) {\n        int sum = 0;\n        for (int c = 0; c < size; c++) sum += array[r][c];\n        if (sum > best_sum) { best_sum = sum; best = r; }\n    }\n    return best;\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov",
          "swap_case_2d"
        ],
        [
          "NULL",
          "null"
        ],
        [
          "void",
          "void"
        ],
        [
          "cyklus for",
          "for"
        ],
        [
          "malé písmená",
          "a",
          "z",
          "islower",
          "toupper"
        ],
        [
          "veľké písmená",
          "A",
          "Z",
          "isupper",
          "tolower"
        ],
        [
          "return",
          "return"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Prejdi každý reťazec po `'\\0'`. Ak znak patrí do `'a'..'z'`, posuň ho na veľký (`ch - 'a' + 'A'`), ak do `'A'..'Z'`, na malý (`ch - 'A' + 'a'`). Číslice a iné znaky nechaj. Ošetri NULL a rozmery."
    },
    {
      "id": "zap_105",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `same_case(const char a, const char b)`: vráti 1, ak sú oba znaky malé alebo oba veľké písmená, 0 ak je jedno malé a druhé veľké, -1 ak niektorý nie je písmeno.",
      "a_text": "int same_case(const char a, const char b) {\n    int la = (a >= 'a' && a <= 'z'), lb = (b >= 'a' && b <= 'z');\n    int ua = (a >= 'A' && a <= 'Z'), ub = (b >= 'A' && b <= 'Z');\n    if (!(la || ua) || !(lb || ub)) return -1;\n    if ((la && lb) || (ua && ub)) return 1;\n    return 0;\n}",
      "o": [
        "int same_case(const char a, const char b) {\n    int la = (a >= 'a' && a <= 'z'), lb = (b >= 'a' && b <= 'z');\n    int ua = (a >= 'A' && a <= 'Z'), ub = (b >= 'A' && b <= 'Z');\n    if (!(la || ua) || !(lb || ub)) return -1;\n    if ((la && lb) || (ua && ub)) return 1;\n    return 0;\n}",
        "int max_2d(const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return -1;\n    int max = array[0][0];\n    for (int r = 0; r < size; r++)\n        for (int c = 0; c < size; c++)\n            if (array[r][c] > max) max = array[r][c];\n    return max;\n}",
        "int count_zeroes_2d(const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return -1;\n    int count = 0;\n    for (int r = 0; r < size; r++)\n        for (int c = 0; c < size; c++)\n            if (array[r][c] == 0) count++;\n    return count;\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov",
          "same_case"
        ],
        [
          "malé a..z",
          "a",
          "z"
        ],
        [
          "veľké A..Z",
          "A",
          "Z"
        ],
        [
          "-1",
          "-1"
        ],
        [
          "return 1",
          "return 1",
          "return 1"
        ],
        [
          "return 0",
          "return 0"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Over, či sú `a` a `b` písmená (malé alebo veľké). Ak nie → -1. Ak oba malé alebo oba veľké → 1. Inak (jeden malý, jeden veľký) → 0. Znak môže byť aj číslica alebo znak ako '!' — vtedy -1."
    },
    {
      "id": "zap_106",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `guess_eval(const int guess, const int my_number)`: vráti 1, ak je tip správny; 2, ak je hádané číslo väčšie ako tip; 0, ak je menšie.",
      "a_text": "int guess_eval(const int guess, const int my_number) {\n    if (guess == my_number) return 1;\n    if (my_number > guess) return 2;\n    return 0;\n}",
      "o": [
        "int guess_eval(const int guess, const int my_number) {\n    if (guess == my_number) return 1;\n    if (my_number > guess) return 2;\n    return 0;\n}",
        "void swap_sign(const int size, int array[]) {\n    if (array == NULL) return;\n    for (int i = 0; i < size; i++)\n        array[i] = -array[i];\n}",
        "int binary_num(const int num) {\n    if (num < -1000 || num > 1000) return -1;\n    if (num == 0 || num == 1) return 1;\n    return 0;\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov",
          "guess_eval"
        ],
        [
          "porovnanie",
          "guess my number",
          "my number guess"
        ],
        [
          "return",
          "return"
        ],
        [
          "1",
          "1"
        ],
        [
          "2",
          "2"
        ],
        [
          "0",
          "0"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Porovnaj `guess` s `my_number`: rovnosť → 1, `my_number > guess` → 2, inak (`my_number < guess`) → 0. Podľa príkladu: guess_eval(34,22)=0, guess_eval(22,34)=2, guess_eval(34,34)=1."
    },
    {
      "id": "zap_107",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `binary_num(const int num)`: vráti 1, ak je num 0 alebo 1, inak 0; pre num mimo intervalu od -1000 po 1000 vráti -1.",
      "a_text": "int binary_num(const int num) {\n    if (num < -1000 || num > 1000) return -1;\n    if (num == 0 || num == 1) return 1;\n    return 0;\n}",
      "o": [
        "int binary_num(const int num) {\n    if (num < -1000 || num > 1000) return -1;\n    if (num == 0 || num == 1) return 1;\n    return 0;\n}",
        "int direction_correction(const int degree) {\n    if (degree < 0 || degree % 90 != 0) return -1;\n    return (degree / 90) % 4 * 90;\n}",
        "void swap_sign(const int size, int array[]) {\n    if (array == NULL) return;\n    for (int i = 0; i < size; i++)\n        array[i] = -array[i];\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov",
          "binary_num"
        ],
        [
          "dolná hranica",
          "-1000",
          "mínus 1000",
          "-1001"
        ],
        [
          "horná hranica",
          "1000",
          "1001"
        ],
        [
          "return -1",
          "-1",
          "mínus 1"
        ],
        [
          "nula",
          "0"
        ],
        [
          "jednotka",
          "1"
        ],
        [
          "return",
          "return"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Najprv ošetri rozsah: ak `num < -1000 || num > 1000`, vráť -1. Potom vráť 1, len ak `num == 0 || num == 1`, inak 0. Príklad: binary_num(-1001) = -1, binary_num(3) = 0, binary_num(1) = 1. Pozor — v písomke 2020 to nie je prevod binárneho zápisu na číslo!"
    },
    {
      "id": "zap_108",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `swap_sign(const int size, int array[])`: otočí znamienka všetkých čísel v 1D poli; pri NULL nič nerobí.",
      "a_text": "void swap_sign(const int size, int array[]) {\n    if (array == NULL) return;\n    for (int i = 0; i < size; i++)\n        array[i] = -array[i];\n}",
      "o": [
        "void swap_sign(const int size, int array[]) {\n    if (array == NULL) return;\n    for (int i = 0; i < size; i++)\n        array[i] = -array[i];\n}",
        "int guess_eval(const int guess, const int my_number) {\n    if (guess == my_number) return 1;\n    if (my_number > guess) return 2;\n    return 0;\n}",
        "int binary_num(const int num) {\n    if (num < -1000 || num > 1000) return -1;\n    if (num == 0 || num == 1) return 1;\n    return 0;\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov",
          "swap_sign"
        ],
        [
          "NULL",
          "null"
        ],
        [
          "void",
          "void"
        ],
        [
          "cyklus for",
          "for"
        ],
        [
          "pole array",
          "array"
        ],
        [
          "negácia",
          "-",
          "array i",
          "-array"
        ],
        [
          "return",
          "return"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Prejdi pole od 0 po `size-1` a každý prvok neguj: `array[i] = -array[i];`. Nula zostane nulou. Ak je pole NULL, hneď `return;`."
    },
    {
      "id": "zap_109",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `div_by_3(const int num)`: vráti 1, ak je num deliteľné 3, inak 0.",
      "a_text": "int div_by_3(const int num) {\n    return num % 3 == 0;\n}",
      "o": [
        "int div_by_3(const int num) {\n    return num % 3 == 0;\n}",
        "int is_white(const char c) {\n    return c == ' ' || c == '\\t' || c == '\\n';\n}",
        "int direction_correction(const int degree) {\n    if (degree < 0 || degree % 90 != 0) return -1;\n    return (degree / 90) % 4 * 90;\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov",
          "div_by_3"
        ],
        [
          "podmienka deliteľnosti",
          "num 3"
        ],
        [
          "return",
          "return"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Stačí `return num % 3 == 0;`. Zvyšok po delení 3 je 0 presne vtedy, keď je číslo deliteľné 3 (funguje aj pre záporné: -3 % 3 == 0, -5 % 3 != 0)."
    },
    {
      "id": "zap_110",
      "c": "ZAP – celý kód",
      "kind": "code_full",
      "q": "Napíš celú funkciu `largest_col(const int size, int array[][size])`: vráti index stĺpca s najväčším súčtom prvkov (pri remíze prvý); pri NULL vráti -1.",
      "a_text": "int largest_col(const int size, int array[][size]) {\n    if (array == NULL) return -1;\n    int best = 0, best_sum = 0;\n    for (int r = 0; r < size; r++) best_sum += array[r][0];\n    for (int c = 1; c < size; c++) {\n        int sum = 0;\n        for (int r = 0; r < size; r++) sum += array[r][c];\n        if (sum > best_sum) { best_sum = sum; best = c; }\n    }\n    return best;\n}",
      "o": [
        "int largest_col(const int size, int array[][size]) {\n    if (array == NULL) return -1;\n    int best = 0, best_sum = 0;\n    for (int r = 0; r < size; r++) best_sum += array[r][0];\n    for (int c = 1; c < size; c++) {\n        int sum = 0;\n        for (int r = 0; r < size; r++) sum += array[r][c];\n        if (sum > best_sum) { best_sum = sum; best = c; }\n    }\n    return best;\n}",
        "int largest_line(const int size, int array[][size]) {\n    if (array == NULL || size <= 0) return -1;\n    int best = 0, best_sum = 0;\n    for (int c = 0; c < size; c++) best_sum += array[0][c];\n    for (int r = 1; r < size; r++) {\n        int sum = 0;\n        for (int c = 0; c < size; c++) sum += array[r][c];\n        if (sum > best_sum) { best_sum = sum; best = r; }\n    }\n    return best;\n}",
        "void swap_case_2d(const int rows, const int cols, char strings[][cols]) {\n    if (strings == NULL || rows <= 0 || cols <= 0) return;\n    for (int r = 0; r < rows; r++) {\n        for (int c = 0; c < cols && strings[r][c] != '\\0'; c++) {\n            char ch = strings[r][c];\n            if (ch >= 'a' && ch <= 'z')      strings[r][c] = (char)(ch - 'a' + 'A');\n            else if (ch >= 'A' && ch <= 'Z') strings[r][c] = (char)(ch - 'A' + 'a');\n        }\n    }\n}"
      ],
      "a": 0,
      "kw": [
        [
          "názov",
          "largest_col"
        ],
        [
          "NULL a -1",
          "null",
          "-1"
        ],
        [
          "cyklus for",
          "for"
        ],
        [
          "súčet",
          "sum"
        ],
        [
          "stĺpec",
          "best",
          "c"
        ],
        [
          "return",
          "return"
        ]
      ],
      "acc": [],
      "t": 1.0,
      "e": "Rovnaký princíp ako largest_line, ale sčítavaj po stĺpcoch: `array[r][c]` pri pevnom `c` a meniacom sa `r`. Prvý stĺpec spočítaj do `best_sum`, ďalšie porovnávaj s ostrou nerovnosťou `>` (remíza nechá prvý). Ak je pole NULL, vráť -1."
    }
  ]
};
