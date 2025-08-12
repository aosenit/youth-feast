-- Create the create_matches RPC function
CREATE OR REPLACE FUNCTION create_matches()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  current_event_id uuid;
  pick_record RECORD;
  gift_count integer;
  food_count integer;
  random_gift text;
  random_food text;
BEGIN
  -- Get the current event ID
  SELECT id INTO current_event_id FROM events ORDER BY created_at DESC LIMIT 1;
  
  IF current_event_id IS NULL THEN
    RAISE EXCEPTION 'No event found';
  END IF;

  -- Get counts for random selection
  SELECT COUNT(*) INTO gift_count FROM gift_items WHERE event_id = current_event_id;
  SELECT COUNT(*) INTO food_count FROM food_items WHERE event_id = current_event_id;
  
  IF gift_count = 0 OR food_count = 0 THEN
    RAISE EXCEPTION 'No gift items or food items available';
  END IF;

  -- Create matches for each number pick
  FOR pick_record IN 
    SELECT np.user_id, np.number, np.event_id
    FROM number_picks np
    WHERE np.event_id = current_event_id
    ORDER BY RANDOM()
  LOOP
    -- Select random gift item
    SELECT name INTO random_gift 
    FROM gift_items 
    WHERE event_id = current_event_id 
    ORDER BY RANDOM() 
    LIMIT 1;
    
    -- Select random food item
    SELECT name INTO random_food 
    FROM food_items 
    WHERE event_id = current_event_id 
    ORDER BY RANDOM() 
    LIMIT 1;
    
    -- Find a receiver number (different from giver's number)
    -- This creates a simple random assignment
    INSERT INTO matches (event_id, giver_id, receiver_number, gift_item, food_item)
    SELECT 
      current_event_id,
      pick_record.user_id,
      CASE 
        WHEN pick_record.number = 1 THEN 
          (SELECT number FROM number_picks WHERE event_id = current_event_id AND number != pick_record.number ORDER BY RANDOM() LIMIT 1)
        ELSE 
          (SELECT number FROM number_picks WHERE event_id = current_event_id AND number != pick_record.number ORDER BY RANDOM() LIMIT 1)
      END,
      random_gift,
      random_food
    WHERE NOT EXISTS (
      SELECT 1 FROM matches WHERE giver_id = pick_record.user_id AND event_id = current_event_id
    );
  END LOOP;
END;
$$;

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION create_matches TO authenticated;