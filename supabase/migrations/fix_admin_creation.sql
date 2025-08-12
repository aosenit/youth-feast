-- Allow service role to bypass RLS for admin creation
CREATE POLICY "Service role can manage profiles"
  ON profiles FOR ALL
  TO service_role
  USING (true)
  WITH CHECK (true);

-- Allow authenticated users to create admin profiles through a function
CREATE OR REPLACE FUNCTION create_admin_profile(
  user_id uuid,
  username_param text,
  full_name_param text,
  group_id_param text DEFAULT 'admin'
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO profiles (id, username, full_name, group_id, is_admin)
  VALUES (user_id, username_param, full_name_param, group_id_param, true);
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION create_admin_profile TO authenticated;