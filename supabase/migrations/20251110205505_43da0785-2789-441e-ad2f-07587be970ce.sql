-- Create a function to generate sequential proposal numbers
CREATE OR REPLACE FUNCTION get_next_proposal_number()
RETURNS TEXT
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
  SELECT COALESCE(
    MAX(
      CASE 
        WHEN proposal_number ~ '^\d+\.' || current_year || '$' 
        THEN SUBSTRING(proposal_number FROM '^\d+')::INTEGER 
        ELSE 0 
      END
    ), 0) + 1
  INTO next_num
  FROM proposals;
  
  -- Format as XXXX.YY
  proposal_num := LPAD(next_num::TEXT, 4, '0') || '.' || current_year;
  
  RETURN proposal_num;
END;
$$;