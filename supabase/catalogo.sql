-- =====================================================================
--  Ateliê da Cabocla — catálogo inicial (tipos, linhas e divisões)
-- =====================================================================
--  Rode DEPOIS do schema.sql. Só adiciona o que ainda não existe, então
--  pode rodar de novo sem duplicar nada. Depois é só ajustar pelo painel
--  (Painel → Categorias) e cadastrar as peças em Painel → Produtos.
-- =====================================================================

-- Tipos de peça
insert into public.tipos (nome)
select t.nome
from (values ('Guias'), ('Brajás'), ('Pulseiras')) as t (nome)
where not exists (select 1 from public.tipos x where lower(x.nome) = lower(t.nome));

-- Linhas
insert into public.linhas (nome)
select l.nome
from (values ('Orixás'), ('Entidades')) as l (nome)
where not exists (select 1 from public.linhas x where lower(x.nome) = lower(l.nome));

-- Orixás e entidades (divisões de cada linha)
insert into public.divisoes (linha_id, nome)
select l.id, d.nome
from (values
  ('Orixás', 'Oxalá'),
  ('Orixás', 'Iemanjá'),
  ('Orixás', 'Oxum'),
  ('Orixás', 'Iansã'),
  ('Orixás', 'Xangô'),
  ('Orixás', 'Ogum'),
  ('Orixás', 'Oxóssi'),
  ('Orixás', 'Obaluaê'),
  ('Orixás', 'Nanã'),
  ('Orixás', 'Ossaim'),
  ('Orixás', 'Oxumaré'),
  ('Orixás', 'Logunedé'),
  ('Orixás', 'Ibeji'),
  ('Entidades', 'Caboclos'),
  ('Entidades', 'Pretos-Velhos'),
  ('Entidades', 'Exus'),
  ('Entidades', 'Pombagiras'),
  ('Entidades', 'Baianos'),
  ('Entidades', 'Boiadeiros'),
  ('Entidades', 'Marinheiros'),
  ('Entidades', 'Ciganos'),
  ('Entidades', 'Erês'),
  ('Entidades', 'Malandros'),
  ('Entidades', 'Mestres da Jurema')
) as d (linha, nome)
join public.linhas l on l.nome = d.linha
where not exists (
  select 1 from public.divisoes x where x.linha_id = l.id and lower(x.nome) = lower(d.nome)
);

-- ---------------------------------------------------------------------
--  Peças: cadastre pelo painel (com foto). Se preferir em lote, use o
--  modelo abaixo — tire os "--" do começo das linhas e troque os dados.
-- ---------------------------------------------------------------------
-- insert into public.produtos (nome, tipo_id, linha_id, divisao_id, preco, descricao, destaque)
-- select 'Guia de Iemanjá', t.id, l.id, d.id, 89.90, '', true
-- from public.tipos t, public.linhas l, public.divisoes d
-- where t.nome = 'Guias' and l.nome = 'Orixás' and d.linha_id = l.id and d.nome = 'Iemanjá';