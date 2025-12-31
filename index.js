require('dotenv').config();
const { Client, GatewayIntentBits } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
});

const COUNT_CHANNEL_ID = process.env.COUNT_CHANNEL_ID;

let currentNumber = 1;
let lastUserId = null;
let highScore = 0;

client.once('ready', () => {
  console.log(`🔥 Logged in as ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
  if (message.author.bot) return;
  if (message.channel.id !== COUNT_CHANNEL_ID) return;

  const input = message.content.trim();

  if (!/^\d+$/.test(input)) {
    await message.delete();
    return;
  }

  const number = parseInt(input);

  if (message.author.id === lastUserId) {
    return fail(message, "❌ Same user twice.");
  }

  if (number !== currentNumber) {
    return fail(message, `💥 Expected ${currentNumber}`);
  }

  lastUserId = message.author.id;
  currentNumber++;

  if (number > highScore) highScore = number;

  await message.react("🔥");
});

async function fail(message, reason) {
  await message.delete();
  await message.channel.send(
    `🚨 **RESET**\n${reason}\n🏆 High Score: **${highScore}**\n🔁 Start again from **1**`
  );
  currentNumber = 1;
  lastUserId = null;
}

client.login(process.env.TOKEN);
