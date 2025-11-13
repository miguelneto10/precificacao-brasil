-- Corrigir a função get_next_proposal_number
CREATE OR REPLACE FUNCTION public.get_next_proposal_number()
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  next_num INTEGER;
  current_year TEXT;
  proposal_num TEXT;
BEGIN
  -- Get current year in YY format
  current_year := TO_CHAR(CURRENT_DATE, 'YY');
  
  -- Get the highest proposal number for current year
  -- Use regex match correctly in WHERE clause
  SELECT COALESCE(
    MAX(
      (SUBSTRING(proposal_number FROM '^\d+'))::INTEGER
    ), 0) + 1
  INTO next_num
  FROM proposals
  WHERE proposal_number ~ ('^[0-9]+\.' || current_year || '$');
  
  -- Format as XXXX.YY
  proposal_num := LPAD(next_num::TEXT, 4, '0') || '.' || current_year;
  
  RETURN proposal_num;
END;
$$;

-- Adicionar índice para melhorar performance
CREATE INDEX IF NOT EXISTS idx_proposals_proposal_number 
ON proposals(proposal_number);