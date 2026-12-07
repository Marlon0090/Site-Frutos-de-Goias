/**
 * BACKEND GOOGLE APPS SCRIPT — MODELO INICIAL
 *
 * 1) Crie uma planilha Google e copie o ID da URL.
 * 2) Em Extensões > Apps Script, cole este arquivo.
 * 3) Preencha SPREADSHEET_ID e ADMIN_TOKEN.
 * 4) Execute setup() uma vez e autorize.
 * 5) Implante como Aplicativo da Web (executar como você; acesso conforme
 *    a arquitetura de publicação escolhida).
 *
 * IMPORTANTE: o frontend de demonstração ainda não está conectado a este
 * backend. A integração de produção exige adaptar a comunicação e testar
 * CORS/implantação no domínio final antes de divulgar a campanha.
 */
const SPREADSHEET_ID = "COLE_AQUI_O_ID_DA_PLANILHA";
const ADMIN_TOKEN = "TROQUE_POR_UMA_SENHA_LONGA_E_ALEATORIA";
const SHEET_NAME = "Participantes";
const PRIZES = [
  { name: "5% de desconto", chance: 69.5 },
  { name: "10% de desconto", chance: 20 },
  { name: "15% de desconto", chance: 7 },
  { name: "20% de desconto", chance: 3 },
  { name: "1 picolé grátis", chance: 0.5 }
];

function setup() {
  const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
  let sheet = ss.getSheetByName(SHEET_NAME);
  if (!sheet) sheet = ss.insertSheet(SHEET_NAME);
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(["Data", "Nome", "Bairro", "WhatsApp", "Prêmio", "Cupom", "Status", "Resgatado em"]);
    sheet.setFrozenRows(1);
  }
}

function doPost(e) {
  try {
    const body = JSON.parse((e.postData && e.postData.contents) || "{}");
    if (body.action === "spin") return json_(spin_(body.participant || {}));
    if (body.action === "redeem") return json_(redeem_(body.coupon, body.adminToken));
    return json_({ ok: false, message: "Ação não reconhecida." });
  } catch (err) {
    return json_({ ok: false, message: err.message || "Erro interno." });
  }
}

function spin_(person) {
  const name = String(person.name || "").trim();
  if (name.length < 2) {
    throw new Error("Informe seu nome.");
  }

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
    const last = sheet.getLastRow();
    if (last >= 2) {
      const names = sheet.getRange(2, 2, last - 1, 1).getDisplayValues().flat()
        .map(value => value.trim().toLowerCase());
      if (names.includes(name.toLowerCase())) throw new Error("Este nome já participou da promoção.");
    }
    const prize = drawPrize_();
    const coupon = "FRUTOS-" + Utilities.getUuid().replace(/-/g, "").substring(0, 5).toUpperCase();
    sheet.appendRow([new Date(), name, "", "", prize, coupon, "Disponível", ""]);
    return { ok: true, prize: prize, coupon: coupon };
  } finally {
    lock.releaseLock();
  }
}

function drawPrize_() {
  const total = PRIZES.reduce((sum, p) => sum + p.chance, 0);
  if (Math.abs(total - 100) > 0.00001) throw new Error("As probabilidades precisam somar 100%.");
  const roll = Math.random() * total;
  let cursor = 0;
  for (const p of PRIZES) {
    cursor += p.chance;
    if (roll < cursor) return p.name;
  }
  return PRIZES[0].name;
}

function redeem_(coupon, token) {
  if (token !== ADMIN_TOKEN) throw new Error("Acesso não autorizado.");
  const code = String(coupon || "").trim().toUpperCase();
  const sheet = SpreadsheetApp.openById(SPREADSHEET_ID).getSheetByName(SHEET_NAME);
  const values = sheet.getDataRange().getDisplayValues();
  for (let i = 1; i < values.length; i++) {
    if (values[i][5].toUpperCase() === code) {
      if (values[i][6] !== "Disponível") throw new Error("Este cupom já foi utilizado ou está indisponível.");
      sheet.getRange(i + 1, 7).setValue("Utilizado");
      sheet.getRange(i + 1, 8).setValue(new Date());
      return { ok: true, name: values[i][1], prize: values[i][4], status: "Utilizado" };
    }
  }
  throw new Error("Cupom não encontrado.");
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data))
    .setMimeType(ContentService.MimeType.JSON);
}
