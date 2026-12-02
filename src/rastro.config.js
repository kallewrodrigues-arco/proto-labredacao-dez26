// Rastro de uso (rodada 2): endereço do Apps Script que grava na planilha. Vazio = o rastro não envia nada.
// Para testar sem mexer no código, o build aceita VITE_RASTRO_URL. O passo a passo está em scripts/rastro-apps-script.gs
export const RASTRO_URL = import.meta.env.VITE_RASTRO_URL ||
  'https://script.google.com/macros/s/AKfycbz3417atj_wJ3KhQg1ktAqvYzDfzQbjGLkX9vxeHub9Njng9eQ7RZFDP7DeUQbVg4DK7Q/exec'
