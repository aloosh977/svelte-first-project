-- Tag existing Players rows with their natural position (GK, DEF, MID, FWD)
UPDATE public."Players"
SET position = CASE id
    WHEN 1  THEN 'GK'   -- Courtois
    WHEN 2  THEN 'DEF'  -- Huijsen
    WHEN 3  THEN 'DEF'  -- Konaté
    WHEN 4  THEN 'DEF'  -- Cucurella
    WHEN 5  THEN 'DEF'  -- Trent
    WHEN 6  THEN 'MID'  -- Arda Güler
    WHEN 7  THEN 'MID'  -- Bernardo Silva
    WHEN 8  THEN 'FWD'  -- Yan Diomande
    WHEN 9  THEN 'MID'  -- Bellingham
    WHEN 10 THEN 'FWD'  -- C. Espí
    WHEN 11 THEN 'FWD'  -- Endrick
    ELSE position
END
WHERE id IN (1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11);
