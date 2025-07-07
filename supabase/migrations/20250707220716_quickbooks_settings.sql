-- Create table for QuickBooks integration settings
CREATE TABLE IF NOT EXISTS quickbooks_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  organization_id TEXT NOT NULL UNIQUE,
  environment TEXT NOT NULL DEFAULT 'sandbox',
  access_token TEXT,
  refresh_token TEXT,
  company_id TEXT,
  oauth_state TEXT,
  connected_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add RLS policies
ALTER TABLE quickbooks_settings ENABLE ROW LEVEL SECURITY;

-- Only admins can view and modify QuickBooks settings
CREATE POLICY "Admins can view QuickBooks settings" ON quickbooks_settings
  FOR SELECT USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

CREATE POLICY "Admins can insert QuickBooks settings" ON quickbooks_settings
  FOR INSERT WITH CHECK (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

CREATE POLICY "Admins can update QuickBooks settings" ON quickbooks_settings
  FOR UPDATE USING (
    EXISTS (
      SELECT 1 FROM user_roles
      WHERE user_roles.user_id = auth.uid()
      AND user_roles.role = 'admin'
    )
  );

-- Add updated_at trigger
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_quickbooks_settings_updated_at
  BEFORE UPDATE ON quickbooks_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();