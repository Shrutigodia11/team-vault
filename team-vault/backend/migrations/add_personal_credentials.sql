-- Add 'personal' visibility option to credentials table
ALTER TABLE credentials 
DROP CONSTRAINT IF EXISTS credentials_visibility_check,
ADD CONSTRAINT credentials_visibility_check 
CHECK (visibility IN ('all','specific','personal'));

-- Create index for better performance on personal credentials
CREATE INDEX idx_creds_personal_visibility ON credentials(visibility, created_by) WHERE visibility = 'personal';
