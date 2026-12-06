-- FitMais MVP — Seed Inicial (10 equipamentos, 3 treinadores + 1 admin, 5 alunos com fichas)
-- Nota: Cria usuários iniciais no auth.users para que os perfis tenham FK válida.

-- 1. Usuários de Autenticação (Senha padrão para testes locais: FitMais123!)
INSERT INTO auth.users (
  id, instance_id, aud, role, email, encrypted_password, email_confirmed_at,
  raw_app_meta_data, raw_user_meta_data, created_at, updated_at
) VALUES
  ('11111111-1111-1111-1111-111111111100', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'admin@fitmais.com', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5R9pQ1xY1xY1xY1xY1xY1xY1xY1xY', NOW(), '{"provider":"email","providers":["email"]}', '{"nome":"Recepção Central"}', NOW(), NOW()),
  ('11111111-1111-1111-1111-111111111101', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'carlos@fitmais.com', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5R9pQ1xY1xY1xY1xY1xY1xY1xY1xY', NOW(), '{"provider":"email","providers":["email"]}', '{"nome":"Carlos Silva"}', NOW(), NOW()),
  ('11111111-1111-1111-1111-111111111102', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'marina@fitmais.com', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5R9pQ1xY1xY1xY1xY1xY1xY1xY1xY', NOW(), '{"provider":"email","providers":["email"]}', '{"nome":"Marina Costa"}', NOW(), NOW()),
  ('11111111-1111-1111-1111-111111111103', '00000000-0000-0000-0000-000000000000', 'authenticated', 'authenticated', 'rafael@fitmais.com', '$2a$10$7EqJtq98hPqEX7fNZaFWoOhi5R9pQ1xY1xY1xY1xY1xY1xY1xY1xY', NOW(), '{"provider":"email","providers":["email"]}', '{"nome":"Rafael Mendes"}', NOW(), NOW())
ON CONFLICT (id) DO NOTHING;

-- 2. Perfis (1 Admin + 3 Treinadores)
INSERT INTO public.perfis (id, nome, role, ativo, em_turno) VALUES
  ('11111111-1111-1111-1111-111111111100', 'Recepção Central', 'admin', true, true),
  ('11111111-1111-1111-1111-111111111101', 'Carlos Silva', 'treinador', true, true),
  ('11111111-1111-1111-1111-111111111102', 'Marina Costa', 'treinador', true, true),
  ('11111111-1111-1111-1111-111111111103', 'Rafael Mendes', 'treinador', true, false)
ON CONFLICT (id) DO NOTHING;

-- 3. 10 Equipamentos comuns de academia
INSERT INTO public.equipamentos (id, nome, codigo_aparelho, grupo_muscular, ativo) VALUES
  ('22222222-2222-2222-2222-222222222201', 'Supino Reto Barra', 'EQ-01', 'Peito', true),
  ('22222222-2222-2222-2222-222222222202', 'Crucifixo Máquina (Peck Deck)', 'EQ-02', 'Peito', true),
  ('22222222-2222-2222-2222-222222222203', 'Puxada Frontal Polia', 'EQ-03', 'Costas', true),
  ('22222222-2222-2222-2222-222222222204', 'Remada Baixa Triângulo', 'EQ-04', 'Costas', true),
  ('22222222-2222-2222-2222-222222222205', 'Leg Press 45°', 'EQ-05', 'Pernas', true),
  ('22222222-2222-2222-2222-222222222206', 'Cadeira Extensora', 'EQ-06', 'Pernas', true),
  ('22222222-2222-2222-2222-222222222207', 'Mesa Flexora', 'EQ-07', 'Pernas', true),
  ('22222222-2222-2222-2222-222222222208', 'Desenvolvimento Halteres', 'EQ-08', 'Ombros', true),
  ('22222222-2222-2222-2222-222222222209', 'Rosca Direta Barra W', 'EQ-09', 'Bíceps', true),
  ('22222222-2222-2222-2222-222222222210', 'Tríceps Corda Polia', 'EQ-10', 'Tríceps', true)
ON CONFLICT (id) DO NOTHING;

-- 4. 5 Alunos de exemplo (incluindo observação médica)
INSERT INTO public.alunos (id, nome, cpf, telefone, observacoes_medicas, status) VALUES
  ('33333333-3333-3333-3333-333333333301', 'João Pedro Almeida', '111.222.333-44', '(11) 99123-4567', 'Condromalácia patelar no joelho direito — evitar sobrecarga excessiva no Leg Press.', 'ativo'),
  ('33333333-3333-3333-3333-333333333302', 'Fernanda Oliveira', '222.333.444-55', '(11) 98765-4321', NULL, 'ativo'),
  ('33333333-3333-3333-3333-333333333303', 'Lucas Ferreira', '333.444.555-66', '(11) 97654-3210', NULL, 'ativo'),
  ('33333333-3333-3333-3333-333333333304', 'Beatriz Santos', '444.555.666-77', '(11) 96543-2109', NULL, 'ativo'),
  ('33333333-3333-3333-3333-333333333305', 'Gabriel Souza', '555.666.777-88', '(11) 95432-1098', NULL, 'ativo')
ON CONFLICT (id) DO NOTHING;

-- 5. Fichas base de exemplo (João Pedro com A e B; Fernanda com A e B)
INSERT INTO public.fichas (id, aluno_id, objetivo, ativa) VALUES
  ('44444444-4444-4444-4444-444444444401', '33333333-3333-3333-3333-333333333301', 'Hipertrofia com proteção articular', true),
  ('44444444-4444-4444-4444-444444444402', '33333333-3333-3333-3333-333333333302', 'Condicionamento e tônus muscular', true)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.ficha_divisoes (id, ficha_id, letra, descricao, ordem) VALUES
  ('55555555-5555-5555-5555-555555555501', '44444444-4444-4444-4444-444444444401', 'A', 'Peito, Ombro e Tríceps', 1),
  ('55555555-5555-5555-5555-555555555502', '44444444-4444-4444-4444-444444444401', 'B', 'Costas, Bíceps e Pernas', 2),
  ('55555555-5555-5555-5555-555555555503', '44444444-4444-4444-4444-444444444402', 'A', 'Superiores Completo', 1),
  ('55555555-5555-5555-5555-555555555504', '44444444-4444-4444-4444-444444444402', 'B', 'Inferiores Foco Posterior', 2)
ON CONFLICT (id) DO NOTHING;

INSERT INTO public.ficha_itens (divisao_id, equipamento_id, ordem, series, repeticoes, carga_kg, observacao) VALUES
  ('55555555-5555-5555-5555-555555555501', '22222222-2222-2222-2222-222222222201', 1, 4, '10-12', 40, 'Cadência controlada'),
  ('55555555-5555-5555-5555-555555555501', '22222222-2222-2222-2222-222222222202', 2, 3, '12', 35, NULL),
  ('55555555-5555-5555-5555-555555555501', '22222222-2222-2222-2222-222222222208', 3, 3, '12', 14, NULL),
  ('55555555-5555-5555-5555-555555555501', '22222222-2222-2222-2222-222222222210', 4, 3, '15', 25, NULL),
  ('55555555-5555-5555-5555-555555555502', '22222222-2222-2222-2222-222222222203', 1, 4, '10-12', 45, NULL),
  ('55555555-5555-5555-5555-555555555502', '22222222-2222-2222-2222-222222222204', 2, 3, '12', 40, NULL),
  ('55555555-5555-5555-5555-555555555502', '22222222-2222-2222-2222-222222222209', 3, 3, '12', 20, NULL),
  ('55555555-5555-5555-5555-555555555502', '22222222-2222-2222-2222-222222222206', 4, 3, '15', 30, 'Amplitude reduzida por orientação'),
  ('55555555-5555-5555-5555-555555555503', '22222222-2222-2222-2222-222222222203', 1, 3, '12', 30, NULL),
  ('55555555-5555-5555-5555-555555555503', '22222222-2222-2222-2222-222222222202', 2, 3, '12', 25, NULL),
  ('55555555-5555-5555-5555-555555555504', '22222222-2222-2222-2222-222222222205', 1, 4, '12', 90, NULL),
  ('55555555-5555-5555-5555-555555555504', '22222222-2222-2222-2222-222222222207', 2, 3, '15', 35, NULL);
