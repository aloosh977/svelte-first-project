-- Populate club, nationality, and shirt_number for existing Players rows
UPDATE public."Players"
SET
    club = data.club,
    nationality = data.nationality,
    shirt_number = data.shirt_number
FROM (
    VALUES
        (1,  'Real Madrid', 'Belgium',     1),   -- Courtois
        (2,  'Real Madrid', 'Spain',       4),   -- Huijsen
        (3,  'Real Madrid', 'France',      16),  -- Konaté
        (4,  'Real Madrid', 'Spain',       17),  -- Cucurella
        (5,  'Real Madrid', 'England',     12),  -- Trent
        (6,  'Real Madrid', 'Turkey',      15),  -- Arda Güler
        (7,  'Real Madrid', 'Portugal',    20),  -- Bernardo Silva
        (8,  'Real Madrid', 'Ivory Coast', 25),  -- Yan Diomande
        (9,  'Real Madrid', 'England',     5),   -- Bellingham
        (10, 'Real Madrid', 'Spain',       19),  -- C. Espí
        (11, 'Real Madrid', 'Brazil',      9)    -- Endrick
) AS data(id, club, nationality, shirt_number)
WHERE public."Players".id = data.id;
