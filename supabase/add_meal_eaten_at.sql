-- fridge: 식사를 실제로 먹은 시각 저장 — 단식 시간 계산의 원본
-- Supabase SQL Editor에서 실행하세요. 재실행해도 안전합니다.
--
-- meal.date/tag는 "어느 끼니인가"만 말하고 실제 시각이 없어서, 전날 마지막 식사와
-- 다음 첫 식사 사이 간격(간헐적 단식)을 원본에서 계산할 수 없었다.
-- Muse 기록 importer는 이 컬럼이 있으면 eaten_at에, 없으면 memo에 시각을 남긴다.
-- 기존 화면은 이 컬럼을 읽지 않으므로 영향이 없다.

ALTER TABLE meal ADD COLUMN IF NOT EXISTS eaten_at TIMESTAMPTZ;
