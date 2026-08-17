const { Client, GatewayIntentBits } = require('discord.js');

const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildVoiceStates,
    GatewayIntentBits.GuildMessages,
  ],
});

// Настройка: voice-канал -> { текстовый канал, текст сообщения }
// Вставьте сюда реальные ID ваших каналов
const channelBindings = {
  'ID_ГОЛОСОВОГО_КАНАЛА_1': {
    textChannelId: 'ID_ТЕКСТОВОГО_КАНАЛА_1',
    message: 'Канал "Общий" заполнен! 🎉',
  },
  // добавляйте другие пары по аналогии
  // 'ID_ГОЛОСОВОГО_КАНАЛА_2': {
  //   textChannelId: 'ID_ТЕКСТОВОГО_КАНАЛА_2',
  //   message: 'Второй канал заполнен!',
  // },
};

const notifiedChannels = new Set(); // чтобы не спамить повторно

client.once('ready', () => {
  console.log(`Бот запущен как ${client.user.tag}`);
});

client.on('voiceStateUpdate', async (oldState, newState) => {
  const channel = newState.channel || oldState.channel;
  if (!channel) return;

  const binding = channelBindings[channel.id];
  if (!binding) return;

  const isFull = channel.userLimit > 0 && channel.members.size >= channel.userLimit;

  if (isFull && !notifiedChannels.has(channel.id)) {
    notifiedChannels.add(channel.id);
    try {
      const textChannel = await client.channels.fetch(binding.textChannelId);
      await textChannel.send(binding.message);
    } catch (err) {
      console.error('Ошибка отправки сообщения:', err);
    }
  }

  if (!isFull) {
    notifiedChannels.delete(channel.id); // сброс, чтобы сработало снова в следующий раз
  }
});

client.login(process.env.BOT_TOKEN);
