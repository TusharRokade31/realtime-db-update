-- 1. Create the orders table
CREATE TABLE orders (
    id SERIAL PRIMARY KEY,
    customer_name VARCHAR(255) NOT NULL,
    product_name VARCHAR(255) NOT NULL,
    status VARCHAR(50) CHECK (status IN ('pending', 'shipped', 'delivered')),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. Create the notification function
CREATE OR REPLACE FUNCTION notify_order_changes()
RETURNS trigger AS $$
DECLARE
  rec RECORD;
  payload JSON;
BEGIN
  -- Handle DELETE properly by referencing the OLD record
  IF TG_OP = 'DELETE' THEN
    rec := OLD;
  ELSE
    rec := NEW;
  END IF;
  
  -- Build a JSON payload with the operation type and row data
  payload := json_build_object(
      'operation', TG_OP,
      'record', row_to_json(rec)
  );
  
  -- Broadcast to a channel named 'orders_channel'
  PERFORM pg_notify('orders_channel', payload::text);
  
  RETURN rec;
END;
$$ LANGUAGE plpgsql;

-- 3. Attach the trigger to the table
CREATE TRIGGER orders_changed
AFTER INSERT OR UPDATE OR DELETE ON orders
FOR EACH ROW EXECUTE FUNCTION notify_order_changes();