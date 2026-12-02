/**
 * Rastro de uso, rodada 2: recebe os lotes de eventos do protótipo e acrescenta linhas na planilha.
 *
 * Passo a passo (feito uma vez, na conta que é dona da planilha):
 * 1. Crie uma planilha e escreva, na linha 1 da primeira aba, estes cabeçalhos (A a K):
 *    sessao | participante | tarefa | n | ms | hora | tela | rota | tipo | elemento | marca
 * 2. Na planilha: Extensões > Apps Script. Apague o que houver e cole este arquivo inteiro.
 * 3. Implantar > Nova implantação > tipo "App da Web". Executar como: Eu. Quem pode acessar: Qualquer pessoa.
 * 4. Autorize quando o Google pedir e copie a URL que termina em /exec.
 * 5. Cole a URL em src/rastro.config.js (ou no build, com VITE_RASTRO_URL) e gere o build.
 * 6. Link da sessão: acrescente ?p=P01 (um código por participante) ao endereço do protótipo.
 *
 * Quem tiver a URL consegue gravar na planilha: não divulgue. Depois da pesquisa, desative a implantação.
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    var corpo = JSON.parse(e.postData.contents);
    var linhas = (corpo.rows || []).slice(0, 500).map(function (r) {
      return r.slice(0, 11).map(function (v) {
        if (typeof v === 'number') return v;
        var s = String(v).slice(0, 300);
        return /^[=+\-@]/.test(s) ? "'" + s : s; // evita que um texto vire fórmula
      });
    });
    if (linhas.length) {
      var aba = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
      aba.getRange(aba.getLastRow() + 1, 1, linhas.length, 11).setValues(linhas);
    }
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}
