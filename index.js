const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  SlashCommandBuilder,
  PermissionFlagsBits,
  ChannelType,
  MessageFlags,
} = require('discord.js');

const TOKEN = process.env.DISCORD_TOKEN;
// Opcional: ID de tu servidor para que el comando aparezca al instante
const GUILD_ID = process.env.GUILD_ID;

if (!TOKEN) {
  console.error('Falta la variable DISCORD_TOKEN');
  process.exit(1);
}

// ==========================================================
//  IDs de canales y roles
// ==========================================================
const CANALES = {
  reglas_analisis: '1553857087489048808',
  reglas_partidas: '1553856985160753182',
  reglas: '1553220923841323028',
  pedir_roll: '1580451393251053619',
  fila1: '1553884512683827332',
  fila2: '1553884550302539927',
  fila3: '1553884639146541096',
};

const ROLES = {
  pc: '1553753903601033266',
  movil: '1553753945443278938',
  real_rank: '1553752000297177218',
  v1: '1553753637224841307',
  v2: '1553753685706940487',
};

const COLOR = 0x8a2be2; // morado
const BANNER_URL = null; // pon aqui un link de imagen si quieres banner abajo

const c = (n) => `<#${CANALES[n]}>`;
const r = (n) => `<@&${ROLES[n]}>`;

function buildEmbed() {
  const texto = [
    '**Si eres nuevo y no sabes cómo empezar a jugar, lee esto rápido.**',
    '',
    '**Antes de jugar**',
    'Primero pásate por:',
    '',
    `📜 ${c('reglas_analisis')}`,
    `📜 ${c('reglas_partidas')}`,
    `📜 ${c('reglas')}`,
    '',
    `Ve a ${c('pedir_roll')} y pide los que necesites:`,
    `${r('pc')} y ${r('movil')}`,
    `${r('real_rank')} → Para 3v3, 4v4`,
    `${r('v1')} ${r('v2')} → Roles temporales`,
    '',
    '**Pide el rol dependiendo de lo que vayas a jugar.**',
    '',
    '━━━━━━━━━━━━━━━━━━━━',
    '',
    '**PARA ENTRAR A PARTIDA**',
    'Entra a cualquier voz de **ESPERANDO** y usa una de estas filas:',
    '',
    c('fila1'),
    c('fila2'),
    c('fila3'),
    '',
    'Cuando tengas tu equipo listo, solo espera a que salga partida.',
  ].join('\n');

  const embed = new EmbedBuilder()
    .setTitle('🌙 ¿CÓMO SE JUEGA EN LUNAR RANKING?')
    .setDescription(texto)
    .setColor(COLOR)
    .setFooter({ text: 'LUNAR RANKING' });

  if (BANNER_URL) embed.setImage(BANNER_URL);
  return embed;
}

function buildButtons(guildId) {
  const botones = [
    ['Reglas', '📜', 'reglas'],
    ['Reglas análisis', '📜', 'reglas_analisis'],
    ['Reglas partidas', '📜', 'reglas_partidas'],
    ['Pedir roll', '🎭', 'pedir_roll'],
    ['Fila 1', '⚔️', 'fila1'],
    ['Fila 2', '⚔️', 'fila2'],
    ['Fila 3', '⚔️', 'fila3'],
  ].map(([label, emoji, key]) =>
    new ButtonBuilder()
      .setLabel(label)
      .setEmoji(emoji)
      .setStyle(ButtonStyle.Link)
      .setURL(`https://discord.com/channels/${guildId}/${CANALES[key]}`)
  );

  // Máximo 5 botones por fila
  return [
    new ActionRowBuilder().addComponents(botones.slice(0, 4)),
    new ActionRowBuilder().addComponents(botones.slice(4)),
  ];
}

const comandos = [
  new SlashCommandBuilder()
    .setName('panel1')
    .setDescription("Envía el panel '¿Cómo se juega?' a un canal")
    .addChannelOption((o) =>
      o
        .setName('canal')
        .setDescription('Canal donde se publicará el panel')
        .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
        .setRequired(true)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .setDMPermission(false)
    .toJSON(),
];

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once('clientReady', async () => {
  console.log(`Conectado como ${client.user.tag}`);
  try {
    if (GUILD_ID) {
      const guild = await client.guilds.fetch(GUILD_ID);
      await guild.commands.set(comandos);
    } else {
      await client.application.commands.set(comandos);
    }
    console.log('Comandos registrados');
  } catch (err) {
    console.error('Error registrando comandos:', err);
  }
});

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand() || interaction.commandName !== 'panel1') return;

  if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
    return interaction.reply({
      content: 'Solo administradores pueden usar este comando.',
      flags: MessageFlags.Ephemeral,
    });
  }

  const canal = interaction.options.getChannel('canal');

  try {
    await canal.send({
      embeds: [buildEmbed()],
      components: buildButtons(interaction.guildId),
    });
    await interaction.reply({
      content: `✅ Panel enviado a ${canal}`,
      flags: MessageFlags.Ephemeral,
    });
  } catch (err) {
    console.error(err);
    await interaction.reply({
      content: `No pude enviar el panel a ${canal}. Revisa que el bot tenga permisos de ver el canal, enviar mensajes e insertar enlaces.`,
      flags: MessageFlags.Ephemeral,
    });
  }
});

client.login(TOKEN);
