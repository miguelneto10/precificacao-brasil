-- Corrigir total_value de todas as propostas
-- Recalcular baseado na soma dos total_cost dos itens principais
-- (elementos já estão incluídos no total_cost de cada item)

UPDATE proposals p
SET total_value = COALESCE(
  (
    SELECT SUM(pi.total_cost)
    FROM proposal_items pi
    WHERE pi.proposal_id = p.id
  ),
  0
)
WHERE EXISTS (
  SELECT 1
  FROM proposal_items pi
  WHERE pi.proposal_id = p.id
);