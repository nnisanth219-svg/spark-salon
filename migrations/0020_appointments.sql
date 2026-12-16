CREATE TABLE appointments (
  id text PRIMARY KEY NOT NULL,
  operation_id text NOT NULL,
  name text NOT NULL,
  phone text NOT NULL,
  enquiry_type text NOT NULL,
  category text NOT NULL,
  appointment_date text NOT NULL,
  appointment_time text NOT NULL,
  created_at text NOT NULL
);

CREATE UNIQUE INDEX appointments_operation_id_unique ON appointments (operation_id);
CREATE UNIQUE INDEX appointments_phone_slot ON appointments (phone, appointment_date, appointment_time);
