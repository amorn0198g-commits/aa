import http from 'node:http';
import { Client, GatewayIntentBits } from 'discord.js';
import { createClient } from '@supabase/supabase-js';

const PORT = process.env.PORT || 3000;
http.createServer((_, res) => {
  res.writeHead(200, { 'Content-Type': 'text/plain' });
  res.end('AA Tracker Bot is running');
}).listen(PORT);

const supabase = createClient(
  process.env.SUPABASE_URL,
  process.env.SUPABASE_SERVICE_KEY
);

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

client.once('ready', () => {
  console.log(`Logged in as ${client.user.tag}`);
});

client.on('messageCreate', async (msg) => {
  if (msg.channelId !== process.env.AFK_CHANNEL_ID) return;
  if (!msg.embeds?.length) return;

  const embed = msg.embeds[0];
  const rawText = [
    embed.title,
    embed.description,
    ...(embed.fields || []).map((f) => `${f.name}\n${f.value}`),
  ].filter(Boolean).join('\n\n');

  const { error } = await supabase.from('aa_reports').insert({
    raw_text: rawText,
    created_at: new Date().toISOString(),
  });

  if (error) {
    console.error('Supabase insert error:', error.message);
  } else {
    console.log('Saved new #afk embed report!');
  }
});

client.login(process.env.BOT_TOKEN);
