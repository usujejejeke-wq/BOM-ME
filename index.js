const fs = require('fs');
const path = require('path');
const {
  Client,
  GatewayIntentBits,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  AttachmentBuilder,
  SlashCommandBuilder,
  PermissionFlagsBits,
  ChannelType,
  MessageFlags,
} = require('discord.js');

const TOKEN = process.env.DISCORD_TOKEN;
// Opcional: ID de tu servidor para que los comandos aparezcan al instante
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

// ==========================================================
//  BANNER de /reglas2
//  1) Si usas la opción "banner" del comando, se usa esa imagen.
//  2) Si no, se usa reglas.png del repo (junto a index.js).
//  3) Si no existe, se usa el link de respaldo de GitHub.
// ==========================================================
const BANNER_ARCHIVO = 'reglas.png';
const BANNER_URL_RESPALDO =
  process.env.BANNER_URL ||
  'https://raw.githubusercontent.com/usujejejeke-wq/BOM-ME/main/reglas.png';

const c = (n) => `<#${CANALES[n]}>`;
const r = (n) => `<@&${ROLES[n]}>`;

// ==========================================================
//  PANEL 1: ¿Cómo se juega?
// ==========================================================
function buildEmbed1() {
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

  return new EmbedBuilder()
    .setTitle('🌙 ¿CÓMO SE JUEGA EN LUNAR RANKING?')
    .setDescription(texto)
    .setColor(COLOR)
    .setFooter({ text: 'LUNAR RANKING' });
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

// ==========================================================
//  PANEL 2: Cargos por victorias (de mayor a menor)
// ==========================================================
const CARGOS = [
  { nombre: 'TERROR OF LUNAR', victorias: 500, id: '1553742034982936636' },
  { nombre: 'EMPERADOR OF LUNAR', victorias: 250, id: '1553742119410081842' },
  { nombre: 'JOGADOR VALORIZADO', victorias: 170, id: '1553742341582495834' },
  { nombre: 'EGO ++++++', victorias: 50, id: '1553743345078112347' },
  { nombre: 'CRAZY TO WIN', victorias: 40, id: '1553737182488039535' },
  { nombre: 'GOAT +++++', victorias: 35, id: '1553743342364393493' },
  { nombre: 'MAGNATA', victorias: 20, id: '1553751777881628764' },
  { nombre: 'GOLDEN BOY', victorias: 10, id: '1579696456732905512' },
];

function buildEmbed2() {
  const lineas = CARGOS.map(
    (x) => `✅ \`${x.nombre}\` **${x.victorias} VICTORIAS** <@&${x.id}>`
  );

  return new EmbedBuilder()
    .setTitle('🌙 CARGOS LUNAR RANKING POR VICTORIAS')
    .setDescription(lineas.join('\n\n'))
    .setColor(COLOR)
    .setFooter({ text: 'LUNAR RANKING' });
}

// ==========================================================
//  /reglas2: Reglas de partida + banner
// ==========================================================
const REGLAS_PARTIDA = [
  {
    name: '🔫 SALA Y ARMAS',
    value: [
      '• **SALA OBLIGATORIAMENTE** creada con: **XM8, UMP, DESERT, MINI UZI**. Las demás son opcionales del creador y lo que acuerden.',
      '• La sala debe ser **OBLIGATORIAMENTE** rehecha si tiene atributos activados y faltan las armas.',
      '• El uso de armas o granadas prohibidas obliga a entregar 1 round o será **W.O**.',
    ].join('\n'),
  },
  {
    name: '🐾 PERSONAJE O MASCOTA INCORRECTA',
    value: [
      'Si alguien entra con un personaje o mascota incorrecta, se permite llegar a un acuerdo entre los equipos.',
      '• Si el equipo contrario lo permite, se debe entregar 1 round.',
      '• Si **NO lo permite**, se debe salir y recrear la sala hasta el 3.er round. Si se supera ese límite, será **W.O**.',
    ].join('\n'),
  },
  {
    name: '🏗️ ZONAS PERMITIDAS',
    value: [
      '• Prohibido subir a casas, plataformas, contenedores y camiones.',
      '• **ÚNICOS PERMITIDOS:** contenedores de **MARS ELECTRIC**, **SHIPYARD**, **HANGAR** y plataforma de **OBSERVATORIO**.',
      '• Excepciones extras: skip de Clock, contenedores Represa.',
    ].join('\n'),
  },
  {
    name: '🔢 ROUNDS Y ORO',
    value: [
      '• Si la sala se crea con más de 13 rounds, la partida continúa normalmente para evitar desperdiciar la sala. El primer equipo en conseguir 7 rounds gana.',
      '• Es **OBLIGATORIO** mantener el oro en su valor máximo.',
      '• Cualquier modificación de estos valores exige recrear la sala. El incumplimiento de estas reglas podrá resultar en **W.O inmediato**.',
    ].join('\n'),
  },
  {
    name: '📋 REGLAS DE LA SALA',
    value: [
      '• Prohibido regalar/robar MVP general.',
      '• Los bugs de puntos o MVP resultarán en el reinicio de todos los puntos y MVP de la persona que realizó la acción.',
      '• Tolerancia de **7 minutos** para pasar la ID y contraseña, y **3 minutos** para dar GO.',
      '• Prohibido sacar partida y abandonar: es **W.O** y win para el equipo contrario.',
      '• Prohibido jugar fuera de la llamada del equipo, será advertencia.',
      '• Prohibido invitar a jugadores aleatorios para jugar la partida, sí o sí tienen que jugar los de la fila.',
    ].join('\n'),
  },
  {
    name: '🎮 CUENTAS Y REPLAY',
    value: [
      '• Las cuentas **por debajo** del nivel 20 serán **W.O**. Si se utiliza una cuenta de este nivel, es **OBLIGATORIO** tener el replay activado.',
      '• Replay sospechoso en cuentas menores de nivel 30 = **ban directo**. Para evitarlo, ten una grabación de pantalla o algún clip (máx. 3 rondas para rascar cualquier cosa).',
    ].join('\n'),
  },
  {
    name: '🐛 BUGS',
    value:
      'Prohibido utilizar cualquier tipo de bug del juego. En caso de utilizarlo, se debe entregar 1 round o será **W.O**.',
  },
  {
    name: '📱 EMULADOR / MOVILADOR',
    value:
      'Emulador o movilador en la cola mobile: se puede, pero tienen que confirmarlo y que los acepten. Si no = **W.O + BLACKLIST DE 12 HORAS**.',
  },
  {
    name: '🖥️ PEDIR PANTALLA',
    value:
      'Está permitido solicitar pantalla si el acusado ha conseguido: **+3 kills en 2v2 | +5 kills en 3v3 | +6 kills en 4v4**.',
  },
  {
    name: '⏱️ AL FINALIZAR LA PARTIDA',
    value:
      'Después de finalizar la partida, será obligatorio esperar **3 minutos** antes de finalizarla. De lo contrario, será **W.O**.',
  },
];

function buildEmbedReglas() {
  return new EmbedBuilder()
    .setTitle('📜 REGLAS DE PARTIDA | LUNAR RANKING')
    .setDescription('Léelas antes de jugar. El incumplimiento puede terminar en **W.O**.')
    .addFields(REGLAS_PARTIDA)
    .setColor(COLOR)
    .setFooter({ text: 'LUNAR RANKING' });
}

// ==========================================================
//  Comandos
// ==========================================================
function crearComando(nombre, descripcion) {
  return new SlashCommandBuilder()
    .setName(nombre)
    .setDescription(descripcion)
    .addChannelOption((o) =>
      o
        .setName('canal')
        .setDescription('Canal donde se publicará el panel')
        .addChannelTypes(ChannelType.GuildText, ChannelType.GuildAnnouncement)
        .setRequired(true)
    )
    .addAttachmentOption((o) =>
      o
        .setName('banner')
        .setDescription('Banner opcional (en /reglas2 ya viene uno por defecto)')
        .setRequired(false)
    )
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
    .setDMPermission(false)
    .toJSON();
}

const comandos = [
  crearComando('panel1', "Envía el panel '¿Cómo se juega?' a un canal"),
  crearComando('panel2', 'Envía el panel de cargos por victorias a un canal'),
  crearComando('reglas2', 'Envía las reglas de partida con banner a un canal'),
];

// Devuelve { file } o { url } o null, más el origen para informar
async function prepararBanner(interaction) {
  const adjunto = interaction.options.getAttachment('banner');

  // 1) Imagen adjuntada en el comando
  if (adjunto) {
    if (!adjunto.contentType || !adjunto.contentType.startsWith('image/')) {
      throw new Error('El banner debe ser una imagen (png, jpg, gif o webp).');
    }
    const res = await fetch(adjunto.url);
    if (!res.ok) throw new Error('No pude descargar la imagen del banner.');
    const buffer = Buffer.from(await res.arrayBuffer());
    const ext = adjunto.contentType.split('/')[1].split(';')[0] || 'png';
    return {
      file: new AttachmentBuilder(buffer, { name: `banner.${ext}` }),
      origen: 'imagen adjuntada',
    };
  }

  // Solo /reglas2 tiene banner por defecto
  if (interaction.commandName !== 'reglas2') return null;

  // 2) Archivo reglas.png del repo
  const ruta = path.join(__dirname, BANNER_ARCHIVO);
  const existe = fs.existsSync(ruta);
  console.log(`[banner] ruta=${ruta} existe=${existe}`);
  if (existe) {
    return {
      file: new AttachmentBuilder(ruta, { name: BANNER_ARCHIVO }),
      origen: 'reglas.png del repo',
    };
  }

  // 3) Link de respaldo de GitHub
  console.log(`[banner] usando link de respaldo: ${BANNER_URL_RESPALDO}`);
  return { url: BANNER_URL_RESPALDO, origen: 'link de GitHub' };
}

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

client.once('clientReady', async () => {
  console.log(`Conectado como ${client.user.tag}`);
  console.log('Archivos que ve el bot:', fs.readdirSync(__dirname).join(', '));
  try {
    let registrados;
    if (GUILD_ID) {
      const guild = await client.guilds.fetch(GUILD_ID);
      registrados = await guild.commands.set(comandos);
      console.log(`Registrados en el servidor ${guild.name} (${guild.id})`);
    } else {
      registrados = await client.application.commands.set(comandos);
      console.log('Registrados globalmente');
    }
    console.log('Comandos:', registrados.map((x) => x.name).join(', '));
  } catch (err) {
    console.error('Error registrando comandos:', err);
  }
});

client.on('interactionCreate', async (interaction) => {
  if (!interaction.isChatInputCommand()) return;

  const paneles = {
    panel1: () => ({
      embeds: [buildEmbed1()],
      components: buildButtons(interaction.guildId),
    }),
    panel2: () => ({ embeds: [buildEmbed2()] }),
    reglas2: () => ({ embeds: [buildEmbedReglas()] }),
  };

  const armar = paneles[interaction.commandName];
  if (!armar) return;

  if (!interaction.memberPermissions?.has(PermissionFlagsBits.Administrator)) {
    return interaction.reply({
      content: 'Solo administradores pueden usar este comando.',
      flags: MessageFlags.Ephemeral,
    });
  }

  await interaction.deferReply({ flags: MessageFlags.Ephemeral });
  const canal = interaction.options.getChannel('canal');

  try {
    const banner = await prepararBanner(interaction);
    const payload = armar();

    if (banner?.file) {
      payload.embeds[0].setImage(`attachment://${banner.file.name}`);
      payload.files = [banner.file];
    } else if (banner?.url) {
      payload.embeds[0].setImage(banner.url);
    }

    await canal.send(payload);
    await interaction.editReply(
      `✅ Panel enviado a ${canal}\n🖼️ Banner: ${banner ? banner.origen : 'sin banner'}`
    );
  } catch (err) {
    console.error(err);
    await interaction.editReply(
      `No pude enviar el panel a ${canal}. ${err.message || ''}\nRevisa que el bot tenga permisos de ver el canal, enviar mensajes, insertar enlaces y adjuntar archivos.`
    );
  }
});

client.login(TOKEN);
