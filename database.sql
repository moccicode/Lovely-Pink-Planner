
-- 1. 테이블이 없으면 생성
CREATE TABLE IF NOT EXISTS todos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  created_at TIMESTAMPTZ DEFAULT now(),
  task TEXT NOT NULL,
  is_completed BOOLEAN DEFAULT false,
  category TEXT DEFAULT 'daily',
  scope TEXT DEFAULT 'personal',
  due_date DATE DEFAULT CURRENT_DATE,
  priority INTEGER DEFAULT 1
);

-- 2. 기존 테이블이 있는 경우 누락된 컬럼만 안전하게 추가
ALTER TABLE todos ADD COLUMN IF NOT EXISTS scope TEXT DEFAULT 'personal';
ALTER TABLE todos ADD COLUMN IF NOT EXISTS due_date DATE DEFAULT CURRENT_DATE;
ALTER TABLE todos ADD COLUMN IF NOT EXISTS category TEXT DEFAULT 'daily';

-- 3. RLS(보안 정책) 설정
ALTER TABLE todos ENABLE ROW LEVEL SECURITY;

-- 기존 정책이 있으면 삭제하고 새로 생성 (이 부분 때문에 Supabase에서 경고가 뜰 수 있으나 안전합니다)
DROP POLICY IF EXISTS "Public Access" ON todos;
CREATE POLICY "Public Access" ON todos
  FOR ALL
  USING (true)
  WITH CHECK (true);
