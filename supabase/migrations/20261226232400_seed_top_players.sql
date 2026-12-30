-- Seed 74 curated star players across Europe's top 5 leagues (2026-27 season).
-- Links to normalized public.clubs (via name lookup) and public.countries (via ISO code).
-- Existing 11 Real Madrid players are preserved untouched via ON CONFLICT (slug) DO NOTHING.
INSERT INTO public."Players" (slug, name, full_name, position, shirt_number, club_id, country_code, image_url, order_index)
SELECT
    v.slug,
    v.name,
    v.full_name,
    v.position,
    v.shirt_number,
    c.id,
    v.country_code,
    NULL,
    v.order_index
FROM (
    VALUES
        -- === LA LIGA ===
        -- Real Madrid (complementing existing 11)
        ('kylian-mbappe',      'Mbappé',         'Kylian Mbappé',           'FWD', 10, 'Real Madrid',          'fr',     12),
        ('vinicius-junior',    'Vinícius Jr',    'Vinícius Júnior',         'FWD', 7,  'Real Madrid',          'br',     13),
        ('rodrygo',            'Rodrygo',        'Rodrygo Goes',            'FWD', 11, 'Real Madrid',          'br',     14),
        ('federico-valverde',  'Valverde',       'Federico Valverde',       'MID', 8,  'Real Madrid',          'uy',     15),
        ('aurelien-tchouameni','Tchouaméni',     'Aurélien Tchouaméni',     'MID', 14, 'Real Madrid',          'fr',     16),
        ('antonio-rudiger',    'Rüdiger',        'Antonio Rüdiger',         'DEF', 22, 'Real Madrid',          'de',     17),
        -- Barcelona
        ('lamine-yamal',       'Yamal',          'Lamine Yamal',            'FWD', 19, 'Barcelona',            'es',     18),
        ('pedri',              'Pedri',          'Pedro González',          'MID', 8,  'Barcelona',            'es',     19),
        ('raphinha',           'Raphinha',       'Raphael Dias Belloli',    'FWD', 11, 'Barcelona',            'br',     20),
        ('gavi',               'Gavi',           'Pablo Páez Gavira',       'MID', 6,  'Barcelona',            'es',     21),
        ('frenkie-de-jong',    'De Jong',        'Frenkie de Jong',         'MID', 21, 'Barcelona',            'nl',     22),
        ('pau-cubarsi',        'Cubarsí',        'Pau Cubarsí',             'DEF', 2,  'Barcelona',            'es',     23),
        ('jules-kounde',       'Koundé',         'Jules Koundé',            'DEF', 23, 'Barcelona',            'fr',     24),
        ('joan-garcia',        'Joan García',    'Joan García',             'GK',  13, 'Barcelona',            'es',     25),
        -- Atlético Madrid & Athletic Bilbao & Villarreal
        ('julian-alvarez',     'J. Álvarez',     'Julián Álvarez',          'FWD', 19, 'Atlético Madrid',      'ar',     26),
        ('antoine-griezmann',  'Griezmann',      'Antoine Griezmann',       'FWD', 7,  'Atlético Madrid',      'fr',     27),
        ('jan-oblak',          'Oblak',          'Jan Oblak',               'GK',  13, 'Atlético Madrid',      'si',     28),
        ('nico-williams',      'N. Williams',    'Nico Williams',           'FWD', 10, 'Athletic Bilbao',      'es',     29),
        ('alex-baena',         'Á. Baena',       'Álex Baena',              'MID', 16, 'Villarreal',           'es',     30),

        -- === PREMIER LEAGUE ===
        -- Manchester City
        ('erling-haaland',     'Haaland',        'Erling Haaland',          'FWD', 9,  'Manchester City',      'no',     31),
        ('rodri',              'Rodri',          'Rodrigo Hernández',       'MID', 16, 'Manchester City',      'es',     32),
        ('phil-foden',         'Foden',          'Phil Foden',              'MID', 47, 'Manchester City',      'gb-eng', 33),
        ('gianluigi-donnarumma','Donnarumma',    'Gianluigi Donnarumma',    'GK',  25, 'Manchester City',      'it',     34),
        ('ruben-dias',         'Rúben Dias',     'Rúben Dias',              'DEF', 3,  'Manchester City',      'pt',     35),
        ('josko-gvardiol',     'Gvardiol',       'Joško Gvardiol',          'DEF', 24, 'Manchester City',      'hr',     36),
        -- Arsenal
        ('bukayo-saka',        'Saka',           'Bukayo Saka',             'FWD', 7,  'Arsenal',              'gb-eng', 37),
        ('declan-rice',        'Rice',           'Declan Rice',             'MID', 41, 'Arsenal',              'gb-eng', 38),
        ('martin-odegaard',    'Ødegaard',       'Martin Ødegaard',         'MID', 8,  'Arsenal',              'no',     39),
        ('william-saliba',     'Saliba',         'William Saliba',          'DEF', 2,  'Arsenal',              'fr',     40),
        ('gabriel-magalhaes',  'Gabriel',        'Gabriel Magalhães',       'DEF', 6,  'Arsenal',              'br',     41),
        ('david-raya',         'Raya',           'David Raya',              'GK',  22, 'Arsenal',              'es',     42),
        -- Liverpool
        ('mohamed-salah',      'Salah',          'Mohamed Salah',           'FWD', 11, 'Liverpool',            'eg',     43),
        ('virgil-van-dijk',    'Van Dijk',       'Virgil van Dijk',         'DEF', 4,  'Liverpool',            'nl',     44),
        ('alisson-becker',     'Alisson',        'Alisson Becker',          'GK',  1,  'Liverpool',            'br',     45),
        ('florian-wirtz',      'Wirtz',          'Florian Wirtz',           'MID', 7,  'Liverpool',            'de',     46),
        ('alexander-isak',     'Isak',           'Alexander Isak',          'FWD', 9,  'Liverpool',            'se',     47),
        ('alexis-mac-allister','Mac Allister',   'Alexis Mac Allister',     'MID', 10, 'Liverpool',            'ar',     48),
        -- Chelsea, Man United, Newcastle, Spurs, Villa
        ('cole-palmer',        'Palmer',         'Cole Palmer',             'MID', 10, 'Chelsea',              'gb-eng', 49),
        ('moises-caicedo',     'Caicedo',        'Moisés Caicedo',          'MID', 25, 'Chelsea',              'ec',     50),
        ('enzo-fernandez',     'E. Fernández',   'Enzo Fernández',          'MID', 8,  'Chelsea',              'ar',     51),
        ('bruno-fernandes',    'B. Fernandes',   'Bruno Fernandes',         'MID', 8,  'Manchester United',    'pt',     52),
        ('bruno-guimaraes',    'B. Guimarães',   'Bruno Guimarães',         'MID', 39, 'Newcastle United',     'br',     53),
        ('micky-van-de-ven',   'Van de Ven',     'Micky van de Ven',        'DEF', 37, 'Tottenham Hotspur',    'nl',     54),
        ('emiliano-martinez',  'E. Martínez',    'Emiliano Martínez',       'GK',  23, 'Aston Villa',          'ar',     55),

        -- === SERIE A ===
        -- Inter Milan
        ('lautaro-martinez',   'Lautaro',        'Lautaro Martínez',        'FWD', 10, 'Inter Milan',          'ar',     56),
        ('nicolo-barella',     'Barella',        'Nicolò Barella',          'MID', 23, 'Inter Milan',          'it',     57),
        ('alessandro-bastoni', 'Bastoni',        'Alessandro Bastoni',      'DEF', 95, 'Inter Milan',          'it',     58),
        ('federico-dimarco',   'Dimarco',        'Federico Dimarco',        'DEF', 32, 'Inter Milan',          'it',     59),
        -- AC Milan, Juventus, Napoli, Roma
        ('rafael-leao',        'Leão',           'Rafael Leão',             'FWD', 10, 'AC Milan',             'pt',     60),
        ('christian-pulisic',  'Pulisic',        'Christian Pulisic',       'FWD', 11, 'AC Milan',             'us',     61),
        ('mike-maignan',       'Maignan',        'Mike Maignan',            'GK',  16, 'AC Milan',             'fr',     62),
        ('kenan-yildiz',       'Yıldız',         'Kenan Yıldız',            'FWD', 10, 'Juventus',             'tr',     63),
        ('gleison-bremer',     'Bremer',         'Gleison Bremer',          'DEF', 3,  'Juventus',             'br',     64),
        ('scott-mctominay',    'McTominay',      'Scott McTominay',         'MID', 8,  'Napoli',               'gb-sct', 65),
        ('paulo-dybala',       'Dybala',         'Paulo Dybala',            'FWD', 21, 'Roma',                 'ar',     66),

        -- === BUNDESLIGA ===
        -- Bayern Munich
        ('harry-kane',         'Kane',           'Harry Kane',              'FWD', 9,  'Bayern Munich',        'gb-eng', 67),
        ('jamal-musiala',      'Musiala',        'Jamal Musiala',           'MID', 42, 'Bayern Munich',        'de',     68),
        ('michael-olise',      'Olise',          'Michael Olise',           'FWD', 17, 'Bayern Munich',        'fr',     69),
        ('joshua-kimmich',     'Kimmich',        'Joshua Kimmich',          'MID', 6,  'Bayern Munich',        'de',     70),
        ('alphonso-davies',    'Davies',         'Alphonso Davies',         'DEF', 19, 'Bayern Munich',        'ca',     71),
        ('dayot-upamecano',    'Upamecano',      'Dayot Upamecano',         'DEF', 2,  'Bayern Munich',        'fr',     72),
        ('manuel-neuer',       'Neuer',          'Manuel Neuer',            'GK',  1,  'Bayern Munich',        'de',     73),
        -- Borussia Dortmund & Bayer Leverkusen
        ('serhou-guirassy',    'Guirassy',       'Serhou Guirassy',         'FWD', 9,  'Borussia Dortmund',    'gn',     74),
        ('nico-schlotterbeck', 'Schlotterbeck',  'Nico Schlotterbeck',      'DEF', 4,  'Borussia Dortmund',    'de',     75),
        ('alejandro-grimaldo', 'Grimaldo',       'Alejandro Grimaldo',      'DEF', 20, 'Bayer Leverkusen',     'es',     76),

        -- === LIGUE 1 ===
        -- Paris Saint-Germain
        ('ousmane-dembele',    'Dembélé',        'Ousmane Dembélé',         'FWD', 10, 'Paris Saint-Germain',  'fr',     77),
        ('khvicha-kvaratskhelia','Kvaratskhelia','Khvicha Kvaratskhelia',   'FWD', 7,  'Paris Saint-Germain',  'ge',     78),
        ('achraf-hakimi',      'Hakimi',         'Achraf Hakimi',           'DEF', 2,  'Paris Saint-Germain',  'ma',     79),
        ('nuno-mendes',        'N. Mendes',      'Nuno Mendes',             'DEF', 25, 'Paris Saint-Germain',  'pt',     80),
        ('vitinha',            'Vitinha',        'Vítor Ferreira',          'MID', 17, 'Paris Saint-Germain',  'pt',     81),
        ('joao-neves',         'J. Neves',       'João Neves',              'MID', 87, 'Paris Saint-Germain',  'pt',     82),
        ('bradley-barcola',    'Barcola',        'Bradley Barcola',         'FWD', 29, 'Paris Saint-Germain',  'fr',     83),
        ('desire-doue',        'Doué',           'Désiré Doué',             'MID', 14, 'Paris Saint-Germain',  'fr',     84),
        ('marquinhos',         'Marquinhos',     'Marcos Aoás Corrêa',      'DEF', 5,  'Paris Saint-Germain',  'br',     85)
) AS v(slug, name, full_name, position, shirt_number, club_name, country_code, order_index)
LEFT JOIN public.clubs c ON c.name = v.club_name
ON CONFLICT (slug) DO NOTHING;
