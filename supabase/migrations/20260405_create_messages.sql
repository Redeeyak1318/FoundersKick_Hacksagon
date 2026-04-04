-- Create messages table for 1-to-1 real-time chat
create table if not exists messages (
  id uuid default uuid_generate_v4() primary key,
  sender_id uuid references auth.users(id) on delete cascade,
  receiver_id uuid references auth.users(id) on delete cascade,
  content text not null,
  created_at timestamp with time zone default now()
);

-- Index for fast conversation lookups
create index if not exists idx_messages_sender on messages(sender_id, created_at);
create index if not exists idx_messages_receiver on messages(receiver_id, created_at);
create index if not exists idx_messages_conversation on messages(sender_id, receiver_id, created_at);

-- Enable Row Level Security
alter table messages enable row level security;

-- RLS: Users can only read messages they sent or received
create policy "Users can read own messages"
  on messages for select
  using (auth.uid() = sender_id or auth.uid() = receiver_id);

-- RLS: Users can only insert messages as themselves
create policy "Users can send messages"
  on messages for insert
  with check (auth.uid() = sender_id);

-- Enable Realtime for the messages table
alter publication supabase_realtime add table messages;
