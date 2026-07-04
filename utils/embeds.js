const { EmbedBuilder } = require("discord.js");

const COLORS = {
  success: 0x57f287,
  error: 0xed4245,
  info: 0x5865f2,
  warn: 0xfee75c,
  gold: 0xf1c40f,
  neutral: 0x2f3136,
};

function baseEmbed() {
  return new EmbedBuilder().setFooter({ text: "Khaosy Bot 🌀" }).setTimestamp();
}

function successEmbed(title, description) {
  return baseEmbed().setColor(COLORS.success).setTitle(title).setDescription(description);
}

function errorEmbed(title, description) {
  return baseEmbed().setColor(COLORS.error).setTitle(title).setDescription(description);
}

function infoEmbed(title, description) {
  return baseEmbed().setColor(COLORS.info).setTitle(title).setDescription(description);
}

function warnEmbed(title, description) {
  return baseEmbed().setColor(COLORS.warn).setTitle(title).setDescription(description);
}

function goldEmbed(title, description) {
  return baseEmbed().setColor(COLORS.gold).setTitle(title).setDescription(description);
}

function neutralEmbed(title, description) {
  return baseEmbed().setColor(COLORS.neutral).setTitle(title).setDescription(description);
}

/**
 * Milisaniyeyi "X saat Y dakika Z saniye" formatında Türkçe metne çevirir.
 */
function formatDuration(ms) {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const parts = [];
  if (hours > 0) parts.push(`${hours} saat`);
  if (minutes > 0) parts.push(`${minutes} dakika`);
  if (hours === 0 && minutes === 0) parts.push(`${seconds} saniye`);

  return parts.join(" ");
}

module.exports = {
  COLORS,
  baseEmbed,
  successEmbed,
  errorEmbed,
  infoEmbed,
  warnEmbed,
  goldEmbed,
  neutralEmbed,
  formatDuration,
};
